import { loadGLTF } from './gltf.js';
import { loadOBJ } from './obj.js';
import { loadSTL } from './stl.js';
import { loadFBX } from './fbx.js';

const loaders = {
  gltf: loadGLTF,
  glb: loadGLTF,
  obj: loadOBJ,
  stl: loadSTL,
  fbx: loadFBX,
};

export function loadModel(THREE, config) {
  return loaders[config.format](THREE, config);
}