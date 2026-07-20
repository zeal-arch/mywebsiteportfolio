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
}

function rotate(bone: THREE.Bone | undefined, x = 0, y = 0, z = 0) {
  if (!bone) return;
  bone.rotateX(x);
  bone.rotateY(y);
  bone.rotateZ(z);
}

// rotateX/Y/Z above are RELATIVE — they compose onto whatever quaternion the
// bone already has. applyProceduralMotion runs every frame with freshly
// computed target angles (not deltas), so without a reset those rotations
// stack frame-over-frame instead of representing an absolute pose.
//
// Spine bones are NOT included: they are driven by the AnimationMixer (baked
// walk/run/sit clips), so relative rotate() calls on spine are already safe.
// Resetting spine would fight the mixer and freeze the body mid-pose.
//
// Tail bones are also NOT included: the baked animation clips contain tail
// motion that looks correct out of the box. Any procedural override caused
// accumulation glitches. The mixer owns the tail entirely.
const bindPose = new WeakMap<THREE.Bone, THREE.Quaternion>();

// Only include bones that are ACTUALLY procedurally driven in applyProceduralMotion.
// Bones NOT in this list are left entirely to the AnimationMixer.
//
// neck, head, eyes are intentionally omitted: we removed procedural head-IK
// because those bones share a chain with the front-leg attachments. Including
// them here was overwriting the mixer's baked pose every frame with a stale
// frame-0 snapshot, making the head/front-body lock into a wrong angle —
// especially visible after high-speed states like zoomies.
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
      // First time: capture current orientation as the rest/bind pose.
      bind = bone.quaternion.clone();
      bindPose.set(bone, bind);
    }
    bone.quaternion.copy(bind);
  }
}

export function applyProceduralMotion(input: ProceduralInput) {
  const { rig, state, time, lookX, lookY } = input;
  const w = input.weight ?? 1;

  // ── EYELIDS ──────────────────────────────────────────────────────────────
  const lidAngle =
    state === "sleep"  ? 0.85 :
    input.blink        ? 0.72 :
    state === "sit"    ? 0.30 :
    state === "stalk"  ? 0.18 :
    state === "pounce" ? 0.22 :
    0;
  rig.lids.forEach((lid) => rotate(lid, lidAngle * w));

  // HEAD & NECK LOOK-IK is intentionally removed.
  // The model's neck bone shares its chain with the chest/shoulder attachment,
  // so any procedural neck rotation visually lifts the front legs.
  // Body language is expressed through ears, spine posture, and tail instead.

  // ── JAW CHATTER ──────────────────────────────────────────────────────────
  // Cats chatter/chirp at unreachable prey (cursor high = bird they can't reach)
  const isChattering =
    (state === "curious" || state === "stalk" || state === "idle") && lookY > 0.35;
  if (isChattering) {
    rotate(rig.jaw, Math.max(0, Math.sin(time * 28)) * 0.16 * w);
  } else if (input.talking) {
    rotate(rig.jaw, Math.max(0, Math.sin(time * 18)) * 0.22 * w);
  }

  // ── EARS ─────────────────────────────────────────────────────────────────
  // Multi-freq noise spike = rare ear flick (natural, not periodic)
  const earNoise   = Math.sin(time * 2.31) + Math.sin(time * 7.13) + Math.sin(time * 13.47);
  const isTwitching = earNoise > 2.1;

  rig.ears.forEach((ear, i) => {
    const side = i === 0 ? 1 : -1;
    if (state === "pounce") {
      rotate(ear, 0, 0, side * -0.24 * w);               // locked forward — full focus
    } else if (state === "run") {
      rotate(ear, 0, 0, side * 0.68 * w);                // airplane ears — flat back
    } else if (state === "walk") {
      rotate(ear, 0, 0, side * -0.15 * w);               // forward-pricked
    } else if (state === "stalk" || state === "curious") {
      const swivel = (i === 0 ? lookX : -lookX) * 0.10;
      rotate(ear, 0, swivel * w, side * -0.22 * w);      // sonar swivel
    } else if (state === "sleep") {
      rotate(ear, 0, 0, side * 0.28 * w);                // relaxed, drooped
    } else {
      const sonar = -lookX * 0.06 * (i === 0 ? 1 : -1);
      const flick  = isTwitching ? Math.sin(time * 32) * 0.12 : 0;
      rotate(ear, 0, sonar * w, flick * side * w);       // idle: rare flick
    }
  });

  // ── SPINE POSTURE ─────────────────────────────────────────────────────────
  // IMPORTANT: rig.spine bones are NOT in allRigBones() and are NOT reset each
  // frame — so any rotate() call here ADDS on top of the mixer's baked pose.
  // Baked animations (run, walk, stalk, pounce, sit, stretch, curious) already
  // contain the correct spine posture. Adding procedural rotations on top causes
  // the whole body to over-tilt, dragging the head and front legs with it.
  //
  // We only touch spine for:
  //   • sleep — visible chest swell to read as breathing while sleeping

  // ── SLEEP CHEST SWELL ────────────────────────────────────────────────────
  if (state === "sleep") {
    rig.spine.forEach((bone, i) =>
      rotate(bone, (0.13 * (i + 1) + Math.sin(time * 0.9) * 0.006 * (i + 1)) * w)
    );
  }
}
