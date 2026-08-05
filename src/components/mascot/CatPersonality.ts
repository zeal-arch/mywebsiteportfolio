/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * CatPersonality.ts  (v3 — Stray 337-animation overhaul)
 *
 * All personality systems in one place:
 *  1.  SESSION MEMORY      — visits tracked in localStorage; warmth grows over time.
 *  2.  PERSONALITY ARCHETYPE — random persistent archetype (explorer/sleepy/playful/aloof/scaredy).
 *  3.  TIME-OF-DAY MOOD    — morning=lazy, afternoon=normal, evening=hyper.
 *  4.  ALOOFNESS           — periodic random ignoring of the cursor.
 *  5.  PHANTOM PREY        — random ghost-target dashes (looks spontaneous).
 *  6.  FRUSTRATION         — cursor keeps escaping → cat gets more aggressive.
 *  7.  ZOOMIES             — random full-screen sprint bursts.
 *  8.  ENERGY SYSTEM       — running drains energy; resting restores it.
 *  9.  CLICK STARTLE       — single click near cat = flee.
 * 10.  DOUBLE-CLICK JUMP   — double-click = parametric jump to cursor.
 * 11.  RIGHT-CLICK POUNCE  — context-menu event = pounce dash.
 * 12.  CLICK SPAM          — 5+ clicks in 2s = annoyed push/shake.
 * 13.  MOUSE HOLD          — cursor held still 3s+ near cat = hunting fly.
 * 14.  EDGE CURIOSITY      — cat near wall → frotting / perching.
 * 15.  SCROLL AWARENESS    — fast scroll = shake awake.
 * 16.  IDLE VARIETY        — alternates idle clips.
 * 17.  GROOMING            — long idle triggers grooming sequences.
 * 18.  SPEECH BUBBLES      — state-contextual cat dialogue.
 * 19.  KEYPRESS LOOK-DIR   — WASD/arrow hints direct cat's gaze.
 */

export type CatArchetype = "explorer" | "sleepy" | "playful" | "aloof" | "scaredy";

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
  /** Personality archetype for this session. */
  archetype: CatArchetype;
  /** Cat is playing with tail / reacting to cursor teasing. */
  playing: boolean;
  /** Cat is frotting at screen edge (rubbing face on wall). */
  frotting: boolean;
  /** Cat is perching on screen edge. */
  perching: boolean;
  /** Cat is sprinting (triggered by right click). */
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

// ── Time-of-day ───────────────────────────────────────────────────────────────
function hourMood(): "lazy" | "normal" | "hyper" {
  const h = new Date().getHours();
  if (h >= 6 && h < 11) return "lazy";
  if (h >= 11 && h < 17) return "normal";
  if (h >= 17 && h < 23) return "hyper";
  return "lazy"; // night
}

// ── Speech bubble pools ───────────────────────────────────────────────────────
const SPEECH: Record<string, string[]> = {
  idle: ["...", "z z z", "mrrp", "*yawn*", "hmm", "..."],
  curious: ["?", "oh?", "👀", "what's that", "sniff sniff"],
  run: ["!", "hey!", "wait!", "prey detected", "gotta go"],
  pounce: ["GOTCHA", "⚡", "surprise!", "hah!"],
  catch: ["prrt ♪", "got it", "mine now", "🐾", "mrrp~"],
  aloof: ["whatever", "not interested", "...", "busy", "go away"],
  zoomies: ["ZOOM", "⚡⚡", "ZOOMIES", "weeeee", "YEET"],
  sleep: ["z z z", "purr~", "zzz...", "mmmrr"],
  sit: ["*observes*", "👁️", "watching", "hmm", "*judges you*"],
  startle: ["wut?!", "🙀", "kya!", "ruuun!", "!!"],
  phantom: ["👀!?", "what was that?", "a bug?!", "ghost!", "did u see that"],
  groom: ["*lick*", "lookin good", "grooming time", "*baths*"],
  play: ["got it?", "catch catch", "mine", "pounce?", "*tail swish*"],
  hunting: ["🪰", "a fly?!", "i see you", "gotcha", "*intense stare*"],
  frot: ["mrrr~", "🤭", "*head rubs*", "wall buddy"],
  push: ["nope", "off you go", "excuse me", "get out", "byeeee"],
  jump: ["wheee!", "🚀", "YOLO", "geronimo!"],
  meow: ["MEOW", "MRRROW", "prrp", "mew", "MIAOU"],
  shake: ["*shakes*", "brr!", "wet cat", "BRRR"],
  scratch: ["*scratch scratch*", "🐾🐾", "must scratch", "ahhh"],
  perch: ["*perches*", "king of the bar", "look at me", "🦁"],
};

