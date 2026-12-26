(function () {
  var COUNT = 109;
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var load = document.getElementById('load');
  var walk = document.getElementById('walk');
  var frames = new Array(COUNT);
  var loaded = 0;
  var progress = 0;

  var beats = [
    { at: 0.00, n: '01', kicker: '01 / 05 · Вход', title: 'Свет садится <em>в гостиной</em>', text: 'Прокрутите страницу: камера проходит из подъезда в квартиру и выходит на балкон.' },
    { at: 0.17, n: '02', kicker: '02 / 05 · Гостиная', title: 'Где свет <em>остаётся</em>', text: 'Панорамные окна, дубовый пол и диван, который не спорит с видом.' },
    { at: 0.52, n: '03', kicker: '03 / 05 · Кухня', title: 'Сделано, чтобы <em>собираться</em>', text: 'Остров, длинный стол и окно на весь квартал.' },
    { at: 0.70, n: '04', kicker: '04 / 05 · Спальня', title: 'Тише. <em>Светлее.</em>', text: 'Утро начинается с холмов, а не с шума двора.' },
    { at: 0.87, n: '05', kicker: '05 / 05 · Балкон', title: 'Выйти <em>на воздух</em>', text: 'С балкона виден закрытый двор и линия предгорья.' }
  ];

  var spots = [
    { from: 0.18, until: 0.52, label: 'Диван', x: '46%', y: '58%' },
    { from: 0.20, until: 0.52, label: 'Окна', x: '62%', y: '32%' },
    { from: 0.53, until: 0.70, label: 'Остров', x: '42%', y: '62%' },
    { from: 0.71, until: 0.86, label: 'Кровать', x: '50%', y: '64%' },
    { from: 0.88, label: 'Вид на двор', x: '68%', y: '40%' }
  ];

  function pad(n) { return String(n).padStart(3, '0'); }

  function drawCover(img) {
    if (!img) return;
    var cw = canvas.width, ch = canvas.height;
    var ir = img.width / img.height, cr = cw / ch;
    var dw, dh, dx, dy;
    if (ir > cr) { dh = ch; dw = ch * ir; dx = (cw - dw) / 2; dy = 0; }
    else { dw = cw; dh = cw / ir; dx = 0; dy = (ch - dh) / 2; }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function currentBeat(p) {
    var beat = beats[0];
    for (var i = 0; i < beats.length; i++) if (p >= beats[i].at) beat = beats[i];
    return beat;
  }

  function paint() {
    if (!canvas.clientWidth) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var f = progress * (COUNT - 1);
    var i = Math.floor(f);
    var frac = f - i;
    drawCover(frames[i]);
    if (frames[i + 1] && frac > 0.001) {
      ctx.globalAlpha = frac;
      drawCover(frames[i + 1]);
      ctx.globalAlpha = 1;
    }
    var beat = currentBeat(progress);
    document.getElementById('walkKicker').textContent = beat.kicker;
    document.getElementById('walkTitle').innerHTML = beat.title;
    document.getElementById('walkText').textContent = beat.text;
    document.getElementById('progLabel').textContent = beat.n + ' / 05';
    document.getElementById('progBar').style.width = Math.round(progress * 100) + '%';
    var html = '';
    spots.forEach(function (s) {
      var on = progress >= s.from && (s.until == null || progress < s.until);
      html += '<span class="spot' + (on ? ' is-on' : '') + '" style="left:' + s.x + ';top:' + s.y + '">' + s.label + '</span>';
    });
    document.getElementById('spots').innerHTML = html;
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    paint();
  }

  function onScroll() {
    var max = walk.offsetHeight - window.innerHeight;
    progress = Math.max(0, Math.min(1, -walk.getBoundingClientRect().top / Math.max(max, 1)));
    paint();
  }

  function mark() {
    loaded += 1;
    if (loaded >= COUNT) {
      load.hidden = true;
      resize();
    }
  }

  for (var i = 0; i < COUNT; i++) {
    (function (idx) {
      var img = new Image();
      img.onload = function () { frames[idx] = img; mark(); };
      img.onerror = mark;
      img.src = 'frames/' + pad(idx) + '.webp';
    })(i);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('[data-faq-item] button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('[data-faq-item]');
      var open = item.classList.contains('is-open');
      document.querySelectorAll('[data-faq-item]').forEach(function (el) { el.classList.remove('is-open'); });
      if (!open) item.classList.add('is-open');
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  var form = document.getElementById('leadForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.hidden = true;
    document.querySelector('[data-success]').hidden = false;
  });

  function money(n) { return new Intl.NumberFormat('ru-KZ').format(Math.round(n)) + ' ₸'; }
  function annuity(sum, years, rate) {
    var m = years * 12, r = rate / 12 / 100;
    return r === 0 ? sum / m : (sum * r) / (1 - Math.pow(1 + r, -m));
  }
  function recalc() {
    var c = +document.getElementById('cost').value;
    var d = +document.getElementById('down').value;
    var y = +document.getElementById('years').value;
    document.getElementById('costOut').textContent = money(c);
    document.getElementById('downOut').textContent = d + '% · ' + money(c * d / 100);
    document.getElementById('yearsOut').textContent = y + ' лет';
    document.getElementById('payOut').textContent = money(annuity(c * (1 - d / 100), y, 16.5));
  }
  ['cost', 'down', 'years'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', recalc);
  });
  recalc();
})();
