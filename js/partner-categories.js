/* ANZA(30) - Categorías de partners */
(function () {
  "use strict";

  var grid = document.getElementById("partners-grid");
  var buttons = Array.from(
    document.querySelectorAll(".partner-categories__button")
  );

  if (!grid || !buttons.length) return;

  var cards = Array.from(grid.querySelectorAll(".card"));
  var firstVisible = null;
  var lastVisible = null;

  // Mantiene la animación de las líneas de la cuadrícula.
  var edgeObserver = ("IntersectionObserver" in window)
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          if (entry.target === firstVisible)
            grid.classList.add("is-in");
          if (entry.target === lastVisible)
            grid.classList.add("is-end");
        });
      }, { threshold: 0.1 })
    : null;

  function selectCategory(category) {
    if (edgeObserver) edgeObserver.disconnect();

    cards.forEach(function (card) {
      var show = card.getAttribute("data-category") === category;

      // Cierra las biografías de las tarjetas ocultas.
      if (!show && card.classList.contains("is-open")) {
        card.classList.remove("is-open");
        card.style.removeProperty("min-height");

        var toggle = card.querySelector(".card__toggle");
        var bio = card.querySelector(".profile");

        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute(
            "aria-label",
            "Show profile of " + card.getAttribute("data-name")
          );
        }
        if (bio) bio.setAttribute("aria-hidden", "true");
      }

      if (!show) card.classList.remove("is-entering");
      card.hidden = !show;
    });

    var visible = cards.filter(function (card) {
      return !card.hidden;
    });

    firstVisible = visible[0] || null;
    lastVisible = visible[visible.length - 1] || null;

    grid.classList.remove("is-in", "is-end");

    if (edgeObserver) {
      if (firstVisible) edgeObserver.observe(firstVisible);
      if (lastVisible && lastVisible !== firstVisible)
        edgeObserver.observe(lastVisible);
    } else {
      grid.classList.add("is-in", "is-end");
    }

    // Marca la categoría seleccionada.
    buttons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("data-category") === category)
      );
    });

    // Actualiza el tamaño de nombres y el diseño.
    window.dispatchEvent(new Event("resize"));
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      selectCategory(button.getAttribute("data-category"));
    });
  });

  // Categoría abierta al entrar en la página.
  selectCategory("operators");
})();