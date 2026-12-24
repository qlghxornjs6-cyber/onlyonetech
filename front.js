// Front page and the page of 만종: the header over the first picture, the street on narrow screens, the galleries, the film.
(function () {
  var header = document.querySelector('[data-street-header]'), street = document.querySelector('.fp-street');
  // The header stands on the sky only as long as there is sky behind it.
  if (header && street && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (seen) {
      header.classList.toggle('site-header--street', seen[0].isIntersecting);
    }, { rootMargin: '-64px 0px 0px 0px' }).observe(street);
  } else if (header) header.classList.remove('site-header--street');

  // On a phone the street is wider than the screen: begin where the houses begin.
  var view = document.querySelector('[data-street]'), first = view && view.querySelector('.fp-house');
  if (first && getComputedStyle(view).overflowX === 'auto') view.scrollLeft = Math.max(0, first.offsetLeft - 16);

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hm-gal').forEach(function (g) {
    var box = g.querySelector('.hm-gal__scroll'), nav = g.querySelector('[data-hm-nav]');
    if (!box || !nav) return;
    var prev = nav.querySelector('[data-hm-dir="-1"]'), next = nav.querySelector('[data-hm-dir="1"]');
    function step() {
      var item = box.querySelector('li'), gap = parseFloat(getComputedStyle(box.firstElementChild).columnGap) || 0;
      return item ? item.getBoundingClientRect().width + gap : box.clientWidth * 0.8;
    }
    function sync() { prev.disabled = box.scrollLeft <= 2; next.disabled = box.scrollLeft >= box.scrollWidth - box.clientWidth - 2; }
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hm-dir]');
      if (b) box.scrollBy({ left: Number(b.getAttribute('data-hm-dir')) * step(), behavior: still ? 'auto' : 'smooth' });
    });
    box.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    nav.hidden = false; sync();
  });

  // The film runs by itself on every device, silent and again and again, also where movement is switched off. Only its button stops it.
  var reel = document.querySelector('[data-reel]'), stop = document.querySelector('[data-reel-stop]');
  if (!reel || !stop) return;
  var halted = false, near = !('IntersectionObserver' in window);
  function show() {
    var on = !reel.paused;
    stop.setAttribute('data-on', String(on));
    stop.setAttribute('aria-label', on ? '영상 멈추기' : '영상 재생');
  }
  function play() {
    if (halted || !near || !reel.paused) return;
    // Some browsers go by the property and not by what is written in the page: only a silent film may start alone.
    reel.muted = true;
    var p = reel.play();
    if (p) p.catch(show);
  }
  reel.addEventListener('play', show);
  reel.addEventListener('pause', show);
  reel.addEventListener('canplay', play);
  stop.addEventListener('click', function () { halted = !reel.paused; if (halted) reel.pause(); else { near = true; play(); } });
  stop.hidden = false; show();
  // A phone that saves power refuses until it is touched, and a tab that comes back may have been stopped behind our back.
  ['pointerdown', 'touchend', 'keydown', 'scroll'].forEach(function (what) {
    window.addEventListener(what, function (e) { if (!(e.target instanceof Node && stop.contains(e.target))) play(); }, { passive: true });
  });
  window.addEventListener('pageshow', play);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) play(); });
  // It is fetched and started one screen ahead: whoever arrives finds it running.
  if (near) play();
  else new IntersectionObserver(function (seen) {
    near = seen[seen.length - 1].isIntersecting;
    if (near) play(); else reel.pause();
  }, { rootMargin: '100% 0px' }).observe(reel);
})();
