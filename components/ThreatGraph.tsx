'use client';

import { useEffect, useRef } from 'react';
import { getMotionPaused, subscribeMotionPaused, useReducedMotion } from '@/lib/hooks';

/* ============================================================
   Redoubt's signature: a force-directed threat graph on canvas.
   Assets, identities and external actors settle into a live map;
   hover a node to trace its blast radius. Three alerts pulse.
   Reduced motion: the simulation settles synchronously and
   renders ONE static frame — no rAF loop.
   ============================================================ */

type Kind = 'core' | 'asset' | 'user' | 'ext';

interface Spec {
  id: string;
  kind: Kind;
  hub?: boolean;
  alert?: boolean;
}

const SPECS: Spec[] = [
  { id: 'idp', kind: 'core', hub: true },
  { id: 'edge-gw', kind: 'core', hub: true },
  { id: 'k8s-prod', kind: 'core', hub: true },
  { id: 'db-payments', kind: 'core', alert: true },
  { id: 'vpn', kind: 'core' },
  { id: 'mail-gw', kind: 'core' },
  { id: 's3-artifacts', kind: 'asset' },
  { id: 'ci-runner-07', kind: 'asset', alert: true },
  { id: 'grafana', kind: 'asset' },
  { id: 'vault', kind: 'asset' },
  { id: 'fin-lt-044', kind: 'asset', alert: true },
  { id: 'eng-lt-112', kind: 'asset' },
  { id: 'eng-lt-023', kind: 'asset' },
  { id: 'ops-lt-009', kind: 'asset' },
  { id: 'u/j.reyes', kind: 'user' },
  { id: 'u/m.chen', kind: 'user' },
  { id: 'u/priya.n', kind: 'user' },
  { id: 'u/on-call', kind: 'user' },
  { id: 'u/svc-deploy', kind: 'user' },
  { id: 'ext/tor-exit', kind: 'ext', alert: true },
  { id: 'ext/scanner', kind: 'ext' },
  { id: 'ext/nvx-cdn.top', kind: 'ext' },
  { id: 'ext/api-partner', kind: 'ext' },
  { id: 'cdn-edge', kind: 'asset' },
];

const LINKS: [number, number][] = [
  [0, 4], [0, 5], [0, 2], [0, 14], [0, 15], [0, 16], [0, 17], [0, 18],
  [1, 2], [1, 23], [1, 19], [1, 20], [1, 22],
  [2, 3], [2, 6], [2, 7], [2, 8], [2, 9],
  [3, 9],
  [4, 19], [4, 10],
  [5, 10],
  [7, 21], [7, 6],
  [8, 15],
  [9, 18],
  [10, 14], [11, 16], [12, 15], [13, 17],
  [18, 2],
];

interface GNode extends Spec {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/** Deterministic PRNG so the layout starts from the same seed every visit. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const radiusFor = (s: Spec) => (s.hub ? 7 : s.kind === 'core' ? 5.5 : s.kind === 'user' ? 3.6 : 4.4);

export default function ThreatGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return; // CSS grid backdrop on .graph-clip remains as the graceful fallback

    const root = document.documentElement;
    const rand = mulberry32(0x5ec0de);

    let W = canvas.clientWidth || 560;
    let H = canvas.clientHeight || 440;

    /* seed positions: cores near the middle, externals at the rim */
    const nodes: GNode[] = SPECS.map((s, i) => {
      const angle = rand() * Math.PI * 2;
      const rim = s.kind === 'ext' ? 0.46 : s.kind === 'core' ? 0.1 + rand() * 0.1 : 0.26 + rand() * 0.14;
      return {
        ...s,
        x: W / 2 + Math.cos(angle + i) * rim * W,
        y: H / 2 + Math.sin(angle + i) * rim * H,
        vx: 0,
        vy: 0,
        r: radiusFor(s),
      };
    });

    const neighbours: Set<number>[] = SPECS.map(() => new Set());
    for (const [a, b] of LINKS) {
      neighbours[a].add(b);
      neighbours[b].add(a);
    }

