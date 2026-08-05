export type CatState =
  // Core locomotion
  | "idle" | "walk" | "trot" | "run" | "sprint" | "turn" | "sit"
  | "stretch" | "sleep" | "wake" | "curious" | "stalk" | "pounce" | "catch"
  // New: rich interaction states driven by user input + long idle
  | "groom"     // self-grooming (long idle)
  | "scratch"   // scratch wall/ground (edge + hold)
  | "perch"     // balanced on screen edge like a ledge
  | "play"      // playful tail/near-cursor reaction
  | "frot"      // rubs face on screen edge (mouse at edge)
  | "push"      // pushes something / shakes head (click spam)
  | "meow"      // vocalise (random or keyboard)
  | "shake"     // full-body shake (fast scroll or post-rain)
  | "screenscratch" // rotates to face screen, plays ScratchSofa IN/LOOP/OUT on vertical drag
  | "playtail"      // plays with tail while sitting
  | "lookdir";  // directional glance (keypress / cursor far away)

/** Phase within a 3-part animation (IN → LOOP → OUT). */
export type ClipPhase = "in" | "loop" | "out";

export class CatStateMachine {
  current: CatState = "idle";
  previous: CatState = "idle";
  enteredAt = 0;

  /** For 3-part clips (scratch IN/LOOP/OUT): tracks which phase is active. */
  phase: ClipPhase = "loop";

  transition(next: CatState, time: number, phase: ClipPhase = "loop") {
    if (next === this.current && this.phase === phase) return false;
    this.previous = this.current;
    this.current = next;
    this.phase = phase;
    this.enteredAt = time;
    return true;
  }

  age(time: number) {
    return Math.max(0, time - this.enteredAt);
  }

  blend(time: number, duration = 0.38) {
    const linear = Math.min(1, this.age(time) / duration);
    return linear * linear * (3 - 2 * linear);
  }
}
