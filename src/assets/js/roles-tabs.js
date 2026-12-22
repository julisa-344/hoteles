(function () {
  var root = document.querySelector("[data-roles]");
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var current = 0, timer = null, visible = false, hovering = false, focused = false;

  function select(index) {
    current = index;
    tabs.forEach(function (tab, tabIndex) {
      tab.setAttribute("aria-selected", tabIndex === index ? "true" : "false");
      tab.tabIndex = tabIndex === index ? 0 : -1;
    });
    panels.forEach(function (panel, panelIndex) {
      panel.classList.toggle("is-active", panelIndex === index);
    });
  }

  function schedule() {
    clearTimeout(timer);
    root.classList.remove("is-running");
    if (reduced || !visible || hovering || focused || document.hidden) return;
    void root.offsetWidth;
    root.classList.add("is-running");
    timer = setTimeout(function () {
      select((current + 1) % tabs.length);
      schedule();
    }, 4500);
  }

  tabs.forEach(function (tab, tabIndex) {
    tab.addEventListener("click", function () { select(tabIndex); schedule(); });
    tab.addEventListener("keydown", function (event) {
      var step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      select((current + step + tabs.length) % tabs.length);
      tabs[current].focus();
    });
  });

  root.addEventListener("mouseenter", function () { hovering = true; schedule(); });
  root.addEventListener("mouseleave", function () { hovering = false; schedule(); });
  root.addEventListener("focusin", function () { focused = true; schedule(); });
  root.addEventListener("focusout", function () { focused = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);

  root.classList.add("is-ready");
  select(0);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.35 }).observe(root);
  }
})();
