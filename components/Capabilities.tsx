import Reveal from './Reveal';

const CAPS = [
  {
    title: 'Detection engineering',
    spec: '620 detections · versioned like code',
    body:
      'Curated rules mapped to ATT&CK, tested against replayed incidents before they ship. Every rule carries an owner, a changelog, and a false-positive budget.',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="10" />
        <circle cx="16" cy="16" r="5" />
        <path d="M16 2v5M16 25v5M2 16h5M25 16h5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Blast-radius graph',
    spec: 'identity + endpoint + cloud, joined',
    body:
      'The threat graph correlates who touched what, from where. When an alert fires, the neighbourhood is already drawn — you see reach before you see panic.',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="3" />
        <circle cx="6" cy="8" r="2.4" />
        <circle cx="26" cy="7" r="2.4" />
        <circle cx="25" cy="25" r="2.4" />
        <circle cx="7" cy="25" r="2.4" />
        <path d="M13.8 14.2 8 9.8M18.3 14 24 8.8M18.2 18.1 23 23.3M13.8 18 9 23.2" />
      </svg>
    ),
  },
  {
    title: 'One-click containment',
    spec: 'staged by machines, approved by humans',
    body:
      'SOAR playbooks pre-stage the isolation, the credential revoke, the egress choke. An analyst reviews, clicks once, and the action lands with a full audit trail.',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M16 3l10 4v8c0 7-4.5 11.5-10 14C10.5 26.5 6 22 6 15V7l10-4Z" strokeLinejoin="round" />
        <path d="M11.5 16l3.2 3.2 6-6.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: '24×7 managed eyes',
    spec: 'follow-the-sun · never a cold handoff',
    body:
      'Our analysts work your queue around the clock with shift notes that read like flight logs. You wake up to closed cases, not open questions.',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16Z" strokeLinejoin="round" />
        <circle cx="16" cy="16" r="4" />
      </svg>
    ),
  },
  {
    title: 'Evidence on demand',
    spec: 'SOC 2 · ISO 27001 · one export',
    body:
      'Every control your auditor asks about maps to events Redoubt already recorded. Evidence packs compile themselves — the audit becomes a download.',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M8 3h11l5 5v21H8V3Z" strokeLinejoin="round" />
        <path d="M19 3v5h5M12 15h8M12 20h8M12 25h5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Forensics that hold up',
    spec: 'chain-of-custody · 13-month retention',
    body:
      'Disk and memory images captured at isolation time, hashed, sealed, and logged. When it matters legally, your timeline is already defensible.',
    icon: (
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle cx="14" cy="13" r="8" />
        <path d="M20 19l8 8" strokeLinecap="round" />
        <path d="M10.5 13h7M14 9.5v7" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function Capabilities() {
  return (
    <section id="caps" className="caps">
      <span className="wm" aria-hidden="true">HOLD</span>
      <div className="wrap">
        <div className="sec-head">
          <Reveal as="p" className="kicker mono">[ 01 · capabilities ]</Reveal>
          <Reveal as="h2">Built for the long watch.</Reveal>
          <Reveal as="p" className="lede" delay={80}>
            A redoubt is the position you hold when everything else is contested. The platform is
            organised the same way: fewer alarms, better ground, and a clear line of sight on
            everything that moves.
          </Reveal>
        </div>
        <div className="cap-grid">
          {CAPS.map((c, i) => (
            <Reveal key={c.title} as="article" className="cap" delay={(i % 3) * 70}>
              <div className="cap-icon" aria-hidden="true">{c.icon}</div>
              <h3>{c.title}</h3>
              <p className="cap-spec mono">{c.spec}</p>
              <p className="cap-body">{c.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
