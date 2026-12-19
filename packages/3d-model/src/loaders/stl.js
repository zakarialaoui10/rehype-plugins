export async function loadSTL(THREE, config) {
  const { STLLoader } = await import(
    'three/addons/loaders/STLLoader.js'
  );

  const loader = new STLLoader();

  const geometry = await loader.loadAsync(config.src);

  const material = new THREE.MeshStandardMaterial({
    color: config.color ?? '#aaaaaa',
    metalness: config.metalness ?? 0.2,
    roughness: config.roughness ?? 0.6,
  });

  const object = new THREE.Mesh(geometry, material);

  return {
    object,
    animations: [],
  };
}