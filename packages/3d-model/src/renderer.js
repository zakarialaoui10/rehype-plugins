import * as THREE from 'three';
import { tags } from 'ziko/dom';

import { loadModel } from './loaders/index.js';

export async function renderModel(container, config) {
  const width = container.clientWidth || 600;
  const height = config.height ?? 400;

  container.style.position = 'relative';
  container.style.width = '100%';
  container.style.height =
    typeof height === 'number' ? `${height}px` : height;
  container.style.overflow = 'hidden';

  const scene = new THREE.Scene();

  if (config.background) {
    scene.background = new THREE.Color(config.background);
  }

  const cameraConfig = config.camera ?? {};

  const camera = new THREE.PerspectiveCamera(
    cameraConfig.fov ?? 45,
    width / height,
    0.1,
    1000
  );

  camera.position.set(
    ...(cameraConfig.position ?? [4, 3, 5])
  );

  const canvas = tags.canvas({
    style: {
      display: 'block',
      width: '100%',
      height: '100%',
    },
  });
  canvas.mount(container);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas.element,
    antialias: true,
    alpha: true,
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(width, height, false);

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // Lighting

  const ambient = new THREE.AmbientLight(0xffffff, 1.5);

  const directional = new THREE.DirectionalLight(
    0xffffff,
    2
  );

  directional.position.set(5, 10, 7);

  scene.add(ambient, directional);

  // Load model

  const { object, animations = [] } = await loadModel(
    THREE,
    config
  );

  scene.add(object);

  // Center and fit model

  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  object.position.sub(center);

  const maxDimension = Math.max(size.x, size.y, size.z) || 1;

  const distance =
    (maxDimension / 2) /
    Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  camera.position.set(
    distance * 1.2,
    distance * 0.8,
    distance * 1.2
  );

  camera.near = Math.max(distance / 100, 0.001);
  camera.far = distance * 100;
  camera.updateProjectionMatrix();

  // Orbit controls

  let controls;

  if (config.controls !== false) {
    const { OrbitControls } = await import(
      'three/addons/controls/OrbitControls.js'
    );

    controls = new OrbitControls(
      camera,
      renderer.domElement
    );

    controls.enableDamping = true;
    controls.autoRotate =
      config.autoRotate ?? false;

    controls.target.set(0, 0, 0);
    controls.update();
  }

  // Animations

  const mixer = animations.length
    ? new THREE.AnimationMixer(object)
    : null;

  if (mixer && config.animation !== false) {
    for (const clip of animations) {
      mixer.clipAction(clip).play();
    }
  }

  const clock = new THREE.Clock();

  let animationFrame;
  let disposed = false;

  function animate() {
    if (disposed) return;

    animationFrame = requestAnimationFrame(animate);

    const delta = clock.getDelta();

    mixer?.update(delta);
    controls?.update();

    renderer.render(scene, camera);
  }

  animate();

  // Responsive rendering

  const observer = new ResizeObserver(([entry]) => {
    if (!entry) return;

    const { width } = entry.contentRect;

    if (!width) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  });

  observer.observe(container);

  // Cleanup

  return {
    scene,
    camera,
    renderer,
    object,

    dispose() {
      disposed = true;

      cancelAnimationFrame(animationFrame);
      observer.disconnect();

      controls?.dispose();

      scene.traverse((child) => {
        if (child.geometry) {
          child.geometry.dispose();
        }

        if (child.material) {
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];

          for (const material of materials) {
            for (const value of Object.values(material)) {
              if (value?.isTexture) value.dispose();
            }

            material.dispose();
          }
        }
      });

      renderer.dispose();
      canvas.element.remove();
    },
  };
}