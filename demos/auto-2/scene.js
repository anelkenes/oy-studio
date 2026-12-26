import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createRenderer, fitRenderer } from '../vendor/boot.js';

export const CARS = [
  { id: 0, name: 'Qulan 4.0', price: 6400000, file: '../vendor/models/dala-suv.glb' },
  { id: 1, name: 'Arba Line', price: 8900000, file: '../vendor/models/dala-sedan.glb' },
  { id: 2, name: 'Tau XL', price: 12400000, file: '../vendor/models/dala-estate.glb' },
];

function fitModel(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  root.position.sub(center);
  const longest = Math.max(size.x, size.z, 0.001);
  root.scale.setScalar(4.3 / longest);
  const fitted = new THREE.Box3().setFromObject(root);
  root.position.y -= fitted.min.y;
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
  });
  return root;
}

export function startScene({ canvas, onReady, onFail, onCar }) {
  let renderer;
  try { renderer = createRenderer(THREE, canvas); }
  catch (e) { onFail(e); return null; }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x121814);
  scene.fog = new THREE.Fog(0x121814, 12, 26);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(5.4, 1.8, 6.4);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4.4;
  controls.maxDistance = 10;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0, 0.7, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  new RGBELoader().load('../vendor/hdri/studio.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
  });

  scene.add(new THREE.HemisphereLight(0xf4efe6, 0x1a261e, 0.35));
  const key = new THREE.DirectionalLight(0xffe6c8, 1.45);
  key.position.set(5, 8, 4);
  key.castShadow = true;
  scene.add(key);

  const turntable = new THREE.Group();
  scene.add(turntable);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.5, 0.1, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x24352b,
      roughness: 0.22,
      metalness: 0.35,
      clearcoat: 0.5,
    })
  );
  disc.position.y = 0.05;
  disc.receiveShadow = true;
  turntable.add(disc);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(9, 64),
    new THREE.MeshStandardMaterial({ color: 0x101612, roughness: 0.7, metalness: 0.15 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ktx2 = new KTX2Loader()
    .setTranscoderPath('../vendor/three/addons/libs/basis/')
    .detectSupport(renderer);
  const loader = new GLTFLoader();
  loader.setKTX2Loader(ktx2);
  loader.setMeshoptDecoder(MeshoptDecoder);

  const models = CARS.map(() => null);
  let current = 0;
  let loaded = 0;

  function setCar(i) {
    current = i;
    models.forEach((m, idx) => { if (m) m.visible = idx === i; });
    onCar(CARS[i]);
  }

  CARS.forEach((car, i) => {
    loader.load(
      car.file,
      (gltf) => {
        const model = fitModel(gltf.scene);
        model.visible = i === 0;
        turntable.add(model);
        models[i] = model;
        loaded += 1;
        if (loaded === CARS.length) {
          setCar(0);
          onReady();
        }
      },
      undefined,
      (err) => onFail(err)
    );
  });

  function resize() { fitRenderer(renderer, camera, canvas); }
  resize();
  window.addEventListener('resize', resize);

  const shot = new URLSearchParams(location.search).has('shot');
  let frames = 0;
  function tick() {
    if (!shot) turntable.rotation.y += 0.0035;
    controls.update();
    renderer.render(scene, camera);
    if (shot && loaded === CARS.length && ++frames > 12) return;
    requestAnimationFrame(tick);
  }
  tick();
  return { setCar };
}
