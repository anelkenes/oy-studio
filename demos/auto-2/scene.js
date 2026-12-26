import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRenderer, fitRenderer } from '../vendor/boot.js';

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.42, ...extras });
}

function makeSUV({ color, scale = 1, roof = 0.72 }) {
  const g = new THREE.Group();
  const paint = mat(color, { metalness: 0.55, roughness: 0.28 });
  const dark = mat(0x1a1d1b, { metalness: 0.3, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8eabc0, metalness: 0.1, roughness: 0.08, transmission: 0.35, transparent: true, opacity: 0.72,
  });

  const body = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.62, 4.35, 4, 0.12), paint);
  body.position.y = 0.78;
  const hood = new THREE.Mesh(new RoundedBoxGeometry(2.02, 0.22, 1.35, 3, 0.08), paint);
  hood.position.set(0, 1.12, 1.35);
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.95, roof, 2.15, 4, 0.1), paint);
  cabin.position.set(0, 1.18 + roof * 0.15, -0.35);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(1.82, roof * 0.72, 2.0, 3, 0.08), glassMat);
  glass.position.set(0, 1.22 + roof * 0.12, -0.32);
  const bumperF = new THREE.Mesh(new RoundedBoxGeometry(2.12, 0.22, 0.28, 2, 0.06), dark);
  bumperF.position.set(0, 0.5, 2.18);
  const bumperR = bumperF.clone();
  bumperR.position.z = -2.18;
  g.add(body, hood, cabin, glass, bumperF, bumperR);

  const lampMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, emissive: 0xffe6b0, emissiveIntensity: 0.8 });
  [[-0.72, 2.16], [0.72, 2.16]].forEach(([x, z]) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.08), lampMat);
    lamp.position.set(x, 0.86, z);
    g.add(lamp);
  });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x7a1d1d, emissive: 0x5a1010, emissiveIntensity: 0.5 });
  [[-0.78, -2.16], [0.78, -2.16]].forEach(([x, z]) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), tailMat);
    lamp.position.set(x, 0.9, z);
    g.add(lamp);
  });

  const tireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 22);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.32, 16);
  const tireMat = mat(0x161616, { roughness: 0.78, metalness: 0.15 });
  const rimMat = mat(0xc5c1b6, { roughness: 0.25, metalness: 0.85 });
  [[-1.08, 1.38], [1.08, 1.38], [-1.08, -1.42], [1.08, -1.42]].forEach(([x, z]) => {
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(x, 0.4, z);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, 0.4, z);
    g.add(tire, rim);
  });
  g.scale.setScalar(scale);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export const CARS = [
  { id: 0, name: 'Qulan 4.0', price: 6400000, color: 0xc46b3a, scale: 0.92, roof: 0.62 },
  { id: 1, name: 'Arba Cross', price: 8900000, color: 0x3f5a45, scale: 1, roof: 0.72 },
  { id: 2, name: 'Tau XL', price: 12400000, color: 0xd9d3c5, scale: 1.12, roof: 0.86 },
];

export function startScene({ canvas, onReady, onFail, onCar }) {
  let renderer;
  try { renderer = createRenderer(THREE, canvas); }
  catch (e) { onFail(e); return null; }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a261e);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(5.2, 2.2, 6.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4.5;
  controls.maxDistance = 10;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0, 0.8, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xf4efe6, 0x1a261e, 0.6));
  const key = new THREE.DirectionalLight(0xffe6c8, 1.3);
  key.position.set(5, 8, 4);
  scene.add(key);

  const turntable = new THREE.Group();
  scene.add(turntable);
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.3, 3.3, 0.12, 48),
    mat(0x2c4033, { roughness: 0.6 })
  );
  disc.position.y = 0.06;
  turntable.add(disc);

  const models = CARS.map((c) => {
    const m = makeSUV(c);
    m.visible = c.id === 0;
    turntable.add(m);
    return m;
  });

  let current = 0;
  function setCar(i) {
    current = i;
    models.forEach((m, idx) => { m.visible = idx === i; });
    onCar(CARS[i]);
  }

  function resize() { fitRenderer(renderer, camera, canvas); }
  resize();
  window.addEventListener('resize', resize);

  const shot = new URLSearchParams(location.search).has('shot');
  let frames = 0;
  function tick() {
    if (!shot) turntable.rotation.y += 0.004;
    controls.update();
    renderer.render(scene, camera);
    if (shot && ++frames > 12) return;
    requestAnimationFrame(tick);
  }
  setCar(0);
  onReady();
  tick();
  return { setCar };
}
