/* eslint-disable @typescript-eslint/no-unused-vars */
// CatClips.ts — Animation clip filename constants for the Stray cat model.
//
// Architecture: the model GLB ships with NO embedded animations. Each clip is
// a separate file in /public/cat/animations/<NAME>.glb, loaded on-demand by
// useCatAnimationLoader when the state machine first requests that state.
//
// Naming convention: the file stem (without .glb) is used as the clip name
// and matches the internal AnimationClip.name after loading.



// ── LOCOMOTION (preloaded on mount — small files, always needed) ─────────────
export const C_STAND_IDLE = "CAT_Stand_Idle";
export const C_STAND_BREATHE = "CAT_Stand_Idle";
export const C_WALK_SLOW = "CAT_WALK_NEUTRAL_SLOW_LOOP_L";
export const C_WALK_SPEEDSLOW = "CAT_WALK_NEUTRAL_SPEEDSLOW_LOOP_L";
export const C_WALK_NORMAL = "CAT_WALK_NEUTRAL_SPEEDNORMAL_LOOP_L";
export const C_TROT_NORMAL = "CAT_TROT_NEUTRAL_NORMAL_LOOP_R";
export const C_TROT_SLOW = "CAT_TROT_NEUTRAL_SLOW_LOOP_03";
export const C_RUN = "CAT_RUN_NEUTRAK_NORMAL_LOOP_FL";
export const C_SIT = "CAT_Sit_Idle";
export const C_SIT2 = "CAT_Sit_Idle02";
export const C_SLEEP = "CAT_SitBalled_Idle";
export const C_SLEEP_LONG = "CAT_SitBalled_Idle";
export const C_STAND_TO_SIT = "CAT_StandToSit_Idle";
export const C_SIT_TO_STAND = "CAT_SitToStand_Idle";
export const C_SLEEP_TO_STAND = "CAT_SleepToStand";
export const C_WAKE_UP = "CAT_WakeUp";

// ── IDLE VARIANTS (on-demand, triggered after ~10s idle) ─────────────────────
export const C_TAIL_IDLE_A = "CAT_Tail02_Idle";
export const C_TAIL_IDLE_B = "CAT_Tail03_Idle";
export const C_TAIL_IDLE_C = "CAT_Tail05_Idle";
export const C_SIT_WATCH = "CAT_SitWatchingAround_Idle";
export const C_SIT_BALLED = "CAT_SitBalled_Idle";
export const C_SIT_BALLED_WATCH = "CAT_SitBalledWatchAround_Idle";
export const C_INJURED_NORMAL = "CAT_InjuredToNormal";

// ── GROOMING (on-demand, triggered after ~30s idle) ──────────────────────────
export const C_GROOM1 = "CAT_Grooming01";
export const C_GROOM2 = "CAT_Grooming02";
export const C_GROOM_IDLE = "CAT_Grooming02_Idle";
export const C_SCRATCH_NECK = "CAT_StandScratchingNeck_Idle";
export const C_SCRATCH_NECK2 = "Cat_ScratchingNeck_Idle";
export const C_CLEAN_FACE = "CAT_SitCleaningFace_Idle";
export const C_SIT_STRETCH = "CAT_SitBalledStrechingToStand_Idle";
export const C_GO_TO_SLEEP = "CAT_GoToSleep";
export const C_LICK_SELF = "CAT_LICKINGBALLS"; // very occasional

// ── REACTIONS / EMOTIONS (on-demand, user-triggered) ─────────────────────────
export const C_JUMP_SCARED = "CAT_JumpScared";
export const C_SHAKE = "CAT_SHAKE";
export const C_SHAKE_HEAD = "CAT_ShakeHead";
export const C_MEOW = "CAT_MEOW";
export const C_PUSH_BUTTON = "CAT_PUSHBUTTON";

// ── DIRECTIONAL LOOK (on-demand, cursor far off-screen or keyboard) ──────────
export const C_LOOK_UP = "CAT_LookAtUp";
export const C_LOOK_DOWN = "CAT_LookAtDown";
export const C_LOOK_LEFT = "CAT_LookAtLeft";
export const C_LOOK_RIGHT = "CAT_LookAtRight";

