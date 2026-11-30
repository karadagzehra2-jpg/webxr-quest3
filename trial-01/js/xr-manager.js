import * as THREE from "three";
import { normalizedPinch } from "./gestures.js";

function jointPose(frame, hand, name, refSpace) {
  const joint=hand?.get(name);
  if(!joint) return null;
  const pose=frame.getJointPose(joint,refSpace);
  return pose ? pose.transform.position : null;
}

export class XRManager {
  constructor(renderer, camera, onStatus, onHands) {
    this.renderer=renderer; this.camera=camera; this.onStatus=onStatus; this.onHands=onHands; this.session=null;
  }
  async enter() {
    if(!navigator.xr) throw new Error("WebXR is not available in this browser. Open this HTTPS page in Quest Browser.");
    const supported=await navigator.xr.isSessionSupported("immersive-vr");
    if(!supported) throw new Error("Immersive VR is not supported on this device/browser.");
    this.session=await navigator.xr.requestSession("immersive-vr",{
      optionalFeatures:["hand-tracking","local-floor"]
    });
    await this.renderer.xr.setSession(this.session);
    this.session.addEventListener("end",()=>{this.session=null;this.onHands([]);this.onStatus("Not active");});
    this.onStatus("Active · Quest WebXR");
    return this.session;
  }
  async exit(){if(this.session) await this.session.end();}
  readHands(frame) {
    if(!this.session||!frame){this.onHands([]);return;}
    const refSpace=this.renderer.xr.getReferenceSpace();
    const found=[];
    for(const [i,source] of this.session.inputSources.entries()){
      if(!source.hand) continue;
      const thumb=jointPose(frame,source.hand,"thumb-tip",refSpace);
      const index=jointPose(frame,source.hand,"index-finger-tip",refSpace);
      const ring=jointPose(frame,source.hand,"ring-finger-tip",refSpace);
      const pinky=jointPose(frame,source.hand,"pinky-finger-tip",refSpace);
      const indexM=jointPose(frame,source.hand,"index-finger-metacarpal",refSpace);
      const pinkyM=jointPose(frame,source.hand,"pinky-finger-metacarpal",refSpace);
      if(!thumb||!index||!ring||!pinky||!indexM||!pinkyM) continue;
      const palmSpan=Math.hypot(indexM.x-pinkyM.x,indexM.y-pinkyM.y,indexM.z-pinkyM.z);
      const metrics={
        index:normalizedPinch(thumb,index,indexM,pinkyM),
        ring:normalizedPinch(thumb,ring,indexM,pinkyM),
        pinky:normalizedPinch(thumb,pinky,indexM,pinkyM)
      };
      found.push({label:source.handedness||`Hand ${i+1}`,metrics,palmSpan});
    }
    this.onHands(found);
  }
}
