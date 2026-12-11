import expressions from "../data/expressions.json";
import slangItems from "../data/slang.json";
import atlasThemes from "../data/atlasThemes.json";
import { initNavigation, setActiveNav, updateSavedBadges } from "../components/nav.js";
import { renderExploreView } from "../components/exploreView.js";
import { renderSlangView } from "../components/slangView.js";
import { renderPhrasebookView } from "../components/phrasebookView.js";
import { renderPracticeView } from "../components/practiceView.js";
import { renderAtlasView } from "../components/atlasView.js";
import { renderAboutView } from "../components/aboutView.js";
import { getLastView, setLastView } from "./storage.js";
import { initViewAnimations } from "./animations.js";

const VALID_VIEWS = new Set(["explore", "slang", "phrasebook", "practice", "atlas", "about"]);
const ALL_EXPRESSIONS = [...expressions, ...slangItems];

function getInitialView() {
  const hash = window.location.hash.replace(/^#/, "").trim();
  if (VALID_VIEWS.has(hash)) return hash;
  const savedView = getLastView();
  return VALID_VIEWS.has(savedView) ? savedView : "explore";
}

document.addEventListener("DOMContentLoaded", () => {
  const appRoot = document.getElementById("app");
  const mainEl = document.getElementById("main-content");

  function openExpressionById(id) {
    if (String(id).startsWith("slang-")) {
      navigate("slang", { focusExpressionId: id });
    } else {
      navigate("explore", { focusExpressionId: id });
    }
  }

  function navigate(viewName, { focusExpressionId = null, updateHash = true } = {}) {
    const view = VALID_VIEWS.has(viewName) ? viewName : "explore";
    setLastView(view);
    setActiveNav(view);
    updateSavedBadges();

    if (updateHash && window.location.hash !== `#${view}`) {
      window.history.pushState(null, "", `#${view}`);
    }

    if (view === "explore") {
      renderExploreView(appRoot, expressions, focusExpressionId);
    } else if (view === "slang") {
      renderSlangView(appRoot, slangItems, focusExpressionId);
    } else if (view === "phrasebook") {
      renderPhrasebookView(appRoot, ALL_EXPRESSIONS, openExpressionById);
    } else if (view === "practice") {
      renderPracticeView(appRoot, ALL_EXPRESSIONS);
    } else if (view === "atlas") {
      renderAtlasView(appRoot, atlasThemes, expressions, openExpressionById);
    } else if (view === "about") {
      renderAboutView(appRoot, ALL_EXPRESSIONS);
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    initViewAnimations(appRoot);
    mainEl?.focus({ preventScroll: true });
  }

  initNavigation((targetView) => navigate(targetView));

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace(/^#/, "").trim();
    if (VALID_VIEWS.has(hash)) {
      navigate(hash, { updateHash: false });
    }
  });

  if ("speechSynthesis" in window && typeof window.speechSynthesis.getVoices === "function") {
    window.speechSynthesis.getVoices();
  }

  navigate(getInitialView(), { updateHash: false });
});
