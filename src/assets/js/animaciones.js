/* Animaciones de entrada del Inicio (referencia details.so). Con movimiento reducido todo se muestra quieto.
   - Titulares de sección (h2): salen del desenfoque con un barrido de izquierda a derecha (.h-sweep).
   - [data-sweep]: al entrar en pantalla recibe .is-swept (Trayectoria: titular, foto y cifras).
   - [data-words]: el párrafo aparece palabra a palabra con el scroll; el frente de lectura va en azul.
     Las palabras listadas en data-words (separadas por espacios) quedan resaltadas. */
(function (yk) {
  if (yk.reduceMotion) return;
  var FRONT_SIZE = 6;
  document.documentElement.classList.add("has-sweep");

  document.querySelectorAll("main h2:not(#h-trayectoria):not(#h-trust)").forEach(function (heading) {
    heading.classList.add("h-sweep");
    heading.setAttribute("data-sweep", "");
  });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-swept");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });
  document.querySelectorAll("[data-sweep]").forEach(function (node) { observer.observe(node); });

  var groups = [].map.call(document.querySelectorAll("[data-words]"), function (paragraph) {
    var highlighted = paragraph.getAttribute("data-words").split(/\s+/).filter(Boolean);
    var words = paragraph.textContent.trim().split(/\s+/);
    paragraph.textContent = "";
    var spans = words.map(function (word, index) {
      var span = document.createElement("span");
      span.className = "tw";
      span.classList.toggle("is-hl", highlighted.indexOf(word.replace(/[.,;:]$/, "")) !== -1);
      span.textContent = word;
      paragraph.appendChild(span);
      if (index < words.length - 1) paragraph.appendChild(document.createTextNode(" "));
      return span;
    });
    return { paragraph: paragraph, spans: spans };
  });
  if (!groups.length) return;

  yk.onScrollFrame(function () {
    groups.forEach(function (group) {
      var top = group.paragraph.getBoundingClientRect().top;
      var progress = yk.clamp((innerHeight * 0.85 - top) / (innerHeight * 0.45), 0, 1);
      var shown = Math.round(progress * group.spans.length);
      group.spans.forEach(function (span, index) {
        span.classList.toggle("is-on", index < shown);
        span.classList.toggle("is-front", progress < 1 && index < shown && index >= shown - FRONT_SIZE);
      });
    });
  });
})(window.yk);
