"use client";

/**
 * WalkingCat.tsx — Bottom-bar mascot entry point.
 *
 * This file is intentionally thin: it wires together the modular pieces.
 * Each system lives in its own focused module:
 *
 *  CatClips.ts        — clip name constants + pickClip() selection logic
 *  CatFollow.ts       — position/velocity physics
 *  CatBehaviour.ts    — AI state-decision tree
 *  CatStateMachine.ts — state transition + blend-weight timer
 *  CatPersonality.ts  — zoomies, aloofness, startle, energy, phantom prey
 *  CatProcedural.ts   — procedural bone rotations (head, ears, tail, spine)
 *  CatRig.ts          — discovers named bones from the GLTF scene graph
 *  CatMaterials.ts    — applies material tweaks to the cloned mesh
 *  useCatSensors.ts   — mouse/scroll/click event wiring + speech bubble polling
 */

import React, { useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";

import { discoverCatRig } from "./CatRig";
import { prepareCatMaterials } from "./CatMaterials";
import { CatBehaviour } from "./CatBehaviour";
import { CatFollow } from "./CatFollow";
import { CatStateMachine } from "./CatStateMachine";
import { applyProceduralMotion, resetRigToBindPose } from "./CatProcedural";
import { CatPersonality } from "./CatPersonality";
import { ALL_CLIPS, CLIP_BASE_SPD, C_IDLE, C_RUN, pickClip } from "./CatClips";
import { useCatSensors } from "./useCatSensors";

const GLB = "/mascot.glb";

// ── Shared refs passed from BottomCatCanvas → CatModel (inside Canvas) ────────
interface SharedRefs {
  cursorX: React.MutableRefObject<number>;
  cursorY: React.MutableRefObject<number>;
  lastMove: React.MutableRefObject<number>;
  personality: React.MutableRefObject<CatPersonality>;
}

// ── CatModel ──────────────────────────────────────────────────────────────────
// The sole Three.js component. Reads sensor refs each frame and drives the cat.
function CatModel({ refs }: { refs: SharedRefs }) {
  const outerRef = useRef<THREE.Group>(null!);
  const innerRef = useRef<THREE.Group>(null!);
  const { viewport, camera } = useThree();

  const { scene, animations } = useGLTF(GLB);
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, innerRef);

  const machine = useRef(new CatStateMachine());
  const behaviour = useRef(new CatBehaviour());
  const follow = useRef(new CatFollow());

  // ── Per-frame state refs (never trigger React renders) ──────────────────
  const blinkUntil = useRef(0);
  const nextBlink = useRef(3);
  const prevCursorX = useRef(0);
  const prevCursorY = useRef(0);
  const smoothLookX = useRef(0);
  const smoothLookY = useRef(0);
  const prevStartled = useRef(false);
  const dampedCursorX = useRef(0);
  const dampedCursorY = useRef(0);
  const rigRef = useRef<ReturnType<typeof discoverCatRig> | null>(null);

  // ── One-time setup ────────────────────────────────────────────────────────
  useEffect(() => {
    prepareCatMaterials(cloned);
    rigRef.current = discoverCatRig(cloned);

    const inner = innerRef.current;
    if (!inner) return;
    // Start off-screen left for the walk-in entrance animation
    const wall = viewport.width / 2;
    follow.current.x = -(wall + 1.5);
    if (outerRef.current) outerRef.current.position.x = follow.current.x;

    // Prime every clip at weight-0 so the mixer is ready to blend on demand
    ALL_CLIPS.forEach((name) => {
      const a = actions[name];
      if (a) { a.play(); a.setEffectiveWeight(0); }
    });
    const idle = actions[C_IDLE];
    if (idle) idle.setEffectiveWeight(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloned, actions]);

  // ── Frame loop ────────────────────────────────────────────────────────────
  useFrame(({ clock, viewport, size }, delta) => {
    const { cursorX, cursorY, lastMove, personality } = refs;

    // ── Responsive Scale ──────────────────────────────────────────────────
    // Base scale is 1.60 on desktop.
    // To ensure the cat scales proportionately across all mobile devices
    // (e.g., looks right on both iPhone SE and iPhone 14 Pro Max),
    // we scale smoothly based on width, clamping at 1.0 for tablets and up.
    const scaleFactor = Math.min(1.0, Math.max(0.4, size.width / 625));
    const currentScale = 1.60 * scaleFactor;

    if (innerRef.current) {
      innerRef.current.scale.setScalar(currentScale);
      // Keep feet planted on the bottom bounds by proportionally scaling the Y offset
      innerRef.current.position.y = 0.02 * (currentScale / 1.75);
    }
    const outer = outerRef.current;
    const rig = rigRef.current;
    if (!outer || !rig) return;

    const d = Math.min(delta, 0.05);
    const time = clock.elapsedTime;
    
    // Scale the padding down significantly on mobile so the cat can walk all the way to the edges
    // On mobile, we set it to 0.2 so the cat can go to the absolute edge.
    const pad = size.width < 768 ? 0.2 : 2.0 * (currentScale / 1.60);
    const wall = viewport.width / 2;
    const lim = Math.max(0.1, wall - pad); // ensure lim never goes negative
    
    // Scale movement speed so the smaller cat's legs don't slide/moonwalk
    follow.current.setSpeedScale(currentScale / 1.60);

    // ── 1. Cursor damping (simulates animal reaction latency) ─────────────
    dampedCursorX.current = THREE.MathUtils.damp(dampedCursorX.current, cursorX.current, 3.5, d);
    dampedCursorY.current = THREE.MathUtils.damp(dampedCursorY.current, cursorY.current, 3.5, d);

    const target = THREE.MathUtils.clamp(dampedCursorX.current * wall, -lim, lim);
    const distance = target - follow.current.x;
    const idleFor = (performance.now() - lastMove.current) / 1000;

    // ── 2. Head & eye look-IK ────────────────────────────────────────────
    const targetVec = new THREE.Vector3(distance, dampedCursorY.current * 3, 5);
    targetVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), -outer.rotation.y);

    const rawLookX = THREE.MathUtils.clamp(
      Math.atan2(targetVec.x, targetVec.z) / (Math.PI / 2), -1, 1);
    const rawLookY = THREE.MathUtils.clamp(
      Math.atan2(targetVec.y, Math.hypot(targetVec.x, targetVec.z)) / (Math.PI / 4), -1, 1);

    smoothLookX.current = THREE.MathUtils.damp(smoothLookX.current, rawLookX, 6, d);
    smoothLookY.current = THREE.MathUtils.damp(smoothLookY.current, rawLookY, 6, d);
    const lookX = smoothLookX.current;
    const lookY = smoothLookY.current;

    // ── 3. Activity pulse (how fast the cursor is moving) ─────────────────
    const moveMag = Math.hypot(
      cursorX.current - prevCursorX.current,
      cursorY.current - prevCursorY.current,
    );
    const activityPulse = THREE.MathUtils.clamp(moveMag / (d * 3.5), 0, 1);
    prevCursorX.current = cursorX.current;
    prevCursorY.current = cursorY.current;
    const highActivity = activityPulse > 0.55;

    // ── 4. Personality tick ──────────────────────────────────────────────
    const catXNdc = wall > 0 ? follow.current.x / wall : 0;
    const persona = personality.current.update(
      time, d,
      machine.current.current,
      Math.abs(distance),
      catXNdc,
      1.0,
      highActivity,
      idleFor,
    );

    // ── 5. Resolve effective movement target ─────────────────────────────
    // Aloof cat ignores cursor; phantom-prey cat chases an invisible target;
    // otherwise the cat follows the real cursor.
    const effectiveTargetX = persona.aloof
      ? catXNdc
      : persona.phantomTargetX !== null
        ? persona.phantomTargetX
        : dampedCursorX.current;

    const effectiveTarget = THREE.MathUtils.clamp(effectiveTargetX * wall, -lim, lim);
    const effectiveDistance = effectiveTarget - follow.current.x;

    // ── 6. State machine ─────────────────────────────────────────────────
    const desired = behaviour.current.choose({
      current: machine.current.current,
      stateAge: machine.current.age(time),
      idleFor: persona.aloof ? 999 : idleFor,
      distance: Math.abs(effectiveDistance),
      time,
      lookY,
      activityPulse: Math.min(1, activityPulse + persona.arousalBoost),
    });

    // Edge curiosity: nudge idle → curious when the cat is near the screen wall
    const stateDesired = persona.edgeCurious && desired === "idle" ? "curious" : desired;
    machine.current.transition(stateDesired, time);
    const state = machine.current.current;
    const stateAge = machine.current.age(time);

    // ── 7. Physics ───────────────────────────────────────────────────────
    // Adrenaline from a startle overrides energy exhaustion → always full speed.
    // Zoomies also override energy — a cat at peak energy never gets tired mid-zoom.
    const energyScale = (persona.startled || persona.zoomies)
      ? 1.0
      : (persona.energy < 0.25 ? 0.45 : persona.energy < 0.5 ? 0.75 : 1.0);
    follow.current.setSpeedScale(energyScale);

    // "zoomies" uses its own CatFollow profile (max 5.5 units/s, smooth accel)
    // so the cat actually reaches the C_RUN clip's authoring speed instead of
    // running in place at half-speed.
    const physState = persona.startled ? "pounce" : (persona.zoomies ? "zoomies" : state);

    // Detect a FRESH startle before updating prevStartled — this must come first.
    const freshStartle = persona.startled && !prevStartled.current;
    if (freshStartle) follow.current.velocity = 0; // zero velocity so cat bolts cleanly
    prevStartled.current = persona.startled;

    follow.current.update(d, effectiveTarget, physState, stateAge, lim);
    outer.position.x = follow.current.x;
    outer.position.y = camera.position.y - viewport.height / 2; // pin to screen bottom

    // ── 8. Body rotation ─────────────────────────────────────────────────
    const faceAngle = follow.current.facing > 0 ? Math.PI / 2 : -Math.PI / 2;
    outer.rotation.y = THREE.MathUtils.damp(outer.rotation.y, faceAngle, 7, d);

    const spd = Math.abs(follow.current.velocity);
    const isMoving = spd > 0.04;

    // ── 9. Animation clip blending ───────────────────────────────────────
    const clip = pickClip(state, spd, persona.zoomies, persona.startled, persona.energy);

    ALL_CLIPS.forEach((name) => {
      const action = actions[name];
      if (!action) return;
      const tw = name === clip ? 1 : 0;

      if (freshStartle) {
        // Instant weight snap on new startle — skip lerp so the flee is immediate
        action.setEffectiveWeight(tw);
      } else {
        let newWeight = THREE.MathUtils.lerp(action.getEffectiveWeight(), tw, (isMoving ? 10 : 3) * d);
        // CRITICAL: Three.js normalizes track weights. If Cat_Ilde01 keyframes the toes but
        // Cat_Run doesn't, a weight of 0.0001 on Idle makes it the ONLY active toe track, 
        // forcing the paw to curl 100% during a run. We MUST snap near-zero weights to exactly 0.
        if (newWeight < 0.01 && tw === 0) newWeight = 0;
        action.setEffectiveWeight(newWeight);
      }

      if (isMoving && tw > 0 && CLIP_BASE_SPD[name]) {
        let ts = spd / CLIP_BASE_SPD[name];
        // Slight 10% panic boost for startled flee without over-stretching the stride
        if (persona.startled && name === C_RUN) ts *= 1.1;
        action.timeScale = THREE.MathUtils.clamp(ts, 0.3, 2.2);
      } else if (tw > 0) {
        action.timeScale = 1.0;
      }
    });

    // ── 10. Blink timer ──────────────────────────────────────────────────
    if (time > nextBlink.current && state !== "sleep") {
      blinkUntil.current = time + 0.13;
      nextBlink.current = time + 2.8 + Math.random() * 3.6;
    }

    // ── 11. Procedural bones ─────────────────────────────────────────────
    const blend = machine.current.blend(time);
    const base = { rig, time, lookX, lookY, blink: time < blinkUntil.current, talking: false };
    resetRigToBindPose(rig);
    if (blend < 1) {
      applyProceduralMotion({ ...base, state: machine.current.previous, weight: 1 - blend });
    }
    applyProceduralMotion({ ...base, state, weight: blend });
  });

  return (
    <group ref={outerRef}>
      <group ref={innerRef}>
        <primitive object={cloned} />
      </group>
    </group>
  );
}

