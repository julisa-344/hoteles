(function () {
  var bar = document.querySelector(".hd__in");
  var dark = Array.prototype.slice.call(document.querySelectorAll(".hh, .cta--foto"));
  if (!bar) return;
  var queued = false;

  function update() {
    queued = false;
    var box = bar.getBoundingClientRect();
    var middle = box.top + box.height / 2;
    var over = dark.some(function (section) {
      var area = section.getBoundingClientRect();
      return area.top <= middle && area.bottom >= middle;
    });
    document.documentElement.classList.toggle("hd-on-dark", over);
  }

  function request() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();
