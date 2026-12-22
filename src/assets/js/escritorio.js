/* Sin Bisnes / Con Bisnes: el avance del scroll dentro de la sección (--p, de 0 a 1) mueve los papeles hacia el tablero. */
(function (yk) {
  var track = document.getElementById("desk");
  if (!track || yk.reduceMotion) return;
  var stage = track.querySelector(".desk__stage");

  yk.onScrollFrame(function () {
    var stickyTop = parseFloat(getComputedStyle(stage).top);
    var travel = track.offsetHeight - stage.offsetHeight;
    var progress = yk.clamp((stickyTop - track.getBoundingClientRect().top) / travel, 0, 1);
    stage.style.setProperty("--p", progress.toFixed(4));
    stage.setAttribute("data-state", progress > 0.55 ? "con" : "sin");
  });
})(window.yk);
