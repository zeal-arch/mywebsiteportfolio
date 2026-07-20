export type CatState =
  | "idle" | "walk" | "run" | "turn" | "sit"
  | "stretch" | "sleep" | "wake" | "curious" | "stalk" | "pounce" | "catch";

export class CatStateMachine {
  current: CatState = "idle";
  previous: CatState = "idle";
  enteredAt = 0;

  transition(next: CatState, time: number) {
    if (next === this.current) return false;
    this.previous = this.current;
    this.current = next;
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
