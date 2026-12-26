import { webglAvailable, bindLeadForm, bindFaq, money, annuity } from '../vendor/boot.js';
import { startScene } from './scene.js';

bindFaq();
bindLeadForm(document.getElementById('leadForm'));

let current = 18900000;
const down = document.getElementById('down');
const years = document.getElementById('years');
function recalc() {
  const d = +down.value;
  const y = +years.value;
  document.getElementById('downOut').textContent = d + '%';
  document.getElementById('yearsOut').textContent = y + ' лет';
  const loan = current * (1 - d / 100);
  document.getElementById('payOut').textContent = money(annuity(loan, y, 14.9));
}
function showPrice(n) {
  current = n;
  const t = money(n);
  document.getElementById('heroPrice').textContent = t;
  document.getElementById('totalPrice').textContent = t;
  recalc();
}

const canvas = document.getElementById('view');
const load = document.getElementById('load');
const fallback = document.getElementById('fallback');
let api = null;

if (!webglAvailable()) {
  load.hidden = true;
  fallback.hidden = false;
  canvas.hidden = true;
} else {
  api = startScene({
    canvas,
    onReady: () => { load.hidden = true; },
    onFail: () => { load.hidden = true; fallback.hidden = false; canvas.hidden = true; },
    onPrice: showPrice,
  });
}

document.getElementById('paints').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#paints button').forEach((b) => b.classList.toggle('is-on', b === btn));
  document.getElementById('paintName').textContent = btn.dataset.name;
  if (api) api.setPaint(btn.dataset.paint, +btn.dataset.add);
  else showPrice(18900000 + +btn.dataset.add + currentWheelAdd);
});

let currentWheelAdd = 0;
document.getElementById('wheels').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#wheels button').forEach((b) => b.classList.toggle('is-on', b === btn));
  currentWheelAdd = +btn.dataset.add;
  if (api) api.setWheels(btn.dataset.wheel, currentWheelAdd);
});

[down, years].forEach((el) => el.addEventListener('input', recalc));
recalc();
