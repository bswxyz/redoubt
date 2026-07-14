import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://bswxyz.github.io/redoubt/'),
  title: 'Redoubt — calm is a security posture',
  description:
    'Redoubt is a security operations platform concept: a live threat graph, one-click containment, 24×7 managed SOC coverage, and evidence that compiles itself. A Parable design showcase.',
  applicationName: 'Redoubt',
  authors: [{ name: 'Parable' }],
  keywords: ['SOC', 'security operations', 'threat detection', 'incident response', 'SOAR', 'threat graph'],
  openGraph: {
    title: 'Redoubt — calm is a security posture',
    description:
      'A security operations platform concept: live threat graph, streaming ops feed, one-click containment. Built as a static Next.js export.',
    type: 'website',
    url: 'https://bswxyz.github.io/redoubt/',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0e17',
  colorScheme: 'dark light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* progressive enhancement + theme bootstrap, before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{var t=localStorage.getItem('redoubt-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',t==='dark'?'#0a0e17':'#f5f7fa')}}catch(e){}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="bg-layer bg-glow" aria-hidden="true" />
        <div className="bg-layer bg-grid" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
