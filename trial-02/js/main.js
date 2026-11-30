import * as THREE from "three";
import { GestureEngine, resolveHands } from "./gestures.js";
import { Locomotion } from "./locomotion.js";
import { DesktopHands } from "./desktop-hands.js";
import { XRManager } from "./xr-manager.js";

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090b18);
const camera = new THREE.PerspectiveCamera(70, 1, .01, 500);
const rig = new THREE.Group(); scene.add(rig); rig.add(camera);
camera.position.set(0, 1.6, 4.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.xr.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
$("viewport").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb9caff, 0x282044, 1.8));
const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(5, 10, 4); scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80,80), new THREE.MeshStandardMaterial({color:0x171a2b, roughness:.95}));
floor.rotation.x = -Math.PI/2; floor.position.y = -.02; scene.add(floor);
const grid = new THREE.GridHelper(80,80,0x514b83,0x292844); grid.position.y = 0; scene.add(grid);

const wallMat = new THREE.MeshStandardMaterial({color:0x34334f, roughness:.72});
const accent = new THREE.MeshStandardMaterial({color:0x9b69ff, emissive:0x4b16b8, emissiveIntensity:.8, roughness:.35});
function box(x,y,z,w,h,d,material=wallMat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  m.position.set(x,y+h/2,z); scene.add(m); return m;
}
box(0,0,-8,18,3,.25); box(-9,0,0,.25,3,16); box(9,0,0,.25,3,16);
box(-5,0,8,8,3,.25); box(5,0,8,8,3,.25);
box(-4,0,-2,.2,2.8,8); box(2,0,-2,.2,2.8,8);
box(-6,0,2,2,1.1,2,accent); box(0,0,2,1.5,.7,1.5); box(5,0,-3,2,2.2,2,accent);

// Magical object: a grabbable energy core surrounded by a luminous ring.
const magic = new THREE.Group(); scene.add(magic);
const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.24,2), new THREE.MeshStandardMaterial({color:0xdccaff, emissive:0x8b35ff, emissiveIntensity:2.4, metalness:.15, roughness:.2}));
magic.add(core);
const halo = new THREE.Mesh(new THREE.TorusGeometry(.43,.018,12,72), new THREE.MeshBasicMaterial({color:0x77eaff}));
magic.add(halo); halo.rotation.x = Math.PI/2.5;
const halo2 = new THREE.Mesh(new THREE.TorusGeometry(.55,.009,8,72), new THREE.MeshBasicMaterial({color:0xd77aff}));
magic.add(halo2); halo2.rotation.y = Math.PI/2.8;
magic.position.set(0,1.45,-2.2);

// Floating particles respond to open palms and follow the hand in the XR reference space.
const particleCount = 260;
const particlePositions = new Float32Array(particleCount*3);
const particleVelocities = [];
for (let i=0;i<particleCount;i++) {
  particlePositions[i*3] = (Math.random()-.5)*2;
  particlePositions[i*3+1] = Math.random()*2;
  particlePositions[i*3+2] = -2 + (Math.random()-.5)*2;
  particleVelocities.push(new THREE.Vector3((Math.random()-.5)*.006,(Math.random()-.5)*.006,(Math.random()-.5)*.006));
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions,3));
const particles = new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0x9cecff,size:.035,transparent:true,opacity:.9, blending:THREE.AdditiveBlending, depthWrite:false}));
scene.add(particles);

const locomotion = new Locomotion(rig,camera);
const gestures = new GestureEngine();
let desktopHands = null, latestHands = [], activeHand = "—", lastFps = performance.now(), frames = 0;
let grabbed = false, grabHand = null, previousTwoHandDistance = 0;
const xr = new XRManager(renderer,camera,s => { $("xr-status").textContent=s; },hands => { latestHands=hands; });
function status(id,value) { const el=$(id); if(el) el.textContent=value; }
function showMessage(s) { status("message",s); }
function setGestureLabel(s) { status("active-gesture",s); }

