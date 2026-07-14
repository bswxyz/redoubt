'use client';

import { useCountUp, useInView } from '@/lib/hooks';
import Reveal from './Reveal';

const STATS = [
  { to: 4.1, dec: 1, suffix: 'B', label: 'events parsed per day', sub: 'across 1,207 monitored assets' },
  { to: 38, dec: 0, suffix: 's', label: 'median time-to-triage', sub: 'p95 holds under 2m 04s' },
  { to: 12, dec: 0, suffix: 'min', label: 'median containment', sub: 'first byte to isolation' },
  { to: 99.99, dec: 2, suffix: '%', label: 'console uptime', sub: 'trailing twelve months' },
];

function Stat({ to, dec, suffix, label, sub }: (typeof STATS)[number]) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.5 });
  const value = useCountUp(to, inView);
  return (
    <div className="stat" ref={ref}>
      <span className="stat-num">
        {value.toFixed(dec)}
        <span className="stat-suffix mono">{suffix}</span>
      </span>
      <span className="stat-label">{label}</span>
      <span className="stat-sub mono">{sub}</span>
    </div>
  );
}

export default function Stats() {
  return (
    <section className="stats" aria-label="Operating numbers">
      <span className="wm" aria-hidden="true">STEADY</span>
      <div className="wrap">
        <div className="sec-head">
          <Reveal as="p" className="kicker mono">[ 03 · the numbers ]</Reveal>
          <Reveal as="h2">Boring on purpose.</Reveal>
          <Reveal as="p" className="lede" delay={80}>
            The best week in security is the one nobody writes a postmortem about. These are the
            numbers that keep it that way.
          </Reveal>
        </div>
        <Reveal className="stat-grid">
          {STATS.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
