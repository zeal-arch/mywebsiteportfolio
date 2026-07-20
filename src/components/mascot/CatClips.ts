// CatClips.ts — Animation clip name constants, speed map, and clip-selection logic.
//
// Kept separate so WalkingCat.tsx doesn't need to know animation authoring details,
// and so clip selection can be unit-tested independently of React / Three.js.

// ── Clip names ────────────────────────────────────────────────────────────────
export const C_IDLE  = "SKM_Cat|AA_SKM_Cat|Cat_Ilde01";
// C_IDLE2 (Cat_Idle03) intentionally not used — it has a head-down crouching
// pose that distorts the front legs when viewed from the 2D orthographic side camera.
export const C_SLOW  = "SKM_Cat|SKM_Cat|Cat_WalkSlow";
export const C_RUN   = "SKM_Cat|SKM_Cat|Cat_Run";
export const C_SIT   = "SKM_Cat|SKM_Cat|Cat_Sit";
export const C_DASH  = "SKM_Cat|SKM_Cat|Cat_Dash";
// These may not be present in the GLB — useAnimations returns null safely.
export const C_WALK  = "SKM_Cat|SKM_Cat|Cat_Walk";
export const C_TROT  = "SKM_Cat|SKM_Cat|Cat_Trot";

export const ALL_CLIPS = [C_IDLE, C_SLOW, C_WALK, C_TROT, C_RUN, C_SIT, C_DASH] as const;

/** The physical locomotion speed (Three.js units/s) each clip was authored at.
 *  Dividing actual speed by this value gives the correct timeScale so feet
 *  don't slide or look like they're dragging a block. */
export const CLIP_BASE_SPD: Record<string, number> = {
  [C_SLOW]: 0.8,
  [C_WALK]: 1.5,
  [C_TROT]: 3.0,
  [C_RUN]:  6.2,
  [C_DASH]: 5.5,
};

/** Pick the single best clip to blend-to-weight-1 for the current frame.
 *  Pure function — no side-effects, no Three.js dependency. */
export function pickClip(
  state: string,
  spd: number,
  zoomies: boolean,
  startled: boolean,
  energy: number,
): string {
  // Startle: explosive run (or alert sit if momentarily blocked at a wall)
  if (startled) {
    return spd < 0.15 ? C_SIT : C_RUN;
  }

  // Pounce: explosive dash burst
  if (state === "pounce") return C_DASH;

  // Locomotion — fall back gracefully if walk/trot clips don't exist in GLB
  if (state === "walk" || state === "run") {
    if (energy < 0.25) return C_SLOW; // exhausted cat shuffles
    if (spd < 1.5)     return C_SLOW;
    if (spd < 3.5)     return C_WALK;
    if (spd < 5.0)     return C_TROT;
    return C_RUN;
  }

  if (zoomies)                                              return C_RUN;
  if (state === "sit" || state === "curious" || state === "catch") return C_SIT;
  // C_IDLE2 (Cat_Idle03) removed: it has a head-down crouching pose that
  // distorts the front legs when viewed from the 2D side camera.
  // All non-locomotion states fall back to the clean C_IDLE clip.
  return C_IDLE;
}
