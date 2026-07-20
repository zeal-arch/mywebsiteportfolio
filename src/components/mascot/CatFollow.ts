import * as THREE from "three";

// Per-state movement profile. States absent here don't move (velocity decays to 0).
const PROFILE: Record<string, { max: number; damp: number }> = {
  run:    { max: 3.8,  damp: 6.5 },  // normal cursor-following run
  zoomies:{ max: 5.5,  damp: 5.0 },  // full-speed burst, smooth acceleration
  walk:   { max: 1.1,  damp: 6.0 },  // matches walk cycle stride
  stalk:  { max: 0.5,  damp: 4.0 },  // slow creep
  pounce: { max: 5.5,  damp: 12.0 }, // explosive lunge
};

export class CatFollow {
  x = 0;
  velocity = 0;
  facing = 1;
  private speedScale = 1.0;

  setSpeedScale(s: number) { this.speedScale = Math.max(0.1, Math.min(1, s)); }

  update(delta: number, target: number, state: string, _stateAge: number, limit: number) {
    const distance = target - this.x;
    const profile  = PROFILE[state];
    const max      = profile ? profile.max * this.speedScale : 0;
    const desired  = profile
      ? THREE.MathUtils.clamp(distance * 2.2, -max, max)
      : 0;
      
    const dampRate = profile ? profile.damp : 8;
    this.velocity = THREE.MathUtils.damp(this.velocity, desired, dampRate, delta);
    
    // Apply velocity and clamp to screen bounds
    const nextX = this.x + this.velocity * delta;
    this.x = THREE.MathUtils.clamp(nextX, -limit, limit);
    
    // If we hit the wall, instantly kill velocity to prevent "sliding in place"
    if (nextX > limit || nextX < -limit) {
      this.velocity = 0;
    }

    // Face the direction of physical travel (velocity).
    // Using a tiny threshold (0.05) ensures the cat flips its body direction the
    // exact moment it actually starts moving the other way, preventing moonwalking.
    // The physical deceleration of the velocity naturally dampens the turnaround
    // so the cat doesn't snap instantly when the cursor crosses over it.
    if (Math.abs(this.velocity) > 0.05) {
      this.facing = Math.sign(this.velocity);
    }

    return { distance };
  }
}

