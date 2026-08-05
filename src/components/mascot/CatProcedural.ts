import * as THREE from "three";
import type { CatRig } from "./CatRig";
import type { CatState } from "./CatStateMachine";

export interface ProceduralInput {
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

// Only include bones that are ACTUALLY procedurally driven here.
// Bones left out are entirely owned by the AnimationMixer.
const bindPose = new WeakMap<THREE.Bone, THREE.Quaternion>();

function allRigBones(rig: CatRig): THREE.Bone[] {
  return [
    ...(rig.jaw ? [rig.jaw] : []),
    ...rig.lids,
    ...rig.ears,
  ];
}

export function resetRigToBindPose(rig: CatRig) {
  for (const bone of allRigBones(rig)) {
    let bind = bindPose.get(bone);
    if (!bind) {
      bind = bone.quaternion.clone();
      bindPose.set(bone, bind);
    }
    bone.quaternion.copy(bind);
  }
}

export function resetLocomotionBonesToBindPose(rig: CatRig) {
  const bones = [
    ...rig.spine,
    ...(rig.neck ? [rig.neck] : []),
    ...(rig.head ? [rig.head] : []),
  ];
  for (const bone of bones) {
    let bind = bindPose.get(bone);
    if (!bind) {
      bind = bone.quaternion.clone();
      bindPose.set(bone, bind);
    }
    bone.quaternion.copy(bind);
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

  // ── SPINE POSTURE ─────────────────────────────────────────────────────────
  // IMPORTANT: spine bones are NOT in allRigBones() and NOT reset each frame.
  // Any rotate() here ADDS on top of the mixer's baked pose.
  // Only use for states that don't have spine data in a baked animation.

  if (state === "sleep" || state === "groom") {
    // Visible chest swell for sleeping / grooming breath
    rig.spine.forEach((bone, i) =>
      rotate(bone, (0.13 * (i + 1) + Math.sin(time * 0.9) * 0.006 * (i + 1)) * w)
    );
  }

  if (state === "frot") {
    // Cat arches slightly toward the wall when rubbing
    const wallLean = (frotSide === "left" ? -1 : 1) * 0.06;
    rig.spine.forEach((bone) => rotate(bone, 0, wallLean * w, 0));
  }

  // ── HEAD & NECK LOOK-AT ──────────────────────────────────────────────────
  const canLook = state !== "sleep" && state !== "groom" && state !== "shake" && state !== "turn" && state !== "frot";
  if (canLook) {
    // Distribute head turn between neck and head bones.
    // lookX and lookY are -1..1.
    // In FBX/UE bone space, negative X rotation tilts the neck/head UP towards the sky,
    // while positive X rotation tilts it DOWN towards the chest/ground.
    const neckYaw = lookX * 0.22 * w;
    const headYaw = lookX * 0.40 * w;
    const neckPitch = -lookY * 0.15 * w;
    const headPitch = -lookY * 0.28 * w;

    rotate(rig.neck, neckPitch, neckYaw, 0);
    rotate(rig.head, headPitch, headYaw, 0);
  }
}
