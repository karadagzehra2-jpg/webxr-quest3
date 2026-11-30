import * as THREE from "three";

export class Locomotion {
  constructor(rig, camera) {
    this.rig = rig;
    this.camera = camera;
    this.walkSpeed = 1.8;
    this.strafeSpeed = 1.8;
    this.turnSpeed = 1.2;
    this.forward = 0;
    this.turn = 0;
  }

  setGesture(gesture) {
    this.forward = gesture === "index" ? 1 : 0;
    this.turn = gesture === "pinky" ? -1 : gesture === "ring" ? 1 : 0;
  }

  update(dt, { keyboardForward = 0, keyboardTurn = 0, keyboardStrafe = 0 } = {}) {
    const f = this.forward || keyboardForward;
    const t = this.turn || keyboardTurn;
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();
    const right = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();
    this.rig.position.addScaledVector(direction, f * this.walkSpeed * dt);
    this.rig.position.addScaledVector(right, keyboardStrafe * this.strafeSpeed * dt);
    this.rig.rotation.y += t * this.turnSpeed * dt;
  }

  reset() {
    this.rig.position.set(0, 0, 0);
    this.rig.rotation.set(0, 0, 0);
    this.forward = 0;
    this.turn = 0;
  }
}
