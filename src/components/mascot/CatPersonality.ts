/**
 * CatPersonality.ts (v3 — Stray 337-animation overhaul)
 *
 * Personality systems:
 *  2.  PERSONALITY ARCHETYPE — random persistent archetype (explorer/sleepy/playful/aloof/scaredy).
 *  3.  ALOOFNESS           — periodic random ignoring of the cursor.
 *  4.  PHANTOM PREY        — random ghost-target dashes (looks spontaneous).
 *  5.  ZOOMIES             — random full-screen sprint bursts.
 *  6.  ENERGY SYSTEM       — running drains energy; resting restores it.
 *  7.  CLICK STARTLE       — single click near cat = flee.
 *  8.  CLICK SPAM          — 5+ clicks in 2s = annoyed push.
 *  9.  IDLE VARIETY        — alternates idle clips.
 * 10.  GROOMING            — long idle triggers grooming sequences.
 * 12.  EDGE BEHAVIOURS     — cursor parked at a screen edge: face-rub (frot), perch, curiosity.
 * 13.  PLAY                — teasing the cat with a fast cursor makes it hunt an imaginary fly.
 *
 * Every timed flag (push, meow, scratch, groom, play, frot, perch, aloof, zoomies)
 * is switched off by `update()` once its `*Until` time passes: a flag that is set but never
 * cleared leaves the cat stuck in that state.
 */

type CatArchetype = "explorer" | "sleepy" | "playful" | "aloof" | "scaredy";

interface PersonalityState {
  /** Override cursor X target (-1..1 NDC). null = use real cursor. */
  phantomTargetX: number | null;
  /** Cat deliberately ignores cursor and sits. */
  aloof: boolean;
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

// ── Archetype memory ───────────────────────────────────────────────────────────
const ARCHETYPE_KEY = "cat_archetype";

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

/** How long (s) a startled cat keeps running forward before it lands and stands still. */
const BOLT_SECONDS = 1.0;

// ── Main class ────────────────────────────────────────────────────────────────
export class CatPersonality {
  readonly archetype: CatArchetype;

  // 1. Aloofness
  private aloof = false;
  private aloofUntil = 0;
  private nextAloofCheck: number;

  // 2. Phantom prey
  private phantomTargetX: number | null = null;
  private phantomUntil = 0;

  // 3. Zoomies
  private zoomies = false;
  private zoomiesUntil = 0;

  // 4. Energy
  private energy = 1.0;

  // 5. Startle / Click Interaction
  private startled = false;
  private startledAt = 0;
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

  // 14. Meow (the beacon call ends with one)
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

  // 18. Edge / play bookkeeping
  private lastFacing = 1;
  private edgeHoldSince: number | null = null;
  private frotCooldownUntil = 0;
  private perchCooldownUntil = 0;
  private playCooldownUntil = 0;
  private groomedThisIdle = false;
  /** True when the current autonomous action started with the mouse in the top half. */
  private autonomousFromHigh = false;

  // 19. Beacon call: the glowing dot at a screen corner (see CatBeacon in WalkingCat.tsx)
  private beaconRun = false;
  private beaconTargetX = 0;
  private beaconStartedAt = 0;

  private lastTime = 0;

  /** Outputs written each frame — polled by the UI layer. */
  outputCatXNdc = 0;

  constructor() {
    this.archetype = readOrCreateArchetype();

    this.nextAloofCheck = 12 + Math.random() * 18;
    this.nextVariantSwitch = 8 + Math.random() * 12;

    if (this.archetype === "sleepy") this.energy = 0.6;
  }

  // ─────────────────────────── Event handlers ──────────────────────────────────

