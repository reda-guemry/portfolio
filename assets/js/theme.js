(() => {
  const root = document.documentElement;
  const button = document.getElementById("theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const systemPreference = matchMedia("(prefers-color-scheme: dark)");
  const modes = ["system", "light", "dark"];
  const storageKey = "reda-color-mode";
  let mode = root.dataset.theme || "system";

  function applyTheme() {
    if (mode === "system") {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = mode;
    }

    const dark = mode === "dark" || (mode === "system" && systemPreference.matches);
    button.dataset.mode = mode;
    const label = `Color theme: ${mode}. Activate to change.`;
    button.setAttribute("aria-label", label);
    button.title = label;
    themeColor.content = dark ? "#171614" : "#f6f1e9";
  }

  button.addEventListener("click", () => {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    try {
      localStorage.setItem(storageKey, mode);
    } catch {}
    applyTheme();
  });

  systemPreference.addEventListener("change", applyTheme);
  applyTheme();
  button.hidden = false;
})();