function pick(pool: string[]): string {
  return pool[Math.floor(Math.random() * pool.length)];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

// ── Archetype-specific biases ─────────────────────────────────────────────────
const ARCHETYPE_PARAMS: Record<CatArchetype, {
  aloofBase: number;   // base chance to go aloof each check
  zoomiesChance: number;
  groomIdleThresh: number;  // seconds before grooming
  sleepIdleThresh: number;  // seconds before sleeping
  phantomChance: number;
  startleRadius: number;    // NDC radius that triggers startle
  frotChance: number;       // chance of frotting at edge vs perching
  jumpChance: number;       // eagerness to jump (multiplier on double-click)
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
  readonly moodBias: "lazy" | "normal" | "hyper";
  readonly archetype: CatArchetype;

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
  private zoomiesSide = 1;
  private nextZoomiesCheck: number;

  // 5. Energy
  private energy = 1.0;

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



  // 12. Play reaction
  private playing = false;
  private playingUntil = 0;
  private nextPlayAt = 0;

  // 13. Frotting / perching at edge
  private frotting = false;
  private frottingUntil = 0;
  private frotSide: "left" | "right" = "right";
  private perching = false;
  private perchingUntil = 0;

  // 14. Grooming
  private grooming = false;
  private groomingUntil = 0;

  // 15. Click spam push
  private clicking = false;
  private clickTimes: number[] = [];
  private pushing = false;
  private pushUntil = 0;

  // 16. Scratch / annoyed reaction
  private scratching = false;
  private scratchingUntil = 0;

  // 17. Shake
  private shaking = false;
  private shakeUntil = 0;

  // 18. Look direction hint
  private lookDir: string | null = null;
  private lookDirUntil = 0;

  // 19. Meow
  private meowing = false;
  private meowUntil = 0;

  // 20. Sprinting (Right click)
  private sprinting = false;
  private sprintingUntil = 0;

  // 21. Screen scratch (click-drag vertical gesture)
  private screenScratching = false;
  private screenScratchPhase: "in" | "loop" | "out" = "in";
  private screenScratchEnteredAt = 0;
  private screenScratchActiveUntil = 0; // auto-expire if pointer events are missed

  // 22. Autonomous wandering (when mouse is out of interactive zone)
  private autonomousAction: "wander" | "zoomies" | null = null;
  private nextAutonomousCheck = 10 + Math.random() * 10;

  private prevState = "";
  private lastTime = 0;

  /** Outputs written each frame — polled by the UI layer. */
  outputCatXNdc = 0;
  outputSpeechText = "";

  constructor() {
    this.visits = incrementVisits();
    this.moodBias = hourMood();
    this.archetype = readOrCreateArchetype();

    const ap = ARCHETYPE_PARAMS[this.archetype];
    this.nextAloofCheck = 12 + Math.random() * 18;
    this.nextPhantomCheck = 18 + Math.random() * 25;
    this.nextZoomiesCheck = 25 + Math.random() * 35;
    this.nextVariantSwitch = 8 + Math.random() * 12;
    this.nextSpeechCheck = 5 + Math.random() * 10;
    // Sleepy cats start with less energy
    if (this.archetype === "sleepy") this.energy = 0.6;
    void ap; // used in update()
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
      this.speechText = pick(SPEECH.push);
      this.speechUntil = now + 1.5;
      this.clickTimes = [];
      return;
    }

    if (clickDist > 0.5) {
      // Far edge click -> sprint! (chasing the mouse cursor)
      this.sprinting = true;
      this.sprintingUntil = this.lastTime + 2.0;

      this.aloof = false;
      this.startled = false;
      this.investigateTargetX = null;
      this.speechText = pick(SPEECH.zoomies);
      this.speechUntil = this.lastTime + 1.5;
    } else if (clickDist < ap.startleRadius && isCatZoneClick && this.lastTime > this.startleCooldownUntil) {
      // Click close to the cat X anywhere in the cat zone → startle flee!
      // This triggers reliably when you click directly below the cat.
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
      this.speechText = pick(SPEECH.startle);
      this.speechUntil = this.lastTime + 0.8;
    } else {
      // Click elsewhere in cat zone → walk over and investigate
      this.investigateTargetX = clickNdcX;
      this.startled = false;
      this.aloof = false;
      this.phantomTargetX = null;
      this.startleCooldownUntil = 0;
      this.speechText = "mrrp?";
      this.speechUntil = this.lastTime + 0.8;
    }
  }

  /** Call when the user deliberately pokes the cat zone with middle click / shortcut. */
  onScratchRequest() {
    this.scratching = true;
    this.scratchingUntil = this.lastTime + 1.8;
    this.aloof = false;
    this.startled = false;
    this.phantomTargetX = null;
    this.speechText = pick(SPEECH.scratch);
    this.speechUntil = this.lastTime + 1.5;
  }

  /**
   * Call when the user click-drags vertically near the cat (the "screen scratch" gesture).
   * @param active  true while drag is in progress, false on pointer-up/cancel
   */
  onScreenScratch(active: boolean) {
    const now = this.lastTime;
    if (active) {
      if (!this.screenScratching) {
        // Enter: clear conflicting states, start IN phase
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
      // Advance phase: IN for first 0.7s, LOOP after that
      const age = now - this.screenScratchEnteredAt;
      if (age < 0.7) {
        this.screenScratchPhase = "in";
      } else {
        this.screenScratchPhase = "loop";
      }
      // Keep refreshing the auto-expiry timer while drag is active
      this.screenScratchActiveUntil = now + 0.35; // expires 350ms after last update
    } else {
      // Pointer released → play OUT phase briefly then stop
      if (this.screenScratching) {
        this.screenScratchPhase = "out";
        this.screenScratchActiveUntil = now + 0.7; // give OUT clip ~0.7s to finish
      }
    }
  }

  /** Call on significant scroll (dy in pixels). */
  onScroll(dy: number) {
    if (Math.abs(dy) > 30 && this.aloof) {
      if (Math.random() < 0.4) this.aloof = false;
    }
    // Very fast scroll = shake
    if (Math.abs(dy) > 200 && !this.shaking) {
      this.shaking = true;
      this.shakeUntil = this.lastTime + 0.7;
      this.speechText = pick(SPEECH.shake);
      this.speechUntil = this.lastTime + 0.7;
    }
  }

  /** Call on keydown (key = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "m" etc.). */
  onKeyPress(key: string) {
    if (["ArrowUp", "w", "W"].includes(key)) { this.lookDir = "up"; this.lookDirUntil = this.lastTime + 1.2; }
    if (["ArrowDown", "s", "S"].includes(key)) { this.lookDir = "down"; this.lookDirUntil = this.lastTime + 1.2; }
    if (["ArrowLeft", "a", "A"].includes(key)) { this.lookDir = "left"; this.lookDirUntil = this.lastTime + 1.2; }
    if (["ArrowRight", "d", "D"].includes(key)) { this.lookDir = "right"; this.lookDirUntil = this.lastTime + 1.2; }
    if (key === "m" || key === "M") {
      // Press M to make the cat meow
      this.meowing = true;
      this.meowUntil = this.lastTime + 1.0;
      this.speechText = pick(SPEECH.meow);
      this.speechUntil = this.lastTime + 1.2;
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
    this.outputSpeechText = "";

    if (time > this.sprintingUntil) this.sprinting = false;

    // Auto-expire screenScratching if pointer events stop arriving
    if (this.screenScratching && time > this.screenScratchActiveUntil) {
      this.screenScratching = false;
      this.screenScratchPhase = "in";
    }

    // ── 22. Autonomous Behavior (when mouse is high) ──
    if (mouseIsHigh) {
      // Clear autonomous states if they expire
      if (this.autonomousAction && time > this.phantomUntil) {
        if (this.autonomousAction === "zoomies") this.zoomies = false;
        this.autonomousAction = null;
        this.phantomTargetX = null;
      }



      // Trigger a new autonomous action
      if (!this.autonomousAction && time > this.nextAutonomousCheck && catState === "idle") {
        this.nextAutonomousCheck = time + 5 + Math.random() * 10;

        // 20% zoomies, 80% wander
        const r = Math.random();
        if (r < 0.20) {
          this.autonomousAction = "zoomies";
          this.zoomies = true;
          this.phantomTargetX = catXNdc > 0 ? -0.8 : 0.8;
          this.phantomUntil = time + 3.0;
        } else {
          this.autonomousAction = "wander";
          this.phantomTargetX = -0.7 + Math.random() * 1.4;
          this.phantomUntil = time + 4.0;
        }
      }
    } else {
      // Mouse is low — interrupt any autonomous behavior!
      if (this.autonomousAction) {
        this.autonomousAction = null;
        this.zoomies = false;
        this.phantomTargetX = null;
        this.nextAutonomousCheck = time + 2; // slight delay before checking again if mouse goes high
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
          this.speechText = "got it?";
          this.speechUntil = time + 1.2;
        }
      }
    }

    // ── Effective phantom target ──
    const effectivePhantom = this.zoomies
      ? (this.startleFleeDir * 0.8) // zoomies just picks a side to run to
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
      arousalBoost: 0, // Not used right now
      moodBias: this.moodBias,
      energy: this.energy,
      zoomies: this.zoomies,
      startled: this.startled,
      edgeCurious: false, // Not used right now
      idleVariant: this.idleVariant,
      speechText: this.speechText,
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
