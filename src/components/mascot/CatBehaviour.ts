import type { CatState } from "./CatStateMachine";

interface BehaviourInput {
  current: CatState;
  idleFor: number;
  /** Distance (world units) from the cat to its effective target. */
  distance: number;
  time: number;
  playing?: boolean;
  frotting?: boolean;
  perching?: boolean;
  grooming?: boolean;
  pushing?: boolean;
  scratching?: boolean;
  meowing?: boolean;
  needsTurn?: "L" | "R" | null;
  isTargetBehind?: boolean;
  sprinting?: boolean;
  startled?: boolean;
  aloof?: boolean;
}

/** Picks the cat's state each frame from the user's input, its personality flags and its own
 *  stamina / excitement. Pure decision logic: movement and clips are handled elsewhere. */
export class CatBehaviour {
  // Idle ladder: how long (s) the user must be still before the cat sits, plays with its tail, sleeps.
  private sitAt = 25 + Math.random() * 10;
  private playtailAt = this.sitAt + 18 + Math.random() * 8;
  private sleepAt = this.playtailAt + 30 + Math.random() * 15;

  private lastTime = 0;

  // Turn phase management
  private turnUntil = 0;
  private turnCooldown = 0;

  // Energy & Excitement
  private stamina = 1.0;
  private excitement = 0.0;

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

    // 1b. Reactions to the user. All of them stop the cat on the spot (none has a movement profile).
    // Meow and push wait for a run/sprint to finish: stopping dead from full speed looks wrong.
    const fastLoco = input.current === "run" || input.current === "sprint";
    if (input.startled) return "startle";
    if (input.scratching) return "scratch";
    if (input.pushing && !fastLoco) return "push";
    if (input.meowing && !fastLoco) return "meow";
    // A fast cursor right beside the cat: it stops and hunts an imaginary fly.
    if (input.playing && Math.abs(input.distance) < 2.5 && !fastLoco) return "play";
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
    if (input.frotting) return "frot";
    if (input.perching) return "perch";
    if (input.grooming) return "groom";
    if (input.aloof) return "sit";
    if (input.idleFor > this.sleepAt) return "sleep";
    if (input.idleFor > this.playtailAt) return "playtail";
    if (input.idleFor > this.sitAt) return "sit";

    return "idle";
  }
}
