/**
 * AETHEL HOROLOGY — Scroll Orchestrator
 * Unified Lenis + GSAP ScrollTrigger synchronization with reduced-motion and tab visibility handling
 */

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHorologyStore } from '../store/useHorologyStore';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

let lenisInstance = null;
let rafId = null;
let isInitialized = false;
let reducedMotionMediaQuery = null;
let visibilityHandler = null;

/**
 * Initialize the scroll orchestrator
 * @param {Object} options - Configuration options
 * @param {number} options.lerp - Lenis lerp value (0.05-0.15 for smooth scroll)
 * @param {boolean} options.smoothWheel - Enable smooth wheel scrolling
 * @param {number} options.wheelMultiplier - Wheel scroll multiplier
 * @param {boolean} options.touchMultiplier - Touch scroll multiplier
 */
export function initScrollOrchestrator(options = {}) {
  if (isInitialized) {
    console.warn('[ScrollOrchestrator] Already initialized');
    return lenisInstance;
  }

  const {
    lerp = 0.08,
    smoothWheel = true,
    wheelMultiplier = 1,
    touchMultiplier = 2,
    infinite = false,
  } = options;

  // Check for reduced motion preference
  reducedMotionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = reducedMotionMediaQuery.matches;

  // Update store with reduced motion state
  useHorologyStore.getState().setReducedMotion(prefersReducedMotion);

  // Create Lenis instance
  lenisInstance = new Lenis({
    lerp: prefersReducedMotion ? 0 : lerp, // Disable smoothing if reduced motion
    smoothWheel: prefersReducedMotion ? false : smoothWheel,
    wheelMultiplier,
    touchMultiplier,
    infinite,
    prevent: (node) => {
      // Prevent Lenis on inputs, textareas, and config panel
      return (
        node.tagName === 'INPUT' ||
        node.tagName === 'TEXTAREA' ||
        node.tagName === 'SELECT' ||
        node.closest('.control-panel') ||
        node.closest('.modal') ||
        node.closest('.toast')
      );
    },
  });

  // Sync Lenis with GSAP ScrollTrigger
  function raf(time) {
    // Update Lenis
    lenisInstance.raf(time);

    // Update ScrollTrigger (must be called after Lenis.raf)
    ScrollTrigger.update();

    // Update store with scroll progress
    const scrollProgress = lenisInstance.scroll / (lenisInstance.limit || 1);
    useHorologyStore.getState().setScrollProgress(scrollProgress);

    // Continue animation frame
    rafId = requestAnimationFrame(raf);
  }

  // Start the RAF loop
  rafId = requestAnimationFrame(raf);

  // Listen for reduced motion changes
  const handleReducedMotionChange = (e) => {
    const reduced = e.matches;
    useHorologyStore.getState().setReducedMotion(reduced);

    if (lenisInstance) {
      lenisInstance.options.lerp = reduced ? 0 : lerp;
      lenisInstance.options.smoothWheel = !reduced && smoothWheel;
    }
  };

  reducedMotionMediaQuery.addEventListener('change', handleReducedMotionChange);

  // Handle tab visibility - pause animations when tab is hidden
  visibilityHandler = () => {
    const isHidden = document.hidden;
    if (lenisInstance) {
      // Lenis doesn't have a pause method, but we can stop the RAF loop
      if (isHidden) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        rafId = requestAnimationFrame(raf);
      }
    }

    // Pause GSAP ticker
    if (isHidden) {
      gsap.ticker.pause();
    } else {
      gsap.ticker.resume();
    }
  };

  document.addEventListener('visibilitychange', visibilityHandler);

  // Initialize ScrollTrigger with Lenis scroller
  ScrollTrigger.defaults({
    scroller: document.documentElement, // Lenis uses document.documentElement
  });

  // Refresh ScrollTrigger on resize
  let resizeTimeout;
  const handleResize = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      ScrollTrigger.refresh();
      // Update Lenis limit
      if (lenisInstance) {
        lenisInstance.resize();
      }
    }, 100);
  };

  window.addEventListener('resize', handleResize, { passive: true });

  // Mark as initialized
  isInitialized = true;

  // Return cleanup function
  return {
    lenis: lenisInstance,
    destroy: () => destroyScrollOrchestrator(),
    scrollTo: (target, options) => lenisInstance.scrollTo(target, options),
    stop: () => {
      cancelAnimationFrame(rafId);
      rafId = null;
    },
    start: () => {
      if (!rafId) {
        rafId = requestAnimationFrame(raf);
      }
    },
  };
}

/**
 * Destroy the scroll orchestrator and clean up all listeners
 */
