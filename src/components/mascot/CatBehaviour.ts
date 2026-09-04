/* eslint-disable @typescript-eslint/no-unused-vars */
import type { CatState } from "./CatStateMachine";

interface BehaviourInput {
  current: CatState;
  stateAge: number;
  idleFor: number;
  distance: number;
  time: number;
  lookY?: number;
  activityPulse?: number;
  // New personality flags
  playing?: boolean;
  frotting?: boolean;
  perching?: boolean;
  grooming?: boolean;
  pushing?: boolean;
  scratching?: boolean;
  shaking?: boolean;
  meowing?: boolean;
  lookDir?: string | null;
  needsTurn?: "L" | "R" | null;
  isTargetBehind?: boolean;
  sprinting?: boolean;
}

type Mood = "lazy" | "normal" | "hyper" | "detective";

const MOOD_PARAMS: Record<Mood, {
  notice: number;
  run: number;
  walk: number;
  stalk: number;
  strike: number;
  pounceIdle: number;
  catchMin: number; catchMax: number;
}> = {
  lazy: { notice: 0.55, run: 7.5, walk: 0.9, stalk: 0.35, strike: 0.9, pounceIdle: 0.9, catchMin: 2.2, catchMax: 3.2 },
  normal: { notice: 0.30, run: 5.0, walk: 0.55, stalk: 0.22, strike: 1.1, pounceIdle: 0.4, catchMin: 1.0, catchMax: 1.6 },
  hyper: { notice: 0.14, run: 3.2, walk: 0.35, stalk: 0.16, strike: 1.4, pounceIdle: 0.18, catchMin: 0.35, catchMax: 0.6 },
  detective: { notice: 0.10, run: 6.5, walk: 0.42, stalk: 0.12, strike: 2.0, pounceIdle: 0.12, catchMin: 1.2, catchMax: 1.8 },
};

export class CatBehaviour {
  private curiousUntil = 0;
  private curiousArmed = true;

  private pounceUntil = 0;
  private pounceArmed = true;
  private catchUntil = 0;

  private sitAt = 25 + Math.random() * 10;
  private playtailAt = this.sitAt + 18 + Math.random() * 8;
  private sleepAt = this.playtailAt + 30 + Math.random() * 15;

  private arousal = 0;
  private hyperSince = 0;
  private calmSince = 0;
  private detective = false;
  private lastTime = 0;
  mood: Mood = "normal";

  private prevIdleFor = 0;
  private noticeUntil = 0;

  // Scratch phase management
  private scratchPhaseUntil = 0;

  // Turn phase management
  private turnUntil = 0;
  private turnCooldown = 0;

  // Energy & Excitement
  private stamina = 1.0;
  private excitement = 0.0;

  private resolveMood(): Mood {
    if (this.detective) return "detective";
    if (this.arousal > 0.55) return "hyper";
    if (this.arousal < 0.15) return "lazy";
    return "normal";
  }

  choose(input: BehaviourInput): CatState {
    const dt = Math.max(0, Math.min(0.1, input.time - this.lastTime || 0));
    this.lastTime = input.time;

    // 1. U-turn
    const canTurn = ["idle", "walk", "trot", "run", "sprint", "turn", "sit", "sleep", "playtail"].includes(input.current);
    if (input.needsTurn && input.time > this.turnCooldown && canTurn) {
      // Spike excitement when the cat is forced to turn around
      this.excitement = Math.min(1.0, this.excitement + 0.35);

      // Left turn clip is 3.0416s, Right turn clip is 2.833s. Playback speed is 1.2x.
      const duration = input.needsTurn === "L" ? 2.53 : 2.36;
      this.turnUntil = input.time + duration;
      this.turnCooldown = input.time + duration + 0.75; // Force the cat to walk for at least 0.75s before turning again
    }

    // Decay excitement slowly over time (takes ~10s to fully calm down)
    this.excitement = Math.max(0, this.excitement - dt * 0.1);

    // Update stamina based on current state
    if (input.current === "run") {
      this.stamina = Math.max(0, this.stamina - dt * 0.15); // Run drains stamina fast (lasts ~6s)
    } else if (input.current === "trot") {
      this.stamina = Math.max(0, this.stamina - dt * 0.05); // Trot drains stamina slowly
    } else {
      this.stamina = Math.min(1.0, this.stamina + dt * 0.2); // Walk/idle recovers stamina fast
    }

    if (input.time < this.turnUntil) return "turn";

    if (input.scratching) return "scratch";
    if (input.sprinting) {
      this.excitement = 1.0;
      const d = Math.abs(input.distance);
      if (d < 0.3) return "idle";
      if (d < 0.8) return "walk";
      return "sprint";
    }

    // If target is behind us but we are in the turn cooldown, stay idle rather than moonwalking in place
    if (input.needsTurn && input.time <= this.turnCooldown) {
      return "idle";
    }

    // If target is behind us, but we are too close to trigger a U-turn (distance < turnThreshold),
    // stay idle. Otherwise the animation will play "walk" but physics will block backward movement (moonwalking).
    if (input.isTargetBehind && !input.needsTurn) {
      return "idle";
    }

    // 2. Locomotion
    const d = Math.abs(input.distance);
    if (d > 0.05) {
      // Extremely tired cat ONLY walks
      if (this.stamina < 0.2) return "walk";

      const isRunning = input.current === "run";
      const isTrotting = input.current === "trot" || isRunning;

      // Excited cat with stamina runs if target is far away across the screen
      const runThresh = isRunning ? 2.5 : 3.5;
      if (this.excitement > 0.55 && d > runThresh) return "run";

      // Normal cat trots if target is moderately away, otherwise walks comfortably
      const trotThresh = isTrotting ? 1.2 : 1.6;
      if (d > trotThresh) return "trot";
      return "walk";
    }

    // 3. Resting / Idling
    if (input.idleFor > this.sleepAt) return "sleep";
    if (input.idleFor > this.playtailAt) return "playtail";
    if (input.idleFor > this.sitAt) return "sit";

    return "idle";
  }
}
