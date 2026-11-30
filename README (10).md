# WebXR Quest 3 — Hand Tracking Locomotion

A static, GitHub Pages-compatible Three.js prototype. It provides desktop keyboard/mouse navigation, optional webcam hand tracking with MediaPipe Tasks Vision, and native WebXR hand-joint tracking in Quest Browser.

## 1. Run locally

Camera and WebXR require a secure context. Use GitHub Pages (HTTPS), or a local HTTPS development server. Opening `index.html` directly with `file://` will not work for camera/WebXR.

No build step or backend is required. All dependencies are loaded from pinned CDN URLs.

## 2. Publish with GitHub Pages

1. Create a GitHub repository named `webxr-quest3`.
2. Upload the contents of this folder (the `index.html`, `css`, `js`, `assets`, and `README.md` must be at the repository root).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Wait for the Pages URL, then open it on desktop or Quest Browser.

Relative paths (`./css/...`, `./js/...`) are used so the project also works when hosted under a repository subdirectory.

## 3. Controls

### Desktop
- `W` / `Arrow Up`: move forward
- `S` / `Arrow Down`: move backward
- `Arrow Left` / `Arrow Right`: turn
- Drag the 3D viewport: look around
- **Start Camera**: explicitly request webcam permission and start MediaPipe hand tracking
- Thumb + index pinch: move forward
- Thumb + pinky pinch: turn right
- Thumb + ring pinch: turn left
- Release all pinches: stop

### Meta Quest 3
1. Open the HTTPS GitHub Pages URL in Meta Quest Browser.
2. Press **Enter VR**.
3. Accept the browser's VR/hand-tracking permissions if prompted.
4. Enable hand tracking in Quest settings if it is not already enabled.
5. Use thumb-index to walk, thumb-pinky to turn right, and thumb-ring to turn left.
6. End VR using the Quest system menu or the app's Exit VR button.

The app requests `hand-tracking` and `local-floor` as optional WebXR features. If the browser/device does not expose hand joints, hand locomotion will not work; the app does not claim controller-free support unless native hand tracking is available.

## 4. Scale: 1:70 source model vs. human-scale VR

This prototype uses **1 Three.js world unit = 1 metre**. A human-height reference is 1.70 m and the reference eye height is 1.60 m.

A physical architectural model drawn/built at 1:70 is a miniature representation. To experience that architecture from a human first-person perspective, convert the imported miniature model geometry to full size by applying a **70× scale to the model root**, not to the XR camera or head-pose data. For example, a 3.50 m real wall is 0.05 m in a 1:70 model; after multiplying the model root by 70 it is 3.50 world units tall.

The Quest headset's real head translation and rotation are left untouched. The XR camera's physical tracking is not multiplied by 1/70. The desktop camera starts at 1.60 m for the reference view; in VR the user's real tracked eye height and head motion are preserved. This avoids the common mistake of scaling the user's head movement along with the miniature model.

If your source GLB is already authored at full architectural dimensions, do **not** apply the 70× scale. Keep the scale conversion in one place (the imported model root) and document the source unit convention.

## 5. Replace the sample scene with your model

Place your `.glb` or `.gltf` in `assets/models/`. Import it from `js/main.js` with Three.js `GLTFLoader` and add `gltf.scene` to a dedicated `modelRoot` group. If the model is in 1:70 miniature dimensions, set `modelRoot.scale.setScalar(70)` once. Keep the locomotion rig and XR camera unscaled.

## 6. Shared gesture logic

`js/gestures.js` is the common engine for desktop and XR input. Both tracking systems send normalized fingertip distances (pinch distance divided by palm width). Press and release thresholds provide hysteresis. Gesture priority is index → pinky → ring, so two simultaneous pinches cannot combine into mixed movement. No detected hand resets movement to zero.

## 7. Connect the scent–EEG design brief

The included geometry is only a navigation test scene. The workshop brief requires the **shared, consented and de-identified EEG–blend dataset** to materially influence the spatial system. Add your data-processing/mapping layer separately from hand locomotion:

`EEG feature / time window → normalization → design parameter → spatial response`

For a first demonstrator, use one documented numeric EEG-derived feature and map its normalized value to one measurable spatial property, such as surface amplitude, spacing, light intensity, or transition speed. Label synthetic data as synthetic. Do not describe EEG as reading a memory or objectively detecting a specific emotion. Do not publish identifiable EEG or personal memory records.

## 8. Limitations and honest test status

- This project has not been verified on a physical Quest 3 in this environment. Test on the actual headset before presenting it as device-validated.
- WebXR hand tracking depends on browser/device support and user permissions.
- Desktop MediaPipe requires webcam permission and a secure context.
- The sample environment is deliberately simple; it is not the final architectural design.
- Network access is needed to load pinned CDN modules and the MediaPipe model.
