import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createRenderer, fitRenderer, isMobile } from '../vendor/boot.js';

const FLOORS = 16;

function apartmentsFor(floor) {
  const base = [
    { type: '1к', area: 44 + (floor % 3), price: 48.9 + floor * 0.35 },
    { type: '2к', area: 71 + (floor % 4), price: 67.4 + floor * 0.42 },
    { type: '3к', area: 104, price: 92.1 + floor * 0.5 },
  ];
  return base.filter((_, i) => (floor + i) % 3 !== 0);
}

export function startScene({ canvas, onFloor, onReady, onFail }) {
  let renderer;
  try {
    renderer = createRenderer(THREE, canvas);
  } catch (err) {
    onFail(err);
    return null;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0e1a2b);
  scene.fog = new THREE.Fog(0x0e1a2b, 28, 70);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(16, 9, 18);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 10;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0, 6.2, 0);

  scene.add(new THREE.HemisphereLight(0xf4efe6, 0x1a2740, 0.85));
  const sun = new THREE.DirectionalLight(0xffe6c2, 1.35);
  sun.position.set(12, 22, 8);
  sun.castShadow = !isMobile();
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0x8aa0c2, 0.25));

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(26, 48),
    new THREE.MeshStandardMaterial({ color: 0x132033, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(14, 1.4, 8.4),
    new THREE.MeshStandardMaterial({ color: 0x2a3b55, roughness: 0.55, metalness: 0.15 })
  );
  podium.position.y = 0.7;
  podium.castShadow = true;

  const floorMeshes = [];
  const towers = [
    { x: -3.1, w: 4.4, d: 4.2, floors: FLOORS },
    { x: 3.3, w: 3.8, d: 3.8, floors: 13 },
  ];

  const glass = new THREE.MeshStandardMaterial({
    color: 0x9bb8d4, metalness: 0.42, roughness: 0.16, transparent: true, opacity: 0.72,
  });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xd9c7a4, roughness: 0.45, metalness: 0.08 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xf0d7a4, emissive: 0xc9a36a, emissiveIntensity: 0.35, roughness: 0.3,
  });

  const complex = new THREE.Group();
  complex.position.x = 0;
  complex.add(podium);
  scene.add(complex);
  towers.forEach((t, ti) => {
    for (let i = 0; i < t.floors; i++) {
      const h = 0.72;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, h, t.d), glass.clone());
      mesh.position.set(t.x, 1.5 + i * (h + 0.08) + h / 2, 0);
      mesh.castShadow = true;
      mesh.userData = { floor: i + 1, tower: ti, base: mesh.material.color.clone() };
      complex.add(mesh);
      floorMeshes.push(mesh);

      const cols = ti === 0 ? 4 : 3;
      for (let c = 0; c < cols; c++) {
        const wx = t.x - t.w / 2 + 0.45 + c * ((t.w - 0.7) / Math.max(cols - 1, 1));
        const winF = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), winMat);
        winF.position.set(wx, mesh.position.y, t.d / 2 + 0.01);
        complex.add(winF);
        const winB = winF.clone();
        winB.position.z = -t.d / 2 - 0.01;
        winB.rotation.y = Math.PI;
        complex.add(winB);
      }

      const slab = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.08, 0.06, t.d + 0.08), slabMat);
      slab.position.set(t.x, 1.5 + i * (h + 0.08), 0);
      complex.add(slab);
    }
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(t.w + 0.2, 0.28, t.d + 0.2),
      new THREE.MeshStandardMaterial({ color: 0xb08958, metalness: 0.4, roughness: 0.35 })
    );
    roof.position.set(t.x, 1.5 + t.floors * 0.8 + 0.2, 0);
    complex.add(roof);
  });

  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(10, 8, 5),
    new THREE.MeshStandardMaterial({ color: 0x1c314c, roughness: 1 })
  );
  mountain.position.set(-16, 3.2, -16);
  scene.add(mountain);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let selected = 12;
  let hover = null;
  let scrollT = 0;
  let userOrbit = false;

  function paint() {
    floorMeshes.forEach((m) => {
      const on = m.userData.floor === selected;
      const hv = m === hover;
      m.material.emissive = new THREE.Color(on ? 0xb08958 : hv ? 0x3d5a80 : 0x000000);
      m.material.emissiveIntensity = on ? 0.55 : hv ? 0.25 : 0;
      m.material.opacity = on ? 0.92 : 0.55;
    });
  }

  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(floorMeshes)[0];
    return hit ? hit.object : null;
  }

  canvas.addEventListener('pointermove', (ev) => {
    hover = pick(ev);
    canvas.style.cursor = hover ? 'pointer' : 'grab';
    paint();
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const obj = pick(ev);
    if (obj) {
      selected = obj.userData.floor;
      onFloor(selected, apartmentsFor(selected));
      paint();
    }
  });
  controls.addEventListener('start', () => { userOrbit = true; });

  function setScroll(t) { scrollT = t; }

  function resize() { fitRenderer(renderer, camera, canvas); }
  resize();
  window.addEventListener('resize', resize);

  const shot = new URLSearchParams(location.search).has('shot');
  let frames = 0;
  function tick() {
    if (!userOrbit) {
      const a = scrollT * Math.PI * 1.35 + 0.6;
      const radius = 20 - scrollT * 4;
      camera.position.x = Math.sin(a) * radius;
      camera.position.z = Math.cos(a) * radius;
      camera.position.y = 7 + scrollT * 8;
      controls.target.y = 5 + scrollT * 3;
    }
    controls.update();
    renderer.render(scene, camera);
    if (shot && ++frames > 12) return;
    requestAnimationFrame(tick);
  }
  paint();
  onFloor(selected, apartmentsFor(selected));
  onReady();
  tick();
  return { setScroll };
}
