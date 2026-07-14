import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'How Redoubt was built — the guide',
  description:
    'Build notes for Redoubt: a force-directed threat graph on canvas, a self-typing SOC ops feed, dual themes, and an honest reduced-motion story — shipped as a Next.js static export on GitHub Pages.',
};

export default function Guide() {
  return (
    <main id="main" className="guide">
      <div className="guide-top mono">
        <Link href="/">← Redoubt</Link>
        <span>THE GUIDE · how it was built</span>
      </div>

      <span className="ey mono">Design showcase · build notes</span>
      <h1>Selling calm with <em>physics.</em></h1>
      <p className="sub">
        Security marketing usually screams. Redoubt whispers: a hero that says “calm is a security
        posture,” a threat graph that settles instead of explodes, and a terminal that narrates an
        ordinary, competently-handled shift. It is a Next.js static export — no server, no
        backend — deployed to GitHub Pages as flat files.
      </p>

      <h2>The idea</h2>
      <p>
        The buyer of a SOC platform has read a hundred pages of red sirens and skull icons. FUD is
        the genre default, so the differentiated move is composure. Every design decision follows
        from that: a deep abyss-blue stage instead of black-and-red, violet for <em>action</em> and
        amber reserved for <em>alerts</em>, and copy that treats a credential-dump attempt with the
        tone of a flight log. The two signature pieces make the argument visually — the{' '}
        <strong>threat graph</strong> shows blast radius before panic, and the{' '}
        <strong>ops feed</strong> shows eight minutes of a shift where everything simply gets
        handled.
      </p>

      <h2>The stack</h2>
      <ul>
        <li>
          <strong>Next.js 14 (App Router) with <code>output: &apos;export&apos;</code>.</strong>{' '}
          Copy is server-rendered into static HTML; the graph, terminal, counters, and theme
          toggle are small <code>&apos;use client&apos;</code> islands.
        </li>
        <li>
          <strong>Zero dependencies beyond React.</strong> The force simulation is ~60 lines of
          hand-rolled physics on a 2D canvas; the terminal is a <code>setTimeout</code> chain. No
          chart library, no GSAP, no images — every visual is canvas, inline SVG, or CSS.
        </li>
        <li>
          <strong>Space Grotesk / Inter / IBM Plex Mono.</strong> A geometric display face for
          headlines, a quiet body face, and a mono that does real work: log lines, eyebrows, spec
          rows, and every number (<code>tabular-nums</code> so nothing jitters while counting).
        </li>
      </ul>
      <p>
        As a project site served from <code>/redoubt/</code>, the config pins the base path so
        every asset resolves under that folder on Pages:
      </p>
      <pre><code><span className="c">{'// next.config.mjs'}</span>{`
const nextConfig = {
  output: `}<span className="g">{"'export'"}</span>{`,
  basePath: `}<span className="g">{"'/redoubt'"}</span>{`,
  assetPrefix: `}<span className="g">{"'/redoubt/'"}</span>{`,
  trailingSlash: `}<span className="k">true</span>{`,
  images: { unoptimized: `}<span className="k">true</span>{` },
};`}</code></pre>

      <h2>Signature technique #1 — the force-directed threat graph</h2>
      <p>
        Twenty-four nodes (core services, assets, identities, external actors) and thirty-one
        edges settle under three forces: pairwise repulsion, spring tension along edges, and a
        soft pull toward centre. This is the actual per-frame step from{' '}
        <code>components/ThreatGraph.tsx</code>:
      </p>
      <pre><code><span className="c">{'/* physics: repulsion + edge springs + soft centring */'}</span>{`
const rep = W * H * `}<span className="k">0.0075</span>{`;  `}<span className="c">{'// repulsion scales with the stage'}</span>{`
for (let i = 0; i < nodes.length; i++) {
  for (let j = i + 1; j < nodes.length; j++) {
    const f = rep / d2;                `}<span className="c">{'// inverse-square push apart'}</span>{`
    a.vx += (dx / d) * f; b.vx -= (dx / d) * f;
  }
}
const rest = Math.min(W, H) * `}<span className="k">0.19</span>{`;  `}<span className="c">{'// spring rest length'}</span>{`
for (const [i, j] of LINKS) {
  const f = (d - rest) * `}<span className="k">0.015</span>{`;     `}<span className="c">{'// Hooke, gently'}</span>{`
  a.vx += (dx / d) * f; b.vx -= (dx / d) * f;
}
for (const n of nodes) {
  n.vx += (W / 2 - n.x) * `}<span className="k">0.0022</span>{`;   `}<span className="c">{'// soft centring'}</span>{`
  n.vx *= `}<span className="k">0.84</span>{`;                     `}<span className="c">{'// damping = the calm'}</span>{`
  n.x += n.vx;
}`}</code></pre>
      <p>
        The damping constant is the brand: 0.84 settles the graph in a few seconds instead of
        letting it jitter forever. Hover detection is a nearest-node search within 26px; the
        hovered node’s neighbourhood stays at full alpha while everything else drops to 30% — you
        read blast radius, literally. Alert nodes breathe an amber ring on a time-based phase, so
        the pulse costs nothing extra per frame.
      </p>
      <div className="callout">
        The loop is disciplined: device-pixel ratio capped at 1.5, throttled to ~30fps, paused by
        an IntersectionObserver when off-screen. Under{' '}
        <code>prefers-reduced-motion</code>, the simulation runs 360 steps <em>synchronously</em>{' '}
        at mount and paints one static, fully-settled frame — no rAF loop ever starts, and hover
        still works via on-demand redraws.
      </div>

      <h2>Signature technique #2 — the self-typing ops feed</h2>
      <p>
        The terminal’s sixteen log lines are server-rendered in full, so the content exists
        without JavaScript and reads as a complete document. After hydration (and only if motion
        is allowed), the client clears the buffer and replays it: one <code>setTimeout</code> per
        tick, three characters at a time, with longer beats after <code>CRT</code> and{' '}
        <code>ACT</code> lines — the pacing of someone actually reading the feed. Severity is a
        class, not an image: <code>WRN</code> is amber, <code>ACT</code> (containment) is violet,
        and the loop ends on <code>SLA: green</code> before replaying the shift.
      </p>

      <h2>Details that matter</h2>
      <ul>
        <li>
          <strong>Dual themes, one source of truth.</strong> Every colour is a token on{' '}
          <code>:root[data-theme]</code>; a two-line inline script restores the saved theme (key{' '}
          <code>redoubt-theme</code>) before first paint, so there is no flash. The canvas reads
          its palette from <code>getComputedStyle</code> and re-reads it on a{' '}
          <code>data-theme</code> mutation.
        </li>
        <li>
          <strong>Progressive enhancement.</strong> The same script adds <code>.js</code> to{' '}
          <code>&lt;html&gt;</code>; every hidden reveal state and the clipped hero intro are
          gated on it. Scripts off: full page, full log, settled layout.
        </li>
        <li>
          <strong>No hydration mismatches.</strong> Counters render their final value on the
          server and animate only after mount; the terminal’s static render is identical on
          server and first client paint.
        </li>
        <li>
          <strong>The named ease.</strong> One curve everywhere —{' '}
          <code>cubic-bezier(0.16, 0.84, 0.28, 1)</code>, the “containment” curve: fast first
          response, controlled settle. Mirrored in JS as <code>1 − (1−t)^3.2</code> so count-ups
          land like the CSS does.
        </li>
        <li>
          <strong>A11y is not a coat of paint.</strong> Skip link, <code>:focus-visible</code>{' '}
          rings on everything including the theme toggle, <code>aria-pressed</code> on the
          toggle, decorative layers marked <code>aria-hidden</code>, and the demo login announces
          its confirmation via <code>aria-live</code>.
        </li>
      </ul>

      <h2>Ship it on GitHub Pages</h2>
      <p>
        Static export writes to <code>out/</code>. GitHub Pages serves the repo from{' '}
        <code>/docs</code>, so the build output is copied there with a <code>.nojekyll</code>{' '}
        marker (so Pages doesn’t strip the <code>_next</code> folder):
      </p>
      <pre><code><span className="c">{'# build → copy to docs → publish'}</span>{`
npm run build
rm -rf docs && cp -r out docs && touch docs/.nojekyll

gh repo create bswxyz/redoubt --public --source . --push
`}<span className="c">{'# Settings → Pages → main / docs'}</span>{`
`}<span className="c">{'# live at https://bswxyz.github.io/redoubt/'}</span></code></pre>
      <p>
        Because <code>basePath</code> and <code>assetPrefix</code> are set, every chunk and font
        resolves under the project subpath, and <code>trailingSlash</code> keeps{' '}
        <code>/guide/</code> working as a folder.
      </p>

      <hr className="rule" />
      <p className="guide-fine">
        Redoubt is a design-showcase concept. The incidents, analysts, customers, certifications
        and prices are fictional; the demo login validates locally and sends nothing. See the
        repository README for the full demo-vs-real map.
      </p>
      <Link className="back" href="/">← Back to Redoubt</Link>
    </main>
  );
}
