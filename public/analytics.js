// Google Analytics 4. Visits are counted on the live site only, so previews and tests stay out of the reports.
// The library is large, so it waits for the first interaction or 3 seconds after the page has loaded.
(function (id) {
  if (!/(^|\.)cart-makers\.com$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
  var load = function () {
    if (load.done) return;
    load.done = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(s);
  };
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(function (ev) { window.addEventListener(ev, load, { once: true, passive: true }); });
  window.addEventListener('load', function () { setTimeout(load, 3000); });
})('G-R1PL4VSQWD');
