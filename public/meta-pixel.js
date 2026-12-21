// Meta Pixel. The library loads on the visitor's first interaction, so it never delays the page.
!function (f, b, e, v, n, t, s) {
  if (f.fbq) return;
  n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if (!f._fbq) f._fbq = n;
  n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
  var load = function () {
    if (load.done) return;
    load.done = 1;
    t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  };
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(function (ev) {
    f.addEventListener(ev, load, { once: true, passive: true });
  });
}(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1837452137251661');
fbq('track', 'PageView');
