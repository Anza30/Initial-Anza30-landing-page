/* ANZA30: dos cintas infinitas de la primera slide */
(function () {
  "use strict";

  document.querySelectorAll(".hero-ticker").forEach(function (ticker) {
    var viewport = ticker.querySelector(".hero-ticker__viewport");
    var track = ticker.querySelector(".hero-ticker__track");
    var initial = ticker.querySelector(".hero-ticker__set");

    if (!viewport || !track || !initial) return;

    // Evita que el puntero mantenga la cinta pausada al volver de otra pestaña.
    viewport.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        viewport.classList.add("is-link-activated");
      }
    });
    viewport.addEventListener("focusin", function () {
      viewport.classList.remove("is-link-activated");
    });
    viewport.addEventListener("pointerleave", function () {
      if (!viewport.querySelector("a:focus-visible")) {
        viewport.classList.remove("is-link-activated");
      }
    });

    var originals = Array.from(initial.children).map(function (item) {
      return item.cloneNode(true);
    });

    function build() {
      track.classList.remove("is-ready");

      var firstSet = document.createElement("div");
      firstSet.className = "hero-ticker__set";

      originals.forEach(function (item) {
        firstSet.appendChild(item.cloneNode(true));
      });

      track.replaceChildren(firstSet);

      // Repite la secuencia completa si la pantalla es ancha.
      var repeats = 0;

      while (firstSet.offsetWidth <= viewport.clientWidth + 2 && repeats < 30) {
        originals.forEach(function (item) {
          var copy = item.cloneNode(true);
          copy.setAttribute("aria-hidden", "true");
          copy.setAttribute("tabindex", "-1");
          firstSet.appendChild(copy);
        });
        repeats++;
      }

      // Duplica la secuencia completa para evitar saltos.
      var secondSet = firstSet.cloneNode(true);
      secondSet.setAttribute("aria-hidden", "true");
      secondSet.querySelectorAll("a").forEach(function (a) { a.tabIndex = -1; });
      track.appendChild(secondSet);

      // Velocidad constante independientemente del número de nombres.
      var pixelsPerSecond = 21;
      var duration = firstSet.offsetWidth / pixelsPerSecond;
      track.style.setProperty(
        "--ticker-duration",
        duration.toFixed(1) + "s"
      );

      track.classList.add("is-ready");
    }

    build();
    window.addEventListener("resize", build);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(build);
    }
  });
})();
