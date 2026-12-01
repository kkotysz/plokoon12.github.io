(function () {
  "use strict";

  var root = document.documentElement;
  var toggle = document.querySelector("[data-nav-toggle]");
  var navigation = document.querySelector("[data-navigation]");

  if (toggle && navigation) {
    var compactNavigation = window.matchMedia("(max-width: 68rem)");
    var background = document.querySelectorAll(".skip-link, #main-content, .portfolio-footer");

    function menuIsOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    function setMenu(open) {
      toggle.setAttribute("aria-expanded", String(open));
      navigation.classList.toggle("is-open", open);
      root.classList.toggle("nav-open", open);
      background.forEach(function (element) { element.inert = open; });
    }

    toggle.addEventListener("click", function () {
      setMenu(!menuIsOpen());
    });

    navigation.addEventListener("click", function (event) {
      if (menuIsOpen() && event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuIsOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    compactNavigation.addEventListener("change", function (event) {
      if (event.matches && navigation.contains(document.activeElement)) toggle.focus();
      if (!event.matches && menuIsOpen()) {
        setMenu(false);
        if (document.activeElement === toggle) navigation.querySelector("a").focus();
      }
    });
  }
})();
