// theme.js — improved version
(function () {
  const KEY = "smartShelfTheme";
  const root = document.documentElement;

  function apply(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    localStorage.setItem(KEY, theme);

    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function load() {
    const saved = localStorage.getItem(KEY) || "light";
    apply(saved);
  }

  function toggle() {
    const current = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(current);
  }

  // Expose globally
  window.Theme = { load, toggle };

  // Apply theme before DOM is visible (avoid white flash)
  const saved = localStorage.getItem(KEY);
  if (saved === "dark") root.setAttribute("data-theme", "dark");

  // When DOM ready, apply theme and bind button
  document.addEventListener("DOMContentLoaded", () => {
    load();
    const btn = document.getElementById("themeToggle");
    if (btn) btn.addEventListener("click", toggle);
  });
})();
