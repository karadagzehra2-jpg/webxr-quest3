import { FilesetResolver, HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";
import { normalizedPinch } from "./gestures.js";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export class DesktopHands {
  constructor(video, canvas, onHands, onStatus) {
    this.video=video; this.canvas=canvas; this.onHands=onHands; this.onStatus=onStatus;
    this.stream=null; this.landmarker=null; this.running=false; this.busy=false; this.lastVideoTime=-1;
    this.ctx=canvas.getContext("2d");
  }
  async start() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera API unavailable. Use HTTPS or localhost.");
    this.onStatus("Requesting camera permission…");
    this.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:640},height:{ideal:480}},audio:false});
    this.video.srcObject=this.stream;
    await this.video.play();
    const vision=await FilesetResolver.forVisionTasks(WASM);
    this.landmarker=await HandLandmarker.createFromOptions(vision,{
      baseOptions:{modelAssetPath:MODEL,delegate:"GPU"},
      runningMode:"VIDEO",numHands:2,
      minHandDetectionConfidence:.55,minHandPresenceConfidence:.5,minTrackingConfidence:.5
    });
    this.video.style.display="block"; this.canvas.style.display="block";
    this.running=true; this.onStatus("Webcam hand tracking active.");
    this.loop();
  }
  loop() {
    if (!this.running) return;
    if (this.video.readyState>=2 && this.video.currentTime!==this.lastVideoTime && !this.busy) {
      this.busy=true; this.lastVideoTime=this.video.currentTime;
      try {
        const result=this.landmarker.detectForVideo(this.video, performance.now());
        const hands=(result.landmarks||[]).map((p,i)=>{
          const palmSpan=Math.hypot(p[5].x-p[17].x,p[5].y-p[17].y,p[5].z-p[17].z);
          return {
            label: result.handednesses?.[i]?.[0]?.categoryName || `Hand ${i+1}`,
            palmSpan,
            metrics:{
              index:normalizedPinch(p[4],p[8],p[5],p[17]),
              ring:normalizedPinch(p[4],p[16],p[5],p[17]),
              pinky:normalizedPinch(p[4],p[20],p[5],p[17])
            },
            points:p
          };
        });
        this.draw(result.landmarks||[]);
        this.onHands(hands);
      } catch(e) { this.onStatus(`Hand tracking error: ${e.message}`); }
      finally { this.busy=false; }
    }
    this.raf=requestAnimationFrame(()=>this.loop());
  }
  draw(all) {
    const w=this.video.videoWidth||640,h=this.video.videoHeight||480;
    if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
    this.ctx.clearRect(0,0,w,h); this.ctx.fillStyle="#e34b9d";
    for(const hand of all) for(const p of hand){this.ctx.beginPath();this.ctx.arc(p.x*w,p.y*h,3,0,Math.PI*2);this.ctx.fill();}
  }
  stop() {
    this.running=false; cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach(t=>t.stop()); this.stream=null;
    this.landmarker?.close(); this.landmarker=null;
    this.video.srcObject=null; this.video.style.display="none"; this.canvas.style.display="none";
    this.onHands([]); this.onStatus("Camera stopped.");
  }
}
