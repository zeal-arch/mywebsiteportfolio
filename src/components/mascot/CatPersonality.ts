/**
 * CatPersonality.ts (v3 — Stray 337-animation overhaul)
 *
 * Personality systems:
 *  1.  SESSION MEMORY      — visits tracked in localStorage; warmth grows over time.
 *  2.  PERSONALITY ARCHETYPE — random persistent archetype (explorer/sleepy/playful/aloof/scaredy).
 *  3.  ALOOFNESS           — periodic random ignoring of the cursor.
 *  4.  PHANTOM PREY        — random ghost-target dashes (looks spontaneous).
 *  5.  ZOOMIES             — random full-screen sprint bursts.
 *  6.  ENERGY SYSTEM       — running drains energy; resting restores it.
 *  7.  CLICK STARTLE       — single click near cat = flee.
 *  8.  CLICK SPAM          — 5+ clicks in 2s = annoyed push/shake.
 *  9.  IDLE VARIETY        — alternates idle clips.
 * 10.  GROOMING            — long idle triggers grooming sequences.
 * 11.  KEYPRESS LOOK-DIR   — WASD/arrow hints direct cat's gaze.
 */

type CatArchetype = "explorer" | "sleepy" | "playful" | "aloof" | "scaredy";

interface PersonalityState {
  /** Override cursor X target (-1..1 NDC). null = use real cursor. */
  phantomTargetX: number | null;
  /** Cat deliberately ignores cursor and sits. */
  aloof: boolean;
  /** Additive arousal boost (+0..+0.4). */
  arousalBoost: number;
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
  /** Personality archetype for this session. */
  archetype: CatArchetype;
  /** Cat is playing with tail / reacting to cursor teasing. */
  playing: boolean;
  /** Cat is frotting at screen edge (rubbing face on wall). */
  frotting: boolean;
  /** Cat is perching on screen edge. */
  perching: boolean;
  /** Cat is sprinting (triggered by far click). */
  sprinting: boolean;
  /** Cat is in grooming mode. */
  grooming: boolean;
  /** Cat doing click-spam reaction. */
  pushing: boolean;
  /** Cat doing scratch / annoyed reaction. */
  scratching: boolean;
  /** Cat doing a full-body shake. */
  shaking: boolean;
  /** Directional look hint: "up"|"down"|"left"|"right"|null */
  lookDir: string | null;
  /** True while cat is in meow state. */
  meowing: boolean;
  /** Side the cat is frotting on: "left"|"right" */
  frotSide: "left" | "right";
  /** Cat is doing a screen-facing scratch (click-drag gesture). */
  screenScratching: boolean;
  /** Phase of the screen scratch: "in" | "loop" | "out" */
  screenScratchPhase: "in" | "loop" | "out";
  /** Current autonomous action when mouse is high. */
  autonomousAction: "wander" | "zoomies" | null;
}

// ── Session memory ─────────────────────────────────────────────────────────────
const STORAGE_KEY = "cat_visits";
const ARCHETYPE_KEY = "cat_archetype";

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

function readOrCreateArchetype(): CatArchetype {
  if (typeof window === "undefined") return "playful";
  try {
    const stored = localStorage.getItem(ARCHETYPE_KEY) as CatArchetype | null;
    if (stored) return stored;
    const archetypes: CatArchetype[] = ["explorer", "sleepy", "playful", "aloof", "scaredy"];
    const chosen = archetypes[Math.floor(Math.random() * archetypes.length)];
    localStorage.setItem(ARCHETYPE_KEY, chosen);
    return chosen;
  } catch { return "playful"; }
}

