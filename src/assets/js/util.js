/* Utilidades compartidas por los scripts de animación del Inicio (se carga antes que ellos). */
window.yk = window.yk || {};
(function (yk) {
  yk.reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  yk.clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)); };

  /* Índice del elemento cuya distancia (la que devuelve measure) es la menor */
  yk.closestIndex = function (items, measure) {
    var best = 0, bestDistance = Infinity;
    items.forEach(function (item, index) {
      var distance = Math.abs(measure(item));
      if (distance < bestDistance) { bestDistance = distance; best = index; }
    });
    return best;
  };

  /* Ejecuta callback ahora y luego como máximo una vez por cuadro mientras haya scroll o cambio de tamaño */
  yk.onScrollFrame = function (callback, target) {
    var pending = 0;
    function run() { pending = 0; callback(); }
    function request() { if (!pending) pending = requestAnimationFrame(run); }
    (target || window).addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    callback();
  };
})(window.yk);
