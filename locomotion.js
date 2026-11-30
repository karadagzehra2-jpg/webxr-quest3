import * as THREE from "three";

export class Locomotion {
  constructor(rig, camera) {
    this.rig = rig;
    this.camera = camera;
    this.walkSpeed = 1.25; // metres per second
    this.turnSpeed = 0.95; // radians per second
    this.forward = 0;
    this.turn = 0;
  }
  setGesture(gesture) {
    this.forward = gesture === "index" ? 1 : 0;
    this.turn = gesture === "pinky" ? -1 : gesture === "ring" ? 1 : 0;
  }
  update(dt, {keyboardForward=0, keyboardTurn=0}={}) {
    const f = this.forward || keyboardForward;
    const t = this.turn || keyboardTurn;
    const direction = new THREE.Vector3();
    if (this.camera) this.camera.getWorldDirection(direction);
    else direction.set(0,0,-1);
    direction.y = 0;
    if (direction.lengthSq() > 0) direction.normalize();
    this.rig.position.addScaledVector(direction, f * this.walkSpeed * dt);
    // Turn around the user's current origin, without changing XR head pose.
    this.rig.rotation.y += t * this.turnSpeed * dt;
  }
  reset() { this.rig.position.set(0,0,0); this.rig.rotation.set(0,0,0); this.forward=0; this.turn=0; }
}
