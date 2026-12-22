(function () {
  var root = document.querySelector(".pcar");
  if (!root) return;
  var items = Array.prototype.slice.call(root.querySelectorAll(".pillars > li"));
  var bar = root.querySelector(".pcar__bar");
  var cur = root.querySelector("[data-pcar-cur]");
  var prog = root.querySelector(".pcar__prog u");
  var total = items.length;
  var index = 0;
  function render() {
    items.forEach(function (item, k) {
      var pos = (k - index + total) % total;
      var before = item.getAttribute("data-pos");
      var after = pos === 0 ? "active" : pos === 1 ? "next" : "prev";
      if ((before === "prev" && after === "next") || (before === "next" && after === "prev")) item.setAttribute("data-wrap", ""); else item.removeAttribute("data-wrap");
      item.setAttribute("data-pos", after);
      item.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
      item.querySelectorAll("a").forEach(function (link) {
        if (pos === 0) link.removeAttribute("tabindex"); else link.setAttribute("tabindex", "-1");
      });
    });
    cur.textContent = ("0" + (index + 1)).slice(-2);
    prog.style.width = ((index + 1) / total * 100) + "%";
  }
  function go(step) { index = (index + step + total) % total; render(); }
  root.classList.add("is-ready");
  bar.hidden = false;
  render();
  root.querySelector("[data-pcar=prev]").addEventListener("click", function () { go(-1); });
  root.querySelector("[data-pcar=next]").addEventListener("click", function () { go(1); });
  items.forEach(function (item, k) {
    item.addEventListener("click", function () {
      if (item.getAttribute("data-pos") === "active") return;
      index = k; render();
    });
  });
  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  });
  var delay = 4500;
  var timer = null;
  var hovering = false;
  var visible = false;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() {
    stop();
    if (reduced || hovering || !visible || document.hidden) return;
    timer = setInterval(function () { go(1); }, delay);
  }
  root.addEventListener("mouseenter", function () { hovering = true; stop(); });
  root.addEventListener("mouseleave", function () { hovering = false; play(); });
  root.addEventListener("focusin", function () { hovering = true; stop(); });
  root.addEventListener("focusout", function () { hovering = false; play(); });
  document.addEventListener("visibilitychange", play);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      play();
    }, { threshold: .4 }).observe(root);
  }
  root.addEventListener("click", function () { if (timer) play(); });
  var startX = null;
  var list = root.querySelector(".pillars");
  list.addEventListener("touchstart", function (event) { startX = event.touches[0].clientX; }, { passive: true });
  list.addEventListener("touchend", function (event) {
    if (startX === null) return;
    var dx = event.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  });
})();