    /* theme palette, re-read when data-theme flips */
    let pal = { accent: '#7c5cff', amber: '#ffb020', ink: '#dde5f2', dim: '#96a3ba', faint: '#64718a', line: 'rgba(221,229,242,.14)' };
    const readPalette = () => {
      const css = getComputedStyle(root);
      pal = {
        accent: css.getPropertyValue('--accent').trim() || pal.accent,
        amber: css.getPropertyValue('--amber').trim() || pal.amber,
        ink: css.getPropertyValue('--ink').trim() || pal.ink,
        dim: css.getPropertyValue('--dim').trim() || pal.dim,
        faint: css.getPropertyValue('--faint').trim() || pal.faint,
        line: css.getPropertyValue('--graph-line').trim() || pal.line,
      };
    };
    readPalette();

    let hover = -1;

    /* WCAG 2.2.2 — the pause toggle in the ops-feed terminal bar freezes
       this loop (and its alert pulses) too. Declared before resize/hover
       handlers so their static-frame redraws can consult them. */
    let paused = getMotionPaused();
    let visible = true;
    let running = false;
    let raf = 0;
    let lastT = 0;

    /* ---- physics: repulsion + edge springs + soft centring ---- */
    const step = (tm: number) => {
      const rep = W * H * 0.0075; // repulsion scales with the stage
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          let dx = a.x - b.x, dy = a.y - b.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) { dx = 0.5; dy = 0.5; d2 = 0.5; }
          const f = rep / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * f, fy = (dy / d) * f;
          a.vx += fx; a.vy += fy;
          b.vx -= fx; b.vy -= fy;
        }
      }
      const rest = Math.min(W, H) * 0.19;
      for (const [i, j] of LINKS) {
        const a = nodes[i], b = nodes[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const f = (d - rest) * 0.015;
        const fx = (dx / d) * f, fy = (dy / d) * f;
        a.vx += fx; a.vy += fy;
        b.vx -= fx; b.vy -= fy;
      }
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        /* a barely-there drift so the settled graph keeps breathing */
        if (tm > 0) {
          n.vx += Math.sin(tm * 0.0007 + i * 1.7) * 0.013;
          n.vy += Math.cos(tm * 0.0005 + i * 2.3) * 0.013;
        }
        n.vx += (W / 2 - n.x) * 0.0022;
        n.vy += (H / 2 - n.y) * 0.0022;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
        const pad = 26;
        if (n.x < pad) { n.x = pad; n.vx *= -0.4; }
        if (n.x > W - pad) { n.x = W - pad; n.vx *= -0.4; }
        if (n.y < pad) { n.y = pad; n.vy *= -0.4; }
        if (n.y > H - pad) { n.y = H - pad; n.vy *= -0.4; }
      }
    };

    const colourFor = (n: GNode) =>
      n.alert ? pal.amber : n.kind === 'core' ? pal.accent : n.kind === 'ext' ? pal.faint : pal.dim;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);

      const hoverSet = hover >= 0 ? neighbours[hover] : null;

      /* edges */
      ctx.lineWidth = 1;
      for (const [i, j] of LINKS) {
        const a = nodes[i], b = nodes[j];
        const lit = hover >= 0 && (i === hover || j === hover);
        const dimmed = hover >= 0 && !lit;
        ctx.strokeStyle = lit ? pal.accent : pal.line;
        ctx.globalAlpha = lit ? 0.9 : dimmed ? 0.28 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      /* alert pulses — a ring breathing outward */
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n.alert) continue;
        const phase = reduced ? 0.45 : ((t / 1600) + i * 0.31) % 1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 4 + phase * 15, 0, Math.PI * 2);
        ctx.strokeStyle = pal.amber;
        ctx.globalAlpha = (1 - phase) * 0.55;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
      }

      /* nodes */
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const inHood = hover < 0 || i === hover || (hoverSet && hoverSet.has(i));
        ctx.globalAlpha = inHood ? 1 : 0.3;
        ctx.beginPath();
        ctx.arc(n.x, n.y, i === hover ? n.r + 1.5 : n.r, 0, Math.PI * 2);
        if (n.kind === 'user' || n.kind === 'ext') {
          ctx.strokeStyle = colourFor(n);
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineWidth = 1;
        } else {
          ctx.fillStyle = colourFor(n);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      /* labels: hubs always; hovered neighbourhood in full */
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const focus = i === hover || (hoverSet ? hoverSet.has(i) : false);
        if (!n.hub && !n.alert && !focus) continue;
        if (hover >= 0 && !focus && !(i === hover)) ctx.globalAlpha = 0.35;
        ctx.fillStyle = focus ? pal.ink : pal.faint;
        ctx.fillText(n.id, n.x + n.r + 6, n.y);
        ctx.globalAlpha = 1;
      }
    };

    /* ---- sizing (DPR capped at 1.5) ---- */
    const dpr = () => Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      for (const n of nodes) {
        n.x = (n.x / W) * w;
        n.y = (n.y / H) * h;
      }
      W = w; H = h;
      const d = dpr();
      canvas.width = Math.max(1, Math.floor(w * d));
      canvas.height = Math.max(1, Math.floor(h * d));
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (reduced || !running) draw(lastT);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    /* ---- hover: nearest node within reach ---- */
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      let best = -1, bestD = 26 * 26;
      for (let i = 0; i < nodes.length; i++) {
        const dx = nodes[i].x - px, dy = nodes[i].y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD) { bestD = d2; best = i; }
      }
      if (best !== hover) {
        hover = best;
        canvas.style.cursor = hover >= 0 ? 'crosshair' : 'default';
        if (reduced || !running) draw(lastT);
      }
    };
    const onLeave = () => {
      if (hover !== -1) {
        hover = -1;
        canvas.style.cursor = 'default';
        if (reduced || !running) draw(lastT);
      }
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    /* ---- theme flips re-read the palette ---- */
    const mo = new MutationObserver(() => {
      readPalette();
      if (reduced || !running) draw(lastT);
    });
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    let io: IntersectionObserver | null = null;
    let unsubPause: (() => void) | null = null;

    if (reduced) {
      /* settle synchronously, paint one static frame — no loop */
      for (let i = 0; i < 360; i++) step(0);
      draw(0);
    } else {
      let last = 0;
      const loop = (t: number) => {
        if (!running) return;
        if (t - last >= 33) { // ~30fps — the settle is slow by design
          step(t);
          draw(t);
          last = t;
          lastT = t;
        }
        raf = requestAnimationFrame(loop);
      };
      /* run only while on-screen AND not paused by the ops-feed toggle */
      const sync = () => {
        const should = visible && !paused;
        if (should && !running) {
          running = true;
          raf = requestAnimationFrame(loop);
        } else if (!should) {
          running = false;
        }
      };
      io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        sync();
      }, { threshold: 0 });
      io.observe(canvas);
      unsubPause = subscribeMotionPaused((p) => {
        paused = p;
        sync();
      });
      sync();
      if (!running) draw(lastT); // effect (re)ran while paused — paint a frame
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
      unsubPause?.();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return (
    <figure className="graph-fig" aria-labelledby="graph-cap">
      <div className="graph-clip">
        <canvas ref={canvasRef} className="graph-canvas" aria-hidden="true" />
      </div>
      <div className="graph-legend mono" aria-hidden="true">
        <span className="lg lg-core">core</span>
        <span className="lg lg-asset">asset</span>
        <span className="lg lg-user">identity</span>
        <span className="lg lg-alert">alert</span>
      </div>
      <figcaption id="graph-cap" className="graph-cap mono">
        <span>FIG. 01 — live asset graph · 24 nodes · 31 edges</span>
        <span>hover a node to trace blast radius</span>
      </figcaption>
    </figure>
  );
}
