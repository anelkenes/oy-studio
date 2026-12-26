import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createRenderer, fitRenderer } from '../vendor/boot.js';

const ROOMS = {
  all: { pos: [8.5, 9.5, 10.5], target: [0, 0.6, 0] },
  living: { pos: [1.2, 4.2, 6.4], target: [-1.6, 0.5, 1.4] },
  kitchen: { pos: [5.8, 4.0, 3.2], target: [2.4, 0.5, 1.6] },
  bed: { pos: [-4.8, 3.8, -1.2], target: [-2.2, 0.5, -1.8] },
  kids: { pos: [4.6, 3.8, -2.4], target: [2.3, 0.5, -1.8] },
};

function box(w, h, d, color, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7 })
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function startScene({ canvas, onReady, onFail }) {
  let renderer;
  try { renderer = createRenderer(THREE, canvas); }
  catch (e) { onFail(e); return null; }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd5e0d2);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  camera.position.set(...ROOMS.all.pos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(...ROOMS.all.target);

  const hemi = new THREE.HemisphereLight(0xfff4dd, 0x8aa07a, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d2, 1.2);
  sun.position.set(6, 12, 4);
  scene.add(sun);
  const lamps = [];

  const floor = box(10.4, 0.12, 8.2, 0xcbb79a, 0, 0, 0);
  scene.add(floor);

  // walls: cutaway, south wall omitted
  scene.add(box(10.4, 2.5, 0.12, 0xf3eee4, 0, 1.25, -4.1));
  scene.add(box(0.12, 2.5, 8.2, 0xf3eee4, -5.2, 1.25, 0));
  scene.add(box(0.12, 2.5, 8.2, 0xece4d6, 5.2, 1.25, 0));
  scene.add(box(0.12, 2.5, 4.4, 0xe7e0d2, 0.2, 1.25, -1.9));
  scene.add(box(4.8, 2.5, 0.12, 0xe7e0d2, -2.7, 1.25, 0.2));
  scene.add(box(4.6, 2.5, 0.12, 0xe7e0d2, 2.8, 1.25, 0.2));

  // living
  scene.add(box(2.4, 0.42, 0.9, 0x3f6b4a, -2.4, 0.33, 2.3));
  scene.add(box(0.9, 0.42, 1.6, 0x355c40, -3.5, 0.33, 1.5));
  scene.add(box(1.2, 0.28, 0.7, 0xc46b4a, -2.1, 0.26, 1.2));
  // kitchen
  scene.add(box(2.6, 0.9, 0.6, 0xd9c7a4, 2.6, 0.57, 3.4));
  scene.add(box(0.7, 1.6, 0.6, 0x8aa0c2, 4.4, 0.92, 3.4));
  scene.add(box(1.1, 0.08, 0.7, 0xf7f1e6, 2.2, 1.05, 2.2));
  // bedroom
  scene.add(box(2.1, 0.38, 1.7, 0xd7c3b0, -2.6, 0.31, -2.1));
  scene.add(box(2.1, 0.18, 0.4, 0xf7f1e6, -2.6, 0.58, -2.8));
  // kids
  scene.add(box(1.6, 0.32, 1.2, 0x7ea0c4, 2.5, 0.28, -2.0));
  scene.add(box(0.7, 0.7, 0.4, 0xc46b4a, 3.8, 0.47, -2.6));

  [[-2.4, 2.2], [2.6, 2.4], [-2.6, -2.0], [2.5, -1.9]].forEach(([x, z]) => {
    const lamp = new THREE.PointLight(0xffc27a, 0, 6);
    lamp.position.set(x, 2.1, z);
    scene.add(lamp);
    lamps.push(lamp);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0x000000 })
    );
    bulb.position.copy(lamp.position);
    scene.add(bulb);
    lamp.userData.bulb = bulb;
  });

  let night = false;
  let goal = { pos: new THREE.Vector3(...ROOMS.all.pos), target: new THREE.Vector3(...ROOMS.all.target) };

  function setRoom(name) {
    const r = ROOMS[name] || ROOMS.all;
    goal = { pos: new THREE.Vector3(...r.pos), target: new THREE.Vector3(...r.target) };
  }

  function setNight(on) {
    night = on;
    scene.background = new THREE.Color(on ? 0x1b2430 : 0xd5e0d2);
    hemi.intensity = on ? 0.18 : 0.95;
    sun.intensity = on ? 0.12 : 1.2;
    lamps.forEach((l) => {
      l.intensity = on ? 1.6 : 0;
      l.userData.bulb.material.emissive = new THREE.Color(on ? 0xffc27a : 0x000000);
    });
  }

  function resize() { fitRenderer(renderer, camera, canvas); }
  resize();
  window.addEventListener('resize', resize);

  const shot = new URLSearchParams(location.search).has('shot');
  let frames = 0;
  function tick() {
    camera.position.lerp(goal.pos, 0.06);
    controls.target.lerp(goal.target, 0.08);
    controls.update();
    renderer.render(scene, camera);
    if (shot && ++frames > 12) return;
    requestAnimationFrame(tick);
  }
  onReady();
  tick();
  return { setRoom, setNight, isNight: () => night };
}
