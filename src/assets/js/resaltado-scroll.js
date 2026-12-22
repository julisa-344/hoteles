(function () {
  var title = document.querySelector("[data-scroll-fill]");
  if (!title) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var words = [];
  function wrap(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (piece) {
          if (!piece) return;
          if (/^\s+$/.test(piece)) {
            fragment.appendChild(document.createTextNode(piece));
            return;
          }
          var span = document.createElement("span");
          span.className = "fill-word";
          span.textContent = piece;
          words.push(span);
          fragment.appendChild(span);
        });
        node.replaceChild(fragment, child);
      } else if (child.nodeType === 1) {
        wrap(child);
      }
    });
  }
  wrap(title);
  title.classList.add("is-fill");
  function update() {
    var rect = title.getBoundingClientRect();
    var viewport = window.innerHeight;
    var start = viewport * 0.9;
    var end = viewport * 0.45;
    var progress = Math.min(Math.max((start - rect.top) / (start - end), 0), 1);
    var lit = progress * words.length;
    words.forEach(function (word, index) {
      word.classList.toggle("is-lit", index < lit);
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
