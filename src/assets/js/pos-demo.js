(function () {
  var root = document.querySelector("[data-pos-demo]");
  if (!root) return;
  var spot = root.querySelector(".laptop__spot");
  var rows = Array.prototype.slice.call(root.querySelectorAll("[data-spot]"));
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var current = -1, timer = null, visible = false, hovering = false;

  function select(index) {
    current = index;
    var box = rows[index].getAttribute("data-spot").split(",");
    spot.style.left = box[0] + "%";
    spot.style.top = box[1] + "%";
    spot.style.width = box[2] + "%";
    spot.style.height = box[3] + "%";
    spot.classList.add("is-on");
    rows.forEach(function (row, rowIndex) {
      row.classList.toggle("is-active", rowIndex === index);
    });
  }

  function schedule() {
    clearTimeout(timer);
    root.classList.remove("is-running");
    if (reduced || !visible || hovering || document.hidden) return;
    if (current >= 0) {
      void root.offsetWidth;
      root.classList.add("is-running");
    }
    timer = setTimeout(function () {
      select((current + 1) % rows.length);
      schedule();
    }, current < 0 ? 4000 : 2800);
  }

  rows.forEach(function (row, rowIndex) {
    row.tabIndex = 0;
    function pick() { select(rowIndex); schedule(); }
    row.addEventListener("click", pick);
    row.addEventListener("focus", pick);
    row.addEventListener("mouseenter", function () { hovering = true; pick(); });
    row.addEventListener("mouseleave", function () { hovering = false; schedule(); });
  });

  document.addEventListener("visibilitychange", schedule);

  if (!reduced) root.classList.add("is-ready");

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
