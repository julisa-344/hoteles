/* Conteo animado de [data-count]: arranca al entrar en pantalla, una sola vez.
   El HTML ya trae el valor final: sin JS o con movimiento reducido se ve igual. */
(function () {
  var nodes = document.querySelectorAll("[data-count]");
  if (!nodes.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function run(n) {
    var to = parseFloat(n.getAttribute("data-count")), t0 = null, dur = 1600;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4); /* ease-out */
      n.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(step);
    }
    n.textContent = "0";
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: .6 });
  nodes.forEach(function (n) { io.observe(n); });
})();
