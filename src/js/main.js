import expressions from "../data/expressions.json";
import slangItems from "../data/slang.json";
import atlasThemes from "../data/atlasThemes.json";
import scenarios from "../data/scenarios.json";
import alternativesData from "../data/alternatives.json";
import { initNavigation, setActiveNav, updateSavedBadges } from "../components/nav.js";
import { renderExploreView } from "../features/explore/view.js";
import { renderCollectionView } from "../features/collection/view.js";
import { renderPracticeView } from "../features/practice/view.js";
import { renderLearnView } from "../features/learn/view.js";
import { renderAboutView } from "../features/about/view.js";
import { getLastView, setLastView } from "./storage.js";
import { stopSpeech } from "./speech.js";
import { initViewAnimations } from "./animations.js";

const VALID_VIEWS = new Set(["explore", "collection", "practice", "learn", "about"]);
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
    navigate("explore", { focusExpressionId: id });
  }

  function navigate(viewName, { focusExpressionId = null, updateHash = true } = {}) {
    // Leaving a view removes its Listen/Stop controls; stop speech (and any
    // pending voice-load wait) before the old view is replaced.
    stopSpeech();
    const view = VALID_VIEWS.has(viewName) ? viewName : "explore";
    setLastView(view);
    setActiveNav(view);
    updateSavedBadges();

    if (updateHash && window.location.hash !== `#${view}`) {
      window.history.pushState(null, "", `#${view}`);
    }

    if (view === "explore") {
      renderExploreView(appRoot, ALL_EXPRESSIONS, focusExpressionId, atlasThemes, scenarios, alternativesData.groups || []);
    } else if (view === "collection") {
      renderCollectionView(appRoot, ALL_EXPRESSIONS, openExpressionById);
    } else if (view === "practice") {
      renderPracticeView(appRoot, ALL_EXPRESSIONS, scenarios);
    } else if (view === "learn") {
      renderLearnView(appRoot, ALL_EXPRESSIONS, scenarios);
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
    } else if (["slang", "phrasebook", "atlas"].includes(hash)) {
      navigate(hash === "phrasebook" ? "collection" : "explore");
    }
  });

  if ("speechSynthesis" in window && typeof window.speechSynthesis.getVoices === "function") {
    window.speechSynthesis.getVoices();
  }

  const initialHash = window.location.hash.replace(/^#/, "").trim();
  const initialView = ["slang", "atlas"].includes(initialHash)
    ? "explore"
    : initialHash === "phrasebook"
      ? "collection"
      : getInitialView();
  navigate(initialView, { updateHash: initialView !== initialHash && Boolean(initialHash) });
});
