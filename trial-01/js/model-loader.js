import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/**
 * Loads an architectural GLB/GLTF into a dedicated root.
 * Set sourceScale=70 only when the source geometry is a true 1:70 miniature.
 * Full-size metre-based models should use sourceScale=1.
 */
export async function loadArchitecturalModel(url, { sourceScale=1 } = {}) {
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(url);
  const modelRoot = gltf.scene;
  modelRoot.scale.setScalar(sourceScale);
  modelRoot.updateMatrixWorld(true);
  return { modelRoot, animations: gltf.animations, parser: gltf.parser };
}
