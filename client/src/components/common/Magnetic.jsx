import React, { useEffect, useRef } from 'react';

/*
 * Magnetic hover for desktop: when the mouse comes near, the wrapped element leans toward it
 * (up to maxX / maxY px) and springs back when the mouse leaves. It also sets --mag-x / --mag-y
 * (cursor position inside the element, in px) and --mag-on (0 or 1), which a child can use for a
 * light that follows the cursor.
 *
 * Off on touch screens and for visitors who ask for reduced motion: then it renders a plain wrapper.
 * The transform sits on this wrapper, so the child's own hover/active transforms still work.
 */
export default function Magnetic({ children, className = '', maxX = 14, maxY = 8, radius = 70 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || !window.matchMedia) return undefined;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduceMotion) return undefined;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let active = false;

    const apply = (x, y, quick) => {
      tx = x;
      ty = y;
      el.style.transition = quick ? 'transform 0.15s ease-out' : 'transform 0.6s cubic-bezier(0.2, 0.9, 0.2, 1.2)';
      el.style.transform = x || y ? `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` : '';
    };
    const release = () => {
      if (!active) return;
      active = false;
      el.style.setProperty('--mag-on', '0');
      apply(0, 0, false);
    };

    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        // Measure from where the element sits at rest, not where it has leaned to
        const left = r.left - tx;
        const top = r.top - ty;
        const dx = e.clientX - (left + r.width / 2);
        const dy = e.clientY - (top + r.height / 2);
        const reachX = r.width / 2 + radius;
        const reachY = r.height / 2 + radius;
        if (Math.abs(dx) > reachX || Math.abs(dy) > reachY) return release();
        active = true;
        el.style.setProperty('--mag-on', '1');
        el.style.setProperty('--mag-x', `${e.clientX - left}px`);
        el.style.setProperty('--mag-y', `${e.clientY - top}px`);
        apply((dx / reachX) * maxX, (dy / reachY) * maxY, true);
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', release);
      window.removeEventListener('blur', release);
      el.style.transform = '';
    };
  }, [maxX, maxY, radius]);

  return (
    <div ref={ref} className={className} style={{ '--mag-on': 0, willChange: 'transform' }}>
      {children}
    </div>
  );
}

// Drop inside a magnetic child (position: relative; overflow: hidden) for a soft light at the cursor
export function MagneticGlow({ size = 160, color = 'rgba(255,255,255,0.45)' }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      style={{
        opacity: 'var(--mag-on)',
        background: `radial-gradient(${size}px circle at var(--mag-x, 50%) var(--mag-y, 50%), ${color}, transparent 65%)`
      }}
    />
  );
}
