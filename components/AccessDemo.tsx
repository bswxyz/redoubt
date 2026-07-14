'use client';

import { useState } from 'react';
import Reveal from './Reveal';

export default function AccessDemo() {
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = form.querySelector<HTMLInputElement>('#accEmail');
    const pass = form.querySelector<HTMLInputElement>('#accPass');
    if (email && !email.checkValidity()) {
      email.reportValidity();
      return;
    }
    if (pass && !pass.checkValidity()) {
      pass.reportValidity();
      return;
    }
    setDone(true);
  };

  return (
    <section id="access" className="access">
      <div className="wrap access-grid">
        <div className="access-info">
          <Reveal as="p" className="kicker kicker--amber mono">[ 06 · take a shift ]</Reveal>
          <Reveal as="h2">Sit at the console.</Reveal>
          <Reveal as="p" className="access-sub" delay={80}>
            The demo tenant is seeded with a live-fire scenario — a beaconing build runner, a
            phished laptop, one impossible-travel login. Triage it yourself, or watch the shift
            handle it.
          </Reveal>
          <ul className="access-list mono">
            <li>Read-only tenant · nothing you click touches production</li>
            <li>No credit card, no scanner, no sales call ambush</li>
            <li>Session data purged at the top of every hour</li>
          </ul>
        </div>
        <Reveal className="access-card" delay={100}>
          <div aria-live="polite">
            {done ? (
              <div className="access-done" role="status">
                <strong>Console ready.</strong>
                <span className="mono">
                  demo only — no credentials were sent or stored. the real console would open your
                  seeded incident queue here.
                </span>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <div className="field">
                  <label className="mono" htmlFor="accEmail">Work email</label>
                  <input
                    id="accEmail"
                    name="email"
                    type="email"
                    required
                    autoComplete="off"
                    placeholder="you@company.com"
                  />
                </div>
                <div className="field">
                  <label className="mono" htmlFor="accPass">Passphrase</label>
                  <input
                    id="accPass"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="off"
                    placeholder="min. 8 characters — it goes nowhere"
                  />
                </div>
                <button className="btn btn-primary btn-block" type="submit">
                  Enter the console
                </button>
                <p className="access-fine mono">
                  Demo form — validates locally, sends nothing. See the README.
                </p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
