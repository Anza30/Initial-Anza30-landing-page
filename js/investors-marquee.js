/* ANZA(30): carrusel de coinversores (separado de main.js) */
(function () {
  "use strict";
  var viewport = document.querySelector(".hero-investors__viewport");
  var track = document.querySelector(".hero-investors__track");
  var originalSet = track && track.querySelector(".hero-investors__set");
  if (!viewport || !track || !originalSet) return;

  var originals = Array.from(originalSet.querySelectorAll(".hero-investors__item"));
  if (!originals.length) return;
  var lastWidth = 0;

  function build() {
    var width = viewport.clientWidth;
    if (!width || Math.abs(width - lastWidth) < 2) return;
    lastWidth = width;
    track.classList.remove("is-ready");
    viewport.classList.remove("is-ready");

    var firstSet = document.createElement("div");
    firstSet.className = "hero-investors__set";
    originals.forEach(function (item) { firstSet.appendChild(item.cloneNode(true)); });
    track.replaceChildren(firstSet);

    // Repetir siempre los ocho logos en orden (nunca uno suelto).
    var runs = 0;
    while (firstSet.getBoundingClientRect().width <= width && runs < 20) {
      originals.forEach(function (item) { var copy = item.cloneNode(true); copy.tabIndex = -1; copy.setAttribute("aria-hidden", "true"); firstSet.appendChild(copy); });
      runs++;
    }

    // Duplicar el bloque entero para que la unión sea invisible.
    var secondSet = firstSet.cloneNode(true);
    secondSet.setAttribute("aria-hidden", "true");
    secondSet.querySelectorAll("a").forEach(function (a) { a.tabIndex = -1; });
    track.appendChild(secondSet);

    var distance = firstSet.getBoundingClientRect().width;
    track.style.setProperty("--marquee-duration", (distance / 54).toFixed(2) + "s");
    viewport.classList.add("is-ready");
    track.classList.add("is-ready");
  }

  build();
  window.addEventListener("resize", build);
})();
