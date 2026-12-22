/* Bisnes · Propuesta B. Sin dependencias.
   Entradas al aparecer, titular palabra por palabra, menú móvil, Sin/Con Bisnes, eventos y conmutador de tipografía. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Titular palabra por palabra ([data-split]) */
  function split(node, counter) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          var s = document.createElement("span");
          s.className = "w"; s.textContent = part; s.style.setProperty("--i", counter.i++);
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) { split(n, counter); }
    });
  }
  document.querySelectorAll("[data-split]").forEach(function (h) { split(h, { i: 0 }); });

  /* Entrada al aparecer: IntersectionObserver, una sola vez */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }) : null;
  window.ykReveal = function (nodes) {
    Array.prototype.forEach.call(nodes, function (n) {
      if (io) io.observe(n); else n.classList.add("is-in");
    });
  };
  /* Los .w comparten el retardo del titular; el .rv del hero parte tras él */
  window.ykReveal(document.querySelectorAll(".rv, .w"));

  /* Menú móvil */
  var burger = document.getElementById("burger"), menu = document.getElementById("menu");
  if (burger && menu) burger.addEventListener("click", function () {
    var open = menu.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });

  /* Menús desplegables del header: clic para abrir, Escape o clic fuera para cerrar */
  var dds = Array.prototype.slice.call(document.querySelectorAll(".dd__btn"));
  function closeDd(except) {
    dds.forEach(function (b) {
      if (b === except) return;
      b.setAttribute("aria-expanded", "false");
      document.getElementById(b.getAttribute("aria-controls")).hidden = true;
    });
  }
  dds.forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      closeDd(b);
      b.setAttribute("aria-expanded", String(open));
      document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".dd")) closeDd(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openBtn = dds.filter(function (b) { return b.getAttribute("aria-expanded") === "true"; })[0];
    closeDd();
    if (openBtn) openBtn.focus();
  });

  /* Eventos de conversión (dataLayer y Clarity si existen) */
  function track(name, where) {
    (window.dataLayer = window.dataLayer || []).push({ event: name, location: where || "" });
    if (typeof window.clarity === "function") window.clarity("event", name);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-event]");
    if (t && t.tagName !== "FORM") track(t.getAttribute("data-event"), t.getAttribute("data-location"));
  });
  /* Formularios del prototipo: no envían; muestran confirmación y registran el evento */
  document.querySelectorAll("form[data-event]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      track(f.getAttribute("data-event"), f.getAttribute("data-location"));
      var ok = f.querySelector(".sent"); if (ok) ok.classList.add("is-on");
    });
  });

  /* Vista de diseño: tipografía */
  var root = document.documentElement;
  document.querySelectorAll("[data-set-type]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-set-type");
      if (v === "manual") root.removeAttribute("data-type"); else root.setAttribute("data-type", v);
      document.querySelectorAll("[data-set-type]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
  });
})();


/* Inicio · historia con scroll. s = progreso 0..1 mientras el escenario está fijo.
   El texto sube y se va, y el ERP sube y crece hasta quedar solo; luego la página sigue. */
