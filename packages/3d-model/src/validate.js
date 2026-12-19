const FORMATS = ['gltf', 'glb', 'obj', 'stl', 'fbx'];

export function validateModel(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('Model configuration must be an object.');
  }

  if (!FORMATS.includes(config.format)) {
    throw new Error(
      `Unsupported format "${config.format}". Supported formats: ${FORMATS.join(', ')}`
    );
  }

  if (typeof config.src !== 'string' || !config.src.trim()) {
    throw new Error('A valid model src is required.');
  }

  if (config.format === 'obj' && config.mtl !== undefined) {
    if (typeof config.mtl !== 'string') {
      throw new Error('The mtl property must be a string.');
    }
  }

  return config;
}