// ── Archetype-specific biases ─────────────────────────────────────────────────
const ARCHETYPE_PARAMS: Record<CatArchetype, {
  aloofBase: number;
  zoomiesChance: number;
  groomIdleThresh: number;
  sleepIdleThresh: number;
  phantomChance: number;
  startleRadius: number;
  frotChance: number;
  jumpChance: number;
}> = {
  explorer: { aloofBase: 0.05, zoomiesChance: 0.5, groomIdleThresh: 40, sleepIdleThresh: 80, phantomChance: 0.5, startleRadius: 0.12, frotChance: 0.4, jumpChance: 1.2 },
  sleepy: { aloofBase: 0.10, zoomiesChance: 0.15, groomIdleThresh: 20, sleepIdleThresh: 45, phantomChance: 0.2, startleRadius: 0.15, frotChance: 0.2, jumpChance: 0.6 },
  playful: { aloofBase: 0.05, zoomiesChance: 0.6, groomIdleThresh: 50, sleepIdleThresh: 100, phantomChance: 0.6, startleRadius: 0.10, frotChance: 0.5, jumpChance: 1.4 },
  aloof: { aloofBase: 0.45, zoomiesChance: 0.2, groomIdleThresh: 30, sleepIdleThresh: 60, phantomChance: 0.15, startleRadius: 0.08, frotChance: 0.3, jumpChance: 0.5 },
  scaredy: { aloofBase: 0.08, zoomiesChance: 0.3, groomIdleThresh: 35, sleepIdleThresh: 70, phantomChance: 0.3, startleRadius: 0.25, frotChance: 0.2, jumpChance: 0.7 },
};

// ── Main class ────────────────────────────────────────────────────────────────
export class CatPersonality {
  readonly visits: number;
  readonly archetype: CatArchetype;

  // 1. Aloofness
  private aloof = false;
  private aloofUntil = 0;
  private nextAloofCheck: number;

  // 2. Phantom prey
  private phantomTargetX: number | null = null;
  private phantomUntil = 0;
  private nextPhantomCheck: number;

  // 3. Zoomies
  private zoomies = false;
  private zoomiesUntil = 0;
  private nextZoomiesCheck: number;

  // 4. Energy
  private energy = 1.0;

  // 5. Startle / Click Interaction
  private startled = false;
  private startledUntil = 0;
  private startleFleeDir = 1;
  private startleCooldownUntil = 0;
  private investigateTargetX: number | null = null;

  // 6. Idle variety
  private idleVariant: "a" | "b" = "a";
  private nextVariantSwitch: number;

  // 7. Play reaction
  private playing = false;
  private playingUntil = 0;

  // 8. Frotting / perching at edge
  private frotting = false;
  private frottingUntil = 0;
  private frotSide: "left" | "right" = "right";
  private perching = false;
  private perchingUntil = 0;

  // 9. Grooming
  private grooming = false;
  private groomingUntil = 0;

  // 10. Click spam push
  private clickTimes: number[] = [];
  private pushing = false;
  private pushUntil = 0;

  // 11. Scratch / annoyed reaction
  private scratching = false;
  private scratchingUntil = 0;

  // 12. Shake
  private shaking = false;
  private shakeUntil = 0;

  // 13. Look direction hint
  private lookDir: string | null = null;
  private lookDirUntil = 0;

  // 14. Meow
  private meowing = false;
  private meowUntil = 0;

  // 15. Sprinting (Far click)
  private sprinting = false;
  private sprintingUntil = 0;

  // 16. Screen scratch (click-drag vertical gesture)
  private screenScratching = false;
  private screenScratchPhase: "in" | "loop" | "out" = "in";
  private screenScratchEnteredAt = 0;
  private screenScratchActiveUntil = 0;

  // 17. Autonomous wandering (when mouse is out of interactive zone)
  private autonomousAction: "wander" | "zoomies" | null = null;
  private nextAutonomousCheck = 10 + Math.random() * 10;

  private lastTime = 0;

  /** Outputs written each frame — polled by the UI layer. */
  outputCatXNdc = 0;

  constructor() {
    this.visits = incrementVisits();
    this.archetype = readOrCreateArchetype();

    const ap = ARCHETYPE_PARAMS[this.archetype];
    this.nextAloofCheck = 12 + Math.random() * 18;
    this.nextPhantomCheck = 18 + Math.random() * 25;
    this.nextZoomiesCheck = 25 + Math.random() * 35;
    this.nextVariantSwitch = 8 + Math.random() * 12;

    if (this.archetype === "sleepy") this.energy = 0.6;
    void ap;
  }

  /** 0=stranger → 1=best friend (after 5+ visits). */
  get warmth(): number { return Math.min(1, (this.visits - 1) / 5); }

