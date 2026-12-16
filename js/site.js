(function () {
  'use strict';
  var WA_NUMBER = '77016572256';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : ''); };

  $$('[data-wa]').forEach(function (a) { a.href = wa(a.getAttribute('data-wa')); });
  $$('.contacts__phone').forEach(function (a) { a.href = wa('Здравствуйте! Хочу такой сайт'); });

  /* Шапка: тонкая граница после прокрутки */
  var hdr = $('.hdr');
  var onScroll = function () { hdr.classList.toggle('is-stuck', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Появление при скролле */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window) {
    $$('.cases__list, .why__list, .packs, .steps').forEach(function (g) {
      $$('.reveal', g).forEach(function (el, i) { el.style.setProperty('--d', (i % 3) * 0.08 + 's'); });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    var packs = $('.packs');
    var groupReveal = window.innerWidth < 760;
    rev.forEach(function (el) {
      if (el.classList.contains('case')) return;
      if (groupReveal && el.classList.contains('pack')) return;
      io.observe(el);
    });
    if (packs && groupReveal) {
      var pio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { $$('.pack', packs).forEach(function (c) { c.classList.add('in'); }); pio.disconnect(); } });
      }, { threshold: 0.08 });
      pio.observe(packs);
    } else if (packs) {
      $$('.pack', packs).forEach(function (c) { io.observe(c); });
    }
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }

  /* Lumis: телефоны плавно смещаются при прокрутке (параллакс) */
  var lstage = $('#lumisStage');
  if (lstage && !reduce) {
    var lphones = $$('.lumis__phone', lstage), ltick = false, lvis = true;
    var lpar = function () {
      ltick = false;
      if (!lvis) return;
      var r = lstage.getBoundingClientRect();
      var p = (window.innerHeight / 2 - (r.top + r.height / 2)) / (window.innerHeight / 2 + r.height / 2);
      p = Math.max(-1, Math.min(1, p));
      lphones[0].style.setProperty('--py', (p * 26).toFixed(1) + 'px');
      lphones[1].style.setProperty('--py', (p * 46).toFixed(1) + 'px');
    };
    var lreq = function () { if (!ltick) { ltick = true; requestAnimationFrame(lpar); } };
    window.addEventListener('scroll', lreq, { passive: true });
    window.addEventListener('resize', lreq);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { lvis = es[0].isIntersecting; if (lvis) lreq(); }, { rootMargin: '80px 0px' }).observe(lstage);
    }
    lpar();
  }

  /* Другие проекты: лента со стрелками, счётчиком, клавиатурой и перетаскиванием */
  var pr = $('#projects');
  if (pr) {
    var track = $('#prTrack'), cards = $$('.pcard', track);
    var prev = $('#prPrev'), next = $('#prNext'), curEl = $('#prCur'), bar = $('#prBar');
    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var step = function () { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth; };
    var maxScroll = function () { return track.scrollWidth - track.clientWidth; };
    var upd = function () {
      var max = maxScroll(), x = track.scrollLeft;
      var per = Math.max(1, Math.round(track.clientWidth / step()));
      var last = Math.max(0, cards.length - per);
      var i = max - x < 2 ? last : Math.min(last, Math.round(x / step()));
      curEl.textContent = pad2(i + 1);
      prev.disabled = x <= 1;
      next.disabled = x >= max - 1;
      var vis = Math.min(1, track.clientWidth / track.scrollWidth);
      var prog = max > 0 ? x / max : 1;
      bar.style.setProperty('--bp', (vis + (1 - vis) * prog).toFixed(3));
    };
    var by = function (dir) { track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' }); };
    prev.addEventListener('click', function () { by(-1); });
    next.addEventListener('click', function () { by(1); });
    track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd);
    pr.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); by(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); }
    });
    /* мышью можно тянуть; тач и трекпад листают нативно */
    var dx0 = null, sx = 0, dragged = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dx0 = e.clientX; sx = track.scrollLeft; dragged = false;
    });
    track.addEventListener('pointermove', function (e) {
      if (dx0 === null) return;
      var d = e.clientX - dx0;
      if (!dragged && Math.abs(d) > 6) { dragged = true; track.classList.add('is-drag'); track.setPointerCapture(e.pointerId); }
      if (dragged) track.scrollLeft = sx - d;
    });
    var dend = function () {
      if (dx0 === null) return;
      dx0 = null;
      if (dragged) {
        track.classList.remove('is-drag');
        var st = step(), target = Math.round(track.scrollLeft / st) * st;
        track.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    track.addEventListener('pointerup', dend);
    track.addEventListener('pointercancel', dend);
    track.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    upd();
  }

  /* Линия прогресса в «Как работаем» */
  var steps = $('#steps');
  if (steps) {
    var stepItems = $$('.step', steps), ticking = false;
    var update = function () {
      ticking = false;
      var r = steps.getBoundingClientRect();
      var anchor = window.innerHeight * 0.65;
      var p = Math.max(0, Math.min(1, (anchor - r.top) / r.height));
      if (reduce) p = r.top < window.innerHeight * 0.9 ? 1 : 0;
      steps.style.setProperty('--p', p.toFixed(3));
      stepItems.forEach(function (it) {
        var ir = it.getBoundingClientRect();
        var horizontal = window.innerWidth >= 760;
        var pos = horizontal ? ir.left + 22 : ir.top + 22;
        it.classList.toggle('is-active', reduce ? p === 1 : (horizontal ? r.left + p * r.width >= pos - 1 : anchor >= pos - 1));
      });
    };
    var setTail = function () { var last = stepItems[stepItems.length - 1]; steps.style.setProperty('--tail', (last.offsetHeight - 22) + 'px'); };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', function () { setTail(); req(); });
    window.addEventListener('load', function () { setTail(); req(); });
    setTail();
    update();
  }

  /* Хиро: демо записи через бота + карточка «Новая заявка» */
  var demo = $('#heroDemo');
  if (demo) {
    var demoSteps = $$('[data-step]', demo);
    var show = function (n, on) { demoSteps.forEach(function (el) { if (+el.getAttribute('data-step') === n) el.classList.toggle('on', on); }); };
    if (reduce) {
      [1, 3, 5, 6].forEach(function (n) { show(n, true); });
      demo.classList.add('is-answered', 'is-picked');
    } else {
      var timers = [], running = false, visible = false;
      var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
      var clear = function () { timers.forEach(clearTimeout); timers = []; };
      var cycle = function () {
        if (!visible) { running = false; return; }
        running = true;
        demo.classList.remove('is-leaving', 'is-answered', 'is-picked', 'is-typing');
        demoSteps.forEach(function (el) { el.classList.remove('on'); });
        at(700, function () { show(1, true); });
        at(1700, function () { show(2, true); demo.classList.add('is-typing'); });
        at(3100, function () { show(2, false); demo.classList.remove('is-typing'); show(3, true); demo.classList.add('is-answered'); });
        at(4500, function () { demo.classList.add('is-picked'); });
        at(5300, function () { show(5, true); });
        at(6100, function () { show(6, true); });
        at(10800, function () { demo.classList.add('is-leaving'); });
        at(11400, cycle);
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          visible = es[0].isIntersecting;
          if (visible && !running) { clear(); cycle(); }
          if (!visible) { clear(); running = false; }
        }, { threshold: 0.25 }).observe(demo);
      } else { visible = true; cycle(); }
    }
  }
})();
