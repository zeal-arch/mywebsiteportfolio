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
const C_STAND_BREATHE = "CAT_Stand_Idle";
const C_WALK_SLOW = "CAT_WALK_NEUTRAL_SLOW_LOOP_L";
const C_WALK_SPEEDSLOW = "CAT_WALK_NEUTRAL_SPEEDSLOW_LOOP_L";
const C_WALK_NORMAL = "CAT_WALK_NEUTRAL_SPEEDNORMAL_LOOP_L";
const C_TROT_NORMAL = "CAT_TROT_NEUTRAL_NORMAL_LOOP_R";
const C_TROT_SLOW = "CAT_TROT_NEUTRAL_SLOW_LOOP_03";
const C_RUN = "CAT_RUN_NEUTRAK_NORMAL_LOOP_FL";
export const C_SIT = "CAT_Sit_Idle";
const C_SIT2 = "CAT_Sit_Idle02";
const C_SLEEP = "CAT_SitBalled_Idle";
const C_SLEEP_LONG = "CAT_SitBalled_Idle";
const C_STAND_TO_SIT = "CAT_StandToSit_Idle";
const C_SIT_TO_STAND = "CAT_SitToStand_Idle";
const C_SLEEP_TO_STAND = "CAT_SleepToStand";
const C_WAKE_UP = "CAT_WakeUp";

// ── IDLE VARIANTS (on-demand, triggered after ~10s idle) ─────────────────────
const C_TAIL_IDLE_A = "CAT_Tail02_Idle";
const C_TAIL_IDLE_B = "CAT_Tail03_Idle";
const C_TAIL_IDLE_C = "CAT_Tail05_Idle";
const C_SIT_WATCH = "CAT_SitWatchingAround_Idle";
const C_SIT_BALLED = "CAT_SitBalled_Idle";
const C_SIT_BALLED_WATCH = "CAT_SitBalledWatchAround_Idle";
const C_INJURED_NORMAL = "CAT_InjuredToNormal";

// ── GROOMING (on-demand, triggered after ~30s idle) ──────────────────────────
const C_GROOM1 = "CAT_Grooming01";
const C_GROOM2 = "CAT_Grooming02";
const C_GROOM_IDLE = "CAT_Grooming02_Idle";
export const C_SCRATCH_NECK = "CAT_StandScratchingNeck_Idle";
const C_SCRATCH_NECK2 = "Cat_ScratchingNeck_Idle";
const C_CLEAN_FACE = "CAT_SitCleaningFace_Idle";
const C_SIT_STRETCH = "CAT_SitBalledStrechingToStand_Idle";
const C_GO_TO_SLEEP = "CAT_GoToSleep";
const C_LICK_SELF = "CAT_LICKINGBALLS"; // very occasional

// ── REACTIONS / EMOTIONS (on-demand, user-triggered) ─────────────────────────
const C_JUMP_SCARED = "CAT_JumpScared";
const C_SHAKE = "CAT_SHAKE";
const C_SHAKE_HEAD = "CAT_ShakeHead";
const C_MEOW = "CAT_MEOW";
const C_PUSH_BUTTON = "CAT_PUSHBUTTON";

// ── DIRECTIONAL LOOK (on-demand, cursor far off-screen or keyboard) ──────────
const C_LOOK_UP = "CAT_LookAtUp";
const C_LOOK_DOWN = "CAT_LookAtDown";
const C_LOOK_LEFT = "CAT_LookAtLeft";
const C_LOOK_RIGHT = "CAT_LookAtRight";

const C_WALK_SMELLING = "CAT_WalkSmelling_LOOP_R";

// ── TURN (on-demand) ─────────────────────────────────────────────────────────
const C_TURN_180_L = "CAT_StandTurnToTrot180L";
const C_TURN_180_R = "CAT_StandTurnToTrot180R";
const C_TURN_PERCH_180_L = "CAT_Uturn_Perch_ToTrot_Left";
const C_TURN_PERCH_180_R = "CAT_Uturn_Perch_ToTrot_Right";
export const TURN_CLIPS = [C_TURN_180_L, C_TURN_180_R, C_TURN_PERCH_180_L, C_TURN_PERCH_180_R];

