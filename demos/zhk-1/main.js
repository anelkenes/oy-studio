(function () {
  var COUNT = 148;
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var load = document.getElementById('load');
  var film = document.getElementById('film');
  var frames = new Array(COUNT);
  var times = {};
  var loaded = 0;
  var progress = 0;
  var timeMix = 0.5;

  var beats = [
    { at: 0.00, level: 'STREET LEVEL', name: 'Фасад', kicker: 'Медеуский район · сдача IV квартал 2027', title: 'Башня, в которой горы остаются в окне.', copy: 'Прокрутите страницу: камера проходит от фасада к лобби, в квартиру и на террасу с бассейном.' },
    { at: 0.13, level: 'ARRIVAL', name: 'Подъезд', kicker: 'Камера подходит ближе', title: 'Свет в окнах уже читается с дороги.', copy: 'Бронзовое стекло, закрытый двор и горы прямо за башней.' },
    { at: 0.24, level: 'GROUND FLOOR', name: 'Прибытие', kicker: 'Ground floor · arrival', title: 'Лобби видно ещё с улицы.', copy: 'Двойная высота, тёплый свет и вход без очереди у охраны.' },
    { at: 0.36, level: 'LOBBY', name: 'Лобби', kicker: 'Лобби', title: 'Камень, латунь и тишина.', copy: 'Консьерж, колясочная и выход во двор без машин.' },
    { at: 0.59, level: 'LEVEL 08', name: 'Лифт', kicker: 'Level 08', title: 'На этаже — окно во всю стену.', copy: 'Короткий холл, вид на хребет и две квартиры на площадке.' },
    { at: 0.82, level: 'LEVEL 10', name: 'Квартира', kicker: 'Level 10 · residence', title: 'Гостиная смотрит прямо на горы.', copy: 'Панорамное остекление, дубовый пол и свет, который не нужно прятать.' },
    { at: 0.92, level: 'SKY LEVEL', name: 'Терраса', kicker: 'Sky level · level 28', title: 'Бассейн и ужин над городом.', copy: 'Терраса только для жителей. Горы остаются в кадре и после заката.' }
  ];

  var spots = [
    { from: 0.92, label: 'INFINITY POOL', x: '28%', y: '62%' },
    { from: 0.94, label: 'PRIVATE DINING', x: '72%', y: '42%' },
    { from: 0.82, until: 0.92, label: 'ПАНОРАМА', x: '58%', y: '38%' }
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

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    paint();
  }

  function currentBeat(p) {
    var beat = beats[0];
    for (var i = 0; i < beats.length; i++) if (p >= beats[i].at) beat = beats[i];
    return beat;
  }

  function paint() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    function drawSequence(p) {
      var f = p * (COUNT - 1);
      var i = Math.floor(f);
      var frac = f - i;
      drawCover(frames[i]);
      if (frames[i + 1] && frac > 0.001) {
        ctx.globalAlpha = frac;
        drawCover(frames[i + 1]);
        ctx.globalAlpha = 1;
      }
    }

    if (progress < 0.08 && times.day && times.dusk && times.night) {
      var a, b, t;
      if (timeMix < 0.5) { a = times.day; b = times.dusk; t = timeMix / 0.5; }
      else { a = times.dusk; b = times.night; t = (timeMix - 0.5) / 0.5; }
      drawCover(a);
      ctx.globalAlpha = t;
      drawCover(b);
      ctx.globalAlpha = 1;
      if (progress > 0.01 && frames[0]) {
        ctx.globalAlpha = Math.min(1, progress / 0.08);
        drawSequence(progress);
        ctx.globalAlpha = 1;
      }
    } else {
      drawSequence(progress);
    }

    var beat = currentBeat(progress);
    document.getElementById('kicker').textContent = beat.kicker;
    document.getElementById('title').textContent = beat.title;
    document.getElementById('leadCopy').textContent = beat.copy;
    document.getElementById('railLevel').textContent = beat.level;
    document.getElementById('railName').textContent = beat.name;
    document.getElementById('railBar').style.height = Math.round(80 + progress * 80) + 'px';
    document.getElementById('timeBox').style.opacity = progress < 0.08 ? '1' : '0';

    var html = '';
    spots.forEach(function (s) {
      var on = progress >= s.from && (s.until == null || progress < s.until);
      html += '<span class="spot' + (on ? ' is-on' : '') + '" style="left:' + s.x + ';top:' + s.y + '">' + s.label + '</span>';
    });
    document.getElementById('spots').innerHTML = html;
  }

  function onScroll() {
    var max = film.offsetHeight - window.innerHeight;
    progress = Math.max(0, Math.min(1, -film.getBoundingClientRect().top / Math.max(max, 1)));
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
  ['day', 'dusk', 'night'].forEach(function (name) {
    var img = new Image();
    img.onload = function () { times[name] = img; paint(); };
    img.src = 'img/' + name + '.webp';
  });

  document.getElementById('time').addEventListener('input', function (e) {
    timeMix = +e.target.value / 100;
    paint();
  });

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
