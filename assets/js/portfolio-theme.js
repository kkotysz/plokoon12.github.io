(function () {
  "use strict";

  var root = document.documentElement;
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var scheme = document.querySelector('meta[name="color-scheme"]');
  var storageKey = "portfolio-appearance";
  var defaultTheme = root.dataset.appearance;
  var theme = defaultTheme;

  function applyTheme(next) {
    theme = next === "light" || next === "dark" ? next : defaultTheme;
    root.dataset.appearance = theme;
    if (themeColor) themeColor.content = theme === "dark" ? "#222831" : "#f6f2e8";
    if (scheme) scheme.content = theme;
  }

  try {
    theme = localStorage.getItem(storageKey);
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
      if (event.key !== storageKey && event.key !== null) return;
      applyTheme(event.newValue);
      updateToggle();
    });
    updateToggle();
  });
})();
