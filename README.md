<!-- parable:beautified -->
<div align="center">

<h1>Redoubt</h1>

<p><strong>Cybersecurity SOC — a force-directed canvas threat graph beside a terminal streaming live incident logs.</strong></p>

<p>
  <a href="https://bswxyz.github.io/redoubt/"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-8b5cf6?style=flat-square&labelColor=1a1a1a"></a>
  <img alt="Family" src="https://img.shields.io/badge/family-Parable-ec4899?style=flat-square&labelColor=1a1a1a">
  <img alt="Stack" src="https://img.shields.io/badge/stack-Next.js-f5a623?style=flat-square&labelColor=1a1a1a">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square&labelColor=1a1a1a"></a>
</p>

<p>
  <a href="https://bswxyz.github.io/redoubt/"><b>Live demo</b></a>
  &nbsp;·&nbsp;
  <a href="https://bswxyz.github.io/redoubt/guide/">Build notes</a>
  &nbsp;·&nbsp;
  <a href="https://parable-three.vercel.app/templates">More templates</a>
</p>

<a href="https://bswxyz.github.io/redoubt/">
  <img src=".github/preview.jpg" alt="Redoubt — live preview" width="100%">
</a>

</div>

**Use this template** — copy the source into a new project:

```bash
npx degit bswxyz/redoubt my-app
```



A security operations (SOC) platform concept that sells composure instead of fear — a live
force-directed threat graph, a self-typing ops feed, one-click containment, and evidence that
compiles itself. Part of the [Parable design showcase](https://parable-three.vercel.app).

---

## The concept

Security marketing screams; buyers are tired of sirens. Redoubt's brand voice is
calm-under-fire: "calm is a security posture." The two signature pieces make that argument
visually. A **force-directed threat graph** (canvas, hand-rolled physics) settles into a live
map of assets, identities, and external actors — hover a node and its blast radius stays lit
while everything else dims. A **streaming log terminal** replays eight minutes of an ordinary,
competently-handled shift: an impossible-travel login challenged and cleared, a credential dump
blocked mid-read, a beaconing build runner choked at the egress — and it ends on `SLA: green`.

## Design system

- **Palette (night shift / morning review):** dark default `--bg:#0a0e17` abyss ·
  `--ink:#dfe6f3` slate · light `--bg:#f5f7fa` / near-black ink. One violet accent
  `#7c5cff` reserved for *action*, alert-amber `#ffb020` reserved for *alerts* — the log's
  severity colors are the brand system doing real work. Tokens for **both** themes live at the
  top of `app/globals.css` on `:root[data-theme]`; the toggle persists to `localStorage`
  (`redoubt-theme`) and a two-line inline script restores it before first paint.
- **Type:** `Space Grotesk` (display) · `Inter` (body) · `IBM Plex Mono` for log lines,
  eyebrows, spec rows, and every numeral (`tabular-nums`). Google Fonts with preconnect.
- **Signature motion:** the "containment" curve, `cubic-bezier(.16,.84,.28,1)` — fast first
  response, controlled settle — mirrored in JS as `1 − (1−t)^3.2`. Clipped-line hero intro,
  IntersectionObserver reveals, count-up stats, all gated behind an `html.js` class.
- **Reduced motion is honest:** the graph simulation runs 360 steps *synchronously* and paints
  one static settled frame (no rAF loop); the terminal renders the full static log (no typing
  loop); every reveal and transform is disabled.

## Stack

- **Next.js 14 (App Router, TypeScript) with `output: 'export'`** — static HTML out, small
  `'use client'` islands in (graph, terminal, counters, theme toggle, demo form).
- **Zero dependencies beyond React.** The force simulation (~60 lines: inverse-square
  repulsion, edge springs, soft centring, 0.84 damping) and the typing loop are hand-rolled.
  No chart library, no animation library, no images — everything is canvas, inline SVG, or CSS.
- **Performance discipline:** DPR capped at 1.5, graph throttled to ~30fps, both flourishes
  pause via IntersectionObserver when off-screen.
- `basePath: '/redoubt'` + `trailingSlash: true` for GitHub Pages project-site URLs; the
  export is copied to `docs/` and served from the `main` branch.

## Running it locally

```bash
git clone https://github.com/bswxyz/redoubt
cd redoubt
npm install
npm run dev
# open http://localhost:3000/redoubt  ← note the basePath
```

Static build: `npm run build` → the exported site lands in `out/` (with `.nojekyll`).

## Structure

```
app/layout.tsx            metadata, theme bootstrap + .js gate (inline, pre-paint), fonts, bg layers
app/page.tsx              all sections; server-rendered copy, client islands for the flourishes
app/guide/page.tsx        the "how it was built" write-up (→ /guide/)
app/globals.css           design tokens for BOTH themes at the top, full component styles, a11y
components/ThreatGraph    signature #1 — force-directed canvas graph, hover = blast radius
components/LogTerminal    signature #2 — self-typing SOC ops feed (server-rendered static log)
components/Nav            sticky nav + theme toggle (aria-pressed, localStorage persist)
components/Hero           clipped-line intro + the graph figure
components/Capabilities   six capability cards, inline SVG icons
components/LiveLog        ops-feed section copy wrapping the terminal
components/Stats          count-up counters (final values server-rendered)
components/Pricing        three flat-rate tiers
components/Testimonials   three on-the-record quotes
components/AccessDemo     demo login — validates locally, sends nothing
lib/hooks.ts              useReducedMotion / useInView / useCountUp / containment ease
```

## Demo vs. real — what a production version would need

This is an intentionally-scoped design demo. What's **illustrative/mocked** today:

- **Every incident, metric, customer, and certification is fiction.** The ops feed is a
  hand-written fixture replayed by a typing loop; nothing is ingesting telemetry.
- **The threat graph is a 24-node fixture**, not a live CMDB/identity join. A real one needs
  connectors (EDR, IdP, cloud APIs), an entity-resolution pipeline, and a graph store.
- **The demo login validates locally and sends nothing** — no auth, no tenant, no session.
  A real console needs SSO/SAML, RBAC, and an audit log of its own.
- **"One-click containment" here is copy.** In production it is the hardest part: SOAR
  integrations, approval workflows, rollback, and blast-radius simulation before action.
- **Compliance evidence packs are a described feature**, not an implemented export.
- **Prices are invented** and calibrated for plausibility, not for a real cost model.

What's **real** and reusable as-is: the force-directed graph renderer and its physics, the
typing-terminal pattern (server-rendered static log + client replay), the dual-theme token
system with pre-paint restore, the reduced-motion strategy, and the entire visual system.

## License

[MIT](LICENSE). Design & build by **Parable**. No photographic assets —
every visual is canvas, inline SVG, or CSS.
