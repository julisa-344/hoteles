(function () {
  var root = document.querySelector("[data-pos-demo]");
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll(".pos__tabs button"));
  var screens = ["restaurante", "bar", "spa"].map(function (key) { return root.querySelector("[data-area=" + key + "]"); });
  var rows = Array.prototype.slice.call(root.querySelectorAll(".posbill__rows li"));
  var total = root.querySelector(".posbill__total");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var step = 0, timer = null, visible = false, hovering = false;

  function show(next) {
    step = next;
    var area = Math.min(step, tabs.length - 1);
    tabs.forEach(function (tab, tabIndex) { tab.setAttribute("aria-selected", tabIndex === area ? "true" : "false"); });
    screens.forEach(function (screen, screenIndex) { if (screen) screen.hidden = screenIndex !== area; });
    rows.forEach(function (row, rowIndex) {
      row.classList.toggle("is-added", rowIndex <= step);
      row.classList.toggle("is-current", rowIndex === step);
    });
    total.classList.toggle("is-current", step === tabs.length);
  }

  function schedule() {
    clearTimeout(timer);
    if (reduced || !visible || hovering || document.hidden) return;
    timer = setTimeout(function () {
      show((step + 1) % (tabs.length + 1));
      schedule();
    }, 3200);
  }

  tabs.forEach(function (tab, tabIndex) {
    tab.addEventListener("click", function () { show(tabIndex); schedule(); });
  });
  root.addEventListener("mouseenter", function () { hovering = true; schedule(); });
  root.addEventListener("mouseleave", function () { hovering = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);

  if (!reduced) {
    root.classList.add("is-ready");
    show(0);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) root.classList.add("is-in");
      schedule();
    }, { threshold: 0.35 }).observe(root.querySelector(".laptop"));
  } else {
    root.classList.add("is-in");
  }
})();
