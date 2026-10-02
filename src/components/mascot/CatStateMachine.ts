export type CatState =
  // Core locomotion
  | "idle" | "walk" | "trot" | "run" | "sprint" | "turn" | "sit"
  | "sleep" | "curious"
  // Rich interaction states driven by user input + long idle
  | "groom"     // self-grooming (long idle)
  | "scratch"   // scratch wall/ground (edge + hold)
  | "perch"     // balanced on screen edge like a ledge
  | "play"      // playful tail/near-cursor reaction
  | "frot"      // rubs face on screen edge (mouse at edge)
  | "push"      // pushes something (click spam)
  | "meow"      // vocalise (the beacon call ends with one)
  | "screenscratch" // rotates to face screen, plays ScratchSofa IN/LOOP/OUT on vertical drag
  | "startle"       // jumps in fright after a click right next to the cat, then bolts forward
  | "playtail";     // plays with tail while sitting

/** Phase within a 3-part animation (IN → LOOP → OUT). */
type ClipPhase = "in" | "loop" | "out";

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
}
