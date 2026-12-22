import { useEffect, useRef, useState } from 'react';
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
  const [showNotes, setShowNotes] = useState(false);
  const [torch, setTorch] = useState(false);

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
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '');

  return (
    <div
      className={`lock${leaving ? ' leaving' : ''}`}
      style={{ backgroundImage: `url(${import.meta.env.BASE_URL}lock-wallpaper.jpg)`, ...(!leaving && drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : {}) }}
      onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
      onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd}
      role="dialog" aria-label="Lock screen. Swipe up to open."
    >
      <div className="lock-top">
        <div className="lock-date">{date}</div>
        <div className="lock-time">{time}</div>
      </div>

      <div className={`lock-notes${showNotes ? ' open' : ''}`}>
        {!showNotes ? (
          <button className="lock-stack" onClick={(e) => { e.stopPropagation(); setShowNotes(true); }} aria-label={`${NOTES.length} notifications. Tap to see them.`}>
            <span className="lock-note lock-note-top">
              <img src={NOTES[0].icon} alt="" />
              <span className="lock-note-text">
                <span className="lock-note-head"><b>{NOTES[0].app}</b><em>{NOTES[0].when}</em></span>
                <strong>{NOTES[0].title}</strong>
              </span>
            </span>
            <i className="lock-stack-l1" /><i className="lock-stack-l2" />
            <small>{NOTES.length - 1} more wins · tap</small>
          </button>
        ) : (
          <>
            <button className="lock-hide" onClick={(e) => { e.stopPropagation(); setShowNotes(false); }}>Show less</button>
            {NOTES.map((n, i) => (
              <button key={n.app} className="lock-note" style={{ '--d': `${i * 0.06}s` }}
                onClick={(e) => { e.stopPropagation(); unlock(() => actions.project(n.project)); }}>
                <img src={n.icon} alt="" />
                <span className="lock-note-text">
                  <span className="lock-note-head"><b>{n.app}</b><em>{n.when}</em></span>
                  <strong>{n.title}</strong>
                  <small>{n.body}</small>
                </span>
              </button>
            ))}
          </>
        )}
      </div>

      <div className="lock-corner-btns">
        <button className={`lock-round${torch ? ' on' : ''}`} aria-label="Flashlight" onClick={(e) => { e.stopPropagation(); setTorch((t) => !t); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8v4l-2 3v11a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2V9L8 6V2z" fill="currentColor" /><circle cx="12" cy="13" r="1.3" fill="#f6ece3" /></svg>
        </button>
        <button className="lock-round" aria-label="Camera: open my gallery" onClick={(e) => { e.stopPropagation(); unlock(() => window.dispatchEvent(new CustomEvent('open-extra', { detail: 'gallery' }))); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l1.6-2.2h6.8L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill="currentColor" /><circle cx="12" cy="13" r="3.6" fill="#f6ece3" /><circle cx="12" cy="13" r="2.2" fill="currentColor" /></svg>
        </button>
      </div>
      {torch && <div className="lock-torch" aria-hidden="true" />}

      <button className="lock-swipe" onClick={() => unlock()}>
        <span>Swipe up to open</span>
        <i />
      </button>
    </div>
  );
}
