import type { Transition, Variants } from 'framer-motion';

/**
 * Shared motion conventions for ShopSphere.
 * Every animation in the app should derive from these values so timing
 * and easing stay consistent (Design.md — Animation Principles).
 */

/** Premium decelerate easing — matches the `ease-premium` Tailwind token. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Standard transition for page-level and section reveals. */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15, ease: EASE } },
};

/** Entrance used by sections and standalone blocks. */
export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

/** Parent variant for staggering children on entrance. */
export const staggerContainer = (
  stagger = 0.06,
  delayChildren = 0,
): Variants => ({
  initial: {},
  animate: {
    transition: { staggerChildren: stagger, delayChildren },
  },
});

/** Child variant paired with `staggerContainer`. */
export const staggerItem: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

/** Scroll-reveal variant — plays once when the element enters the viewport. */
export const revealOnScroll: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

/** Hover lift applied to cards and category tiles. */
export const hoverLift = {
  y: -4,
  transition: { duration: 0.2, ease: EASE },
};

/** Shared viewport config: reveal once, never replay on scroll-back. */
export const viewportOnce = { once: true, margin: '-60px' } as const;

/** Default transition for micro-interactions (buttons, badges, controls). */
export const microTransition: Transition = {
  duration: 0.2,
  ease: EASE,
};