function updateMagic(dt) {
  const hands = latestHands;
  const openHand = hands.find(h=>h.open);
  const pinchingHand = hands.find(h=>h.metrics && h.metrics.index < .30);
  if (openHand) {
    const target = new THREE.Vector3(openHand.palm.x,openHand.palm.y,openHand.palm.z);
    for(let i=0;i<particleCount;i++) {
      const p = new THREE.Vector3(particlePositions[i*3],particlePositions[i*3+1],particlePositions[i*3+2]);
      const v = particleVelocities[i];
      v.addScaledVector(target.clone().sub(p).multiplyScalar(.0009),dt*60);
      p.addScaledVector(v,dt*60);
      particlePositions[i*3]=p.x; particlePositions[i*3+1]=p.y; particlePositions[i*3+2]=p.z;
    }
    status("active-gesture","Open palm · SUMMON");
    status("vr-hud","OPEN PALM · SUMMON ENERGY");
  } else {
    for(let i=0;i<particleCount;i++) {
      const v=particleVelocities[i];
      particlePositions[i*3]+=v.x*dt*60; particlePositions[i*3+1]+=v.y*dt*60; particlePositions[i*3+2]+=v.z*dt*60;
      if(particlePositions[i*3+1]<.05 || particlePositions[i*3+1]>3.2) v.y*=-1;
    }
  }
  particleGeometry.attributes.position.needsUpdate=true;

  if (pinchingHand) {
    if (!grabbed) {
      grabbed=true; grabHand=pinchingHand;
      status("active-gesture","Pinch · GRAB"); status("vr-hud","PINCH · GRABBED ENERGY CORE");
    }
    magic.position.set(pinchingHand.index.x,pinchingHand.index.y,pinchingHand.index.z);
  } else {
    grabbed=false; grabHand=null;
  }

  if (hands.length>=2) {
    const d = new THREE.Vector3(hands[0].palm.x,hands[0].palm.y,hands[0].palm.z).distanceTo(new THREE.Vector3(hands[1].palm.x,hands[1].palm.y,hands[1].palm.z));
    if (previousTwoHandDistance>0) {
      const factor = THREE.MathUtils.clamp(d/previousTwoHandDistance,.97,1.03);
      magic.scale.multiplyScalar(factor);
      magic.scale.setScalar(THREE.MathUtils.clamp(magic.scale.x,.45,2.8));
    }
    previousTwoHandDistance=d;
    status("active-gesture","Two hands · EXPAND / SHRINK"); status("vr-hud","TWO HANDS · RESIZE THE FORM");
  } else previousTwoHandDistance=0;
  if (!openHand && !pinchingHand && hands.length<2) {
    status("active-gesture","Hands ready · reach to interact");
    status("vr-hud","REACH OUT · USE YOUR HANDS");
  }
  magic.rotation.y += dt*.35;
  halo.rotation.z += dt*.8; halo2.rotation.x -= dt*.55;
}

function chooseGesture(hands) {
  const chosen=resolveHands(hands);
  activeHand=chosen?.label||"—";
  if(!chosen){gestures.update(null,false);locomotion.setGesture("none");status("hand-status","No hand detected");status("active-hand","—");return;}
  const gesture=gestures.update(chosen.metrics,true);
  locomotion.setGesture(gesture);
  status("hand-status","Tracking"); status("active-hand",activeHand);
  if(gesture==="index") setGestureLabel("Pinch walk");
  else if(gesture==="pinky") setGestureLabel("Right turn");
  else if(gesture==="ring") setGestureLabel("Left turn");
}

$("start-camera").addEventListener("click",async()=>{
  try {
    if(renderer.xr.isPresenting) throw new Error("Exit VR before starting desktop camera tracking.");
    desktopHands=new DesktopHands($("camera-video"),$("landmark-canvas"),hands=>{latestHands=hands;chooseGesture(hands);},showMessage);
    await desktopHands.start(); $("start-camera").disabled=true; $("stop-camera").disabled=false;
  } catch(e) { showMessage(e.message); status("hand-status","Unavailable"); }
});
$("stop-camera").addEventListener("click",()=>{
  desktopHands?.stop(); desktopHands=null; latestHands=[]; gestures.reset(); locomotion.setGesture("none");
  $("start-camera").disabled=false; $("stop-camera").disabled=true; status("hand-status","Not active");
});
$("enter-vr").addEventListener("click",async()=>{
  try {
    if(xr.session){await xr.exit();$("enter-vr").textContent="Enter VR";return;}
    if(desktopHands){desktopHands.stop();desktopHands=null;$("start-camera").disabled=false;$("stop-camera").disabled=true;}
    const session=await xr.enter(); $("enter-vr").textContent="Exit VR";
    session.addEventListener("end",()=>{$("enter-vr").textContent="Enter VR";});
  } catch(e) { showMessage(e.message); status("xr-status","Unavailable"); }
});
$("reset").addEventListener("click",()=>{locomotion.reset();camera.position.set(0,1.6,4.5);camera.rotation.set(0,0,0);magic.position.set(0,1.45,-2.2);magic.scale.setScalar(1);gestures.reset();});

const keys={};
addEventListener("keydown",e=>{keys[e.code]=true;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();});
addEventListener("keyup",e=>keys[e.code]=false);
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{if(renderer.xr.isPresenting)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointermove",e=>{if(!dragging||renderer.xr.isPresenting)return;camera.rotation.order="YXZ";camera.rotation.y-=(e.clientX-lastX)*.004;camera.rotation.x=Math.max(-1.25,Math.min(1.25,camera.rotation.x-(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY;});

function resize(){const w=$("viewport").clientWidth,h=$("viewport").clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe($("viewport")); resize();
const clock=new THREE.Clock();
renderer.setAnimationLoop((time,frame)=>{
  const dt=Math.min(clock.getDelta(),.05);
  if(renderer.xr.isPresenting){xr.readHands(frame);chooseGesture(latestHands);locomotion.update(dt);}
  else {
    const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
    const t=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft);
    const s=Number(!!keys.KeyD)-Number(!!keys.KeyA);
    if(!desktopHands) chooseGesture([]);
    locomotion.update(dt,{keyboardForward:f,keyboardTurn:t,keyboardStrafe:s});
  }
  updateMagic(dt);
  renderer.render(scene,camera);
  frames++; if(time-lastFps>=1000){status("fps",String(frames));frames=0;lastFps=time;}
  status("forward-speed",`${(locomotion.forward*locomotion.walkSpeed).toFixed(2)} m/s`);
  status("turn-speed",`${(locomotion.turn*locomotion.turnSpeed).toFixed(2)} rad/s`);
});
