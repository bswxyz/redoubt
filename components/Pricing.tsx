import Reveal from './Reveal';

const PLANS = [
  {
    name: 'Outpost',
    price: '$1,450',
    per: '/mo',
    tag: 'for lean teams',
    blurb: 'Full detection stack and the threat graph, run by your own responders.',
    features: [
      'Up to 250 monitored assets',
      'All 620 detection packs',
      'Threat graph + case timeline',
      '30-day hot retention',
      'Slack / PagerDuty escalation',
    ],
    cta: 'Start with Outpost',
    featured: false,
  },
  {
    name: 'Garrison',
    price: '$4,900',
    per: '/mo',
    tag: 'most deployed',
    blurb: 'Everything in Outpost, plus our analysts holding the line with yours, around the clock.',
    features: [
      'Up to 1,500 monitored assets',
      '24×7 managed SOC coverage',
      'SOAR playbooks + one-click containment',
      '13-month searchable retention',
      'Named analyst pod + shift notes',
      'SAML SSO / SCIM provisioning',
    ],
    cta: 'Talk to the pod',
    featured: true,
  },
  {
    name: 'Citadel',
    price: 'Custom',
    per: '',
    tag: 'regulated & sovereign',
    blurb: 'Private-cloud or on-prem control plane for environments where data cannot leave.',
    features: [
      'Unlimited assets, dedicated cell',
      'Custom detection engineering',
      'Quarterly purple-team exercises',
      'Compliance evidence API',
      'Air-gapped deploy option',
    ],
    cta: 'Design your citadel',
    featured: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="pricing">
      <div className="wrap">
        <div className="sec-head">
          <Reveal as="p" className="kicker mono">[ 04 · pricing ]</Reveal>
          <Reveal as="h2">Priced like infrastructure.</Reveal>
          <Reveal as="p" className="lede" delay={80}>
            Flat monthly rates, billed annually. No per-seat arithmetic, no surge pricing on the
            week you get popped — that is precisely when you should not be reading an invoice.
          </Reveal>
        </div>
        <div className="plan-grid">
          {PLANS.map((p, i) => (
            <Reveal key={p.name} as="article" className={`plan${p.featured ? ' plan--featured' : ''}`} delay={i * 80}>
              <div className="plan-head">
                <h3>{p.name}</h3>
                <span className={`plan-tag mono${p.featured ? ' plan-tag--hot' : ''}`}>{p.tag}</span>
              </div>
              <p className="plan-price">
                <span className="plan-amount">{p.price}</span>
                {p.per && <span className="plan-per mono">{p.per}</span>}
              </p>
              <p className="plan-blurb">{p.blurb}</p>
              <ul className="plan-list">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a className={`btn ${p.featured ? 'btn-primary' : 'btn-ghost'} btn-block`} href="#access">
                {p.cta}
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal as="p" className="plan-fine mono" delay={120}>
          All tiers include onboarding with a detection engineer and a 60-day exit guarantee — your
          data leaves in open formats.
        </Reveal>
      </div>
    </section>
  );
}
