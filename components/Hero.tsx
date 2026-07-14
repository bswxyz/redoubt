import ThreatGraph from './ThreatGraph';

/**
 * Server component. The intro animation is pure CSS keyed off `html.js`
 * (added by the inline bootstrap before first paint), so the headline, sub,
 * CTAs and graph figure appear on fixed delays even if hydration is slow or
 * a chunk fails to load. Only ThreatGraph is a client island.
 */
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow mono">[ security operations · 24×7 · deployed in 11 regions ]</p>
          <h1 id="hero-title" className="hero-title">
            <span className="line"><span>Calm is a</span></span>
            <span className="line"><span>security</span></span>
            <span className="line"><span><em>posture.</em></span></span>
          </h1>
          <p className="hero-sub">
            Redoubt is the operations platform for teams who refuse to run their SOC on
            adrenaline. Every asset mapped, every alert enriched and ranked, every containment
            action one reviewed click — and every click logged.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#access">Request a demo</a>
            <a className="btn btn-ghost" href="#feed">Watch the ops feed →</a>
          </div>
          <dl className="hero-facts">
            <div>
              <dt className="mono">Median triage</dt>
              <dd>38 s</dd>
            </div>
            <div>
              <dt className="mono">Coverage</dt>
              <dd>24×7×365</dd>
            </div>
            <div>
              <dt className="mono">Events / day</dt>
              <dd>4.1 B</dd>
            </div>
          </dl>
        </div>
        <ThreatGraph />
      </div>
      <p className="hero-scroll mono" aria-hidden="true">scroll — the shift continues</p>
    </section>
  );
}
