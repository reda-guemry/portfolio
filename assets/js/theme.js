/* Theme management: light / dark / system, persisted in localStorage.
 * Mirrors the behaviour of the React + next-themes demo: clicking cycles
 * through the modes, system follows the OS preference, and the choice is
 * remembered across reloads.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-theme";
  var MODES = ["light", "dark", "system"];
  var root = document.documentElement;
  var button = document.getElementById("theme-toggle");
  if (!button) return;

  var media = window.matchMedia("(prefers-color-scheme: dark)");
  var meta = document.querySelector('meta[name="theme-color"]');

  function read() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return MODES.indexOf(value) !== -1 ? value : "system";
    } catch (e) {
      return "system";
    }
  }

  function resolve(mode) {
    if (mode === "system") return media.matches ? "dark" : "light";
    return mode;
  }

  function apply(mode) {
    var resolved = resolve(mode);
    root.dataset.theme = mode;
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
    button.dataset.mode = mode;
    button.setAttribute(
      "aria-label",
      "Theme: " + mode + " (" + resolved + "). Click to change.",
    );
    button.title = "Theme: " + mode;
    if (meta) {
      meta.setAttribute("content", resolved === "dark" ? "#0b100f" : "#f4f2ed");
    }
    document.dispatchEvent(
      new CustomEvent("themechange", {
        detail: { mode: mode, resolved: resolved },
      }),
    );
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) {
      /* storage may be disabled - theme still works for this session */
    }
  }

  apply(read());

  button.addEventListener("click", function () {
    var next = MODES[(MODES.indexOf(read()) + 1) % MODES.length];
    apply(next);
    button.classList.remove("is-switching");
    void button.offsetWidth;
    button.classList.add("is-switching");
  });

  function onSystemChange() {
    if (read() === "system") apply("system");
  }

  if (media.addEventListener) media.addEventListener("change", onSystemChange);
  else if (media.addListener) media.addListener(onSystemChange);
})();
