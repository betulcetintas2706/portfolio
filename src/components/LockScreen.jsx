import { useEffect, useRef, useState } from 'react';
import { personalInfo } from '../data/portfolioData';
import { actions } from '../lib/actions';
import { track } from '../lib/track';

// Real wins, shown as lock screen notifications. Tapping one unlocks and opens that project.
const NOTES = [
  { app: 'Harvard HSIL', when: '2026', title: '1st place, Toronto Hub', body: 'Meducine, an AI health literacy app. Top 120 globally.', project: 'Meducine', icon: './meducine/icon.png' },
  { app: 'Hack Canada', when: '2026', title: '3rd of 600+ and Google Build with AI winner', body: '49th, an AI settlement assistant for newcomers.', project: '49th', icon: './49th.png' },
  { app: 'Hackville', when: '2026', title: '2nd place', body: 'VYBE', project: 'VYBE', icon: './vybe.png' },
  { app: 'UofT IEEE IC Hackathon', when: '2026', title: '3rd place, ASIC', body: 'NanoTrade flags market anomalies in 80 ns.', project: 'NanoTrade', icon: './nanotrade.png' },
];

export default function LockScreen({ onUnlock }) {
  const [now, setNow] = useState(new Date());
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const start = useRef(null);
  const dragRef = useRef(0);

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 10000); return () => clearInterval(id); }, []);

  const unlock = (then) => {
    if (leaving) return;
    setLeaving(true);
    track('mobile/unlock');
    setTimeout(() => { onUnlock(); if (then) then(); }, 420);
  };

  const onStart = (e) => { start.current = e.touches ? e.touches[0].clientY : e.clientY; };
  const onMove = (e) => {
    if (start.current === null) return;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    dragRef.current = Math.min(0, y - start.current);
    setDrag(dragRef.current);
  };
  const onEnd = () => {
    if (start.current === null) return;
    start.current = null;
    if (dragRef.current < -70) unlock(); else setDrag(0);
    dragRef.current = 0;
  };

  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '');
  const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div
      className={`lock${leaving ? ' leaving' : ''}`}
      style={!leaving && drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
      onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
      onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd}
      role="dialog" aria-label="Lock screen. Swipe up to open."
    >
      <img className="lock-eye" src="./stickers/evil-eye.png" alt="" />
      <div className="lock-top">
        <div className="lock-date">{date}</div>
        <div className="lock-time">{time}</div>
        <div className="lock-name">{personalInfo.name} {personalInfo.lastName} <span>· Open to Summer 2027</span></div>
      </div>

      <div className="lock-notes">
        {NOTES.map((n, i) => (
          <button key={n.app} className="lock-note" style={{ '--d': `${0.25 + i * 0.12}s` }}
            onClick={(e) => { e.stopPropagation(); unlock(() => actions.project(n.project)); }}>
            <img src={n.icon} alt="" />
            <span className="lock-note-text">
              <span className="lock-note-head"><b>{n.app}</b><em>{n.when}</em></span>
              <strong>{n.title}</strong>
              <small>{n.body}</small>
            </span>
          </button>
        ))}
      </div>

      <button className="lock-swipe" onClick={() => unlock()}>
        <span>Swipe up to open</span>
        <i />
      </button>
    </div>
  );
}
