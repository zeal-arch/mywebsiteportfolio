import * as THREE from "three";
import type { CatRig } from "./CatRig";
import type { CatState } from "./CatStateMachine";

interface ProceduralInput {
  rig: CatRig;
  state: CatState;
  time: number;
  lookX: number;   // -1..1  positive = cursor right of cat
  lookY: number;   // -1..1  positive = cursor above cat (top of screen)
  blink: boolean;
  talking: boolean;
  weight?: number;
  frotSide?: "left" | "right";
}

function rotate(bone: THREE.Bone | undefined, x = 0, y = 0, z = 0) {
  if (!bone) return;
  bone.rotateX(x);
  bone.rotateY(y);
  bone.rotateZ(z);
}

// Bind pose cache (for procedural-only bones like jaw, eyelids, ears)
const bindPose = new WeakMap<THREE.Bone, THREE.Quaternion>();

// Post-mixer pose cache (for bones animated by mixer + procedurally tweaked: neck, head, spine)
const postMixerPose = new WeakMap<THREE.Bone, THREE.Quaternion>();

function allProceduralOnlyBones(rig: CatRig): THREE.Bone[] {
  return [
    ...(rig.jaw ? [rig.jaw] : []),
    ...rig.lids,
    ...rig.ears,
  ];
}

function allAnimatableProceduralBones(rig: CatRig): THREE.Bone[] {
  return [
    ...rig.spine,
    ...(rig.neck ? [rig.neck] : []),
    ...(rig.head ? [rig.head] : []),
  ];
}

export function resetRigToBindPose(rig: CatRig) {
  for (const bone of allProceduralOnlyBones(rig)) {
    let bind = bindPose.get(bone);
    if (!bind) {
      bind = bone.quaternion.clone();
      bindPose.set(bone, bind);
    }
    bone.quaternion.copy(bind);
  }
}

/** Save the bone rotations written by AnimationMixer before procedural adjustments are applied. */
export function capturePostMixerBones(rig: CatRig) {
  for (const bone of allAnimatableProceduralBones(rig)) {
    postMixerPose.set(bone, bone.quaternion.clone());
  }
}

/** Restore the bone rotations back to the mixer's state so procedural offsets never accumulate or corrupt mixer updates. */
export function restorePostMixerBones(rig: CatRig) {
  for (const bone of allAnimatableProceduralBones(rig)) {
    const saved = postMixerPose.get(bone);
    if (saved) {
      bone.quaternion.copy(saved);
    }
  }
}

