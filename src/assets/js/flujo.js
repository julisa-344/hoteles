/* De la cotización al despacho (páginas de producto): al entrar en pantalla, las tres vistas previas se reproducen
   una tras otra y la línea que une los números avanza con ellas. Con movimiento reducido todo se muestra en su estado final. */
(function (yk) {
  var root = document.getElementById("flujo");
  if (!root) return;
  var STEP_DELAY = 3200;
  var items = [].slice.call(root.querySelectorAll(".flow3__item"));
  if (yk.reduceMotion) {
    items.forEach(function (item) { item.classList.add("is-on"); });
    root.style.setProperty("--p", 1);
    return;
  }
  root.classList.add("is-anim");

  function play(index) {
    items.forEach(function (item, itemIndex) { item.classList.toggle("is-on", itemIndex <= index); });
    items[index].querySelector(".flow3__card").classList.add("is-play");
    root.style.setProperty("--p", index / (items.length - 1));
    if (index < items.length - 1) setTimeout(function () { play(index + 1); }, STEP_DELAY);
  }

  var observer = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    play(0);
  }, { threshold: 0.4 });
  observer.observe(root);
})(window.yk);
