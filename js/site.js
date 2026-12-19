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
    $$('.cases__list, .why__list, .value__grid, .packs, .steps').forEach(function (g) {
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
      lphones[0].style.setProperty('--py', (p * 14).toFixed(1) + 'px');
      lphones[1].style.setProperty('--py', (p * 22).toFixed(1) + 'px');
    };
    var lreq = function () { if (!ltick) { ltick = true; requestAnimationFrame(lpar); } };
    window.addEventListener('scroll', lreq, { passive: true });
    window.addEventListener('resize', lreq);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { lvis = es[0].isIntersecting; if (lvis) lreq(); }, { rootMargin: '80px 0px' }).observe(lstage);
    }
    lpar();
  }

  /* Другие проекты: фильтры-чипы, первая карточка широкая, анимация при смене */
  var pr = $('#projects');
  if (pr) {
    var grid = $('#fgrid'), fcards = $$('.fcard', grid), chips = $$('.fchip', pr);
    var applyFilter = function (f, animate) {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-filter') === f ? 'true' : 'false'); });
      var first = true, i = 0;
      fcards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        card.hidden = !show;
        card.classList.toggle('is-wide', show && first && f !== 'all');
        if (show) {
          first = false;
          if (animate && !reduce) {
            card.style.setProperty('--d', (Math.min(i, 6) * 55) + 'ms');
            card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in');
          }
          i++;
        }
      });
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.getAttribute('aria-pressed') === 'true') return;
        applyFilter(c.getAttribute('data-filter'), true);
        if (c.getAttribute('data-filter') === 'all') grid.scrollTo({ left: 0, behavior: 'auto' });
        updRow();
        if (c.scrollIntoView) c.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    /* «Все проекты»: одна горизонтальная лента со стрелками и свайпом */
    grid.classList.add('is-row');
    var prev = $('#fPrev'), next = $('#fNext'), rowNav = $('#fallow');
    var updRow = function () {
      var isRow = chips[0].getAttribute('aria-pressed') === 'true';
      grid.classList.toggle('is-row', isRow);
      rowNav.hidden = !isRow;
      if (!isRow) return;
      var max = grid.scrollWidth - grid.clientWidth;
      prev.disabled = grid.scrollLeft <= 2;
      next.disabled = grid.scrollLeft >= max - 2;
    };
    var stepRow = function (dir) {
      var card = $('.fcard', grid);
      var w = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(grid).columnGap || 20) : 320;
      var n = Math.max(1, Math.floor(grid.clientWidth / w));
      grid.scrollBy({ left: dir * w * n, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', function () { stepRow(-1); });
    next.addEventListener('click', function () { stepRow(1); });
    grid.addEventListener('scroll', function () { window.requestAnimationFrame(updRow); }, { passive: true });
    window.addEventListener('resize', updRow);
    grid.addEventListener('keydown', function (e) {
      if (!grid.classList.contains('is-row')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stepRow(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepRow(-1); }
    });
    applyFilter('all', false);
    updRow();
  }

  /* Мобильное меню в шапке */
  var menuBtn = $('#hdrMenu'), hdrNav = $('#hdrNav'), hdrEl = $('.hdr');
  if (menuBtn && hdrNav) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      hdrEl.classList.toggle('is-open', open);
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    hdrNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', function (e) { if (!hdrEl.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hdrEl.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) setMenu(false); });
  }

  /* Линия прогресса в «Как работаем»: при появлении линия идёт 1→2→3 и дальше к ракете */
  var steps = $('#steps');
  if (steps) {
    var stepItems = $$('.step', steps);
    var runSteps = function () {
      steps.classList.add('is-run');
      steps.style.setProperty('--p', '1');
      stepItems.forEach(function (it) { it.classList.add('is-active'); });
    };
    if (reduce || !('IntersectionObserver' in window)) {
      runSteps();
    } else {
      steps.style.setProperty('--p', '0');
      stepItems[0].classList.add('is-active');
      var sio = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { runSteps(); sio.disconnect(); }
      }, { threshold: 0.35 });
      sio.observe(steps);
    }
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
