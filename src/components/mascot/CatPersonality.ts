/**
 * CatPersonality.ts  (v2)
 *
 * All personality systems in one place:
 *  1. SESSION MEMORY     — visits tracked in localStorage; warmth grows over time.
 *  2. TIME-OF-DAY MOOD   — morning=lazy, afternoon=normal, evening=hyper.
 *  3. ALOOFNESS          — periodic random ignoring of the cursor.
 *  4. PHANTOM PREY       — random ghost-target dashes (looks spontaneous).
 *  5. FRUSTRATION        — cursor keeps escaping → cat gets more aggressive.
 *  6. ZOOMIES            — random full-screen sprint bursts.
 *  7. ENERGY SYSTEM      — running drains energy; resting restores it; low
 *                          energy → slower; full energy → zoomies eligible.
 *  8. CLICK STARTLE      — caller notifies us of a click; cat flees briefly.
 *  9. EDGE CURIOSITY     — cat near wall → enters curious mode.
 * 10. IDLE VARIETY       — alternates between the two idle clips.
 */

export interface PersonalityState {
  /** Override cursor X target (-1..1 NDC).  null = use real cursor. */
  phantomTargetX: number | null;
  /** Cat deliberately ignores cursor and sits. */
  aloof: boolean;
  /** Additive arousal boost (+0..+0.4). */
  arousalBoost: number;
  /** Time-of-day / session mood bias. */
  moodBias: "lazy" | "normal" | "hyper";
  /** 0-1; low = cat slows down & sits more. */
  energy: number;
  /** True while cat is in a zoomies burst. */
  zoomies: boolean;
  /** True briefly after a click-startle. */
  startled: boolean;
  /** True when near the screen edge and idle. */
  edgeCurious: boolean;
  /** Which idle clip variant to use ("a"=Idle01, "b"=Idle03). */
  idleVariant: "a" | "b";
  /** Text for speech bubble — empty string = no bubble. */
  speechText: string;
}

// ── Session memory ────────────────────────────────────────────────────────────
const STORAGE_KEY = "cat_visits";
function readVisits(): number {
  if (typeof window === "undefined") return 0;
  try { return parseInt(localStorage.getItem(STORAGE_KEY) ?? "0", 10) || 0; }
  catch { return 0; }
}
function incrementVisits(): number {
  const v = readVisits() + 1;
  try { if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, String(v)); }
  catch { /* ssr / private mode */ }
  return v;
}

// ── Time-of-day ───────────────────────────────────────────────────────────────
function hourMood(): "lazy" | "normal" | "hyper" {
  const h = new Date().getHours();
  if (h >= 6  && h < 11) return "lazy";
  if (h >= 11 && h < 17) return "normal";
  if (h >= 17 && h < 23) return "hyper";
  return "lazy"; // night
}

// ── Speech bubble pools ───────────────────────────────────────────────────────
const SPEECH: Record<string, string[]> = {
  idle:     ["...", "z z z", "mrrp", "*yawn*", "hmm"],
  curious:  ["?", "oh?", "👀", "what's that"],
  run:      ["!", "hey!", "wait!", "prey detected"],
  pounce:   ["GOTCHA", "⚡", "surprise!"],
  catch:    ["prrt ♪", "got it", "mine now", "🐾"],
  aloof:    ["whatever", "not interested", "...", "busy"],
  zoomies:  ["ZOOM", "⚡⚡", "ZOOMIES", "weeeee"],
  sleep:    ["z z z", "purr~", "zzz..."],
  sit:      ["*observes*", "👁️", "watching", "hmm"],
  startle:  ["wut?!", "🙀", "kya!", "ruuun!"],
  phantom:  ["👀!?", "what was that?", "a bug?!", "ghost!"],
};

function pick(pool: string[]): string {
  return pool[Math.floor(Math.random() * pool.length)];
}

// ── Tiny lerp (avoids importing THREE in pure-logic file) ─────────────────────
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

// ── Main class ────────────────────────────────────────────────────────────────
export class CatPersonality {
  readonly visits: number;
  readonly moodBias: "lazy" | "normal" | "hyper";

  // 1. Aloofness
  private aloof = false;
  private aloofUntil = 0;
  private nextAloofCheck: number;

