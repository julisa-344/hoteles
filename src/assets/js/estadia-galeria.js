(function () {
  var root = document.querySelector("[data-flip]");
  if (!root) return;
  var source = Array.prototype.slice.call(root.querySelectorAll(".daysteps > li"));
  var stage = root.querySelector(".flip__stage");
  var bar = root.querySelector(".flip__bar");
  var slots = Array.prototype.slice.call(stage.querySelectorAll(".flip__slot"));
  var cap = stage.querySelector(".flip__cap");
  var parts = [cap.querySelector(".flip__tag"), cap.querySelector("h3"), cap.querySelector("p")];
  var ringNum = stage.querySelector(".flip__ring b");
  var ringArc = stage.querySelectorAll(".flip__ring circle")[1];
  var total = source.length;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var duration = 900;
  var delay = 6000;
  var ease = "cubic-bezier(.65, 0, .35, 1)";
  var circumference = 125.66;
  var state = { active: 0, slot: source.map(function (_, index) { return index; }) };
  var busy = false;
  var hovering = false;
  var away = true;
  var ring = null;

  stage.hidden = false;
  bar.hidden = false;
  root.classList.add("is-ready");

  var items = source.map(function (li, index) {
    var element = document.createElement("div");
    element.className = "flip__item";
    element.setAttribute("role", "button");
    element.setAttribute("aria-label", li.querySelector("h3").textContent);
    element.appendChild(li.querySelector(".art").cloneNode(true));
    stage.appendChild(element);
    element.addEventListener("click", function () { select(index); });
    element.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(index); }
    });
    return element;
  });

  function rectOf(slotIndex) {
    var slot = slots[slotIndex];
    return { left: slot.offsetLeft, top: slot.offsetTop, width: slot.offsetWidth, height: slot.offsetHeight };
  }
  function place(element, rect) {
    element.style.left = rect.left + "px";
    element.style.top = rect.top + "px";
    element.style.width = rect.width + "px";
    element.style.height = rect.height + "px";
  }
  function roles() {
    items.forEach(function (element, index) {
      var isMain = state.slot[index] === 0;
      element.setAttribute("data-role", isMain ? "main" : "thumb");
      element.tabIndex = isMain ? -1 : 0;
      element.setAttribute("aria-current", isMain ? "true" : "false");
      var video = element.querySelector("video");
      if (!video) return;
      var shot = video.parentNode;
      if (isMain && !reduced) {
        video.currentTime = 0;
        var playing = video.play();
        if (playing) playing.catch(function () {});
      } else if (!isMain) {
        video.pause();
        shot.classList.remove("is-playing");
        video.currentTime = 0;
      }
    });
  }
  function activeVideo() { return items[state.active].querySelector("video"); }
  function layout() {
    items.forEach(function (element, index) {
      element.getAnimations().forEach(function (animation) { animation.cancel(); });
      place(element, rectOf(state.slot[index]));
    });
    roles();
  }
  function pad(number) { return ("0" + number).slice(-2); }
  function fill(index) {
    var li = source[index];
    parts[0].textContent = li.querySelector(".day__t").textContent;
    parts[1].textContent = li.querySelector("h3").textContent;
    parts[2].textContent = li.querySelector("p").textContent;
    ringNum.textContent = pad(index + 1);
  }
  function caption(index, animate) {
    if (!animate || reduced) { fill(index); return; }
    parts.forEach(function (part, order) {
      part.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-50%)", opacity: 0 }], { duration: 250, delay: order * 30, easing: "ease-in", fill: "forwards" });
    });
    setTimeout(function () {
      fill(index);
      parts.forEach(function (part, order) {
        part.getAnimations().forEach(function (animation) { animation.cancel(); });
        part.animate([{ transform: "translateY(60%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 700, delay: order * 60, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" });
      });
    }, 400);
  }
  function syncRing() {
    var offscreen = away || document.hidden;
    var video = activeVideo();
    if (video && !reduced) {
      if (offscreen) video.pause();
      else if (video.paused && !video.ended) { var resumed = video.play(); if (resumed) resumed.catch(function () {}); }
    }
    if (!ring) return;
    if (hovering || offscreen) ring.pause();
    else ring.play();
  }
  function startRing() {
    if (ring) ring.cancel();
    ring = null;
    if (reduced) return;
    var span = Number(source[state.active].getAttribute("data-duration")) || delay;
    ring = ringArc.animate([{ strokeDashoffset: circumference }, { strokeDashoffset: 0 }], { duration: span, easing: "linear", fill: "forwards" });
    ring.onfinish = function () { go(1); };
    var video = activeVideo();
    if (video && !video.parentNode.classList.contains("is-playing")) {
      ring.pause();
      var release = function () { video.removeEventListener("playing", release); clearTimeout(fallback); syncRing(); };
      var fallback = setTimeout(release, 3000);
      video.addEventListener("playing", release);
      return;
    }
    syncRing();
  }
  function go(step) { select((state.active + step + total) % total); }
  function select(target) {
    if (target === state.active || busy) return;
    busy = true;
    var previous = state.active;
    var from = [items[previous], items[target]].map(function (element) {
      return { left: element.offsetLeft, top: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight };
    });
    var slotPrevious = state.slot[previous];
    state.slot[previous] = state.slot[target];
    state.slot[target] = slotPrevious;
    state.active = target;
    roles();
    items.forEach(function (element) { element.style.zIndex = 1; });
    items[target].style.zIndex = 3;
    items[previous].style.zIndex = 2;
    var moving = [previous, target];
    var animations = moving.map(function (index, order) {
      var element = items[index];
      var to = rectOf(state.slot[index]);
      place(element, to);
      if (reduced) return null;
      return element.animate([
        { left: from[order].left + "px", top: from[order].top + "px", width: from[order].width + "px", height: from[order].height + "px" },
        { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px" }
      ], { duration: duration, easing: ease });
    }).filter(Boolean);
    caption(target, true);
    startRing();
    Promise.all(animations.map(function (animation) { return animation.finished; })).then(function () {
      busy = false;
      items.forEach(function (element) { element.style.zIndex = 1; });
    }, function () { busy = false; });
    if (!animations.length) busy = false;
  }

  items.forEach(function (element) {
    var video = element.querySelector("video");
    if (!video) return;
    video.addEventListener("playing", function () { video.parentNode.classList.add("is-playing"); });
  });
  function warm() {
    items.forEach(function (element) {
      var video = element.querySelector("video");
      if (video && video.preload !== "auto") { video.preload = "auto"; video.load(); }
    });
  }
  if ("IntersectionObserver" in window) {
    var near = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { warm(); near.disconnect(); }
    }, { rootMargin: "900px 0px" });
    near.observe(stage);
  } else {
    warm();
  }

  layout();
  fill(0);
  startRing();

  root.querySelector("[data-flip-go=prev]").addEventListener("click", function () { go(-1); });
  root.querySelector("[data-flip-go=next]").addEventListener("click", function () { go(1); });
  root.addEventListener("pointerenter", function () { hovering = true; syncRing(); });
  root.addEventListener("pointerleave", function () { hovering = false; syncRing(); });
  document.addEventListener("visibilitychange", syncRing);
  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { away = !entries[0].isIntersecting; syncRing(); }, { threshold: .35 }).observe(stage);
  } else {
    away = false;
  }
  if ("ResizeObserver" in window) {
    var lastWidth = stage.offsetWidth;
    new ResizeObserver(function () {
      if (stage.offsetWidth !== lastWidth) { lastWidth = stage.offsetWidth; layout(); }
    }).observe(stage);
  }
})();
