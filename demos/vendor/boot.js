export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function isMobile() {
  return window.matchMedia('(max-width: 760px)').matches;
}

export function createRenderer(THREE, canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile(),
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.35 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isMobile();
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function fitRenderer(renderer, camera, canvas) {
  const parent = canvas.parentElement;
  const w = parent.clientWidth || 1;
  const h = parent.clientHeight || 1;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

export function bindLeadForm(form) {
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const box = form.closest('[data-lead]') || form.parentElement;
    form.hidden = true;
    const ok = box.querySelector('[data-success]');
    if (ok) ok.hidden = false;
  });
}

export function bindFaq(root = document) {
  root.querySelectorAll('[data-faq] button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('[data-faq-item]');
      const open = item.classList.contains('is-open');
      root.querySelectorAll('[data-faq-item]').forEach((el) => el.classList.remove('is-open'));
      if (!open) item.classList.add('is-open');
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
}

export function money(n) {
  return new Intl.NumberFormat('ru-KZ').format(Math.round(n)) + ' ₸';
}

export function annuity(sum, years, rate) {
  const m = years * 12;
  const r = rate / 12 / 100;
  if (r === 0) return sum / m;
  return (sum * r) / (1 - Math.pow(1 + r, -m));
}
