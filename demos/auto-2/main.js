import { webglAvailable, bindLeadForm, bindFaq, money, annuity } from '../vendor/boot.js';
import { startScene, CARS } from './scene.js';

bindFaq();
bindLeadForm(document.getElementById('leadForm'));

const SPECS = [
  { year: '2021', km: '46 200 км', engine: '2.0 бензин', drive: 'полный', owners: '1 владелец', lead: 'Городской кроссовер 2021 года, один владелец, сервис у дилера.' },
  { year: '2020', km: '71 800 км', engine: '2.0 бензин', drive: 'передний', owners: '2 владельца', lead: 'Седан для города: тихий салон, свежая резина, сервисная книжка на руках.' },
  { year: '2022', km: '33 400 км', engine: '2.0 дизель', drive: 'полный', owners: '1 владелец', lead: 'Универсал для семьи и трассы, зимний комплект в багажнике, без окрасов.' },
];

let current = CARS[0];
const down = document.getElementById('down');
const years = document.getElementById('years');

function recalc() {
  const d = +down.value;
  const y = +years.value;
  document.getElementById('costOut').textContent = money(current.price);
  document.getElementById('downOut').textContent = d + '%';
  document.getElementById('yearsOut').textContent = y + ' лет';
  document.getElementById('payOut').textContent = money(annuity(current.price * (1 - d / 100), y, 17.2));
}

function renderCar(car) {
  current = car;
  const spec = SPECS[car.id];
  document.getElementById('heroPrice').textContent = money(car.price);
  document.getElementById('carName').textContent = car.name;
  document.getElementById('carLead').textContent = spec.lead;
  document.getElementById('specList').innerHTML = `
    <div><dt>Год</dt><dd>${spec.year}</dd></div>
    <div><dt>Пробег</dt><dd>${spec.km}</dd></div>
    <div><dt>Двигатель</dt><dd>${spec.engine}</dd></div>
    <div><dt>Привод</dt><dd>${spec.drive}</dd></div>
    <div><dt>Владельцы</dt><dd>${spec.owners}</dd></div>
    <div><dt>Цена</dt><dd>${money(car.price)}</dd></div>`;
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
  renderCar(CARS[0]);
} else {
  api = startScene({
    canvas,
    onReady: () => { load.hidden = true; },
    onFail: () => { load.hidden = true; fallback.hidden = false; canvas.hidden = true; renderCar(CARS[0]); },
    onCar: renderCar,
  });
}

document.getElementById('switch').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#switch button').forEach((b) => b.classList.toggle('is-on', b === btn));
  const i = +btn.dataset.car;
  if (api) api.setCar(i);
  else renderCar(CARS[i]);
});

[down, years].forEach((el) => el.addEventListener('input', recalc));
recalc();
