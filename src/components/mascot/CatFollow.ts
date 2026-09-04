import * as THREE from "three";

// Per-state movement profile (units / second). States absent here don't move (velocity is 0).
const PROFILE: Record<string, { max: number; damp: number }> = {
  sprint:   { max: 5.5, damp: 8.0 },
  run:      { max: 4.2, damp: 7.0 },
  zoomies:  { max: 4.8, damp: 6.0 },
  trot:     { max: 2.4, damp: 6.5 },
  walk:     { max: 1.3, damp: 6.5 },
  stalk:    { max: 0.6, damp: 5.0 },
  pounce:   { max: 4.5, damp: 10.0 },
  turn:     { max: 0.0, damp: 12.0 },
  startled: { max: 0.0, damp: 14.0 },
};

export class CatFollow {
  x = 0;
  velocity = 0;
  facing = 1;
  private speedScale = 1.0;

  setSpeedScale(s: number) {
    this.speedScale = Math.max(0.5, Math.min(1.5, s));
  }

  update(delta: number, target: number, state: string, stateAge: number, limit: number) {
    const distance = target - this.x;
    const profile  = PROFILE[state];
    const max      = profile ? profile.max * this.speedScale : 0;

    // If state is stationary (idle, sit, sleep, groom, scratch, etc.), immediately cut velocity
    if (!profile || max <= 0.01) {
      this.velocity = 0;
      return { distance };
    }

    const isTargetInFront = Math.sign(distance) === Math.sign(this.facing);

    // Smooth arrival: accelerate towards target, smoothly brake within arrival distance.
    // Cats never slide or moonwalk backward: if target is behind, desired velocity is 0.
    const desired = isTargetInFront
      ? THREE.MathUtils.clamp(distance * 2.5, -max, max)
      : 0;

    const dampRate = profile.damp;
    this.velocity = THREE.MathUtils.damp(this.velocity, desired, dampRate, delta);

    if (Math.abs(distance) < 0.06 && Math.abs(this.velocity) < 0.25) {
      this.velocity = 0;
      this.x = target;
    } else {
      let nextX = this.x + this.velocity * delta;

      // Anti-overshoot: if we cross the target this frame, stop exactly at the target
      if (isTargetInFront && Math.sign(target - this.x) !== Math.sign(target - nextX) && Math.abs(distance) < 0.3) {
        nextX = target;
        this.velocity = 0;
      }

      this.x = THREE.MathUtils.clamp(nextX, -limit, limit);
      if (nextX >= limit || nextX <= -limit) {
        this.velocity = 0;
      }
    }

    return { distance };
  }
}
