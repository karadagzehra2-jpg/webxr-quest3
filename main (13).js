import * as THREE from "three";
import { GestureEngine, resolveHands } from "./gestures.js";
import { Locomotion } from "./locomotion.js";
import { DesktopHands } from "./desktop-hands.js";
import { XRManager } from "./xr-manager.js";

const $=id=>document.getElementById(id);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0xe9e8e8);
const camera=new THREE.PerspectiveCamera(70,1,.01,500);
const rig=new THREE.Group(); scene.add(rig); rig.add(camera);
camera.position.set(0,1.6,4.5);
// Small camera-attached status beacon: visible in desktop and inside the headset.
const statusBeacon=new THREE.Mesh(new THREE.SphereGeometry(.018,12,12),new THREE.MeshBasicMaterial({color:0x77727d}));
statusBeacon.position.set(-.22,-.20,-.85); camera.add(statusBeacon);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.xr.enabled=true;
renderer.outputColorSpace=THREE.SRGBColorSpace;
$("viewport").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x777783,2));
const sun=new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(5,10,4); scene.add(sun);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0xd8d6d6,roughness:1}));
floor.rotation.x=-Math.PI/2; floor.position.y=-.02; scene.add(floor);
const grid=new THREE.GridHelper(80,80,0x8e8990,0xc8c4c8); grid.position.y=0; scene.add(grid);

const mat=new THREE.MeshStandardMaterial({color:0xfaf8fa,roughness:.8});
const accent=new THREE.MeshStandardMaterial({color:0xe34b9d,roughness:.55});
const dark=new THREE.MeshStandardMaterial({color:0x77727d,roughness:.9});
function box(x,y,z,w,h,d,material=mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y+h/2,z);scene.add(m);return m;}
// Simple architectural navigation test: perimeter walls, door gaps, rooms and scale markers.
box(0,0,-8,18,3,.25,dark); box(-9,0,0,.25,3,16,dark); box(9,0,0,.25,3,16,dark);
box(-5,0,8,8,3,.25,dark); box(5,0,8,8,3,.25,dark);
box(-4,0,-2,.2,2.8,8,mat); box(2,0,-2,.2,2.8,8,mat);
box(-6,0,2,2,1.1,2,accent); box(0,0,2,1.5,.7,1.5,dark); box(5,0,-3,2,2.2,2,accent);
box(0,0,-6,1.2,2.2,.12,accent); // direction marker
// Human-height reference (1.70 m) and eye-height reference (1.60 m).
box(-7,0,-5,.05,1.7,.05,accent); box(-6.8,0,-5,.05,1.6,.05,dark);
const marker=new THREE.Mesh(new THREE.ConeGeometry(.18,.5,16),accent); marker.rotation.x=Math.PI/2; marker.position.set(0,1.5,-5);scene.add(marker);

const locomotion=new Locomotion(rig,camera);
const gestures=new GestureEngine();
let desktopHands=null, latestHands=[], activeHand="—", fps=0, frames=0, lastFps=performance.now();
const xr=new XRManager(renderer,camera,s=>{$("xr-status").textContent=s;},hands=>{latestHands=hands;});
function status(id,value){$(id).textContent=value;}
function showMessage(s){$("message").textContent=s;}
function chooseGesture(hands){
  const chosen=resolveHands(hands);
  activeHand=chosen?.label||"—";
  if(!chosen){gestures.update(null,false);locomotion.setGesture("none");status("hand-status","No hand detected");status("active-hand","—");status("active-gesture","None");return;}
  const gesture=gestures.update(chosen.metrics,true);
  locomotion.setGesture(gesture);
  status("hand-status","Tracking");status("active-hand",activeHand);
  status("active-gesture",gesture==="index"?"Pinch walk":gesture==="pinky"?"Right turn":gesture==="ring"?"Left turn":"None");
  statusBeacon.material.color.set(gesture==="none"?0x77727d:gesture==="index"?0x35b779:gesture==="pinky"?0xe34b9d:0x4b8fe3);
  $("vr-hud").textContent=`${activeHand.toUpperCase()} HAND · ${gesture.toUpperCase()}`;
}
$("start-camera").addEventListener("click",async()=>{
  try{
    if(renderer.xr.isPresenting) throw new Error("Stop the VR session before starting desktop camera tracking.");
    desktopHands=new DesktopHands($("camera-video"),$("landmark-canvas"),hands=>{latestHands=hands;chooseGesture(hands);},showMessage);
    await desktopHands.start(); $("start-camera").disabled=true; $("stop-camera").disabled=false;
  }catch(e){showMessage(e.message);status("hand-status","Unavailable");}
});
$("stop-camera").addEventListener("click",()=>{
  desktopHands?.stop();desktopHands=null;latestHands=[];gestures.reset();locomotion.setGesture("none");
  $("start-camera").disabled=false;$("stop-camera").disabled=true;status("hand-status","Not active");status("active-gesture","None");
});
$("enter-vr").addEventListener("click",async()=>{
  try{
    if(xr.session){await xr.exit();$("enter-vr").textContent="Enter VR";return;}
    if(desktopHands){desktopHands.stop();desktopHands=null;$("start-camera").disabled=false;$("stop-camera").disabled=true;}
    const session=await xr.enter();$("enter-vr").textContent="Exit VR";
    session.addEventListener("end",()=>{$("enter-vr").textContent="Enter VR";});
  }catch(e){showMessage(e.message);status("xr-status","Unavailable");}
});
$("reset").addEventListener("click",()=>{locomotion.reset();camera.position.set(0,1.6,4.5);
// Small camera-attached status beacon: visible in desktop and inside the headset.
const statusBeacon=new THREE.Mesh(new THREE.SphereGeometry(.018,12,12),new THREE.MeshBasicMaterial({color:0x77727d}));
statusBeacon.position.set(-.22,-.20,-.85); camera.add(statusBeacon);camera.rotation.set(0,0,0);gestures.reset();});
const keys={};
addEventListener("keydown",e=>{keys[e.code]=true;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();});
addEventListener("keyup",e=>keys[e.code]=false);
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{if(renderer.xr.isPresenting)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointermove",e=>{if(!dragging||renderer.xr.isPresenting)return;camera.rotation.order="YXZ";camera.rotation.y-=(e.clientX-lastX)*.004;camera.rotation.x=Math.max(-1.25,Math.min(1.25,camera.rotation.x-(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY;});

function resize(){
  const w=$("viewport").clientWidth,h=$("viewport").clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe($("viewport")); resize();
const clock=new THREE.Clock();
renderer.setAnimationLoop((time,frame)=>{
  const dt=Math.min(clock.getDelta(),.05);
  if(renderer.xr.isPresenting){
    xr.readHands(frame);
    chooseGesture(latestHands);
    // XR camera pose remains native. Only the locomotion rig is translated/rotated.
    locomotion.update(dt);
  }else{
    const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
    const t=Number(!!(keys.ArrowRight))-Number(!!(keys.ArrowLeft));
    if(!desktopHands) chooseGesture([]);
    locomotion.update(dt,{keyboardForward:f,keyboardTurn:t});
  }
  renderer.render(scene,camera);
  frames++; if(time-lastFps>=1000){fps=frames;frames=0;lastFps=time;status("fps",String(fps));}
  status("forward-speed",`${(locomotion.forward*locomotion.walkSpeed).toFixed(2)} m/s`);
  status("turn-speed",`${(locomotion.turn*locomotion.turnSpeed).toFixed(2)} rad/s`);
});