export const C_WALK_SMELLING = "CAT_WalkSmelling_LOOP_R";

// ── TURN (on-demand) ─────────────────────────────────────────────────────────
export const C_TURN_180_L = "CAT_StandTurnToTrot180L";
export const C_TURN_180_R = "CAT_StandTurnToTrot180R";
export const C_TURN_PERCH_180_L = "CAT_Uturn_Perch_ToTrot_Left";
export const C_TURN_PERCH_180_R = "CAT_Uturn_Perch_ToTrot_Right";
export const TURN_CLIPS = [C_TURN_180_L, C_TURN_180_R, C_TURN_PERCH_180_L, C_TURN_PERCH_180_R];

// ── FROTTING (rubbing on wall — on-demand, edge hover) ───────────────────────
export const C_FROT_L = "CAT_Frotting_L";
export const C_FROT_R = "CAT_Frotting_R";

// ── SCRATCH SETS (3-part sequences — on-demand, edge hold) ───────────────────
export const C_SCRATCH_GROUND_IN = "CAT_ScratchGround_IN";
export const C_SCRATCH_GROUND_LOOP = "CAT_ScratchGround_LOOP";
export const C_SCRATCH_GROUND_OUT = "CAT_ScratchGround_OUT";
export const C_SCRATCH_SOFA_IN = "CAT_ScratchSofa_IN";
export const C_SCRATCH_SOFA_LOOP = "CAT_ScratchSofa_LOOP";
export const C_SCRATCH_SOFA_OUT = "CAT_ScratchSofa_OUT";
export const C_SCRATCH_GENERIC = "CAT_SCRATCHING";

// ── PUSH / KNOCK (on-demand, click spam) ─────────────────────────────────────
export const C_PUSH_LEFT_MID = "CAT_PushMiddleToLeft_R";
export const C_PUSH_RIGHT_MID = "CAT_PushMiddleToRight_L";

// ── PLAYING WITH TAIL (on-demand, random idle) ────────────────────────────────
export const C_PLAY_TAIL1 = "CAT_PlayingWithTail01";
export const C_PLAY_TAIL2 = "CAT_PlayingWithTail02";
export const C_PLAY_TAIL2_IDLE = "CAT_PlayingWithTail02_Idle";

export const PLAY_ABOVE_STAND_CLIPS = [
  C_PLAY_TAIL1,
  C_PLAY_TAIL2,
] as const;

export const PLAY_ABOVE_SIT_CLIPS = [
  C_PLAY_TAIL2_IDLE,
  C_CLEAN_FACE,
] as const;

// ── PERCH (when cat reaches and lingers at screen edge) ──────────────────────
export const C_PERCH_IDLE = "CAT_Perch_Idle";
export const C_PERCH_TURN_L = "CAT_Perch_TurnLeft";
export const C_PERCH_TURN_R = "CAT_Perch_TurnRight";
export const C_PERCH_FWD_IDLE = "CAT_Perch_Forward_Idle";

// ── PRELOAD SET (fetched immediately on mount — all locomotion + transitions) ──
export const PRELOAD_CLIPS: string[] = [
  C_STAND_IDLE,
  C_SIT_BALLED,
  C_TAIL_IDLE_A,
  C_PLAY_TAIL2_IDLE,
  ...PLAY_ABOVE_STAND_CLIPS,
  ...PLAY_ABOVE_SIT_CLIPS,
  C_WALK_SLOW,
  C_WALK_SPEEDSLOW,
  C_WALK_NORMAL,
  C_TROT_NORMAL,
  C_TROT_SLOW,
  C_RUN,
  C_SIT,
  C_SIT2,
  C_SLEEP,
  C_STAND_TO_SIT,
  C_SIT_TO_STAND,
  C_SLEEP_TO_STAND,
  C_WAKE_UP,
  C_JUMP_SCARED,  // small, needed for any startled response
  C_TURN_180_L,   // Preload U-turns to avoid visual pops/T-pose when turning for the first time
  C_TURN_180_R,
  C_TURN_PERCH_180_L,
  C_TURN_PERCH_180_R,
];

