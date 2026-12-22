(function () {
  var root = document.querySelector("[data-calc]");
  if (!root) return;
  var formatter = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 });
  var inputs = {};
  root.querySelectorAll("[data-calc-input]").forEach(function (input) { inputs[input.name] = input; });
  var outputs = {};
  root.querySelectorAll("[data-calc-out]").forEach(function (output) { outputs[output.dataset.calcOut] = output; });

  function readNumber(name) {
    var value = parseFloat(inputs[name].value);
    return isNaN(value) || value < 0 ? 0 : value;
  }

  function readPercent(name) {
    return Math.min(readNumber(name), 100) / 100;
  }

  function recalculate() {
    var revenue = readNumber("habitaciones") * readNumber("tarifa") * readPercent("ocupacion") * 365;
    var commission = revenue * readPercent("terceros") * readPercent("comision");
    var kept = commission * readPercent("directo");
    outputs.ingresos.textContent = formatter.format(revenue);
    outputs.comision.textContent = formatter.format(commission);
    outputs.ahorro.textContent = formatter.format(kept);
  }

  Object.keys(inputs).forEach(function (name) { inputs[name].addEventListener("input", recalculate); });
  recalculate();
})();
