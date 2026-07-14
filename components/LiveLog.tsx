import Reveal from './Reveal';
import LogTerminal from './LogTerminal';

export default function LiveLog() {
  return (
    <section id="feed" className="feed">
      <div className="wrap feed-grid">
        <div className="feed-copy">
          <Reveal as="p" className="kicker mono">[ 02 · the ops feed ]</Reveal>
          <Reveal as="h2">Eight minutes of an ordinary shift.</Reveal>
          <Reveal as="p" className="lede" delay={80}>
            This is what quiet competence looks like in a terminal: an impossible-travel login
            challenged and cleared, a credential dump blocked mid-read, a beaconing build runner
            choked at the egress — each one enriched, actioned, and written down.
          </Reveal>
          <ul className="feed-points">
            <Reveal as="li" delay={120}>
              <strong>Enrichment before escalation.</strong> By the time a human sees a case, the
              graph, the intel match, and the related events are already attached.
            </Reveal>
            <Reveal as="li" delay={180}>
              <strong>Actions carry names.</strong> Every containment step records who approved it
              and when — the audit trail writes itself in real time.
            </Reveal>
            <Reveal as="li" delay={240}>
              <strong>Green is a result.</strong> The feed ends where every good shift ends: queue
              nominal, SLA green, handoff notes done.
            </Reveal>
          </ul>
        </div>
        <Reveal className="feed-term" delay={100}>
          <LogTerminal />
        </Reveal>
      </div>
    </section>
  );
}
