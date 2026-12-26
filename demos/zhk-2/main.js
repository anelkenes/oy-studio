import { webglAvailable, bindLeadForm, bindFaq, money, annuity } from '../vendor/boot.js';
import { startScene } from './scene.js';

bindFaq();
bindLeadForm(document.getElementById('leadForm'));

const canvas = document.getElementById('view');
const load = document.getElementById('load');
const fallback = document.getElementById('fallback');
let sceneApi = null;

if (!webglAvailable()) {
  load.hidden = true;
  fallback.hidden = false;
  canvas.hidden = true;
} else {
  sceneApi = startScene({
    canvas,
    onReady: () => { load.hidden = true; },
    onFail: () => { load.hidden = true; fallback.hidden = false; canvas.hidden = true; },
  });
}

document.getElementById('rooms').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || !sceneApi) return;
  document.querySelectorAll('#rooms button').forEach((b) => b.classList.toggle('is-on', b === btn));
  sceneApi.setRoom(btn.dataset.room);
});

document.getElementById('nightBtn').addEventListener('click', () => {
  if (!sceneApi) return;
  const next = !sceneApi.isNight();
  sceneApi.setNight(next);
  document.getElementById('nightBtn').textContent = next ? 'Дневной свет' : 'Вечерний свет';
});

let mode = 'install';
const cost = document.getElementById('cost');
const down = document.getElementById('down');
function recalc() {
  const c = +cost.value;
  const d = +down.value;
  document.getElementById('costOut').textContent = money(c);
  document.getElementById('downOut').textContent = d + '%';
  const rest = c * (1 - d / 100);
  const pay = mode === 'install' ? rest / 24 : annuity(rest, 20, 16.5);
  document.getElementById('payOut').textContent = money(pay) + (mode === 'install' ? ' / 24 мес' : ' / мес');
}
document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('is-on', b === btn));
    recalc();
  });
});
[cost, down].forEach((el) => el.addEventListener('input', recalc));
recalc();
