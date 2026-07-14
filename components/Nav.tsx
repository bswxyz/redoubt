'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Nav() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);

  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('redoubt-theme', next);
    } catch {
      /* private mode — theme just won't persist */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#0a0e17' : '#f5f7fa');
    setTheme(next);
  };

  return (
    <header className="nav">
      <a className="brand" href="./" aria-label="Redoubt home">
        <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
          <path d="M14 3 L24.5 9 V17.5 L14 25 L3.5 17.5 V9 Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 9 L19 11.8 V16 L14 19.6 L9 16 V11.8 Z" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".55" strokeLinejoin="round" />
          <circle cx="14" cy="14" r="1.6" fill="currentColor" />
        </svg>
        <span className="brand-word">Redoubt</span>
      </a>
      <nav className="nav-links" aria-label="Primary">
        <a href="#caps">Capabilities</a>
        <a href="#feed">Ops feed</a>
        <a href="#pricing">Pricing</a>
        <Link href="/guide/">Guide</Link>
        <a className="nav-cta" href="#access">Request a demo</a>
        <button
          id="themeBtn"
          className="theme-btn"
          type="button"
          onClick={toggle}
          aria-pressed={theme === 'dark'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title="Toggle light / dark"
        >
          <svg className="ico-sun" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" />
            <g strokeLinecap="round">
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
            </g>
          </svg>
          <svg className="ico-moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
          </svg>
        </button>
      </nav>
    </header>
  );
}