export function applyProceduralMotion(input: ProceduralInput) {
  const { rig, state, time, lookX, lookY, frotSide } = input;
  const w = input.weight ?? 1;

  // ── EYELIDS ─────────────────────────────────────────────────────────────
  const lidAngle =
    state === "sleep"    ? 0.85 :
    input.blink          ? 0.72 :
    state === "sit"      ? 0.30 :
    state === "stalk"    ? 0.18 :
    state === "pounce"   ? 0.22 :
    state === "groom"    ? 0.45 : // relaxed half-close
    state === "frot"     ? 0.35 : // bliss squint
    0;
  rig.lids.forEach((lid) => rotate(lid, lidAngle * w));

  // ── JAW CHATTER ──────────────────────────────────────────────────────────
  // Cats chatter/chirp at unreachable prey (cursor high = bird)
  const isChattering =
    (state === "curious" || state === "stalk" || state === "idle") &&
    lookY > 0.35;
  if (isChattering) {
    rotate(rig.jaw, Math.max(0, Math.sin(time * 28)) * 0.16 * w);
  } else if (input.talking || state === "meow") {
    rotate(rig.jaw, Math.max(0, Math.sin(time * 18)) * 0.30 * w);
  } else if (state === "groom") {
    // Licking motion: rhythmic jaw
    rotate(rig.jaw, Math.max(0, Math.sin(time * 8)) * 0.12 * w);
  }

  // ── EARS ──────────────────────────────────────────────────────────────────
  const earNoise    = Math.sin(time * 2.31) + Math.sin(time * 7.13) + Math.sin(time * 13.47);
  const isTwitching = earNoise > 2.1;

  rig.ears.forEach((ear, i) => {
    const side = i === 0 ? 1 : -1;

    if (state === "pounce") {
      // Locked forward hyper-focus
      rotate(ear, 0, 0, side * -0.28 * w);
    } else if (state === "run" || state === "shake") {
      // Airplane ears — flat back
      rotate(ear, 0, 0, side * 0.72 * w);
    } else if (state === "walk") {
      rotate(ear, 0, 0, side * -0.15 * w);
    } else if (state === "stalk" || state === "curious") {
      const swivel = (i === 0 ? lookX : -lookX) * 0.10;
      rotate(ear, 0, swivel * w, side * -0.22 * w);
    } else if (state === "sleep" || state === "groom") {
      // Relaxed, drooped
      rotate(ear, 0, 0, side * 0.28 * w);
    } else if (state === "frot") {
      // Ears flat against wall side
      const wallSide = (frotSide === "left" ? -1 : 1) * side;
      rotate(ear, 0, 0, wallSide * 0.45 * w);
    } else if (state === "meow") {
      // Ears forward and perked
      rotate(ear, 0, 0, side * -0.35 * w);
    } else if (state === "push") {
      // Annoyed ears: pressed back
      rotate(ear, 0, 0, side * 0.60 * w);
    } else {
      // Idle: rare twitches + sonar follow
      const sonar = -lookX * 0.06 * (i === 0 ? 1 : -1);
      const flick  = isTwitching ? Math.sin(time * 32) * 0.12 : 0;
      rotate(ear, 0, sonar * w, flick * side * w);
    }
  });

  // ── SPINE POSTURE (Breathing / Subtle Lean) ─────────────────────────────────
  if (state === "sleep" || state === "groom") {
    // Gentle rhythmic chest rise/fall — NO destructive static offsets!
    const breath = Math.sin(time * 1.5) * 0.012 * w;
    rig.spine.forEach((bone, i) => rotate(bone, breath * (i + 1), 0, 0));
  }

  if (state === "frot") {
    // Cat arches slightly toward the wall when rubbing
    const wallLean = (frotSide === "left" ? -1 : 1) * 0.04;
    rig.spine.forEach((bone) => rotate(bone, 0, wallLean * w, 0));
  }

  // ── HEAD & NECK LOOK-AT ──────────────────────────────────────────────────
  // Fast locomotion and full-body animations drive their own head gait.
  // Procedural look-at is restricted to stable/stationary or gentle walk states.
  const isFastLoco = state === "run" || state === "sprint";
  const isTurn = state === "turn";
  const canLook =
    !isFastLoco &&
    !isTurn &&
    state !== "sleep" &&
    state !== "groom" &&
    state !== "shake" &&
    state !== "frot" &&
    state !== "screenscratch" &&
    state !== "scratch";

  if (canLook) {
    // When trotting or walking, limit lookX so cat looks ahead/subtly sideways without twisting backwards
    const adjustedLookX = state === "trot"
      ? THREE.MathUtils.clamp(lookX, 0, 0.4) * 0.35
      : state === "walk"
        ? THREE.MathUtils.clamp(lookX, -0.2, 0.7) * 0.65
        : lookX;

    const adjustedLookY = (state === "trot" || state === "walk")
      ? lookY * 0.4
      : lookY;

    // Distribute head turn between neck and head bones.
    // Clamped strictly to natural feline range of motion.
    const neckYaw   = THREE.MathUtils.clamp(adjustedLookX * 0.16 * w, -0.25, 0.25);
    const headYaw   = THREE.MathUtils.clamp(adjustedLookX * 0.28 * w, -0.42, 0.42);
    const neckPitch = THREE.MathUtils.clamp(-adjustedLookY * 0.10 * w, -0.15, 0.15);
    const headPitch = THREE.MathUtils.clamp(-adjustedLookY * 0.18 * w, -0.25, 0.25);

    rotate(rig.neck, neckPitch, neckYaw, 0);
    rotate(rig.head, headPitch, headYaw, 0);
  }
}
