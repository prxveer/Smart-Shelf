/* utils.js – Smart Shelf (Enhanced UX Toolkit) */

/**
 * Toast Notification System
 * type: 'success' | 'error' | 'warn' | 'info'
 */
const Toast = (() => {
  let container;

  function ensureContainer() {
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.style.position = 'fixed';
      container.style.top = '72px';
      container.style.right = '16px';
      container.style.zIndex = '9999';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '10px';
      document.body.appendChild(container);
    }
  }

  function show(message, type = "info", duration = 3000) {
  ensureContainer();

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.style.transition = "all 0.3s ease";
  toast.style.opacity = 0;
  toast.style.minWidth = "240px";
  toast.style.padding = "12px 16px";
  toast.style.borderRadius = "10px";
  toast.style.fontSize = "0.95rem";
  toast.style.fontWeight = "500";
  toast.style.boxShadow = "0 6px 18px rgba(0,0,0,0.25)";
  toast.style.display = "flex";
  toast.style.alignItems = "center";
  toast.style.gap = "10px";

  // Detect current theme
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  // Force strong background and text contrast
  toast.style.backgroundColor = isDark ? "#2C2C2C" : "#FFFFFF";
  toast.style.color = isDark ? "#FAFAFA" : "#111111";

  // Accent color
  let accent = "#2E7D32";
  if (type === "error") accent = isDark ? "#FF5252" : "#C62828";
  else if (type === "warn") accent = isDark ? "#FFB300" : "#EF6C00";
  else if (type === "success") accent = isDark ? "#81C784" : "#2E7D32";
  else if (type === "info") accent = isDark ? "#64B5F6" : "#1565C0";

  toast.style.borderLeft = `6px solid ${accent}`;

  // Add message text node explicitly
  toast.textContent = message || "Notification";

  // Add to container
  container.appendChild(toast);

  // Smooth entrance
  toast.animate(
    [
      { opacity: 0, transform: "translateY(-10px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 250, easing: "ease-out" }
  );

  // Force visible state
  toast.style.opacity = 1;

  // Auto-remove after duration
  setTimeout(() => {
    toast.style.opacity = 0;
    setTimeout(() => toast.remove(), 300);
  }, duration);
}


  return { show };
})();
window.Toast = Toast;

/* Escape HTML safely */
function escapeHTML(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => (
    {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]
  ));
}
window.escapeHTML = escapeHTML;

/* Debounce helper */
function debounce(fn, delay = 300) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), delay);
  };
}
window.debounce = debounce;

/* Format date in local readable style */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString();
}
window.formatDate = formatDate;

/* Loading overlay (for global operations) */
const Loader = (() => {
  let overlay;
  function show(msg = "Loading...") {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.style.position = 'fixed';
      overlay.style.inset = 0;

      // Match theme contrast
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      overlay.style.background = isDark
        ? 'rgba(30,30,30,0.85)'
        : 'rgba(255,255,255,0.85)';

      overlay.style.display = 'flex';
      overlay.style.flexDirection = 'column';
      overlay.style.alignItems = 'center';
      overlay.style.justifyContent = 'center';
      overlay.style.zIndex = '99999';
      overlay.innerHTML = `
        <div style="width:36px;height:36px;border:4px solid ${
          isDark ? '#555' : '#eee'
        };border-top:4px solid var(--green);border-radius:50%;animation:spin .8s linear infinite;"></div>
        <p style="color:${isDark ? '#FAFAFA' : '#1A1A1A'};font-size:.95rem;margin-top:12px;">${msg}</p>
      `;
      document.body.appendChild(overlay);
    }
  }

  function hide() {
    if (overlay) overlay.remove();
    overlay = null;
  }

  return { show, hide };
})();
window.Loader = Loader;

/* Minimal spinner keyframes (if not present in CSS) */
(function injectSpinnerKeyframes() {
  const s = document.createElement('style');
  s.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
  document.head.appendChild(s);
})();