(function () {
  var story = document.getElementById("story");
  if (!story || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var stage = document.getElementById("stage"), hcopy = document.getElementById("hcopy"), hcard = document.getElementById("hcard"), htrust = document.getElementById("htrust");
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function p(t, a, b) { return cl((t - a) / (b - a)); }
  function eio(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function top(el) { var y = 0; while (el && el !== stage) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function render(s) {
    var sh = stage.offsetHeight;
    hcopy.style.opacity = (1 - eio(p(s, 0.02, 0.3))).toFixed(3);
    hcopy.style.transform = "translateY(" + (-110 * eio(p(s, 0, 0.4))).toFixed(1) + "px)";
    var climb = eio(p(s, 0.04, 0.8));
    if (htrust) { var tr = eio(p(s, 0.5, 0.9)); htrust.style.opacity = tr.toFixed(3); htrust.style.transform = "translateY(" + (16 * (1 - tr)).toFixed(1) + "px)"; }
    var grow = window.innerWidth < 700 ? 0.04 : 0.22, lift = 0.3 * sh;
    if (htrust) {
      /* El ERP sube lo necesario y crece solo hasta donde no tape el título de los logos (deja 1,5 rem de aire) */
      var trustTop = top(htrust.querySelector("h2")) - 24, cardH = hcard.offsetHeight, cardBottom = top(hcard) + cardH;
      lift = Math.max(lift, cardBottom - trustTop);
      grow = Math.max(0, Math.min(grow, (2 * (trustTop - (cardBottom - lift))) / cardH));
    }
    hcard.style.transform = "translateY(" + (-lift * climb).toFixed(1) + "px) scale(" + (1 + climb * grow).toFixed(4) + ")";
  }
  var cur = 0, target = 0, raf = 0;
  function measure() {
    var off = parseFloat(getComputedStyle(stage).top) || 0, dist = Math.max(1, story.offsetHeight - stage.offsetHeight);
    target = cl((off - story.getBoundingClientRect().top) / dist);
  }
  function tick() {
    measure(); cur += (target - cur) * 0.14; if (Math.abs(target - cur) < 0.0004) cur = target;
    render(cur); raf = cur !== target ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  window.addEventListener("scroll", wake, { passive: true }); window.addEventListener("resize", wake);
  measure(); cur = target; render(cur);
})();


/* Splash de carga: dura lo que tarde la página, con un mínimo para que se aprecie. Al salir arrancan las animaciones de entrada. */
(function () {
  var root = document.documentElement, sp = document.getElementById("splash");
  if (!sp || !root.classList.contains("splashing")) return;
  var t0 = performance.now(), done = false;
  function end() {
    if (done) return; done = true;
    setTimeout(function () {
      sp.classList.add("is-out"); root.classList.remove("splashing");
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 1200);
    }, Math.max(0, 2000 - (performance.now() - t0)));
  }
  if (document.readyState === "complete") end(); else window.addEventListener("load", end);
  setTimeout(end, 5000);
})();


/* Módulos interactivos: clic, cursor, teclado (flechas) y avance automático hasta que la persona interviene. */
(function () {
  var mx = document.getElementById("mx") || document.getElementById("hub");
  if (!mx) return;
  var tabs = [].slice.call(mx.querySelectorAll('[role="tab"], .hnode')), panels = [].slice.call(mx.querySelectorAll('[role="tabpanel"]'));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches, auto = !reduce, visible = false, cur = 0;
  function select(i, focus) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) {
      var on = k === cur;
      if (t.classList.contains("hnode")) { t.toggleAttribute("data-on", on); return; }
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; panels[k].classList.toggle("is-on", on);
    });
    var ls = mx.querySelectorAll(".hline"); [].forEach.call(ls, function (l, k) { l.classList.toggle("is-on", k === cur); });
    if (focus && tabs[cur].focus) tabs[cur].focus();
    /* reinicia la barra de progreso */
    mx.classList.remove("is-auto"); void mx.offsetWidth; if (auto && visible) mx.classList.add("is-auto");
  }
  function stop() { auto = false; mx.classList.remove("is-auto"); }
  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { stop(); select(k); });
    t.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && window.innerWidth >= 832) { stop(); select(k); } });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); stop(); select(cur + d, true); }
    });
  });
  mx.addEventListener("animationend", function (e) { if (e.animationName === "mxbar" && auto) select(cur + 1); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && auto) mx.classList.add("is-auto"); else mx.classList.remove("is-auto");
    }, { threshold: 0.4 }).observe(mx);
  }
})();

/* Button (ArrowFillButton): envuelve el texto de cada .btn con las capas del componente.
   En el tema Twig esta estructura se emite directamente en el HTML. */
