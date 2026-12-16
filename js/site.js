(function () {
  'use strict';
  var WA_NUMBER = '77017672256';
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
    var rail = $('.cases__rail');
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { items.forEach(function (c) { c.classList.add('in'); }); rio.disconnect(); } });
    }, { threshold: 0.08 });
    if (rail) rio.observe(rail); else items.forEach(function (c) { c.classList.add('in'); });
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }

  /* Фильтр кейсов по нише */
  var chips = $$('.chip'), items = $$('.case'), list = $('#casesList');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      var k = 0;
      items.forEach(function (it) {
        var show = f === 'all' || it.getAttribute('data-niche') === f;
        it.hidden = !show;
        it.classList.remove('is-swap');
        if (show) {
          it.classList.add('in');
          if (!reduce) {
            it.style.setProperty('--d', Math.min(k, 5) * 0.05 + 's');
            void it.offsetWidth;
            it.classList.add('is-swap');
          }
          k++;
        }
      });
      if (list) list.scrollLeft = 0;
    });
  });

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
})();
