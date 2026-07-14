'use client';

import { useEffect, useRef, useState } from 'react';

/** True when the visitor prefers reduced motion. SSR-safe (false on the server). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** IntersectionObserver → [ref, inView]. Fires once by default. */
export function useInView<T extends Element>(
  options: IntersectionObserverInit = { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
  once = true,
): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        if (once) io.disconnect();
      } else if (!once) {
        setInView(false);
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [once]);
  return [ref, inView];
}

/**
 * Redoubt's signature "containment" curve as a JS function — a fast first
 * response that settles under control. Mirrors --ease in globals.css.
 */
export const containment = (t: number) => 1 - Math.pow(1 - t, 3.2);

/**
 * Count toward `target` once `run` is true. Renders the final value on the
 * server (SEO / no-JS), then animates 0 → value on the client. Reduced motion
 * snaps instantly.
 */
export function useCountUp(target: number, run: boolean, duration = 1400): number {
  const [value, setValue] = useState(target);
  const reduced = useReducedMotion();
  const started = useRef(false);
  useEffect(() => {
    if (!run || started.current) return;
    started.current = true;
    if (reduced) {
      setValue(target);
      return;
    }
    setValue(0);
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = containment(Math.min(1, (now - t0) / duration));
      setValue(target * k);
      if (k < 1) raf = requestAnimationFrame(step);
      else setValue(target);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, target, duration, reduced]);
  return value;
}

/** True after hydration — for affordances that only exist client-side. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
