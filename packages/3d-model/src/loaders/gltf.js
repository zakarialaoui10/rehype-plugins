export async function loadGLTF(THREE, config) {
  const { GLTFLoader } = await import(
    'three/addons/loaders/GLTFLoader.js'
  );

  const loader = new GLTFLoader();

  const gltf = await loader.loadAsync(config.src);

  return {
    object: gltf.scene,
    animations: gltf.animations,
  };
}