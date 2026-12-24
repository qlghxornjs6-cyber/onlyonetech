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

  var reel = document.querySelector('[data-reel]'), stop = document.querySelector('[data-reel-stop]');
  if (!reel || !stop) return;
  var halted = still;
  function show() {
    var on = !reel.paused;
    stop.setAttribute('data-on', String(on));
    stop.setAttribute('aria-label', on ? '영상 멈추기' : '영상 재생');
  }
  function play() { var p = reel.play(); if (p) p.catch(show); }
  reel.addEventListener('play', show);
  reel.addEventListener('pause', show);
  stop.addEventListener('click', function () { halted = !reel.paused; if (halted) reel.pause(); else play(); });
  stop.hidden = false; show();
  // Nothing is fetched and nothing plays before the film comes into view.
  if ('IntersectionObserver' in window) new IntersectionObserver(function (seen) {
    if (!seen[0].isIntersecting) reel.pause(); else if (!halted) play();
  }, { threshold: 0.2 }).observe(reel);
})();
