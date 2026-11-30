// Shared gesture engine. Inputs are normalized pinch distances (distance / palm width).
export class GestureEngine {
  constructor({press=.30, release=.42}={}) {
    this.press = press;
    this.release = release;
    this.active = "none";
  }
  update(metrics, tracked=true) {
    if (!tracked || !metrics) { this.active = "none"; return this.active; }
    const d = {
      index: Number.isFinite(metrics.index) ? metrics.index : Infinity,
      pinky: Number.isFinite(metrics.pinky) ? metrics.pinky : Infinity,
      ring: Number.isFinite(metrics.ring) ? metrics.ring : Infinity
    };
    // Stable priority prevents simultaneous pinches from generating mixed motion.
    const priority = ["index", "pinky", "ring"];
    if (this.active !== "none" && d[this.active] < this.release) return this.active;
    this.active = "none";
    for (const key of priority) {
      if (d[key] < this.press) { this.active = key; break; }
    }
    return this.active;
  }
  reset() { this.active = "none"; }
}

export function normalizedPinch(a, b, palmA, palmB) {
  if (!a || !b || !palmA || !palmB) return Infinity;
  const palm = Math.hypot(palmA.x-palmB.x, palmA.y-palmB.y, (palmA.z||0)-(palmB.z||0));
  if (palm < 1e-5) return Infinity;
  const distance = Math.hypot(a.x-b.x, a.y-b.y, (a.z||0)-(b.z||0));
  return distance / palm;
}

export function resolveHands(hands) {
  // Use a tracked hand with the strongest valid palm span; either hand may control.
  if (!hands?.length) return null;
  return hands.find(h => h && h.metrics && Number.isFinite(h.palmSpan) && h.palmSpan > 1e-5) || null;
}