/** The authoritative speed (Three.js units/s) each locomotion clip was authored at.
 *  timeScale = actualSpeed / CLIP_BASE_SPD[name] prevents foot-slide. */
export const CLIP_BASE_SPD: Record<string, number> = {
  [C_WALK_SLOW]: 0.55,
  [C_WALK_SPEEDSLOW]: 0.80,
  [C_WALK_NORMAL]: 1.40,
  [C_TROT_SLOW]: 2.20,
  [C_TROT_NORMAL]: 3.00,
  [C_RUN]: 6.20,
  [C_WALK_SMELLING]: 0.70,
};

// ── CLIP SELECTION LOGIC ──────────────────────────────────────────────────────

/** All currently active clips the frame loop needs to manage weights for.
 *  This list is dynamic — it grows as the loader fetches clips. We export a
 *  mutable array that useCatAnimationLoader appends to as it resolves clips. */
export const ACTIVE_CLIPS: string[] = [...PRELOAD_CLIPS];

/** Register a newly loaded clip name so the frame loop manages its weight. */
export function registerClip(name: string) {
  if (!ACTIVE_CLIPS.includes(name)) ACTIVE_CLIPS.push(name);
}

/**
 * Pick the single best clip name to blend to weight=1 this frame.
 * Pure function — no side-effects, no Three.js dependency.
 *
 * @param state      current CatState
 * @param phase      current ClipPhase (for 3-part sequences)
 * @param spd        actual movement speed (Three.js units/s)
 * @param zoomies    zoomies burst active
 * @param startled   startle-flee active
 * @param energy     0-1 energy level
 * @param idleVariant  "a"|"b" idle variety switch
 * @param jumpClip   active parametric jump clip (or null)
 * @param lookDir    "up"|"down"|"left"|"right"|null
 * @param archetype  personality archetype
 */
export function pickClip(
  state: string,
  phase: "in" | "loop" | "out",
  spd: number,
  zoomies: boolean,
  startled: boolean,
  energy: number,
  idleVariant: "a" | "b" = "a",
  lookDir: string | null = null,
  turnDir: "L" | "R" = "L"
): string {
  // Turn
  if (state === "turn") {
    return turnDir === "L" ? C_TURN_180_L : C_TURN_180_R;
  }

  // Locomotion
  if (state === "run" || state === "sprint") {
    return C_RUN;
  }
  if (state === "trot") {
    return C_TROT_NORMAL;
  }
  if (state === "walk") {
    if (spd < 0.8) return C_WALK_SLOW;
    return C_WALK_NORMAL;
  }

  // Frot (Rubbing on wall)
  if (state === "frot") {
    return turnDir === "L" ? C_FROT_L : C_FROT_R;
  }

  // Groom
  if (state === "groom") {
    return idleVariant === "b" ? C_GROOM2 : C_GROOM1;
  }

  // Scratch
  if (state === "scratch") {
    if (phase === "in") return C_SCRATCH_GROUND_IN;
    if (phase === "out") return C_SCRATCH_GROUND_OUT;
    return C_SCRATCH_GROUND_LOOP;
  }

  // Push
  if (state === "push") {
    return idleVariant === "b" ? C_PUSH_RIGHT_MID : C_PUSH_LEFT_MID;
  }

  // Screen scratch (cat faces viewer, uses ScratchSofa sequence)

  // Sleep
  if (state === "sleep") {
    return C_SLEEP_LONG;
  }
  
  // Play
  if (state === "play") {
    return C_PLAY_TAIL1;
  }

  if (state === "playtail") {
    return C_TAIL_IDLE_A; // Sitting tail wag animation — keeps cat sitting peacefully without standing up
  }

  // Startled / Jump Scared
  if (startled) {
    return C_JUMP_SCARED;
  }
  
  if (state === "meow") {
    return C_MEOW;
  }

  if (state === "sit") {
    return C_SIT_BALLED;
  }

  // Idle state (cat standing still waiting for cursor movement)
  if (state === "idle") {
    return C_STAND_IDLE;
  }

  // Default fallback
  return C_STAND_IDLE;
}
