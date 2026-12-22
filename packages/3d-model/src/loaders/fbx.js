export async function loadFBX(THREE, config) {
  const { FBXLoader } = await import(
    'three/addons/loaders/FBXLoader.js'
  );

  const loader = new FBXLoader();

  const object = await loader.loadAsync(config.src);

  return {
    object,
    animations: object.animations ?? [],
  };
}