  /** Call on every single click event. */
  onScreenClick(clickNdcX: number, catNdcX: number, isCatZoneClick: boolean = false) {
    const ap = ARCHETYPE_PARAMS[this.archetype];
    const clickDist = Math.abs(clickNdcX - catNdcX);
    this.beaconRun = false;

    // Track click spam
    const now = this.lastTime;
    this.clickTimes.push(now);
    this.clickTimes = this.clickTimes.filter((t) => now - t < 2.0);
    if (this.clickTimes.length >= 5 && !this.pushing) {
      // Click spam detected → push reaction
      this.pushing = true;
      this.pushUntil = now + 2.5;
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
      // The jump-scare clip is ~2 s from take-off to a settled landing: the state has to last that
      // long or the clip is cut mid-landing and the cat pops into its idle pose.
      this.startledAt = this.lastTime;
      this.startledUntil = this.lastTime + 2.0;
      // The cat bolts the way it is facing (it never moonwalks, and turning mid-fright would look
      // wrong); if a wall is right in front of it, it only jumps.
      this.startleFleeDir = catNdcX * this.lastFacing > 0.65 ? 0 : this.lastFacing;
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

  /**
   * Call when the user clicks the glowing beacon at a screen corner: the cat sprints there and
   * meows on arrival. The run ignores cursor movement (the user's mouse is wherever they flicked
   * it after clicking) and ends on arrival, or when the user clicks somewhere else.
   */
  callTo(targetNdcX: number) {
    const now = this.lastTime;
    this.beaconRun = true;
    this.beaconTargetX = targetNdcX;
    this.beaconStartedAt = now;
    this.investigateTargetX = targetNdcX;
    this.sprinting = true;
    this.sprintingUntil = now + 8;
    this.aloof = false;
    this.startled = false;
    this.phantomTargetX = null;
    this.autonomousAction = null;
    this.zoomies = false;
    this.grooming = false;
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

  /** Call on keydown: `X` makes the cat scratch the ground. */
  onKeyPress(key: string) {
    if (key === "x" || key === "X") this.onScratchRequest();
  }

  // ─────────────────────────── Main per-frame update ────────────────────────────

  update(
    time: number,
    dt: number,
    catState: string,
    distance: number,
    catXNdc: number,
    highActivity: boolean,
    idleFor: number,
    mouseIsHigh: boolean = false,
    facing: number = 1,
    cursorNdcX: number = 0,
  ): PersonalityState {
    this.lastTime = time;
    this.outputCatXNdc = catXNdc;
    this.lastFacing = facing;
    const ap = ARCHETYPE_PARAMS[this.archetype];
    const standing = catState === "idle";
    const resting = standing || catState === "sit" || catState === "playtail";

    // ── Expiry of every timed flag ──
    if (time > this.sprintingUntil) this.sprinting = false;
    if (this.scratching && time > this.scratchingUntil) this.scratching = false;
    if (this.pushing && time > this.pushUntil) this.pushing = false;
    if (this.meowing && time > this.meowUntil) this.meowing = false;
    if (this.zoomies && time > this.zoomiesUntil) this.zoomies = false;
    if (this.playing && time > this.playingUntil) this.playing = false;
    if (this.frotting && (time > this.frottingUntil || highActivity)) this.frotting = false;
    if (this.perching && (time > this.perchingUntil || idleFor < 1)) this.perching = false;
    if (this.aloof && time > this.aloofUntil) this.aloof = false;

    // Auto-expire screenScratching if pointer events stop arriving
    if (this.screenScratching && time > this.screenScratchActiveUntil) {
      this.screenScratching = false;
      this.screenScratchPhase = "in";
    }

    // ── Energy: running tires the cat, rest restores it (a sleepy cat never fully recovers) ──
    const tiring = catState === "run" || catState === "sprint" || this.zoomies;
    const drain = tiring ? 0.04 : catState === "trot" ? 0.012 : -0.02;
    this.energy = Math.max(0.2, Math.min(this.archetype === "sleepy" ? 0.8 : 1, this.energy - drain * dt));

    // ── Idle variety: swap the A/B clip variant now and then ──
    if (time > this.nextVariantSwitch) {
      this.idleVariant = this.idleVariant === "a" ? "b" : "a";
      this.nextVariantSwitch = time + 8 + Math.random() * 12;
    }

    // ── Aloofness: now and then the cat ignores the cursor and sits for a while ──
    if (!this.aloof && time > this.nextAloofCheck && standing && !mouseIsHigh) {
      this.nextAloofCheck = time + 12 + Math.random() * 18;
      if (Math.random() < ap.aloofBase) {
        this.aloof = true;
        this.aloofUntil = time + 6 + Math.random() * 8;
        this.phantomTargetX = null;
      }
    }

    // ── Autonomous behaviour: when the user is not steering the cat it wanders or has zoomies ──
    // Mouse in the top half: always allowed (the cat is frozen otherwise). Mouse in the cat zone:
    // only after 10 s of stillness and only with the archetype's chance.
    if (this.autonomousAction) {
      const userBack = this.autonomousFromHigh ? !mouseIsHigh : highActivity;
      if (time > this.phantomUntil || userBack) {
        if (this.autonomousAction === "zoomies") this.zoomies = false;
        this.autonomousAction = null;
        this.phantomTargetX = null;
        if (userBack) this.nextAutonomousCheck = time + 2;
      }
    }
    if (
      !this.autonomousAction &&
      time > this.nextAutonomousCheck &&
      standing &&
      !this.aloof &&
      idleFor > (mouseIsHigh ? 6.0 : 10.0)
    ) {
      this.nextAutonomousCheck = time + 15 + Math.random() * 20;
      if (mouseIsHigh || Math.random() < ap.phantomChance) {
        this.autonomousFromHigh = mouseIsHigh;
        if (Math.random() < ap.zoomiesChance * 0.4) {
          this.autonomousAction = "zoomies";
          this.zoomies = true;
          this.zoomiesUntil = time + 3.0;
          this.phantomTargetX = catXNdc > 0 ? -0.8 : 0.8;
          this.phantomUntil = time + 3.0;
        } else {
          this.autonomousAction = "wander";
          const side = catXNdc > 0.15 ? -1 : catXNdc < -0.15 ? 1 : (Math.random() < 0.5 ? 1 : -1);
          this.phantomTargetX = side * (0.45 + Math.random() * 0.35);
          this.phantomUntil = time + 4.5;
        }
      }
    }

    if (this.phantomTargetX !== null && !this.autonomousAction && (highActivity || time >= this.phantomUntil)) {
      this.phantomTargetX = null;
    }

    // ── Grooming: once per long idle stretch the cat sits down and washes ──
    if (idleFor < 2) this.groomedThisIdle = false;
    if (this.grooming && (time > this.groomingUntil || idleFor < 1.5)) this.grooming = false;
    if (!this.grooming && !this.groomedThisIdle && resting && idleFor > ap.groomIdleThresh) {
      this.grooming = true;
      this.groomedThisIdle = true;
      this.groomingUntil = time + 12 + Math.random() * 4;
    }

    // ── Play: a fast cursor right next to the cat makes it hunt an imaginary fly ──
    if (
      !this.playing &&
      time > this.playCooldownUntil &&
      highActivity &&
      !mouseIsHigh &&
      (standing || catState === "walk") &&
      distance < 2.5
    ) {
      this.playing = true;
      this.playingUntil = time + 3.5;
      this.playCooldownUntil = time + 10;
    }

    // ── Edges: cursor parked at a wall next to the cat → face-rub; cat lingering there → perch ──
    const atEdge =
      !mouseIsHigh &&
      Math.abs(cursorNdcX) > 0.88 &&
      Math.abs(catXNdc) > 0.65 &&
      Math.sign(cursorNdcX) === Math.sign(catXNdc);
    if (atEdge && standing) {
      if (this.edgeHoldSince === null) this.edgeHoldSince = time;
    } else {
      this.edgeHoldSince = null;
    }
    if (
      !this.frotting &&
      this.edgeHoldSince !== null &&
      time - this.edgeHoldSince > 1.2 &&
      time > this.frotCooldownUntil
    ) {
      this.frotCooldownUntil = time + 20;
      if (Math.random() < Math.min(1, ap.frotChance * 1.5)) {
        this.frotting = true;
        this.frottingUntil = time + 4.0;
        this.frotSide = cursorNdcX > 0 ? "right" : "left";
      }
    }
    if (
      !this.perching &&
      !this.frotting &&
      standing &&
      Math.abs(catXNdc) > 0.7 &&
      idleFor > 6 &&
      time > this.perchCooldownUntil
    ) {
      this.perchCooldownUntil = time + 30;
      if (Math.random() < 0.5 * ap.jumpChance) {
        this.perching = true;
        this.perchingUntil = time + 10;
      }
    }
    const edgeCurious = standing && Math.abs(catXNdc) > 0.7 && idleFor > 1.5;

    if (this.startled && time >= this.startledUntil) {
      this.startled = false;
      this.startleCooldownUntil = time + 1.2;
    }
    const isCautious = time < this.startleCooldownUntil;

    // Beacon run: arrived once the cat has stopped (resting state) on the target's side of the screen.
    if (this.beaconRun && time - this.beaconStartedAt > 0.8 && resting) {
      if (Math.abs(catXNdc - this.beaconTargetX) < 0.4) {
        this.beaconRun = false;
        this.sprinting = false;
        this.investigateTargetX = null;
        this.meowing = true;
        this.meowUntil = time + 2.0;
      }
    }
    // Safety: never run for more than 12 s (cat boxed in, target unreachable).
    if (this.beaconRun && time - this.beaconStartedAt > 12) {
      this.beaconRun = false;
      this.sprinting = false;
      this.investigateTargetX = null;
    }

    if (this.investigateTargetX !== null) {
      if (highActivity && !this.beaconRun) {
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
    const bolt = Math.max(-0.95, Math.min(0.95, catXNdc + this.startleFleeDir * 0.35));
    // The bolt only lasts while the cat is in the air: pushing on during the landing slides its
    // planted feet along the ground.
    const airborne = time - this.startledAt < BOLT_SECONDS;
    const effectivePhantom = this.zoomies
      ? (this.phantomTargetX ?? (catXNdc > 0 ? -0.8 : 0.8))
      : this.startled
        ? (airborne ? bolt : catXNdc)
        : this.investigateTargetX !== null
          ? this.investigateTargetX
          : isCautious
            ? catXNdc
            : this.phantomTargetX;

    return {
      phantomTargetX: effectivePhantom,
      aloof: this.aloof,
      energy: this.energy,
      zoomies: this.zoomies,
      startled: this.startled,
      edgeCurious,
      idleVariant: this.idleVariant,
      archetype: this.archetype,
      playing: this.playing,
      frotting: this.frotting,
      perching: this.perching,
      grooming: this.grooming,
      pushing: this.pushing,
      scratching: this.scratching,
      meowing: this.meowing,
      sprinting: this.sprinting,
      frotSide: this.frotSide,
      screenScratching: this.screenScratching,
      screenScratchPhase: this.screenScratchPhase,
      autonomousAction: this.autonomousAction,
    };
  }
}
