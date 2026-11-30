// Run with Node's built-in test runner if Node is available:
// node --test tests/gestures.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { GestureEngine, normalizedPinch } from "../js/gestures.js";

test("index pinch walks and release stops",()=>{
  const g=new GestureEngine();
  assert.equal(g.update({index:.2,pinky:.8,ring:.8}),"index");
  assert.equal(g.update({index:.35,pinky:.8,ring:.8}),"index"); // hysteresis
  assert.equal(g.update({index:.5,pinky:.8,ring:.8}),"none");
});
test("priority avoids simultaneous mixed gestures",()=>{
  const g=new GestureEngine();
  assert.equal(g.update({index:.2,pinky:.2,ring:.2}),"index");
});
test("no tracked hand stops movement",()=>{
  const g=new GestureEngine();
  g.update({index:.2,pinky:1,ring:1});
  assert.equal(g.update(null,false),"none");
});
test("normalized pinch is dimensionless",()=>{
  assert.ok(Math.abs(normalizedPinch({x:0,y:0},{x:.1,y:0},{x:0,y:0},{x:1,y:0})-.1)<1e-9);
});
