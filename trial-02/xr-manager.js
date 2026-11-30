import { normalizedPinch } from "./gestures.js";

function jointPosition(frame, hand, name, refSpace) {
  const joint = hand?.get(name);
  if (!joint) return null;
  const pose = frame.getJointPose(joint, refSpace);
  if (!pose) return null;
  const p = pose.transform.position;
  return { x: p.x, y: p.y, z: p.z };
}

function distance(a, b) {
  if (!a || !b) return 0;
  return Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
}

export class XRManager {
  constructor(renderer, camera, onStatus, onHands) {
    this.renderer = renderer;
    this.camera = camera;
    this.onStatus = onStatus;
    this.onHands = onHands;
    this.session = null;
  }

  async enter() {
    if (!navigator.xr) throw new Error("WebXR is not available. Open this HTTPS page in Quest Browser.");
    const supported = await navigator.xr.isSessionSupported("immersive-vr");
    if (!supported) throw new Error("Immersive VR is not supported in this browser.");
    this.session = await navigator.xr.requestSession("immersive-vr", {
      optionalFeatures: ["hand-tracking", "local-floor"]
    });
    await this.renderer.xr.setSession(this.session);
    this.session.addEventListener("end", () => {
      this.session = null;
      this.onHands([]);
      this.onStatus("Not active");
    });
    this.onStatus("Active · Quest WebXR");
    return this.session;
  }

  async exit() { if (this.session) await this.session.end(); }

  readHands(frame) {
    if (!this.session || !frame) { this.onHands([]); return; }
    const refSpace = this.renderer.xr.getReferenceSpace();
    if (!refSpace) return;
    const found = [];
    for (const [i, source] of this.session.inputSources.entries()) {
      if (!source.hand) continue;
      const hand = source.hand;
      const wrist = jointPosition(frame, hand, "wrist", refSpace);
      const thumb = jointPosition(frame, hand, "thumb-tip", refSpace);
      const index = jointPosition(frame, hand, "index-finger-tip", refSpace);
      const middle = jointPosition(frame, hand, "middle-finger-tip", refSpace);
      const ring = jointPosition(frame, hand, "ring-finger-tip", refSpace);
      const pinky = jointPosition(frame, hand, "pinky-finger-tip", refSpace);
      const indexM = jointPosition(frame, hand, "index-finger-metacarpal", refSpace);
      const pinkyM = jointPosition(frame, hand, "pinky-finger-metacarpal", refSpace);
      if (!wrist || !thumb || !index || !middle || !ring || !pinky || !indexM || !pinkyM) continue;
      const palmSpan = distance(indexM, pinkyM);
      const palm = {
        x: (wrist.x + indexM.x + pinkyM.x) / 3,
        y: (wrist.y + indexM.y + pinkyM.y) / 3,
        z: (wrist.z + indexM.z + pinkyM.z) / 3
      };
      const openness = palmSpan > 0 ?
        (distance(wrist,index)+distance(wrist,middle)+distance(wrist,ring)+distance(wrist,pinky))/(4*palmSpan) : 0;
      const metrics = {
        index: normalizedPinch(thumb,index,indexM,pinkyM),
        ring: normalizedPinch(thumb,ring,indexM,pinkyM),
        pinky: normalizedPinch(thumb,pinky,indexM,pinkyM)
      };
      found.push({
        label: source.handedness || `Hand ${i+1}`,
        metrics, palmSpan, palm, wrist, thumb, index, middle, ring, pinky,
        open: openness > 1.55
      });
    }
    this.onHands(found);
  }
}
