import * as THREE from "three";

// Per-state movement profile. States absent here don't move (velocity decays to 0).
const PROFILE: Record<string, { max: number; damp: number }> = {
  sprint: { max: 15.0, damp: 8.0 },  // super fast sprinting!
  run:    { max: 6.2,  damp: 6.5 },  // fast running
  zoomies:{ max: 5.5,  damp: 5.0 },  // full-speed burst, smooth acceleration
  trot:   { max: 3.0,  damp: 6.0 },  // jogging / medium speed
  walk:   { max: 1.4,  damp: 6.0 },  // lazy walking
  stalk:  { max: 0.5,  damp: 4.0 },  // slow creep
  pounce: { max: 5.5,  damp: 12.0 }, // explosive lunge
  turn:   { max: 0.0,  damp: 8.0 },  // No physics movement! The animation handles the visual translation.
  startled: { max: 0.0, damp: 10.0 }, // Stay in place while playing jump animation
};

export class CatFollow {
  x = 0;
  velocity = 0;
  facing = 1;
  private speedScale = 1.0;

  setSpeedScale(s: number) { this.speedScale = Math.max(0.1, Math.min(1, s)); }

  update(delta: number, target: number, state: string, stateAge: number, limit: number) {
    const distance = target - this.x;
    const profile  = PROFILE[state];
    const max      = profile ? profile.max * this.speedScale : 0;
    
    // Only accelerate if the target is in the direction we are facing, or very close (to allow micro-corrections).
    // If the target is behind us, we brake to a halt (desired = 0) and wait for the turn animation.
    const isTargetInFront = Math.sign(distance) === Math.sign(this.facing) || Math.abs(distance) < 0.1;
    
    const desired  = (profile && isTargetInFront)
      ? THREE.MathUtils.clamp(distance * 2.2, -max, max)
      : 0;
      
    const dampRate = profile ? profile.damp : 8;
    this.velocity = THREE.MathUtils.damp(this.velocity, desired, dampRate, delta);
    
    // Apply velocity and clamp to screen bounds
    let nextX = this.x + this.velocity * delta;
    
    // Anti-overshoot: if we cross the target this frame, stop exactly at the target
    if (isTargetInFront && Math.sign(target - this.x) !== Math.sign(target - nextX) && Math.abs(distance) < 0.5) {
      nextX = target;
      this.velocity = 0;
    }
    
    this.x = THREE.MathUtils.clamp(nextX, -limit, limit);
    
    // If we hit the wall, instantly kill velocity to prevent "sliding in place"
    if (nextX > limit || nextX < -limit) {
      this.velocity = 0;
    }

    // We no longer automatically flip this.facing based on velocity.
    // The facing direction is now strictly managed by the U-turn animation logic in WalkingCat.tsx.
    // This prevents the cat from instantly "shifting" its whole body before an animation plays.

    return { distance };
  }
}

