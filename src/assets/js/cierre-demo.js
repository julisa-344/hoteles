(function () {
  var root = document.querySelector("[data-cierre]");
  if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var steps = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
  var rows = Array.prototype.slice.call(root.querySelectorAll("[data-at]"));
  var current = 0, timer = null, visible = false, hovering = false;

  function render() {
    steps.forEach(function (step, stepIndex) {
      step.classList.toggle("is-active", stepIndex === current);
      step.classList.toggle("is-done", stepIndex < current);
    });
    rows.forEach(function (row) {
      var at = Number(row.getAttribute("data-at"));
      row.classList.toggle("is-shown", at <= current);
      row.classList.toggle("is-new", at === current && at > 0);
    });
  }

  function schedule() {
    clearTimeout(timer);
    root.classList.remove("is-running");
    if (!visible || hovering || document.hidden) return;
    void root.offsetWidth;
    root.classList.add("is-running");
    timer = setTimeout(function () {
      current = (current + 1) % steps.length;
      render();
      schedule();
    }, current === steps.length - 1 ? 4500 : 2800);
  }

  steps.forEach(function (step, stepIndex) {
    step.tabIndex = 0;
    function pick() { current = stepIndex; render(); schedule(); }
    step.addEventListener("click", pick);
    step.addEventListener("focus", pick);
    step.addEventListener("mouseenter", function () { hovering = true; pick(); });
    step.addEventListener("mouseleave", function () { hovering = false; schedule(); });
  });

  document.addEventListener("visibilitychange", schedule);
  root.classList.add("is-ready");
  render();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.35 }).observe(root);
  }
})();
