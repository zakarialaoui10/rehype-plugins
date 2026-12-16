import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { tags } from "ziko/dom";

const readSceneData = async (element) => {
  if (element.dataset.threeScene) {
    return JSON.parse(element.dataset.threeScene);
  }

  const url = element.dataset.threeUrl;
  if (!url) {
    throw new Error("rehype-three scene container has no scene data or URL.");
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load Three.js scene from ${url}: ${response.status}`);
  }
  return response.json();
};

const createScene = (data) => {
  if (
    !data ||
    typeof data !== "object" ||
    !data.object ||
    typeof data.object.type !== "string"
  ) {
    throw new TypeError("The loaded JSON is not a Three.js Object3D.toJSON() scene.");
  }

  const object = new THREE.ObjectLoader().parse(data);
  const scene = object.isScene ? object : new THREE.Scene().add(object);
  let hasLight = false;
  let camera = null;

  scene.traverse((child) => {
    if (child.isLight) hasLight = true;
    if (!camera && child.isCamera) camera = child;
  });

  if (!hasLight) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(4, 8, 6);
    scene.add(light);
  }

  const bounds = new THREE.Box3().setFromObject(scene);
  const center = bounds.isEmpty()
    ? new THREE.Vector3()
    : bounds.getCenter(new THREE.Vector3());
  const size = bounds.isEmpty()
    ? new THREE.Vector3(2, 2, 2)
    : bounds.getSize(new THREE.Vector3());
  const extent = Math.max(size.x, size.y, size.z, 1);

  if (!camera) {
    camera = new THREE.PerspectiveCamera(45, 1, extent / 1000, extent * 100);
    camera.position.set(
      center.x + extent * 1.7,
      center.y + extent * 1.3,
      center.z + extent * 1.7,
    );
    camera.lookAt(center);
  }

  return { scene, camera, center };
};

const mountScene = async (element) => {
  const viewport = tags
    .div({
      style: {
        width: "100%",
        height: "100%",
      },
    })
    .mount(element);

  try {
    const sceneData = await readSceneData(element);
    const { scene, camera, center } = createScene(sceneData);
    const canvas = tags.canvas({
      style: {
        display: "block",
        width: "100%",
        height: "100%",
      },
    });
    viewport.append(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas.element,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const controls = new OrbitControls(camera, canvas.element);
    controls.target.copy(center);
    controls.addEventListener("change", () => renderer.render(scene, camera));

    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      if (camera.isPerspectiveCamera) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      renderer.render(scene, camera);
    };

    if (typeof ResizeObserver === "function") {
      new ResizeObserver(resize).observe(element);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    viewport.clear().append(
      tags.p({ role: "alert" }, `Unable to render Three.js scene: ${message}`),
    );
    throw error;
  }
};

const initThreeScenes = () => {
  document.querySelectorAll("[data-three]").forEach((element) => {
    if (element.dataset.rendered || element.dataset.loading) return;
    element.dataset.loading = "true";

    mountScene(element)
      .then(() => {
        element.dataset.rendered = "true";
        delete element.dataset.loading;
      })
      .catch((error) => {
        delete element.dataset.loading;
        console.error("rehype-three failed to render a scene.", error);
      });
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initThreeScenes);
} else {
  initThreeScenes();
}
