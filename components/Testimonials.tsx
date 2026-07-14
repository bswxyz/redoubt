import Reveal from './Reveal';

const QUOTES = [
  {
    quote:
      'The 2 a.m. page reads differently when the graph already shows you blast radius. We stopped waking up the whole team to answer one question.',
    name: 'N. Okafor',
    role: 'CISO, Ferrous Freight',
  },
  {
    quote:
      'Our last audit took nine days of screenshot archaeology. This one took an afternoon and an export. The auditor asked who our evidence vendor was.',
    name: 'D. Lindqvist',
    role: 'VP Platform, Helia Grid',
  },
  {
    quote:
      'Redoubt’s analysts write shift notes like flight logs — what happened, what was ruled out, what to watch. I trust a handoff I can read.',
    name: 'M. Arceneaux',
    role: 'Head of Security, Bandolier Pay',
  },
];

export default function Testimonials() {
  return (
    <section className="voices">
      <div className="wrap">
        <div className="sec-head">
          <Reveal as="p" className="kicker mono">[ 05 · on the record ]</Reveal>
          <Reveal as="h2">Teams that sleep.</Reveal>
        </div>
        <div className="quote-grid">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} as="figure" className="quote" delay={i * 80}>
              <blockquote>
                <p>“{q.quote}”</p>
              </blockquote>
              <figcaption>
                <span className="quote-name">{q.name}</span>
                <span className="quote-role mono">{q.role}</span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