  // 2. Phantom prey
  private phantomTargetX: number | null = null;
  private phantomUntil = 0;
  private nextPhantomCheck: number;

  // 3. Frustration
  private escapeCount = 0;
  private prevDistance = 0;
  private escapeDecayTimer = 0;

  // 4. Zoomies
  private zoomies = false;
  private zoomiesUntil = 0;
  private zoomiesBounces = 0;
  private zoomiesSide = 1;        // +1=right, -1=left
  private nextZoomiesCheck: number;

  // 5. Energy
  private energy = 1.0;           // 0=exhausted, 1=full

  // 6. Startle / Click Interaction
  private startled = false;
  private startledUntil = 0;
  private startleFleeDir = 1;
  private startleCooldownUntil = 0;
  private investigateTargetX: number | null = null;

  // 7. Edge curiosity
  private edgeCurious = false;
  private edgeTimer = 0;

  // 8. Idle variety
  private idleVariant: "a" | "b" = "a";
  private nextVariantSwitch: number;

  // 9. Speech bubble
  private speechText = "";
  private speechUntil = 0;
  private nextSpeechCheck: number;

  private prevState = "";
  private lastTime = 0;

  /** Outputs written each frame — polled by the UI layer. */
  outputCatXNdc  = 0;
  outputSpeechText = "";

  constructor() {
    this.visits   = incrementVisits();
    this.moodBias = hourMood();

    this.nextAloofCheck   = 12 + Math.random() * 18;
    this.nextPhantomCheck = 18 + Math.random() * 25;
    this.nextZoomiesCheck = 25 + Math.random() * 35;
    this.nextVariantSwitch = 8 + Math.random() * 12;
    this.nextSpeechCheck  = 5  + Math.random() * 10;
  }

  /** 0=stranger → 1=best friend (after 5+ visits). */
  get warmth(): number { return Math.min(1, (this.visits - 1) / 5); }

  /** Call on every click event from the BottomCatCanvas. */
  onScreenClick(clickNdcX: number, catNdcX: number) {
    const clickDist = Math.abs(clickNdcX - catNdcX);
    
    if (clickDist < 0.18) {
      // Clicked close to/on the cat -> STARTLED FLEE
      this.startled       = true;
      this.startledUntil  = this.lastTime + 0.9;
      
      // Flee away from click, but force direction away from walls if backed into a corner
      if (catNdcX < -0.65) {
        this.startleFleeDir = 1;  // Force right
      } else if (catNdcX > 0.65) {
        this.startleFleeDir = -1; // Force left
      } else {
        this.startleFleeDir = clickNdcX > catNdcX ? -1 : 1;
      }

      this.aloof          = false;
      this.phantomTargetX = null;
      this.investigateTargetX = null;
      this.startleCooldownUntil = 0;
      this.speechText     = pick(SPEECH.startle);
      this.speechUntil    = this.lastTime + 0.8;
    } else {
      // Clicked away from the cat -> INVESTIGATE
      this.investigateTargetX = clickNdcX;
      this.startled       = false;
      this.aloof          = false;
      this.phantomTargetX = null;
      this.startleCooldownUntil = 0;
      this.speechText     = "mrrp?";
      this.speechUntil    = this.lastTime + 0.8;
    }
  }

  /** Call on significant scroll (dy in pixels). */
  onScroll(dy: number) {
    // Fast scrolling boosts arousal slightly (handled via arousalBoost)
    // We also cancel aloofness — movement caught the cat's eye
    if (Math.abs(dy) > 30 && this.aloof) {
      if (Math.random() < 0.4) this.aloof = false;
    }
  }

