(function () {
  "use strict";

  var root = document.documentElement;
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var scheme = document.querySelector('meta[name="color-scheme"]');
  var storageKey = "portfolio-appearance";
  var theme = "light";

  function applyTheme(next) {
    theme = next;
    root.dataset.appearance = theme;
    if (themeColor) themeColor.content = theme === "dark" ? "#222831" : "#f6f2e8";
    if (scheme) scheme.content = theme;
  }

  try {
    if (localStorage.getItem(storageKey) === "dark") theme = "dark";
  } catch (error) {
    // The control still works when storage is disabled.
  }
  applyTheme(theme);

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;

    function updateToggle() {
      toggle.setAttribute("aria-pressed", String(theme === "dark"));
    }

    toggle.addEventListener("click", function () {
      applyTheme(theme === "dark" ? "light" : "dark");
      updateToggle();
      try {
        localStorage.setItem(storageKey, theme);
      } catch (error) {
        // Keep the selection for the current page.
      }
    });
    window.addEventListener("storage", function (event) {
      if (event.key !== storageKey) return;
      applyTheme(event.newValue === "dark" ? "dark" : "light");
      updateToggle();
    });
    updateToggle();
  });
})();
