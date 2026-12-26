import { webglAvailable, bindLeadForm, bindFaq, money, annuity } from '../vendor/boot.js';
import { startScene } from './scene.js';

bindFaq();
bindLeadForm(document.getElementById('leadForm'));

const list = document.getElementById('aptList');
const floorNum = document.getElementById('floorNum');

function renderFloor(floor, apts) {
  floorNum.textContent = String(floor);
  list.innerHTML = apts.map((a) => `<li><span>${a.type} · ${a.area} м²</span><b>${a.price.toFixed(1)} млн ₸</b></li>`).join('')
    || '<li>На этом этаже лоты в резерве</li>';
}

const canvas = document.getElementById('view');
const load = document.getElementById('load');
const fallback = document.getElementById('fallback');

if (!webglAvailable()) {
  load.hidden = true;
  fallback.hidden = false;
  canvas.hidden = true;
} else {
  const api = startScene({
    canvas,
    onFloor: renderFloor,
    onReady: () => { load.hidden = true; },
    onFail: () => { load.hidden = true; fallback.hidden = false; canvas.hidden = true; },
  });
  if (api) {
    const hero = document.getElementById('hero');
    const onScroll = () => {
      const max = hero.offsetHeight - window.innerHeight;
      const t = Math.max(0, Math.min(1, window.scrollY / Math.max(max, 1)));
      api.setScroll(t);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

const cost = document.getElementById('cost');
const down = document.getElementById('down');
const years = document.getElementById('years');
function recalc() {
  const c = +cost.value;
  const d = +down.value;
  const y = +years.value;
  document.getElementById('costOut').textContent = money(c);
  document.getElementById('downOut').textContent = d + '% · ' + money(c * d / 100);
  document.getElementById('yearsOut').textContent = y + ' лет';
  const loan = c * (1 - d / 100);
  document.getElementById('payOut').textContent = money(annuity(loan, y, 16.5));
}
[cost, down, years].forEach((el) => el.addEventListener('input', recalc));
recalc();
