'use client';

import { useEffect, useRef, useState } from 'react';
import { setMotionPaused, useInView, useMotionPaused, useReducedMotion } from '@/lib/hooks';

/* ============================================================
   Redoubt's second signature: an ops feed that types itself.
   The full log is server-rendered (readable with JS off and
   under reduced motion); the client replays it as a typing
   loop that pauses off-screen.
   ============================================================ */

type Sev = 'ok' | 'info' | 'warn' | 'crit' | 'act';

interface Line {
  t: string;
  tag: string;
  sev: Sev;
  msg: string;
}

const LOG: Line[] = [
  { t: '06:41:02', tag: 'ingest', sev: 'ok', msg: 'telemetry steady — 47.3k eps across 214 sensors' },
  { t: '06:41:19', tag: 'auth', sev: 'warn', msg: 'impossible travel: j.reyes · SFO → WAW in 41m — step-up auth issued' },
  { t: '06:41:20', tag: 'triage', sev: 'info', msg: 'case #4816 opened · auto-enriched with 14 related events' },
  { t: '06:41:33', tag: 'edr', sev: 'crit', msg: 'lsass memory read blocked on fin-lt-044 (MITRE T1003.001)' },
  { t: '06:41:34', tag: 'contain', sev: 'act', msg: 'fin-lt-044 isolated from vlan-120 — approved by m.chen' },
  { t: '06:41:58', tag: 'dns', sev: 'warn', msg: 'beacon-like queries to nvx-cdn[.]top from ci-runner-07 · entropy 7.9' },
  { t: '06:42:07', tag: 'intel', sev: 'info', msg: 'nvx-cdn[.]top matches campaign "TinCup" (confidence 0.92)' },
  { t: '06:42:11', tag: 'soar', sev: 'act', msg: 'playbook PB-114 "egress choke" staged — awaiting one-click approval' },
  { t: '06:42:30', tag: 'email', sev: 'warn', msg: '17 messages quarantined: lookalike domain heliagrid-sso[.]com' },
  { t: '06:42:41', tag: 'iam', sev: 'info', msg: 'break-glass account audit clean — last use 194d ago' },
  { t: '06:43:02', tag: 'cloud', sev: 'warn', msg: 's3 policy drift: artifacts-prod grants public list — auto-reverted' },
  { t: '06:43:15', tag: 'triage', sev: 'ok', msg: 'case #4816 closed benign — travel confirmed via HR calendar' },
  { t: '06:43:29', tag: 'vuln', sev: 'info', msg: 'CVE-2026-2384 exposure: 3 of 1,207 assets · patch window 02:00' },
  { t: '06:43:44', tag: 'edr', sev: 'ok', msg: 'fin-lt-044 image captured · 38 GB · chain-of-custody logged' },
  { t: '06:44:01', tag: 'report', sev: 'info', msg: 'evidence pack compiled — SOC 2 CC7.2 / CC7.3 — 0 gaps' },
  { t: '06:44:09', tag: 'ingest', sev: 'ok', msg: 'queue depth nominal · p95 triage 38s · shift change in 16m' },
];

const SEV_MARK: Record<Sev, string> = {
  ok: 'OK ',
  info: 'INF',
  warn: 'WRN',
  crit: 'CRT',
  act: 'ACT',
};

export default function LogTerminal() {
  const reduced = useReducedMotion();
  const paused = useMotionPaused();
  const [wrapRef, inView] = useInView<HTMLDivElement>({ threshold: 0.15 }, false);
  /** null → static full log (server render, no-JS, reduced motion). */
  const [pos, setPos] = useState<{ li: number; ch: number } | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  /* start (or stop) the replay once we know the motion preference */
  useEffect(() => {
    if (reduced) {
      setPos(null);
      return;
    }
    setPos({ li: 0, ch: 0 });
  }, [reduced]);

  /* one timeout per tick; paused whenever the terminal is off-screen
     or the visitor hits the pause toggle (WCAG 2.2.2) */
  useEffect(() => {
    if (!pos || reduced || !inView || paused) return;
    const line = LOG[pos.li];
    let delay: number;
    if (pos.ch < line.msg.length) {
      delay = 14 + Math.random() * 26;
    } else if (pos.li < LOG.length - 1) {
      delay = line.sev === 'crit' || line.sev === 'act' ? 760 : 300;
    } else {
      delay = 4200; // hold the full log, then replay the shift
    }
    const id = window.setTimeout(() => {
      setPos((p) => {
        if (!p) return p;
        const l = LOG[p.li];
        if (p.ch < l.msg.length) return { li: p.li, ch: Math.min(l.msg.length, p.ch + 3) };
        if (p.li < LOG.length - 1) return { li: p.li + 1, ch: 0 };
        return { li: 0, ch: 0 };
      });
    }, delay);
    return () => clearTimeout(id);
  }, [pos, reduced, inView, paused]);

  /* keep the newest line in view */
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [pos]);

  const visible = pos === null ? LOG.length : pos.li + 1;

  return (
    <div className="term" ref={wrapRef}>
      <div className="term-bar">
        <span className="term-dots" aria-hidden="true">
          <i /><i /><i />
        </span>
        <span className="term-title mono">redoubt · ops feed — us-east-1</span>
        <span className="term-cmd mono" aria-hidden="true">tail -f soc.events</span>
        {/* pauses the typing loop AND the threat-graph pulses (WCAG 2.2.2).
            Hidden without JS and under reduced motion — both already static. */}
        <button
          type="button"
          className="term-pause"
          onClick={() => setMotionPaused(!paused)}
          aria-pressed={paused}
          aria-label="Pause animations"
          title="Pause animations"
        >
          {paused ? (
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M3 1.5 L10.5 6 L3 10.5 Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M2.5 1.5h2.6v9H2.5zM6.9 1.5h2.6v9H6.9z" />
            </svg>
          )}
        </button>
      </div>
      <div className="term-body mono" ref={bodyRef}>
        {LOG.slice(0, visible).map((line, i) => {
          const partial = pos !== null && i === pos.li;
          const msg = partial ? line.msg.slice(0, pos.ch) : line.msg;
          return (
            <div key={`${line.t}-${i}`} className={`log-line sev-${line.sev}`}>
              <span className="log-t">{line.t}</span>
              <span className="log-sev">{SEV_MARK[line.sev]}</span>
              <span className="log-tag">{line.tag}</span>
              <span className="log-msg">
                {msg}
                {partial && (
                  <span
                    className={`term-cursor${paused ? ' term-cursor--still' : ''}`}
                    aria-hidden="true"
                  />
                )}
              </span>
            </div>
          );
        })}
        {pos === null && (
          <div className="log-line sev-info">
            <span className="log-t">--:--:--</span>
            <span className="log-sev">···</span>
            <span className="log-tag">feed</span>
            <span className="log-msg">
              stream paused — static view
              <span className="term-cursor term-cursor--still" aria-hidden="true" />
            </span>
          </div>
        )}
      </div>
      <div className="term-foot mono">
        <span>3 analysts on shift</span>
        <span>queue: 02</span>
        <span>p95 triage: 38s</span>
        <span className="term-sla">SLA: green</span>
      </div>
    </div>
  );
}
