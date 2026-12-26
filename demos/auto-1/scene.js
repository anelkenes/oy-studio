import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createRenderer, fitRenderer } from '../vendor/boot.js';

const BASE = 18900000;

export function startScene({ canvas, onReady, onFail, onPrice }) {
  let renderer;
  try { renderer = createRenderer(THREE, canvas); }
  catch (e) { onFail(e); return null; }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcfd9dc);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(4.2, 1.5, 5.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3.4;
  controls.maxDistance = 8;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0, 0.55, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.7;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x8aa0a8, 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 8, 3);
  scene.add(key);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(6, 48),
    new THREE.MeshStandardMaterial({ color: 0xd5e0e3, roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const paintMats = [];
  const rimMats = [];
  const wheelRoots = [];
  let paintAdd = 0;
  let wheelAdd = 0;
  let car;

  function price() {
    onPrice(BASE + paintAdd + wheelAdd);
  }

  function setPaint(hex, add) {
    paintAdd = add;
    paintMats.forEach((m) => m.color.set(hex));
    price();
  }

  function setWheels(kind, add) {
    wheelAdd = add;
    const scale = kind === 'forge' ? 1.08 : kind === 'sport' ? 1.04 : 1;
    const color = kind === 'forge' ? 0xc9b48a : kind === 'sport' ? 0x1c242c : 0xb8c0c6;
    wheelRoots.forEach((w) => w.scale.setScalar(scale));
    rimMats.forEach((m) => {
      m.color.set(color);
      m.metalness = kind === 'aero' ? 0.7 : 0.95;
      m.roughness = kind === 'sport' ? 0.28 : 0.18;
    });
    price();
  }

  const loader = new GLTFLoader();
  loader.load(
    '../vendor/models/aura-car.glb',
    (gltf) => {
      car = gltf.scene;
      car.traverse((obj) => {
        if (!obj.isMesh) return;
        const name = obj.name || '';
        if (/emblem|license/i.test(name)) {
          obj.visible = false;
          return;
        }
        obj.castShadow = true;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.name && /^Paint/i.test(m.name)) paintMats.push(m);
          if (m.name && /^Rim/i.test(m.name)) rimMats.push(m);
        });
        if (/^Wheel(Front|Rear)/i.test(name)) wheelRoots.push(obj);
      });
      const box = new THREE.Box3().setFromObject(car);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      car.position.sub(center);
      car.position.y += size.y / 2;
      scene.add(car);
      setPaint('#d9dee3', 0);
      setWheels('aero', 0);
      onReady();
    },
    undefined,
    (err) => onFail(err)
  );

  canvas.addEventListener('pointerdown', () => { controls.autoRotate = false; });

  function resize() { fitRenderer(renderer, camera, canvas); }
  resize();
  window.addEventListener('resize', resize);

  const shot = new URLSearchParams(location.search).has('shot');
  if (shot) controls.autoRotate = false;
  let frames = 0;
  function tick() {
    controls.update();
    renderer.render(scene, camera);
    if (shot && car && ++frames > 12) return;
    requestAnimationFrame(tick);
  }
  tick();
  return { setPaint, setWheels };
}
