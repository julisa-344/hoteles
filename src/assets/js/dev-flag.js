/* Bandera de desarrollo: ?dev en la URL muestra controles y marcadores internos; ?prod los oculta. */
(function () {
  try {
    if (/[?&]dev\b/.test(location.search)) sessionStorage.setItem("bisnes-dev", "1");
    if (/[?&]prod\b/.test(location.search)) sessionStorage.removeItem("bisnes-dev");
    if (sessionStorage.getItem("bisnes-dev")) document.documentElement.setAttribute("data-dev", "");
  } catch (error) {}
})();
