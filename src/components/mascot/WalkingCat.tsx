"use client";

/**
 * WalkingCat.tsx — Bottom-bar mascot entry point (the Stray cat).
 *
 * Architecture:
 *  - Model loads from /cat/mascot.glb (no embedded animations: the mesh only)
 *  - Animations load on-demand from /cat/animations/<name>.glb via useCatAnimationLoader
 *  - The locomotion set preloads immediately; all other clips load lazily
 *  - User interaction (mouse, keyboard, touch) feeds CatPersonality via useCatSensors
 *  - CatBehaviour + CatStateMachine resolve the current cat state each frame
 *  - pickClip() selects the correct animation for that state
 *  - CatProcedural adds bone-level micro-animation on top (ears, jaw, lids, head look-at)
 *  - CatBeacon: a glowing blob of grain at a screen corner that calls the cat when clicked
 *
 * Modules:
 *  useCatAnimationLoader.ts — on-demand GLB loader with preload queue
 *  CatClips.ts              — clip name constants + pickClip()
 *  CatFollow.ts             — position/velocity physics
 *  CatBehaviour.ts          — state decision tree
 *  CatStateMachine.ts       — current/previous state + phase
 *  CatPersonality.ts        — archetypes, zoomies, aloofness, click events, edge behaviours, ...
 *  CatProcedural.ts         — procedural bone rotations
 *  CatRig.ts                — discovers named bones from the GLTF scene graph
 *  CatMaterials.ts          — Stray material tuning (glass cornea, fur alpha-clip)
 *  useCatSensors.ts         — mouse/scroll/click/keyboard/drag wiring
 */

