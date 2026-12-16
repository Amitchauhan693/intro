import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import VantaNetModule from 'vanta/dist/vanta.net.min';

// Vanta ships UMD/CJS: depending on the bundler the factory arrives either
// as the default export itself or nested under `.default`. Normalise once.
const NET = typeof VantaNetModule === 'function' ? VantaNetModule : VantaNetModule?.default;

/**
 * Animated Vanta "NET" background (connected dots/lines = route network).
 * Renders an absolutely-positioned decorative layer; the parent hero card
 * must be position:relative + overflow:hidden. Content above it needs
 * position:relative with a higher z-index (see .lg-hero-content).
 *
 * Safe-by-design: no canvas when prefers-reduced-motion is set, no WebGL,
 * or if Vanta throws — the parent's static gradient shows instead.
 * The effect is destroyed when the hero leaves the viewport (and on
 * unmount) and recreated when it returns, so there is never more than
 * one canvas (React StrictMode double-effects included).
 *
 * Props mirror Vanta's NET options (desktop values; mobile overrides
 * points/spacing automatically below 768px).
 */
export default function VantaBackground({
  color = 0x1fb6ff,
  backgroundColor = 0x061630,
  points = 10,
  maxDistance = 22,
  spacing = 18,
  className = '',
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    // WebGL availability probe (Vanta needs it); fail silently to static gradient.
    let webgl = false;
    try {
      const probe = document.createElement('canvas');
      webgl = Boolean(probe.getContext('webgl') || probe.getContext('experimental-webgl'));
    } catch { webgl = false; }
    if (!webgl) return undefined;

    let effect = null;
    let observer = null;
    let cancelled = false;

    const teardown = () => {
      if (!effect) return;
      const renderer = effect.renderer;
      try { effect.destroy(); } catch { /* already gone */ }
      effect = null;
      // Free the WebGL context explicitly so destroy/recreate cycles
      // cannot exhaust the browser's per-page context limit.
      try { renderer?.dispose?.(); renderer?.forceContextLoss?.(); } catch { /* noop */ }
      el.querySelectorAll('canvas').forEach((c) => c.remove());
    };

    const init = () => {
      if (cancelled || effect) return;
      // Guarantee a single canvas even if a previous effect was interrupted.
      el.querySelectorAll('canvas').forEach((c) => c.remove());
      const isMobile = window.innerWidth < 768;
      try {
        effect = NET({
          el,
          THREE,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200,
          minWidth: 200,
          scale: 1.0,
          scaleMobile: 1.0,
          color,
          backgroundColor,
          points: isMobile ? 6 : points,
          maxDistance,
          spacing: isMobile ? 24 : spacing,
          showDots: true,
        });
      } catch {
        effect = null; // fall back to the static gradient behind this layer
      }
    };

    init();

    // Pause work off-screen: destroy when the hero is well out of view,
    // recreate when it approaches again (Vanta has no pause API).
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting) init();
          else teardown();
        },
        { rootMargin: '200px', threshold: 0 },
      );
      observer.observe(el);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      observer = null;
      teardown();
    };
  }, [color, backgroundColor, points, maxDistance, spacing]);

  return <div ref={ref} className={`lg-hero-bg ${className}`.trim()} aria-hidden="true" />;
}