// ── FROTTING (rubbing on wall — on-demand, edge hover) ───────────────────────
export const C_FROT_L = "CAT_Frotting_L";
export const C_FROT_R = "CAT_Frotting_R";

// ── SCRATCH SETS (3-part sequences — on-demand, edge hold) ───────────────────
const C_SCRATCH_GROUND_IN = "CAT_ScratchGround_IN";
const C_SCRATCH_GROUND_LOOP = "CAT_ScratchGround_LOOP";
const C_SCRATCH_GROUND_OUT = "CAT_ScratchGround_OUT";
export const C_SCRATCH_SOFA_IN = "CAT_ScratchSofa_IN";
export const C_SCRATCH_SOFA_LOOP = "CAT_ScratchSofa_LOOP";
export const C_SCRATCH_SOFA_OUT = "CAT_ScratchSofa_OUT";
export const C_SCRATCH_GENERIC = "CAT_SCRATCHING";

// ── PUSH / KNOCK (on-demand, click spam) ─────────────────────────────────────
const C_PUSH_LEFT_MID = "CAT_PushMiddleToLeft_R";
const C_PUSH_RIGHT_MID = "CAT_PushMiddleToRight_L";

const C_STAND_HUNTING_FLY = "CAT_StandHuntingFly_Idle";
const C_STAND_SMELL_CURIOUS = "CAT_StandSmellCurious_Idle";
const C_STAND_STRETCH = "CAT_StandStretch_Idle";

export const IDLE_PERSONALITY_STAND_CLIPS = [
  C_STAND_IDLE,
  C_STAND_SMELL_CURIOUS,
  C_TAIL_IDLE_A,
  C_STAND_HUNTING_FLY,
  C_STAND_STRETCH,
  C_TAIL_IDLE_B,
  C_SCRATCH_NECK,
] as const;

export const IDLE_PERSONALITY_SIT_CLIPS = [
  C_SIT,
  C_SIT_WATCH,
  C_CLEAN_FACE,
  C_TAIL_IDLE_C,
  C_SIT2,
] as const;

// ── PERCH (when cat reaches and lingers at screen edge) ──────────────────────
const C_PERCH_IDLE = "CAT_Perch_Idle";
const C_PERCH_TURN_L = "CAT_Perch_TurnLeft";
const C_PERCH_TURN_R = "CAT_Perch_TurnRight";
const C_PERCH_FWD_IDLE = "CAT_Perch_Forward_Idle";

// ── PRELOAD SET (fetched immediately on mount — core locomotion only: ~3.2 MB total) ──
// All other heavy idle variants, grooming, play, and reaction clips load lazily on-demand.
export const PRELOAD_CLIPS: string[] = [
  C_STAND_IDLE,
  C_SIT,
  C_WALK_NORMAL,
  C_WALK_SLOW,
  C_TROT_NORMAL,
  C_RUN,
  C_TURN_180_L,
  C_TURN_180_R,
];

/** The authoritative speed (Three.js units/s) each locomotion clip was authored at.
 *  timeScale = actualSpeed / CLIP_BASE_SPD[name] prevents foot-slide. */
export const CLIP_BASE_SPD: Record<string, number> = {
  [C_WALK_SLOW]: 0.80,
  [C_WALK_SPEEDSLOW]: 1.00,
  [C_WALK_NORMAL]: 1.30,
  [C_TROT_SLOW]: 1.80,
  [C_TROT_NORMAL]: 2.40,
  [C_RUN]: 4.20,
  [C_WALK_SMELLING]: 0.90,
};

// ── CLIP SELECTION LOGIC ──────────────────────────────────────────────────────

const ACTIVE_CLIPS: string[] = [...PRELOAD_CLIPS];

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
  if (state === "screenscratch") {
    if (phase === "in") return C_SCRATCH_SOFA_IN;
    if (phase === "out") return C_SCRATCH_SOFA_OUT;
    return C_SCRATCH_SOFA_LOOP;
  }

  // Sleep
  if (state === "sleep") {
    return C_SLEEP_LONG;
  }
  
  // Play
  if (state === "play") {
    return C_STAND_HUNTING_FLY;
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
    return C_SIT;
  }

  // Idle state (cat standing still waiting for cursor movement)
  if (state === "idle") {
    return C_STAND_IDLE;
  }

  // Default fallback
  return C_STAND_IDLE;
}
