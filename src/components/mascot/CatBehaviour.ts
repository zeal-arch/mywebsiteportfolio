import type { CatState } from "./CatStateMachine";

interface BehaviourInput {
  current: CatState;
  stateAge: number;
  idleFor: number;
  distance: number;
  time: number;
  lookY?: number;         // positive = cursor high on screen
  activityPulse?: number; // 0..1+, how much the cursor moved this frame
}

type Mood = "lazy" | "normal" | "hyper" | "detective";

// Per-mood personality. Detective inherits hyper's alertness (near-instant
// notice, eager pounce) but trades raw sprinting for patient stalking —
// distance thresholds are pushed way up so it's almost always creeping,
// with the pounce burst providing the "sudden running fast" payoff.
const MOOD_PARAMS: Record<Mood, {
  notice: number;   // reaction delay before a resting cat starts tracking again
  run: number;      // distance threshold to sprint
  walk: number;     // distance threshold to walk
  stalk: number;    // distance threshold to creep (below this -> idle)
  strike: number;   // distance within which a pounce can be armed
  pounceIdle: number; // how still the cursor must be to arm a pounce
  catchMin: number; catchMax: number; // satisfied-pause duration range
}> = {
  lazy:      { notice: 0.55, run: 9.0, walk: 4.5, stalk: 1.2, strike: 0.9, pounceIdle: 0.9,  catchMin: 2.2, catchMax: 3.2 },
  normal:    { notice: 0.30, run: 6.5, walk: 3.0, stalk: 0.55, strike: 1.1, pounceIdle: 0.4,  catchMin: 1.0, catchMax: 1.6 },
  hyper:     { notice: 0.14, run: 3.8, walk: 1.6, stalk: 0.35, strike: 1.4, pounceIdle: 0.18, catchMin: 0.35, catchMax: 0.6 },
  detective: { notice: 0.10, run: 8.0, walk: 6.0, stalk: 6.0, strike: 2.0, pounceIdle: 0.12, catchMin: 1.2, catchMax: 1.8 },
};

export class CatBehaviour {
  private curiousUntil = 0;
  private curiousArmed = true;

  private pounceUntil = 0;
  private pounceArmed = true;
  private catchUntil = 0;

  private sitAt      = 6 + Math.random() * 4;
  private stretchAt  = this.sitAt + 5 + Math.random() * 4;
  private sleepAt    = this.stretchAt + 4 + Math.random() * 4;

  // Arousal / mood
  private arousal = 0;
  private hyperSince = 0;
  private calmSince = 0;
  private detective = false;
  private lastTime = 0;
  mood: Mood = "normal"; // exposed for debugging / future visual hooks

  // Reaction delay ("notice") — cat must visibly perk up before re-engaging
  private prevIdleFor = 0;
  private noticeUntil = 0;

  private resolveMood(): Mood {
    if (this.detective) return "detective";
    if (this.arousal > 0.55) return "hyper";
    if (this.arousal < 0.15) return "lazy";
    return "normal";
  }

  choose(input: BehaviourInput): CatState {
    const dt = Math.max(0, Math.min(0.1, input.time - this.lastTime || 0));
    this.lastTime = input.time;

    // ── Arousal: rises fast on cursor activity, decays slowly when it stops ──
    const pulse = Math.max(0, Math.min(1, input.activityPulse ?? 0));
    const rate = pulse > this.arousal ? 3.0 : 0.5;
    this.arousal += (pulse - this.arousal) * Math.min(1, dt * rate);

    // ── Detective: sustained high arousal escalates into hyperfocus ──
    if (this.arousal > 0.55) {
      if (this.hyperSince === 0) this.hyperSince = input.time;
      if (!this.detective && input.time - this.hyperSince > 4.5) this.detective = true;
      this.calmSince = 0;
    } else {
      this.hyperSince = 0;
      if (this.arousal < 0.3) {
        if (this.calmSince === 0) this.calmSince = input.time;
        if (this.detective && input.time - this.calmSince > 2.5) this.detective = false;
      } else {
        this.calmSince = 0;
      }
    }

    this.mood = this.resolveMood();
    const p = MOOD_PARAMS[this.mood];

    // Sleep/wake cycle (sleep already gets its own ~1.2s wake-pose delay below)
    if (input.current === "wake" && input.stateAge < 1.2) return "wake";
    if (input.current === "sleep" && input.idleFor < 0.2) return "wake";
    if (input.idleFor > this.sleepAt)   return "sleep";
    if (input.idleFor > this.stretchAt) return "stretch";
    if (input.idleFor > this.sitAt)     return "sit";

    // Satisfied pause right after a strike
    if (input.time < this.catchUntil) return "catch";

    // ── Reaction delay: a resting cat must notice the cursor moved again
    // before it starts tracking — never an instant snap, mood-scaled.
    const isResting = input.current === "idle" || input.current === "sit" || input.current === "curious";
    const justResumed = isResting && this.prevIdleFor > 0.6 && input.idleFor < 0.1;
    this.prevIdleFor = input.idleFor;
    if (justResumed) this.noticeUntil = input.time + p.notice;
    if (input.time < this.noticeUntil) return "curious";

    // Curious glance: only when cursor is high (bird, unreachable prey)
    // Pounce/stalk/catch removed — those baked clips use an extreme floor-hugging
    // crouch that looks distorted from the orthographic side camera.
    const cursorHigh = (input.lookY ?? 0) > 0.4;
    if (cursorHigh && input.distance < 1.5) return "curious";
    const noticeReady = input.distance < 0.9 && input.idleFor > 0.25;
    if (noticeReady && this.curiousArmed) {
      this.curiousUntil = input.time + 0.8 + Math.random() * 0.5;
      this.curiousArmed = false;
    }
    if (input.idleFor < 0.08) this.curiousArmed = true;
    if (input.time < this.curiousUntil) return "curious";

    // Locomotion — mood-scaled distance tiers (stalk removed, maps to idle)
    if (input.distance > p.run)  return "run";
    if (input.distance > p.walk) return "walk";
    return "idle";
  }
}