// ── BottomCatCanvas ───────────────────────────────────────────────────────────
// Manages React-level state (personality instance, speech bubble) and
// hosts the Three.js Canvas. Input wiring is delegated to useCatSensors.
function BottomCatCanvas() {
  const personality = useRef(new CatPersonality());

  // All sensor wiring + speech bubble polling in one focused hook
  const { cursorX, cursorY, lastMove } = useCatSensors(personality);

  // Stable ref bundle passed into the Canvas/CatModel — never changes identity
  const sharedRefs: SharedRefs = useMemo(() => ({
    cursorX, cursorY, lastMove, personality,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  return (
    <>
      <Canvas
        orthographic
        shadows={false}
        gl={{ antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: "low-power" }}
        camera={{ position: [0, 0, 5.5], zoom: 54.3, near: -100, far: 200 }}
        style={{ background: "transparent", pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0); // fully transparent clear
        }}
      >
        <ambientLight intensity={1.4} color="#fff8f0" />
        <directionalLight position={[5, 8, 4]} intensity={1.8} color="#ffffff" />
        <directionalLight position={[-3, 4, -2]} intensity={0.5} color="#d6deeb" />
        <React.Suspense fallback={null}>
          <CatModel refs={sharedRefs} />
        </React.Suspense>
      </Canvas>
    </>
  );
}

// ── Root export ───────────────────────────────────────────────────────────────
export default function BottomCat() {
  useEffect(() => { useGLTF.preload(GLB); }, []);
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed", bottom: 0, left: 0,
        width: "100vw", height: "160px",
        pointerEvents: "none", zIndex: 50, overflow: "visible",
      }}
    >
      <BottomCatCanvas />
    </div>
  );
}