  /**
   * Main per-frame update.
   * @param time         clock.elapsedTime
   * @param dt           capped frame delta
   * @param catState     current animation state string
   * @param distance     absolute distance to real cursor (three.js world units)
   * @param catXNdc      cat's current X in NDC (-1..1)
   * @param wallNdc      screen half-width in world units / wall (used for edge detect)
   * @param highActivity cursor moved fast this frame
   * @param scrollDy     scroll delta this frame (pixels)
   */
  update(
    time: number,
    dt: number,
    catState: string,
    distance: number,
    catXNdc: number,
    wallNdc: number,
    highActivity: boolean,
    idleFor: number,
  ): PersonalityState {
    this.lastTime = time;

    // ── Frustration ───────────────────────────────────────────────────────
    if (this.prevDistance < 0.6 && distance > 2.0) {
      this.escapeCount = Math.min(8, this.escapeCount + 1);
    }
    this.prevDistance = distance;
    this.escapeDecayTimer += dt;
    if (this.escapeDecayTimer > 8) {
      this.escapeCount = Math.max(0, this.escapeCount - 1);
      this.escapeDecayTimer = 0;
    }
    const arousalBoost = Math.min(0.4, this.escapeCount * 0.06);

    // ── Energy system ─────────────────────────────────────────────────────
    const isRunning = catState === "run" || catState === "pounce";
    const isResting = catState === "sit" || catState === "sleep" || catState === "idle" || catState === "catch";
    // Tune energy capacity so the mascot doesn't get exhausted in 10 seconds.
    // running drains in ~30 seconds, walking drains in ~100 seconds.
    const drainRate  = isRunning ? 0.035 : catState === "walk" ? 0.01 : 0;
    const recoverRate = isResting ? 0.09 : 0.03;
    this.energy = Math.max(0, Math.min(1, this.energy + (recoverRate - drainRate) * dt));

    // ── Zoomies (energy-gated) ─────────────────────────────────────────────
    if (!this.zoomies && time >= this.nextZoomiesCheck && this.energy > 0.85) {
      const chance = lerp(0.15, 0.65, this.warmth);
      if (Math.random() < chance) {
        this.zoomies       = true;
        this.zoomiesBounces = 0;
        this.zoomiesSide   = catXNdc > 0 ? -1 : 1; // run toward opposite side first
        this.zoomiesUntil  = time + 4.5;
        this.speechText    = pick(SPEECH.zoomies);
        this.speechUntil   = time + 1.5;
      }
      this.nextZoomiesCheck = time + lerp(50, 25, this.warmth) + Math.random() * 20;
    }

    let phantomFromZoomies: number | null = null;
    if (this.zoomies) {
      if (time >= this.zoomiesUntil || this.zoomiesBounces >= 4) {
        this.zoomies        = false;
        this.phantomTargetX = null;
      } else {
        phantomFromZoomies = this.zoomiesSide * 0.92;
        // Detect bounce: if cat is near the target wall, flip side
        const nearTarget = Math.abs(catXNdc - this.zoomiesSide * 0.92) < 0.15;
        if (nearTarget) {
          this.zoomiesSide = -this.zoomiesSide;
          this.zoomiesBounces++;
        }
      }
    }

    // ── Aloofness ─────────────────────────────────────────────────────────
    if (!this.aloof && !this.zoomies && time >= this.nextAloofCheck) {
      const chance = lerp(0.65, 0.10, this.warmth);
      if (Math.random() < chance) {
        this.aloof     = true;
        this.aloofUntil = time + 3 + Math.random() * 5;
      }
      this.nextAloofCheck = time + lerp(18, 38, this.warmth) + Math.random() * 12;
    }
    if (this.aloof && highActivity && Math.random() < 0.3) this.aloof = false;
    if (this.aloof && time >= this.aloofUntil) this.aloof = false;

    // ── Phantom prey (independent of zoomies) ─────────────────────────────
    if (!this.zoomies && this.phantomTargetX === null && time >= this.nextPhantomCheck) {
      // Only trigger if mouse has been relatively idle (idleFor > 3.0 seconds)
      // to avoid interrupting active cursor follow play.
      if (idleFor > 3.0) {
        const chance = lerp(0.10, 0.50, this.warmth);
        if (Math.random() < chance) {
          this.phantomTargetX = Math.random() * 2 - 1;
          this.phantomUntil   = time + 1.0 + Math.random() * 1.5;
          this.speechText     = pick(SPEECH.phantom);
          this.speechUntil    = time + 1.2;
        }
        this.nextPhantomCheck = time + lerp(38, 18, this.warmth) + Math.random() * 18;
      }
    }
    if (this.phantomTargetX !== null && (highActivity || time >= this.phantomUntil)) {
      this.phantomTargetX = null;
    }

    // ── Startle ───────────────────────────────────────────────────────────
    if (this.startled && time >= this.startledUntil) {
      this.startled = false;
      this.startleCooldownUntil = time + 1.2;
    }
    const isCautious = time < this.startleCooldownUntil;

    // ── Investigate Click ──────────────────────────────────────────────────
    if (this.investigateTargetX !== null) {
      if (highActivity) {
        this.investigateTargetX = null;
      } else {
        const nearTarget = Math.abs(catXNdc - this.investigateTargetX) < 0.12;
        if (nearTarget) {
          this.investigateTargetX = null;
          this.startleCooldownUntil = time + 1.5; // stand still and investigate
          this.speechText     = "got it?";
          this.speechUntil    = time + 1.2;
        }
      }
    }

    // ── Edge curiosity ────────────────────────────────────────────────────
    const atEdge = Math.abs(catXNdc) > 0.82 * wallNdc;
    if (atEdge && !highActivity && !this.zoomies) {
      this.edgeTimer += dt;
      this.edgeCurious = this.edgeTimer > 1.5;
    } else {
      this.edgeTimer   = 0;
      this.edgeCurious = false;
    }

    // ── Scroll awareness ─────────────────────────────────────────────────
    // (handled externally via onScroll; arousal comes from activityPulse)

    // ── Idle variety ──────────────────────────────────────────────────────
    if (time >= this.nextVariantSwitch && isResting) {
      this.idleVariant = this.idleVariant === "a" ? "b" : "a";
      this.nextVariantSwitch = time + 8 + Math.random() * 12;
    }

    // ── Speech bubbles ────────────────────────────────────────────────────
    if (time >= this.speechUntil) this.speechText = "";

    if (this.speechText === "" && time >= this.nextSpeechCheck) {
      let pool: string[] | null = null;
      if (this.zoomies)                                pool = SPEECH.zoomies;
      else if (this.aloof)                             pool = SPEECH.aloof;
      else if (catState === "pounce")                  pool = SPEECH.pounce;
      else if (catState === "catch")                   pool = SPEECH.catch;
      else if (catState === "curious")                 pool = SPEECH.curious;
      else if (catState === "run" && Math.random() < 0.4) pool = SPEECH.run;
      else if (catState === "sleep")                   pool = SPEECH.sleep;
      else if (catState === "sit" && Math.random() < 0.3) pool = SPEECH.sit;
      else if (catState === "idle" && Math.random() < 0.2) pool = SPEECH.idle;

      if (pool) {
        this.speechText  = pick(pool);
        this.speechUntil = time + 1.8 + Math.random() * 1.2;
      }
      this.nextSpeechCheck = time + 4 + Math.random() * 8;
    }

    // ── State change detection ────────────────────────────────────────────
    if (catState !== this.prevState) {
      // Immediate bubble on notable transitions
      if (catState === "pounce" && this.speechText === "") {
        this.speechText  = pick(SPEECH.pounce);
        this.speechUntil = time + 1.2;
      }
      if (catState === "catch" && this.speechText === "") {
        this.speechText  = pick(SPEECH.catch);
        this.speechUntil = time + 2.0;
      }
      this.prevState = catState;
    }

    // ── Effective phantom target ──────────────────────────────────────────
    const effectivePhantom = phantomFromZoomies !== null
      ? phantomFromZoomies
      : this.startled
        ? this.startleFleeDir * 0.95
        : this.investigateTargetX !== null
          ? this.investigateTargetX
          : isCautious
            ? catXNdc
            : this.phantomTargetX;

    // Update public properties for polling by the React layer
    this.outputCatXNdc = catXNdc;
    this.outputSpeechText = this.speechText;

    return {
      phantomTargetX: effectivePhantom,
      aloof:          this.aloof,
      arousalBoost,
      moodBias:       this.moodBias,
      energy:         this.energy,
      zoomies:        this.zoomies,
      startled:       this.startled,
      edgeCurious:    this.edgeCurious,
      idleVariant:    this.idleVariant,
      speechText:     this.speechText,
    };
  }
}
