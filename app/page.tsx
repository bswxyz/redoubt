import Link from 'next/link';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Capabilities from '@/components/Capabilities';
import LiveLog from '@/components/LiveLog';
import Stats from '@/components/Stats';
import Pricing from '@/components/Pricing';
import Testimonials from '@/components/Testimonials';
import AccessDemo from '@/components/AccessDemo';

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Capabilities />
        <LiveLog />
        <Stats />
        <Pricing />
        <Testimonials />
        <AccessDemo />
      </main>
      <footer className="footer">
        <div className="wrap foot-top">
          <span className="foot-brand">Redoubt</span>
          <nav className="foot-links" aria-label="Footer">
            <a href="#caps">Capabilities</a>
            <a href="#feed">Ops feed</a>
            <a href="#pricing">Pricing</a>
            <a href="#access">Demo</a>
            <Link href="/guide/">Guide</Link>
          </nav>
        </div>
        <div className="wrap foot-bottom mono">
          <span>
            © 2026 Redoubt — a design-showcase concept, not a real security vendor. Incidents,
            metrics and certifications are fiction.
          </span>
          <span>
            Designed &amp; built by Parable · <Link href="/guide/">How this was built →</Link>
          </span>
        </div>
      </footer>
    </>
  );
}
