export async function loadOBJ(THREE, config) {
  const { OBJLoader } = await import(
    'three/addons/loaders/OBJLoader.js'
  );

  const loader = new OBJLoader();

  if (config.mtl) {
    const { MTLLoader } = await import(
      'three/addons/loaders/MTLLoader.js'
    );

    const materialLoader = new MTLLoader();

    const materials = await materialLoader.loadAsync(config.mtl);

    materials.preload();

    loader.setMaterials(materials);
  }

  const object = await loader.loadAsync(config.src);

  return {
    object,
    animations: [],
  };
}