# Olfactory Systems — Perceptual santralistanbul

Zehra Karadağ · Istanbul Bilgi University · Experimental Workshop

The scents of eight plants in front of the Gastronomy building, mapped through a perception survey onto the real santralistanbul campus model. Each scent becomes a pavilion whose type comes from its molecular skeleton (ring → centric room, chain → gallery, bridged → ridge room); plant size, participants' answers, buildings, paths and wind decide its size, form and place. Bilingual (TR / EN).

**Live page:** https://karadagzehra2-jpg.github.io/olfactory-systems/

## Quest 3 (WebXR)
Open the live page in the **Quest Browser** (HTTPS) → section 06 · VR → **VR**.

| Input | Action |
|---|---|
| Thumb + index pinch | walk where you look |
| Thumb + ring pinch | turn left |
| Thumb + pinky pinch | turn right |
| Panel at your left hip (touch) | shared / P1 / P2 / P3 perception · real ↔ perceived |

Desktop: drag to look, W/S walk, A/D turn, Q/E up/down, R reset, O overview; **Start Camera** lets you walk with the same pinches in front of your webcam (MediaPipe).

Buttons: Enter VR, Start Camera, Stop Camera, Reset Position. Debug panel: XR session, hand tracking, active pinch, forward speed, rotation speed, scale, FPS.

## 1:70 scale — how it is applied
- Scale ratio `1 / 70`, reference person 1.70 m, eye height 1.60 m → `1.60 / 70 ≈ 0.02286` model units.
- The design is held as a **1:70 model** (`MODEL = 1/70`) inside a **root** group shown at `×70`, so for the visitor 1 scene unit = 1 m.
- The WebXR head pose (position and rotation) is used **as measured by Quest 3, in real metres**; it is never multiplied by 1/70, and eye height is never forced to a fixed value. Walking and turning move a rig (the "dolly") around the tracked head, so your real head movement is always preserved.
- **1:70 model** (panel or button) sets the root to `×1` and places the model in front of you at table height: you look at the 1:70 model at its real size.
- On the desktop (no headset) the eye is placed at 1.60 m.

## Gesture engine (same for Quest 3 and webcam)
Points used: wrist, middle knuckle, thumb tip, index tip, ring tip, pinky tip — from **WebXR joint poses** on Quest 3 and from **MediaPipe Hand Landmarker** (landmarks 0, 9, 4, 8, 16, 20) on the desktop.
Each thumb-to-finger distance is divided by the wrist → middle-knuckle length (hand-size normalised). Hysteresis: pinch on below **0.22**, off above **0.32**. Priority when several pinches are on: **walk > right > left**. A lost hand releases its gestures, so movement stops. Speed 1.2–1.3 m/s, turn 40°/s, both multiplied by frame time (frame-rate independent).

## Publish with GitHub Pages
1. Create a public repository and upload `index.html` and `README.md` (no build step, no server; libraries load from fixed-version CDN links).
2. Settings → Pages → Branch `main`, folder `/ (root)` → Save. After 1–2 minutes the page is live over HTTPS.

## Test on Quest 3
1. Make sure hand tracking is switched on in the Quest settings.
2. Open the live link in the **Quest Browser**, go to the 3D view and press the VR button.
3. Put the controllers down; pinch thumb + index to walk, thumb + pinky to turn right, thumb + ring to turn left; release to stop. If no hands are seen after 6 s the debug panel says so (controllers still work).

**Status:** tested on desktop Chrome and with a simulated headset (mocked WebXR session with hand joints). **Not yet tested on a real Quest 3.**