(function () {
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function build(b, text) {
    b.textContent = "";
    var l = document.createElement("span"); l.className = "btn__label"; l.textContent = text;
    var f = document.createElement("span"); f.className = "btn__fill"; f.setAttribute("aria-hidden", "true");
    var o = document.createElement("span"); o.className = "btn__over"; o.setAttribute("aria-hidden", "true");
    var ot = document.createElement("span"); ot.textContent = text; o.appendChild(ot);
    var i = document.createElement("span"); i.className = "btn__ic"; i.setAttribute("aria-hidden", "true");
    i.innerHTML = '<i class="btn__in">' + ARROW + '</i><i class="btn__out">' + ARROW + '</i>';
    [l, f, o, i].forEach(function (n) { b.appendChild(n); });
    b.setAttribute("data-afb", "");
  }
  window.ykBtn = function (b, text) { build(b, text !== undefined ? text : b.textContent.trim()); };
  [].forEach.call(document.querySelectorAll(".btn"), function (b) { if (!b.hasAttribute("data-afb")) window.ykBtn(b); });
  /* táctil: estado "presionado" que reproduce el hover */
  var t;
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".btn"); if (!b || e.pointerType === "mouse") return;
    clearTimeout(t); b.setAttribute("data-pressed", "true");
  });
  ["pointerup", "pointercancel"].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (e.pointerType === "mouse") return;
      var b = e.target.closest && e.target.closest(".btn[data-pressed]");
      if (b) t = setTimeout(function () { b.removeAttribute("data-pressed"); }, 450);
    });
  });
})();


/* Inicio: la cabecera se funde con el hero. Al terminar el hero recupera su fondo de vidrio para seguir legible. */
(function () {
  var story = document.getElementById("story"); if (!story || !document.body.classList.contains("home")) return;
  var tick = 0;
  function upd() { tick = 0; document.body.classList.toggle("hd-solid", story.getBoundingClientRect().bottom < 96); }
  function wake() { if (!tick) tick = requestAnimationFrame(upd); }
  window.addEventListener("scroll", wake, { passive: true }); window.addEventListener("resize", wake); upd();
})();
(function () {
  var up = document.querySelector("[data-up]");
  if (!up) return;
  up.addEventListener("click", function (event) {
    event.preventDefault();
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
})();

(function () {
  var root = document.documentElement, ticking = false;
  function update() { ticking = false; root.classList.toggle("hd-scrolled", window.scrollY > 48); }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

(function () {
  var desktop = window.matchMedia("(min-width: 68rem) and (hover: hover)");
  var bar = document.querySelector(".hd__in");
  var panels = Array.prototype.slice.call(document.querySelectorAll(".dd__panel"));
  if (!bar || !panels.length) return;
  var pop = document.createElement("div");
  pop.className = "hd__pop";
  pop.setAttribute("aria-hidden", "true");
  bar.appendChild(pop);
  var wasOpen = false, closeTimer = 0;

  function active() { return panels.filter(function (panel) { return !panel.hidden; })[0] || null; }

  function sync() {
    var current = active();
    if (!current || !desktop.matches) { pop.classList.remove("is-open"); wasOpen = false; return; }
    var barBox = bar.getBoundingClientRect();
    current.style.translate = "0 0";
    var box = current.getBoundingClientRect();
    var shift = Math.min(0, window.innerWidth - 16 - box.right);
    if (box.left + shift < 16) shift = 16 - box.left;
    current.style.translate = shift + "px 0";
    box = current.getBoundingClientRect();
    var index = panels.indexOf(current);
    panels.forEach(function (panel, position) {
      panel.setAttribute("data-side", position < index ? "left" : position > index ? "right" : "none");
    });
    if (!wasOpen) pop.classList.add("no-tr");
    pop.style.left = box.left - barBox.left + "px";
    pop.style.top = box.top - barBox.top + "px";
    pop.style.width = box.width + "px";
    pop.style.height = box.height + "px";
    if (!wasOpen) { void pop.offsetWidth; pop.classList.remove("no-tr"); }
    pop.classList.add("is-open");
    wasOpen = true;
  }

  var observer = new MutationObserver(function () { requestAnimationFrame(sync); });
  panels.forEach(function (panel) { observer.observe(panel, { attributes: true, attributeFilter: ["hidden"] }); });
  window.addEventListener("resize", sync);

  Array.prototype.slice.call(document.querySelectorAll(".dd")).forEach(function (group) {
    var button = group.querySelector(".dd__btn");
    group.addEventListener("mouseenter", function () {
      if (!desktop.matches) return;
      clearTimeout(closeTimer);
      if (button.getAttribute("aria-expanded") !== "true") button.click();
    });
    group.addEventListener("mouseleave", function () {
      if (!desktop.matches) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        if (button.getAttribute("aria-expanded") === "true") button.click();
      }, 180);
    });
  });
})();
