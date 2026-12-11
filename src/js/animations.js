import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let activeCtx = null;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Clean up any previous GSAP animations & ScrollTriggers before rendering a new view.
 */
export function cleanupViewAnimations() {
  if (activeCtx) {
    activeCtx.revert();
    activeCtx = null;
  }
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

/**
 * Run restrained, purposeful entrance & scroll-reveal animations for the current view.
 */
export function initViewAnimations(container) {
  cleanupViewAnimations();
  if (!container || prefersReducedMotion()) return;

  activeCtx = gsap.context(() => {
    const heroItems = container.querySelectorAll('[data-gsap="hero-item"]');
    const heroAside = container.querySelector('[data-gsap="hero-aside"]');

    if (heroItems.length > 0 || heroAside) {
      const tl = gsap.timeline({ defaults: { ease: "power2.out", duration: 0.55 } });
      if (heroItems.length > 0) {
        tl.from(heroItems, {
          y: 16,
          opacity: 0,
          stagger: 0.08,
          clearProps: "transform,opacity",
        });
      }
      if (heroAside) {
        tl.from(
          heroAside,
          {
            y: 14,
            opacity: 0,
            clearProps: "transform,opacity",
          },
          "-=0.3"
        );
      }
    }

    const reveals = container.querySelectorAll('[data-gsap="reveal"]');
    reveals.forEach((el) => {
      gsap.from(el, {
        y: 14,
        opacity: 0,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    });
  }, container);

  ScrollTrigger.refresh();
}

/**
 * Small, crisp transition when revealing practice answers or inspecting phrase details.
 */
export function animateDetailReveal(el) {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { y: 8, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" }
  );
}

export { gsap, ScrollTrigger };
