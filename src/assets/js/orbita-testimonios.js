(function () {
  var stage = document.querySelector("[data-orbit]");
  if (!stage) return;
  var canvas = stage.querySelector(".orbit__globe");
  var ctx = canvas.getContext("2d");
  var dots = [].slice.call(stage.querySelectorAll(".orbit__dot"));
  var card = stage.querySelector(".orbit__card");
  var body = card.querySelector(".orbit__body");
  var quote = card.querySelector(".orbit__q");
  var who = card.querySelector(".orbit__name");
  var place = card.querySelector(".orbit__place");
  var FPS = 30;
  var cardW = 0, cardH = 0;
  var positions = [];
  var main = null;
  var ghosts = [];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D2R = Math.PI / 180;
  var TILT = 0.4;
  var INTERVAL = 5200;
  var TURN = 180;
  var DRIFT = 3;
  var W = 0, H = 0, R = 0, cx = 0, cy = 0, persp = 0, dpr = 1;
  var rot = 0, vel = 0, target = 0;
  var dragging = false, dragX = 0, dragRot = 0, lastX = 0, lastT = 0;
  var over = false, paused = reduce, visible = true;
  var current = 0, lastSwitch = 0, last = 0, lastDraw = "";
  var homes = dots.map(function (_, index) {
    return { lat: index % 2 ? 60 : 45, lon: (index * 360) / dots.length + (index % 2 ? 20 : 0) };
  });
  var hover = dots.map(function () { return 0; });
  var hoverTarget = dots.map(function () { return 0; });

  function clamp01(value) { return value < 0 ? 0 : value > 1 ? 1 : value; }
  function smooth(edge0, edge1, value) {
    var t = clamp01((value - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }
  function lerp(from, to, t) { return from + (to - from) * t; }
  function bump(start, peak, end, value) {
    if (value <= start || value >= end) return 0;
    return value < peak ? smooth(start, peak, value) : 1 - smooth(peak, end, value);
  }
  function spring(time, omega, zeta) {
    if (time <= 0) return 0;
    var damped = omega * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * omega * time) * (Math.cos(damped * time) + ((zeta * omega) / damped) * Math.sin(damped * time));
  }
  function layerParts(element) {
    return {
      shadow: element.querySelector(".orbit__shadow"),
      clip: element.querySelector(".orbit__clip"),
      bg: element.querySelector(".orbit__bg"),
      body: element.querySelector(".orbit__body"),
      tint: element.querySelector(".orbit__tint"),
      glyph: element.querySelector(".orbit__glyph")
    };
  }
  function project(lat, lon, rotation, radius) {
    var longitude = (lon + rotation) * D2R;
    var latitude = lat * D2R;
    var px = Math.cos(latitude) * Math.sin(longitude) * radius;
    var py = Math.sin(latitude) * radius;
    var pz = Math.cos(latitude) * Math.cos(longitude) * radius;
    var y2 = py * Math.cos(TILT) - pz * Math.sin(TILT);
    var z2 = py * Math.sin(TILT) + pz * Math.cos(TILT);
    var scale = persp / (persp - z2);
    return { x: cx + px * scale, y: cy - y2 * scale, zn: z2 / radius };
  }

  function resize() {
    W = stage.clientWidth;
    R = Math.min(W * 0.46, 400);
    persp = R * 7.94;
    cardW = Math.min(384, W - 32);
    var shown = quote.textContent;
    var tallest = 0;
    body.style.width = cardW + "px";
    body.style.height = "auto";
    dots.forEach(function (dot) {
      quote.textContent = dot.getAttribute("data-quote");
      tallest = Math.max(tallest, body.offsetHeight);
    });
    quote.textContent = shown;
    cardH = Math.max(184, tallest);
    body.style.height = cardH + "px";
    var cardHeight = cardH;
    H = Math.round(cardHeight + R * 0.78 + 24);
    stage.style.height = H + "px";
    cx = W / 2;
    cy = H - cardHeight - 12 + R * 0.3;
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    lastDraw = "";
  }

  function drawGlobe() {
    var key = rot.toFixed(3) + ":" + W + "x" + H;
    if (key === lastDraw) return;
    lastDraw = key;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "#0a2540";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    var radius = R * 1.019;
    var ringAlpha = [0.02, 0.026, 0.05, 0.07, 0.07, 0.064];
    var ring, angle, points, lat, meridian, previous, point, index;
    for (ring = 0; ring < ringAlpha.length; ring++) {
      ctx.globalAlpha = ringAlpha[ring];
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (angle = 0; angle <= 360; angle += 3) {
        point = project(ring * 15, angle, 0, radius);
        if (angle) ctx.lineTo(point.x, point.y); else ctx.moveTo(point.x, point.y);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    for (meridian = 0; meridian < 16; meridian++) {
      previous = project(0, meridian * 22.5, rot, radius);
      for (lat = 3; lat <= 90; lat += 3) {
        point = project(lat, meridian * 22.5, rot, radius);
        ctx.globalAlpha = 0.05 * (0.1 + 0.9 * smooth(10, 82, lat - 1.5));
        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
        previous = point;
      }
    }
    ctx.globalAlpha = 0.11;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, (radius * persp) / Math.sqrt(persp * persp - radius * radius) + 3.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function placeDots(dt) {
    dots.forEach(function (dot, index) {
      var home = homes[index];
      var point = project(home.lat, home.lon, rot, R);
      hover[index] += (hoverTarget[index] - hover[index]) * (reduce ? 1 : 1 - Math.exp(-dt * 16));
      var size = Math.max(28, 24 + 18 * point.zn + 10 * (R / 400)) * (1 + 0.3 * hover[index]);
      var opacity = Math.max(Math.pow(clamp01(point.zn / 0.26), 1.15), hover[index]);
      var hidden = index === current || ghosts.some(function (ghost) { return ghost.index === index; });
      positions[index] = { x: point.x, y: point.y, d: size, op: opacity };
      dot.style.transform = "translate3d(" + (point.x - size / 2).toFixed(1) + "px," + (point.y - size / 2).toFixed(1) + "px,0)";
      dot.style.width = size.toFixed(1) + "px";
      dot.style.height = size.toFixed(1) + "px";
      dot.style.opacity = hidden ? "0" : opacity.toFixed(3);
      dot.style.zIndex = String(10 + Math.round((point.zn + 1) * 50));
      dot.style.visibility = hidden || opacity < 0.05 ? "hidden" : "visible";
    });
  }

  function select(index, fromAuto) {
    if (index === current) return;
    var source = dots[index];
    var now = performance.now();
    if (fromAuto && !reduce) target += TURN;
    if (!reduce) {
      var clone = card.cloneNode(true);
      clone.removeAttribute("aria-live");
      clone.setAttribute("aria-hidden", "true");
      clone.classList.add("orbit__ghost");
      stage.appendChild(clone);
      ghosts.push({ element: clone, parts: layerParts(clone), index: current, start: now });
    }
    current = index;
    lastSwitch = now;
    quote.textContent = source.getAttribute("data-quote");
    who.textContent = source.getAttribute("data-name");
    place.textContent = source.getAttribute("data-place");
    card.style.setProperty("--c", source.style.getPropertyValue("--c"));
    dots.forEach(function (dot, i) { dot.setAttribute("aria-pressed", i === index ? "true" : "false"); });
    main.start = reduce ? -1e9 : now;
    main.index = index;
    main.entryOpacity = positions[index] ? positions[index].op : 1;
  }

  function restBox() {
    return { x: (W - cardW) / 2, y: H - 12 - cardH, w: cardW, h: cardH };
  }

  function paint(layer, values) {
    var style = layer.element.style;
    var parts = layer.parts;
    style.transform = "translate3d(" + values.x.toFixed(2) + "px," + values.y.toFixed(2) + "px,0)";
    style.width = values.w.toFixed(2) + "px";
    style.height = values.h.toFixed(2) + "px";
    style.opacity = values.opacity.toFixed(3);
    style.filter = values.blur > 0.05 ? "blur(" + values.blur.toFixed(2) + "px)" : "none";
    var radius = values.r.toFixed(2) + "px";
    parts.clip.style.borderRadius = radius;
    parts.shadow.style.borderRadius = radius;
    parts.shadow.style.opacity = values.shadow.toFixed(3);
    parts.bg.style.opacity = values.bg.toFixed(3);
    parts.body.style.opacity = values.content.toFixed(3);
    parts.tint.style.opacity = values.tint.toFixed(3);
    parts.glyph.style.opacity = values.glyph.toFixed(3);
    parts.glyph.style.width = values.glyphSize.toFixed(2) + "px";
    parts.glyph.style.height = values.glyphSize.toFixed(2) + "px";
    parts.glyph.style.transform = "translate3d(" + ((values.w - values.glyphSize) / 2).toFixed(2) + "px," + ((values.h - values.glyphSize) / 2).toFixed(2) + "px,0)";
  }

  function restValues() {
    var box = restBox();
    return { x: box.x, y: box.y, w: box.w, h: box.h, r: 20, opacity: 1, blur: 0, shadow: 1, bg: 1, content: 1, tint: 0, glyph: 0, glyphSize: 28 };
  }

  function enterValues(seconds, dot, entryOpacity) {
    var frames = seconds * FPS;
    var box = restBox();
    var tail = smooth(8, 15, frames);
    var centerSpring = spring(seconds - 0.008, 11.55, 0.78);
    var sizeSpring = spring(seconds - 0.037, 11.1, 0.78);
    var pc = centerSpring + (1 - centerSpring) * tail;
    var ps = sizeSpring + (1 - sizeSpring) * tail;
    var w = lerp(dot.d, box.w, ps);
    var h = lerp(dot.d, box.h, ps);
    var mx = lerp(dot.x, box.x + box.w / 2, pc);
    var my = lerp(dot.y, box.y + box.h / 2, pc);
    return {
      x: mx - w / 2, y: my - h / 2, w: w, h: h,
      r: Math.min(lerp(Math.min(w, h) / 2, 20, smooth(0.6, 1, ps)), h / 2, w / 2),
      opacity: lerp(0.5 * (entryOpacity + dot.op), 1, clamp01(pc * 1.6)),
      blur: bump(1.5, 4, 6.5, frames) * 1.2 * (R / 400 + 0.4),
      shadow: smooth(4, 9, frames), bg: smooth(1.5, 4.5, frames), content: 1,
      tint: (1 - 0.25 * Math.min(frames / 3, 1)) * (1 - smooth(3.2, 5, frames)),
      glyph: 1 - smooth(2.5, 4.5, frames), glyphSize: dot.d
    };
  }

  function leaveValues(seconds, dot) {
    var frames = seconds * FPS;
    var box = restBox();
    var tail = smooth(9, 16, frames);
    var centerSpring = spring(seconds - 0.003, 9, 0.68);
    var sizeSpring = spring(seconds, 10.5, 0.74);
    var qc = centerSpring + (1 - centerSpring) * tail;
    var qs = sizeSpring + (1 - sizeSpring) * tail;
    var w = lerp(box.w, dot.d, qs);
    var h = lerp(box.h, dot.d, qs);
    var mx = lerp(box.x + box.w / 2, dot.x, qc);
    var my = lerp(box.y + box.h / 2, dot.y, qc);
    var settle = 0.62 + 0.38 * smooth(9, 15, frames);
    var away = smooth(3.5, 7, frames);
    return {
      x: mx - w / 2, y: my - h / 2, w: w, h: h,
      r: Math.min(lerp(20, Math.min(w, h) / 2, smooth(0, 0.45, qs)), h / 2, w / 2),
      opacity: 1, blur: bump(2.5, 5.5, 9.5, frames) * 3,
      shadow: 1 - smooth(0, 3, frames), bg: 1 - smooth(2, 4.5, frames), content: 1 - away,
      tint: away * dot.op * settle, glyph: smooth(5, 7.5, frames) * dot.op * settle, glyphSize: dot.d
    };
  }

  function updateCards(now) {
    var dot = positions[main.index];
    var seconds = (now - main.start) / 1000;
    paint(main, dot && seconds * FPS < 18 ? enterValues(seconds, dot, main.entryOpacity) : restValues());
    for (var i = ghosts.length - 1; i >= 0; i--) {
      var ghost = ghosts[i];
      var ghostSeconds = (now - ghost.start) / 1000;
      if (ghostSeconds * FPS > 18) {
        ghost.element.remove();
        ghosts.splice(i, 1);
      } else {
        paint(ghost, leaveValues(ghostSeconds, positions[ghost.index]));
      }
    }
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!last) { last = now; lastSwitch = now; }
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    if (!dragging) {
      if (!paused && !over) target += DRIFT * dt;
      var w = 7.5, z = 0.92;
      vel += (-2 * z * w * vel - w * w * (rot - target)) * dt;
      rot += vel * dt;
      if (reduce) { rot = target; vel = 0; }
    }
    if (!paused && !over && !dragging && dots.length > 1 && now - lastSwitch > INTERVAL) select((current + 1) % dots.length, true);
    drawGlobe();
    placeDots(dt);
    updateCards(now);
  }

  stage.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 || event.target.closest("button")) return;
    dragging = true; dragX = event.clientX; dragRot = rot; lastX = event.clientX; lastT = performance.now(); vel = 0;
    stage.setPointerCapture && stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    var perPixel = 0.32 * (400 / R);
    rot = dragRot + (event.clientX - dragX) * perPixel;
    var now = performance.now();
    vel = (((event.clientX - lastX) * perPixel) / Math.max(1, now - lastT)) * 1000;
    lastX = event.clientX; lastT = now;
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    target = rot;
    vel = Math.max(-900, Math.min(900, vel));
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerenter", function (event) { over = event.pointerType === "mouse"; });
  stage.addEventListener("pointerleave", function () { over = false; endDrag(); });
  stage.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    select((current + (event.key === "ArrowRight" ? 1 : dots.length - 1)) % dots.length);
  });

  dots.forEach(function (dot, index) {
    dot.addEventListener("pointerenter", function () { hoverTarget[index] = 1; });
    dot.addEventListener("pointerleave", function () { hoverTarget[index] = 0; });
    dot.addEventListener("focus", function () { hoverTarget[index] = 1; });
    dot.addEventListener("blur", function () { hoverTarget[index] = 0; });
    dot.addEventListener("click", function () { select(index); });
  });

  new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(stage);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage.parentNode); else window.addEventListener("resize", resize);
  dots[0].setAttribute("aria-pressed", "true");
  main = { element: card, parts: layerParts(card), index: 0, start: -1e9, entryOpacity: 1 };
  stage.classList.add("is-ready");
  resize();
  requestAnimationFrame(tick);
})();