  // ─────────────────────────── Event handlers ──────────────────────────────────

  /** Call on every single click event. */
  onScreenClick(clickNdcX: number, catNdcX: number, isCatZoneClick: boolean = false) {
    const ap = ARCHETYPE_PARAMS[this.archetype];
    const clickDist = Math.abs(clickNdcX - catNdcX);

    // Track click spam
    const now = this.lastTime;
    this.clickTimes.push(now);
    this.clickTimes = this.clickTimes.filter((t) => now - t < 2.0);
    if (this.clickTimes.length >= 5 && !this.pushing) {
      // Click spam detected → push reaction
      this.pushing = true;
      this.pushUntil = now + 1.5;
      this.aloof = false;
      this.startled = false;
      this.phantomTargetX = null;
      this.clickTimes = [];
      return;
    }

    if (clickDist > 0.5) {
      // Far edge click -> sprint! (chasing cursor)
      this.sprinting = true;
      this.sprintingUntil = this.lastTime + 2.0;
      this.aloof = false;
      this.startled = false;
      this.investigateTargetX = null;
    } else if (clickDist < ap.startleRadius && isCatZoneClick && this.lastTime > this.startleCooldownUntil) {
      // Click close to the cat X in the cat zone → startle flee
      this.startled = true;
      this.startledUntil = this.lastTime + 0.9;
      if (catNdcX < -0.65) {
        this.startleFleeDir = 1;
      } else if (catNdcX > 0.65) {
        this.startleFleeDir = -1;
      } else {
        this.startleFleeDir = clickNdcX > catNdcX ? -1 : 1;
      }
      this.aloof = false;
      this.phantomTargetX = null;
      this.investigateTargetX = null;
      this.startleCooldownUntil = 0;
    } else {
      // Click elsewhere in cat zone → walk over and investigate
      this.investigateTargetX = clickNdcX;
      this.startled = false;
      this.aloof = false;
      this.phantomTargetX = null;
      this.startleCooldownUntil = 0;
    }
  }

  /** Call when user middle-clicks in cat zone. */
  onScratchRequest() {
    this.scratching = true;
    this.scratchingUntil = this.lastTime + 1.8;
    this.aloof = false;
    this.startled = false;
    this.phantomTargetX = null;
  }

  /**
   * Call when user click-drags vertically near the cat.
   */
  onScreenScratch(active: boolean) {
    const now = this.lastTime;
    if (active) {
      if (!this.screenScratching) {
        this.screenScratching = true;
        this.screenScratchPhase = "in";
        this.screenScratchEnteredAt = now;
        this.startled = false;
        this.zoomies = false;
        this.pushing = false;
        this.scratching = false;
        this.grooming = false;
        this.aloof = false;
        this.phantomTargetX = null;
      }
      const age = now - this.screenScratchEnteredAt;
      if (age < 0.7) {
        this.screenScratchPhase = "in";
      } else {
        this.screenScratchPhase = "loop";
      }
      this.screenScratchActiveUntil = now + 0.35;
    } else {
      if (this.screenScratching) {
        this.screenScratchPhase = "out";
        this.screenScratchActiveUntil = now + 0.7;
      }
    }
  }

  /** Call on significant scroll (dy in pixels). */
  onScroll(dy: number) {
    if (Math.abs(dy) > 30 && this.aloof) {
      if (Math.random() < 0.4) this.aloof = false;
    }
    if (Math.abs(dy) > 200 && !this.shaking) {
      this.shaking = true;
      this.shakeUntil = this.lastTime + 0.7;
    }
  }

  /** Call on keydown. */
  onKeyPress(key: string) {
    if (["ArrowUp", "w", "W"].includes(key)) { this.lookDir = "up"; this.lookDirUntil = this.lastTime + 1.2; }
    if (["ArrowDown", "s", "S"].includes(key)) { this.lookDir = "down"; this.lookDirUntil = this.lastTime + 1.2; }
    if (["ArrowLeft", "a", "A"].includes(key)) { this.lookDir = "left"; this.lookDirUntil = this.lastTime + 1.2; }
    if (["ArrowRight", "d", "D"].includes(key)) { this.lookDir = "right"; this.lookDirUntil = this.lastTime + 1.2; }
    if (key === "m" || key === "M") {
      this.meowing = true;
      this.meowUntil = this.lastTime + 1.0;
    }
    if (key === "x" || key === "X") this.onScratchRequest();
  }

