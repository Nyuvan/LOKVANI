import { getSavedEntries } from "../js/storage.js";

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function updateSavedBadges() {
  const count = getSavedEntries().length;
  const desktopBadge = document.getElementById("nav-saved-count");
  const mobileBadge = document.getElementById("mobile-saved-count");
  if (desktopBadge) desktopBadge.textContent = String(count);
  if (mobileBadge) mobileBadge.textContent = String(count);
}

export function initNavigation(onNavigate) {
  const toggleBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!toggleBtn || !drawer) return;
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    drawer.hidden = !open;
  }

  toggleBtn?.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setDrawerOpen(!isOpen);
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-nav]");
    if (!link) return;
    event.preventDefault();
    const targetView = link.getAttribute("data-nav");
    setDrawerOpen(false);
    onNavigate(targetView);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer && !drawer.hidden) {
      setDrawerOpen(false);
      toggleBtn?.focus();
    }
  });

  updateSavedBadges();
}

export function setActiveNav(viewName) {
  const allNavLinks = document.querySelectorAll("[data-nav]");
  allNavLinks.forEach((link) => {
    const target = link.getAttribute("data-nav");
    if (link.classList.contains("nav-link") || link.classList.contains("mobile-nav-link")) {
      if (target === viewName) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  });
}