import React, { useRef, useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";

import { discoverCatRig } from "./CatRig";
import { prepareCatMaterials } from "./CatMaterials";
import { CatBehaviour } from "./CatBehaviour";
import { CatFollow } from "./CatFollow";
import { CatStateMachine } from "./CatStateMachine";
import { CatPersonality } from "./CatPersonality";
import {
  applyProceduralMotion,
  resetRigToBindPose,
  capturePostMixerBones,
  restorePostMixerBones,
} from "./CatProcedural";
import {
  CLIP_BASE_SPD,
  C_FROT_L,
  C_FROT_R,
  C_SCRATCH_GENERIC,
  C_SCRATCH_NECK,
  C_SCRATCH_SOFA_IN,
  C_SCRATCH_SOFA_LOOP,
  C_SCRATCH_SOFA_OUT,
  C_SIT,
  C_STAND_IDLE,
  pickClip,
  TURN_CLIPS,
  IDLE_PERSONALITY_STAND_CLIPS,
  IDLE_PERSONALITY_SIT_CLIPS,
} from "./CatClips";
import { useCatSensors } from "./useCatSensors";
import { useCatAnimationLoader } from "./useCatAnimationLoader";

const GLB = "/cat/mascot.glb";

interface SharedRefs {
  cursorX: React.MutableRefObject<number>;
  cursorY: React.MutableRefObject<number>;
  lastMove: React.MutableRefObject<number>;
  mouseScreenY: React.MutableRefObject<number>;
  personality: React.MutableRefObject<CatPersonality>;
}

// ── CatModel ──────────────────────────────────────────────────────────────────
function CatModel({ refs }: { refs: SharedRefs }) {
  const outerRef = useRef<THREE.Group>(null!);
  const innerRef = useRef<THREE.Group>(null!);
  const { viewport, camera } = useThree();

  // Model with NO embedded animations (animations loaded on-demand below)
  const { scene } = useGLTF(GLB);
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);

  // Animation mixer + action registry (populated as clips load)
  // Key: clip name → THREE.AnimationAction
  const actionMapRef = useRef<Map<string, THREE.AnimationAction>>(new Map());
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const loader = useCatAnimationLoader(actionMapRef);

  const machine = useRef(new CatStateMachine());
  const behaviour = useRef(new CatBehaviour());
  const follow = useRef(new CatFollow());

  // Per-frame state refs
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



  // Frot side (needed by procedural)
  const frotSideRef = useRef<"left" | "right">("right");

  // Turn direction
  const turnDirRef = useRef<"L" | "R">("L");
  const prevClipRef = useRef<string | null>(null);
  const turnCorrectedRef = useRef(false);
  const blendOffsetRef = useRef(0);
  const targetRotYRef = useRef(0);
  const simTimeRef = useRef(0);
  // Screen scratch: tracks the cat's Y rotation during the screen-facing scratch animation.
  // When active, lerps toward ±Math.PI/2 (facing screen); otherwise lerps back to side.
  const screenScratchBaseRotY = useRef(0); // the rotation.y that was active when scratch started

  // Idle personality: cycles through playful animations when standing still or sitting
  const idleClipIdx = useRef(0);
  const idleNextSwap = useRef(0);
  const mouseIsHighRef = useRef(false);

  // ── One-time setup ──────────────────────────────────────────────────────
  useEffect(() => {
    prepareCatMaterials(cloned);
    rigRef.current = discoverCatRig(cloned);

    // Create a mixer on the cloned scene root
    const mixer = new THREE.AnimationMixer(cloned);
    mixerRef.current = mixer;
    actionMapRef.current.clear();

    const inner = innerRef.current;
    if (!inner) return;

    // Start off-screen left for walk-in entrance
    const wall = viewport.width / 2;
    follow.current.x = -(wall + 1.5);
    if (outerRef.current) {
      outerRef.current.position.x = follow.current.x;
      // The Stray model's skeleton bakes root=-90°X + Hip=-90°Z which
      // makes the cat face +X in world space (right side visible from +Z camera).
      // Initialise immediately so we never see a face-forward flash on first render.
      outerRef.current.rotation.y = 0; // facing right by default
    }

    // Kick off preload of locomotion set
    loader.preload(mixer);

    return () => {
      mixer.stopAllAction();
      if (mixerRef.current === mixer) mixerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloned]);

  // ── Frame loop ─────────────────────────────────────────────────────────
  useFrame(({ viewport, size }, delta) => {
    const { cursorX, cursorY, lastMove, mouseScreenY, personality } = refs;
    const mixer = mixerRef.current;
    const outer = outerRef.current;
    const rig = rigRef.current;
    if (!mixer || !outer || !rig) return;

    const d = Math.min(delta, 0.05);

    // ── Responsive scale ─────────────────────────────────────────────────
    const scaleFactor = Math.min(1.0, Math.max(0.45, size.width / 625));
    const currentScale = 3.2 * scaleFactor;

    if (innerRef.current) {
      innerRef.current.scale.setScalar(currentScale);
      innerRef.current.position.y = 0.02 * (currentScale / 1.75);
    }

    const time = (simTimeRef.current += d);

    const pad = size.width < 768 ? 0.2 : 2.0 * (currentScale / 2.62);
    const wall = viewport.width / 2;
    // Keep cat on screen (wall padding)
    const lim = Math.max(0.1, wall - pad);
    follow.current.setSpeedScale(scaleFactor);

    // ── 1. Cursor damping ─────────────────────────────────────────────────
    // Smoothly and responsively damp cursor X and Y for head look-at IK tracking and locomotion.
    // (Movement freeze when mouse is high is handled by effectiveTargetX below).
    dampedCursorX.current = THREE.MathUtils.damp(dampedCursorX.current, cursorX.current, 8.5, d);
    dampedCursorY.current = THREE.MathUtils.damp(dampedCursorY.current, cursorY.current, 8.5, d);

    const target = THREE.MathUtils.clamp(dampedCursorX.current * wall, -lim, lim);
    const distance = target - follow.current.x;
    const idleForRaw = (performance.now() - lastMove.current) / 1000;

    // ── Mouse-high detection ─────────────────────────────────────────────────────
    // When cursor is in the upper half of the screen, cat freezes locomotion and idles/plays above.
    // It still tracks the cursor left/right with head/ears, but won't walk.
    // mouseScreenY: 0.0 = top of screen, 1.0 = bottom of screen.
    // Interactive zone = bottom 50% (mouseScreenY > 0.50), covering footer links, buttons, and cards.
    // Hysteresis band (0.48 / 0.55) prevents threshold jitter.
    const mouseIsHighRaw = mouseScreenY.current < (mouseIsHighRef.current ? 0.55 : 0.48);
    mouseIsHighRef.current = mouseIsHighRaw;
    const mouseIsHigh = mouseIsHighRaw;
    const idleFor = idleForRaw;

    // ── 2. Head & eye look-IK ─────────────────────────────────────────────
    const forwardDx = (dampedCursorX.current * wall - follow.current.x) * follow.current.facing;
    const rawLookX = THREE.MathUtils.clamp(forwardDx / 2.5, -1, 1);
    const rawLookY = THREE.MathUtils.clamp(dampedCursorY.current, -1, 1);

    smoothLookX.current = THREE.MathUtils.damp(smoothLookX.current, rawLookX, 6, d);
    smoothLookY.current = THREE.MathUtils.damp(smoothLookY.current, rawLookY, 6, d);
    const lookX = smoothLookX.current;
    const lookY = smoothLookY.current;

    // ── 3. Activity pulse ─────────────────────────────────────────────────
    const moveMag = Math.hypot(
      cursorX.current - prevCursorX.current,
      cursorY.current - prevCursorY.current,
    );
    const activityPulse = THREE.MathUtils.clamp(moveMag / (d * 3.5), 0, 1);
    prevCursorX.current = cursorX.current;
    prevCursorY.current = cursorY.current;
    const highActivity = activityPulse > 0.55;

    // ── 4. Personality tick ───────────────────────────────────────────────
    const catXNdc = wall > 0 ? follow.current.x / wall : 0;
    const persona = personality.current.update(
      time, d,
      machine.current.current,
      Math.abs(distance),
      catXNdc,
      highActivity,
      idleFor,
      mouseIsHigh,
      follow.current.facing,
      cursorX.current,
    );

    // Track frot side for procedural
    if (persona.frotSide) frotSideRef.current = persona.frotSide;





    // ── 6. Effective movement target ──────────────────────────────────────
    // When mouse is high on screen (above bottom 30%), normally freeze the cat at its
    // current position. However, if the autonomous mode generates a phantom target, walk to it!
    const effectiveTargetX = mouseIsHigh
      ? persona.phantomTargetX !== null
        ? persona.phantomTargetX
        : catXNdc  // frozen — cat stays put
      : persona.aloof
        ? catXNdc
        : persona.phantomTargetX !== null
          ? persona.phantomTargetX
          : dampedCursorX.current;

    const effectiveTarget = THREE.MathUtils.clamp(effectiveTargetX * wall, -lim, lim);
    const effectiveDistance = effectiveTarget - follow.current.x;

    const isFacingRight = follow.current.facing > 0;
    const isTargetBehind = (effectiveDistance > 0 && !isFacingRight) || (effectiveDistance < 0 && isFacingRight);

    // Threshold must exceed the U-turn animation's own physical displacement
    // (1.4638 * currentScale), or the turn overshoots the cursor and the cat
    // gets stuck alternating turns in place. See docs/cat-turn-bugfixes.md #1.
    const turnThreshold = 1.4638 * currentScale + 0.2;
    const needsTurn = (effectiveDistance > turnThreshold && !isFacingRight)
      ? "R" // Target is right, cat faces left -> turn RIGHT
      : (effectiveDistance < -turnThreshold && isFacingRight)
        ? "L" // Target is left, cat faces right -> turn LEFT
        : null;

    // Ensure clips are loaded if a turn is needed
    if (needsTurn) {
      loader.ensureClip(isFacingRight ? "CAT_StandTurnToTrot180L" : "CAT_StandTurnToTrot180R", mixer);
    }
    // Pre-emptively load clips for states the personality flags as active
    if (persona.grooming) { loader.ensureClip("CAT_Grooming01", mixer); loader.ensureClip("CAT_Grooming02", mixer); loader.ensureClip("CAT_SitCleaningFace_Idle", mixer); }
    if (persona.zoomies) { loader.ensureClip("CAT_RUN_NEUTRAK_NORMAL_LOOP_FL", mixer); }
    if (persona.playing) { loader.ensureClip("CAT_StandHuntingFly_Idle", mixer); loader.ensureClip("CAT_Tail02_Idle", mixer); }
    if (persona.frotting) { loader.ensureClip("CAT_Frotting_L", mixer); loader.ensureClip("CAT_Frotting_R", mixer); }
    if (persona.perching) { loader.ensureClip("CAT_Perch_Idle", mixer); }
    if (persona.pushing) { loader.ensureClip("CAT_PushMiddleToLeft_R", mixer); }
    if (persona.scratching) { loader.ensureClip(C_SCRATCH_GENERIC, mixer); loader.ensureClip(C_SCRATCH_NECK, mixer); }
    if (persona.meowing) { loader.ensureClip("CAT_MEOW", mixer); }
    if (persona.startled) { loader.ensureClip("CAT_JumpScared", mixer); }
    // Preload sofa scratch clips when screen scratch gesture is detected
    if (persona.screenScratching) {
      loader.ensureClip(C_SCRATCH_SOFA_IN, mixer);
      loader.ensureClip(C_SCRATCH_SOFA_LOOP, mixer);
      loader.ensureClip(C_SCRATCH_SOFA_OUT, mixer);
    }



    // ── 8. State machine ──────────────────────────────────────────────────
    const desired = behaviour.current.choose({
      current: machine.current.current,
      idleFor: mouseIsHigh ? Math.min(idleFor, 5.0) : idleFor,
      distance: Math.abs(effectiveDistance),
      time,
      playing: persona.playing,
      frotting: persona.frotting,
      perching: persona.perching,
      grooming: persona.grooming,
      pushing: persona.pushing,
      scratching: persona.scratching,
      meowing: persona.meowing,
      needsTurn,
      isTargetBehind,
      sprinting: persona.sprinting,
      startled: persona.startled,
      aloof: persona.aloof,
    });

    // If the behavior has decided to start a U-turn, we lock in the direction here.
    if (desired === "turn" && machine.current.current !== "turn") {
      turnDirRef.current = isFacingRight ? "L" : "R";
      follow.current.facing = isFacingRight ? -1 : 1;
      turnCorrectedRef.current = false;
    }

    // Edge curiosity: idle → curious when near screen wall
    // Screen scratch overrides any other state when active
    const stateDesired = persona.screenScratching
      ? "screenscratch"
      : persona.edgeCurious && desired === "idle" ? "curious" : desired;

    // Determine the animation phase (in/loop/out)
    let phaseDesired: "in" | "loop" | "out" = "loop";
    if (persona.screenScratching) {
      phaseDesired = persona.screenScratchPhase;
    }

    machine.current.transition(
      stateDesired,
      time,
      phaseDesired
    );
    const state = machine.current.current;

    // ── 9. Physics ────────────────────────────────────────────────────────
    const energyScale = (persona.startled || persona.zoomies)
      ? 1.0
      : (persona.energy < 0.25 ? 0.45 : persona.energy < 0.5 ? 0.75 : 1.0);
    follow.current.setSpeedScale(energyScale);

    const physState = persona.startled ? "startled" : (persona.zoomies ? "zoomies" : state);

    const freshStartle = persona.startled && !prevStartled.current;
    if (freshStartle) follow.current.velocity = 0;
    prevStartled.current = persona.startled;

    follow.current.update(d, effectiveTarget, physState, lim);
    outer.position.x = follow.current.x;
    outer.position.y = camera.position.y - viewport.height / 2;

    if (machine.current.current === "turn") {
      turnCorrectedRef.current = false;
    }

    // ── 10. Body rotation ─────────────────────────────────────────────────
    // When turning, we lock the base rotation (leave it at the old direction) 
    // and let the animation visually rotate the body 180 degrees.
    let justFinishedTurn = false;
    if (state === "screenscratch") {
      // Rotate the cat so its front/paws face the camera screen directly (+Z)
      // When facing right (sideBase=0), rotate -PI/2 to point +X to +Z.
      // When facing left (sideBase=PI), rotate +PI/2 (to 1.5*PI) to point -X around to +Z.
      const sideBase = follow.current.facing > 0 ? 0 : Math.PI;
      screenScratchBaseRotY.current = sideBase;
      const faceScreenAngle = follow.current.facing > 0 ? -Math.PI / 2 : 1.5 * Math.PI;
      outer.rotation.y = THREE.MathUtils.lerp(outer.rotation.y, faceScreenAngle, 12 * d);
      targetRotYRef.current = faceScreenAngle; // keep targetRot in sync
    } else if (machine.current.current !== "turn") {
      // If we just finished a U-turn, snap position and rotation cleanly to match the turn exit pose.
      if (machine.current.previous === "turn" && !turnCorrectedRef.current) {
        const turnDisp = (turnDirRef.current === "L" ? 1.60 : 1.4638) * currentScale;
        const newFacing = follow.current.facing;
        const displacement = turnDisp * newFacing;

        const oldX = follow.current.x;
        const newX = oldX + displacement;
        // The lim here is slightly smaller than wall to keep the cat fully on screen
        const lim = Math.max(0.1, (viewport.width / 2) - 1.2);
        const clampedX = THREE.MathUtils.clamp(newX, -lim, lim);

        follow.current.x = clampedX;
        outer.position.x = clampedX;
        if (innerRef.current) innerRef.current.position.x = 0;
        blendOffsetRef.current = 0;

        const targetAngle = newFacing > 0 ? 0 : Math.PI;
        outer.rotation.y = targetAngle;
        targetRotYRef.current = targetAngle;

        const isLocoState = ["walk", "trot", "run", "sprint"].includes(state);
        follow.current.velocity = isLocoState ? newFacing * 2.0 : 0;

        turnCorrectedRef.current = true;
        justFinishedTurn = true;
      } else if (machine.current.previous === "screenscratch") {
        // Just exited screen scratch — snap targetRot back to the pre-scratch side-facing angle
        targetRotYRef.current = screenScratchBaseRotY.current;
      }

      // Damp rotation smoothly without slow-motion rotation drift.
      outer.rotation.y = THREE.MathUtils.lerp(outer.rotation.y, targetRotYRef.current, 14 * d);
    }

    const spd = Math.abs(follow.current.velocity);
    const isMoving = spd > 0.04;

    // ── 11. Clip selection ────────────────────────────────────────────────
    const frotClip = frotSideRef.current === "left" ? C_FROT_L : C_FROT_R;

    // Use physics momentum to override state if accelerating/decelerating rapidly
    let displayState = state;
    if (state === "walk" && spd > 2.0) displayState = "trot";
    else if (state === "trot" && spd > 4.5) displayState = "run";
    else if (state === "trot" && spd < 1.0) displayState = "walk";

    const rawClip = pickClip(
      displayState,
      machine.current.phase,
      spd,
      persona.startled,
      persona.idleVariant,
      turnDirRef.current
    );

    // ── Idle Personality Cycle ────────────────────────────────────────────
    // When the cat is standing still or sitting, cycle through rich micro-behaviors
    // (sniffing icons, swishing tail, hunting imaginary flies, stretching, scratching neck, cleaning face)
    const isIdleState = (state === "idle" || state === "sit" || state === "curious") && !isMoving;
    const idleList = state === "sit" ? IDLE_PERSONALITY_SIT_CLIPS : IDLE_PERSONALITY_STAND_CLIPS;

    if (isIdleState) {
      if (time > idleNextSwap.current) {
        idleClipIdx.current = (idleClipIdx.current + 1) % idleList.length;
        const nextClip = idleList[idleClipIdx.current % idleList.length];
        const act = actionMapRef.current.get(nextClip);
        const duration = act?.getClip().duration ?? 4.0;
        const minPlayTime = 3.5;
        const playTime = duration < minPlayTime ? Math.ceil(minPlayTime / duration) * duration : duration;
        idleNextSwap.current = time + playTime;
      }
    } else {
      idleClipIdx.current = 0;
      idleNextSwap.current = time + 4.0 + Math.random() * 2.0;
    }

    const idlePersonalityClip = isIdleState
      ? idleList[idleClipIdx.current % idleList.length]
      : null;

    // Special case: frot uses side-specific clip; idle personality enriches idle/sit
    const targetClip = state === "frot" ? frotClip
      : idlePersonalityClip ? idlePersonalityClip
        : rawClip;

    // Ensure this target clip is loaded (may be on-demand)
    const loadedClip = loader.ensureClip(targetClip, mixer);

    // Fallback: If targetClip is still loading, stay on previously playing clip or an active loaded clip
    // so we don't zero out all action weights and drop to bind pose (standing)!
    const clip = loadedClip
      ? targetClip
      : (prevClipRef.current && actionMapRef.current.has(prevClipRef.current))
        ? prevClipRef.current
        : (actionMapRef.current.has(C_STAND_IDLE) ? C_STAND_IDLE : C_SIT);

    if (loadedClip && clip !== prevClipRef.current) {
      const act = actionMapRef.current.get(clip);
      if (act) {
        const isOneShot = (TURN_CLIPS.includes(clip) ||
          clip.includes("JUMP") ||
          clip.includes("Jump") ||
          clip.includes("Groom") ||
          clip.includes("Scratch") ||
          clip.includes("MEOW")) && !clip.includes("LOOP") && !clip.includes("Idle");
        if (isOneShot) {
          act.reset();
          act.setLoop(THREE.LoopOnce, 1);
          act.clampWhenFinished = true;
          act.play();
        } else {
          const isLoco = clip.includes("WALK") || clip.includes("TROT") || clip.includes("RUN");
          const wasLoco = prevClipRef.current && (prevClipRef.current.includes("WALK") || prevClipRef.current.includes("TROT") || prevClipRef.current.includes("RUN"));

          // If we are starting locomotion from a turn or idle, reset all locomotion clips to time=0.
          // This ensures the walk cycle perfectly matches the exit pose of the U-turn.
          if (isLoco && !wasLoco) {
            actionMapRef.current.forEach((a, n) => {
              if (n.includes("WALK") || n.includes("TROT") || n.includes("RUN")) {
                a.reset();
                a.time = 0;
              }
            });
          }

          act.setLoop(THREE.LoopRepeat, Infinity);
          act.clampWhenFinished = false;
          act.play();
        }
        prevClipRef.current = clip;
      }
    }

    // ── 12. Blend weights ─────────────────────────────────────────────────
    blendOffsetRef.current = THREE.MathUtils.lerp(blendOffsetRef.current, 0, (isMoving ? 10 : 8) * d);

    const isCurrentClipTurn = TURN_CLIPS.includes(clip);
    const snapWeights = freshStartle || justFinishedTurn;

    actionMapRef.current.forEach((act, name) => {
      const tw = name === clip ? 1 : 0;

      if (snapWeights) {
        act.enabled = tw > 0;
        act.setEffectiveWeight(tw);
      } else {
        const lerpSpeed = isCurrentClipTurn ? 16 : 14;
        let newWeight = THREE.MathUtils.lerp(act.getEffectiveWeight(), tw, lerpSpeed * d);
        if (newWeight < 0.005 && tw === 0) {
          newWeight = 0;
          act.enabled = false;
        } else if (tw > 0 || newWeight > 0) {
          act.enabled = true;
        }
        act.setEffectiveWeight(newWeight);
      }

      if (isMoving && tw > 0 && CLIP_BASE_SPD[name]) {
        const naturalSpeed = CLIP_BASE_SPD[name] * scaleFactor;
        const ts = naturalSpeed > 0 ? spd / naturalSpeed : 1.0;
        act.timeScale = THREE.MathUtils.clamp(ts, 0.65, 1.35);
      } else if (tw > 0) {
        if (name === "CAT_StandTurnToTrot180L" || name === "CAT_StandTurnToTrot180R") {
          act.timeScale = 1.2;
        } else {
          act.timeScale = 1.0;
        }
      }
    });

    // ── 13. Blink timer ───────────────────────────────────────────────────
    if (time > nextBlink.current && state !== "sleep") {
      blinkUntil.current = time + 0.13;
      nextBlink.current = time + 2.8 + Math.random() * 3.6;
    }

    // Restore animated bones (spine, neck, head) to pure mixer state from previous frame
    restorePostMixerBones(rig);

    // Advance mixer with the newly assigned clip weights
    mixer.update(d);

    // ── 14. Procedural bones ──────────────────────────────────────────────
    capturePostMixerBones(rig);
    resetRigToBindPose(rig);

    // Apply procedural motion cleanly once without compounding rotations
    applyProceduralMotion({
      rig,
      state,
      time,
      lookX,
      lookY,
      blink: time < blinkUntil.current,
      talking: false,
      frotSide: frotSideRef.current,
    });

    if (innerRef.current) {
      innerRef.current.position.x = blendOffsetRef.current;
    }
  });

  return (
    <group ref={outerRef}>
      <group ref={innerRef}>
        <primitive object={cloned} />
      </group>
    </group>
  );
}

// ── CatBeacon ─────────────────────────────────────────────────────────────────
// A small glowing blob of grain in a bottom corner, like a game's "click here" hint: clicking it
// calls the cat, which sprints over and meows. It is drawn through the same grain mask as the
// background's blue amoebae (see NoiseTexture), so it looks like one of them condensing. It is NOT always there: it shows up 25 s after the page
// opens, on the side away from the cat, stays 14 s, and comes back (90 s later, at most 3 times a
// visit) only if it was ignored. Once someone has used it, it never shows again in that browser.
const BEACON_KEY = "cat_beacon_used";
const BEACON_FIRST_DELAY_MS = 25_000;
const BEACON_VISIBLE_MS = 14_000;
const BEACON_RETRY_MS = 90_000;
const BEACON_MAX_SHOWS = 3;
/** Where the cat is called to (NDC). The cat clamps this to its own screen limit. */
const BEACON_TARGET_NDC = 0.9;

function CatBeacon({ personality }: { personality: React.MutableRefObject<CatPersonality> }) {
  const [side, setSide] = useState<"left" | "right" | null>(null);
  const [popping, setPopping] = useState(false);
  const doneRef = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try {
      if (localStorage.getItem(BEACON_KEY) === "1") return;
    } catch { /* private mode: just behave as a first visit */ }

    const pending = timers.current;
    let shows = 0;
    const later = (fn: () => void, ms: number) => pending.push(window.setTimeout(fn, ms));
    const show = () => {
      if (doneRef.current) return;
      if (document.hidden) { later(show, 10_000); return; }
      shows += 1;
      setSide(personality.current.outputCatXNdc > 0 ? "left" : "right");
      later(() => {
        setSide(null);
        if (!doneRef.current && shows < BEACON_MAX_SHOWS) later(show, BEACON_RETRY_MS);
      }, BEACON_VISIBLE_MS);
    };
    later(show, BEACON_FIRST_DELAY_MS);
    return () => { pending.forEach((id) => window.clearTimeout(id)); pending.length = 0; };
  }, [personality]);

  if (!side) return null;

  const call = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    try { localStorage.setItem(BEACON_KEY, "1"); } catch { /* ignore */ }
    personality.current.callTo(side === "left" ? -BEACON_TARGET_NDC : BEACON_TARGET_NDC);
    setPopping(true);
    window.setTimeout(() => setSide(null), 600);
  };

  // The beacon's own press must not reach the cat's window-level click / drag handlers
  // (a click near the cat would startle it instead of calling it).
  const keepToSelf = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <button
      type="button"
      className={`cat-beacon cat-beacon--${side} ${popping ? "cat-beacon--pop" : ""}`}
      aria-label="Call the cat"
      title="Call the cat"
      onClick={call}
      onMouseDown={keepToSelf}
      onPointerDown={keepToSelf}
      onTouchStart={keepToSelf}
    >
      <span className="cat-beacon__halo" />
      <span className="cat-beacon__aura" />
      <span className="cat-beacon__ripple" />
      <span className="cat-beacon__disc" />
      <span className="cat-beacon__disc cat-beacon__disc--b" />
      <span className="cat-beacon__core" />
      <span className="cat-beacon__core cat-beacon__core--b" />
    </button>
  );
}

// ── BottomCatCanvas ────────────────────────────────────────────────────────────
function BottomCatCanvas() {
  const personality = useRef(new CatPersonality());
  const { cursorX, cursorY, lastMove, mouseScreenY } = useCatSensors(personality);

  const sharedRefs: SharedRefs = useMemo(() => ({
    cursorX, cursorY, lastMove, mouseScreenY, personality,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  return (
    <>
    <CatBeacon personality={personality} />
    <Canvas
      orthographic
      shadows={false}
      gl={{ antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 5.5], zoom: 54.3, near: -100, far: 200 }}
      style={{ background: "transparent", pointerEvents: "none" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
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

// ── Root export ────────────────────────────────────────────────────────────────
export default function BottomCat() {
  useEffect(() => { useGLTF.preload(GLB); }, []);
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed", bottom: 0, left: 0,
        width: "100vw", height: "240px",
        pointerEvents: "none", zIndex: 50, overflow: "visible",
      }}
    >
      <BottomCatCanvas />
    </div>
  );
}