  // ─────────────────────────── Main per-frame update ────────────────────────────

  update(
    time: number,
    dt: number,
    catState: string,
    distance: number,
    catXNdc: number,
    wallNdc: number,
    highActivity: boolean,
    idleFor: number,
    mouseIsHigh: boolean = false
  ): PersonalityState {
    this.lastTime = time;
    this.outputCatXNdc = catXNdc;

    if (time > this.sprintingUntil) this.sprinting = false;

    // Auto-expire screenScratching if pointer events stop arriving
    if (this.screenScratching && time > this.screenScratchActiveUntil) {
      this.screenScratching = false;
      this.screenScratchPhase = "in";
    }

    // ── Autonomous Behavior (when mouse is high) ──
    if (mouseIsHigh) {
      if (this.autonomousAction && time > this.phantomUntil) {
        if (this.autonomousAction === "zoomies") this.zoomies = false;
        this.autonomousAction = null;
        this.phantomTargetX = null;
      }

      // Trigger a new autonomous action only when user is genuinely idle (no mouse activity for 6+ seconds)
      if (!this.autonomousAction && time > this.nextAutonomousCheck && catState === "idle" && idleFor > 6.0) {
        this.nextAutonomousCheck = time + 15 + Math.random() * 20;

        const r = Math.random();
        if (r < 0.20) {
          this.autonomousAction = "zoomies";
          this.zoomies = true;
          this.phantomTargetX = catXNdc > 0 ? -0.8 : 0.8;
          this.phantomUntil = time + 3.0;
        } else {
          this.autonomousAction = "wander";
          const side = catXNdc > 0.15 ? -1 : catXNdc < -0.15 ? 1 : (Math.random() < 0.5 ? 1 : -1);
          this.phantomTargetX = side * (0.45 + Math.random() * 0.35);
          this.phantomUntil = time + 4.5;
        }
      }
    } else {
      if (this.autonomousAction) {
        this.autonomousAction = null;
        this.zoomies = false;
        this.phantomTargetX = null;
        this.nextAutonomousCheck = time + 2;
      }
    }

    if (this.phantomTargetX !== null && !this.autonomousAction && (highActivity || time >= this.phantomUntil)) {
      this.phantomTargetX = null;
    }

    if (this.startled && time >= this.startledUntil) {
      this.startled = false;
      this.startleCooldownUntil = time + 1.2;
    }
    const isCautious = time < this.startleCooldownUntil;

    if (this.investigateTargetX !== null) {
      if (highActivity) {
        this.investigateTargetX = null;
      } else {
        const nearTarget = Math.abs(catXNdc - this.investigateTargetX) < 0.12;
        if (nearTarget) {
          this.investigateTargetX = null;
          this.startleCooldownUntil = time + 1.5;
        }
      }
    }

    // ── Effective phantom target ──
    const effectivePhantom = this.zoomies
      ? (this.phantomTargetX ?? this.startleFleeDir * 0.8)
      : this.startled
        ? this.startleFleeDir * 0.95
        : this.investigateTargetX !== null
          ? this.investigateTargetX
          : isCautious
            ? catXNdc
            : this.phantomTargetX;

    return {
      phantomTargetX: effectivePhantom,
      aloof: this.aloof,
      arousalBoost: 0,
      energy: this.energy,
      zoomies: this.zoomies,
      startled: this.startled,
      edgeCurious: false,
      idleVariant: this.idleVariant,
      archetype: this.archetype,
      playing: this.playing,
      frotting: this.frotting,
      perching: this.perching,
      grooming: this.grooming,
      pushing: this.pushing,
      scratching: this.scratching,
      shaking: this.shaking,
      lookDir: this.lookDir,
      meowing: this.meowing,
      sprinting: this.sprinting,
      frotSide: this.frotSide,
      screenScratching: this.screenScratching,
      screenScratchPhase: this.screenScratchPhase,
      autonomousAction: this.autonomousAction,
    };
  }
}