export function destroyScrollOrchestrator() {
  if (!isInitialized) return;

  // Stop RAF loop
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  // Remove event listeners
  if (reducedMotionMediaQuery) {
    reducedMotionMediaQuery.removeEventListener('change', handleReducedMotionChange);
    reducedMotionMediaQuery = null;
  }

  if (visibilityHandler) {
    document.removeEventListener('visibilitychange', visibilityHandler);
    visibilityHandler = null;
  }

  window.removeEventListener('resize', handleResize);

  // Destroy Lenis
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }

  // Kill all ScrollTriggers
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

  isInitialized = false;
}

/**
 * Create a ScrollTrigger tied to a specific chapter/progress
 * @param {Object} config - ScrollTrigger configuration
 * @param {number} config.chapter - Chapter index (0-5)
 * @param {number} config.start - Start progress within chapter (0-1)
 * @param {number} config.end - End progress within chapter (0-1)
 * @param {Function} config.onUpdate - Callback with progress (0-1)
 * @param {Function} config.onEnter - Callback when entering
 * @param {Function} config.onLeave - Callback when leaving
 * @param {Function} config.onEnterBack - Callback when entering backwards
 * @param {Function} config.onLeaveBack - Callback when leaving backwards
 * @returns {ScrollTrigger} The created ScrollTrigger instance
 */
export function createChapterTrigger(config) {
  const { chapter, start = 0, end = 1, onUpdate, onEnter, onLeave, onEnterBack, onLeaveBack } = config;

  // Calculate global scroll positions
  const chapterHeight = 1; // Each chapter is 1 unit in normalized scroll
  const globalStart = chapter + start;
  const globalEnd = chapter + end;

  return ScrollTrigger.create({
    trigger: document.documentElement,
    scroller: document.documentElement,
    start: () => `top top+=${globalStart * 100}%`,
    end: () => `top top+=${globalEnd * 100}%`,
    scrub: true,
    onUpdate: (self) => {
      if (onUpdate) {
        // Convert self.progress (0-1 within trigger) to chapter progress
        onUpdate(self.progress);
      }
    },
    onEnter,
    onLeave,
    onEnterBack,
    onLeaveBack,
  });
}

/**
 * Create a smooth scroll trigger for animation scrubbing
 * @param {Object} config - Configuration
 * @param {number} config.start - Global start (0-6, where each chapter = 1)
 * @param {number} config.end - Global end (0-6)
 * @param {Function} config.onUpdate - Callback with progress (0-1)
 * @param {boolean} config.scrub - Whether to scrub (default true)
 * @returns {ScrollTrigger}
 */
export function createScrubTrigger(config) {
  const { start, end, onUpdate, scrub = true } = config;

  return ScrollTrigger.create({
    trigger: document.documentElement,
    scroller: document.documentElement,
    start: () => `top top+=${start * 100}%`,
    end: () => `top top+=${end * 100}%`,
    scrub,
    onUpdate: (self) => {
      if (onUpdate) onUpdate(self.progress);
    },
  });
}

/**
 * Get the Lenis instance
 * @returns {Lenis|null}
 */
export function getLenis() {
  return lenisInstance;
}

/**
 * Check if scroll orchestrator is initialized
 * @returns {boolean}
 */
export function isScrollInitialized() {
  return isInitialized;
}

/**
 * Smooth scroll to a specific chapter
 * @param {number} chapter - Chapter index (0-5)
 * @param {Object} options - Lenis scrollTo options
 */
export function scrollToChapter(chapter, options = {}) {
  if (!lenisInstance) return;

  const chapterOffset = chapter / 6; // 6 chapters total
  const targetScroll = chapterOffset * (lenisInstance.limit || document.documentElement.scrollHeight);
  
  lenisInstance.scrollTo(targetScroll, {
    duration: 1.5,
    easing: (t) => 1 - Math.pow(1 - t, 3), // cubic ease out
    ...options,
  });
}

/**
 * Set up global scroll progress indicator (progress rail)
 * @param {HTMLElement} railElement - The progress rail fill element
 */
export function setupProgressRail(railElement) {
  if (!railElement || !lenisInstance) return;

  const updateRail = () => {
    const progress = lenisInstance.scroll / (lenisInstance.limit || 1);
    railElement.style.transform = `scaleX(${progress})`;
  };

  // Update on scroll
  lenisInstance.on('scroll', updateRail);

  // Initial update
  updateRail();

  return () => {
    lenisInstance.off('scroll', updateRail);
  };
}

/**
 * Expose metrics for debugging
 */
export function getScrollMetrics() {
  if (!lenisInstance) return null;

  return {
    scroll: lenisInstance.scroll,
    limit: lenisInstance.limit,
    progress: lenisInstance.scroll / (lenisInstance.limit || 1),
    velocity: lenisInstance.velocity,
    direction: lenisInstance.direction,
    isScrolling: lenisInstance.isScrolling,
    isStopped: lenisInstance.isStopped,
  };
}

// Export GSAP for convenience
export { gsap, ScrollTrigger };

// Cleanup handler references for event listeners
let handleReducedMotionChange = null;
let handleResize = null;