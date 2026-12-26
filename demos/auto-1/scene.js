import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createRenderer, fitRenderer } from '../vendor/boot.js';

const BASE = 18900000;

export function startScene({ canvas, onReady, onFail, onPrice }) {
  let renderer;
  try { renderer = createRenderer(THREE, canvas); }
  catch (e) { onFail(e); return null; }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe7eef1);
  scene.fog = new THREE.Fog(0xe7eef1, 10, 22);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(4.4, 1.35, 5.4);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3.6;
  controls.maxDistance = 8;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0, 0.52, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  new RGBELoader().load('../vendor/hdri/photo-studio.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
  });

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa0a8, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.55);
  key.position.set(4, 8, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd7ecff, 0.55);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xd5dee2,
      roughness: 0.18,
      metalness: 0.42,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshBasicMaterial({ color: 0x1a2428, transparent: true, opacity: 0.18 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  scene.add(shadow);

  const paintMats = [];
  const rimMats = [];
  const wheelRoots = [];
  let paintAdd = 0;
  let wheelAdd = 0;
  let car;

  function price() { onPrice(BASE + paintAdd + wheelAdd); }

  function setPaint(hex, add) {
    paintAdd = add;
    paintMats.forEach((m) => {
      m.color.set(hex);
      if ('clearcoat' in m) {
        m.clearcoat = 1;
        m.clearcoatRoughness = 0.08;
        m.roughness = 0.18;
        m.metalness = 0.55;
      }
    });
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
        obj.receiveShadow = true;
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
