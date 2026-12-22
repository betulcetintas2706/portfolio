import { useEffect, useRef, useState } from 'react';
import { personalInfo } from '../data/portfolioData';
import { actions } from '../lib/actions';
import { track } from '../lib/track';

// Real wins, shown as lock screen notifications. Tapping one unlocks and opens that project.
const NOTES = [
  { id: 'hsil', app: 'Harvard HSIL', when: '2026', title: '1st place, Toronto Hub', body: 'Meducine, an AI health literacy app. Top 120 globally.', project: 'Meducine', icon: './meducine/icon.png' },
  { id: 'hackcanada', app: 'Hack Canada', when: '2026', title: '3rd of 600+ · Google AI winner', body: '49th, an AI settlement assistant for newcomers.', project: '49th', icon: './49th.png' },
  { id: 'hackville', app: 'Hackville', when: '2026', title: '2nd place', body: 'VYBE', project: 'VYBE', icon: './vybe.png' },
  { id: 'ieee', app: 'UofT IEEE IC Hackathon', when: '2026', title: '3rd place, ASIC', body: 'NanoTrade flags market anomalies in 80 ns.', project: 'NanoTrade', icon: './nanotrade.png' },
];

// One notification: falls in, swipe it sideways to clear it, tap to open the project.
function Note({ n, delay, onOpen, onClear, stacked }) {
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState(false);
  const t = useRef(null); // { x, y, axis }
  const dxRef = useRef(0);
  const moved = useRef(false);

  const clear = (dir = -1) => {
    setGone(true);
    setDx(dir * 480);
    setTimeout(() => onClear(n.id), 260);
  };

  const start = (e) => { const p = e.touches[0]; t.current = { x: p.clientX, y: p.clientY, axis: null }; moved.current = false; };
  const move = (e) => {
    if (!t.current) return;
    const p = e.touches[0];
    const mx = p.clientX - t.current.x;
    const my = p.clientY - t.current.y;
    if (!t.current.axis && (Math.abs(mx) > 8 || Math.abs(my) > 8)) t.current.axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (t.current.axis === 'x') {
      e.stopPropagation(); // sideways swipe clears the note, it does not unlock
      moved.current = true;
      dxRef.current = mx;
      setDx(mx);
    }
  };
  const end = (e) => {
    if (t.current?.axis === 'x') {
      e.stopPropagation();
      if (Math.abs(dxRef.current) > 90) clear(Math.sign(dxRef.current)); else setDx(0);
    }
    t.current = null;
    dxRef.current = 0;
  };

  return (
    <div className={`lock-note-wrap${gone ? ' gone' : ''}${stacked ? ' stacked' : ''}`} style={{ '--d': `${delay}s` }}>
      <span className="lock-note-clear" style={{ opacity: Math.min(1, Math.abs(dx) / 90) }} aria-hidden="true">Clear</span>
      <button
        className="lock-note"
        style={{ transform: dx ? `translateX(${dx}px)` : undefined, transition: t.current ? 'none' : undefined }}
        onTouchStart={start} onTouchMove={move} onTouchEnd={end}
        onClick={(e) => { e.stopPropagation(); if (moved.current) { moved.current = false; return; } onOpen(n); }}
      >
        <img src={n.icon} alt="" />
        <span className="lock-note-text">
          <span className="lock-note-head"><b>{n.app}</b><em>{n.when}</em></span>
          <strong>{n.title}</strong>
          <small>{n.body}</small>
        </span>
      </button>
      <button className="lock-note-x" aria-label={`Clear ${n.app} notification`} onClick={(e) => { e.stopPropagation(); clear(1); }}>×</button>
    </div>
  );
}

export default function LockScreen({ onUnlock, onSimple }) {
  const [now, setNow] = useState(new Date());
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [notes, setNotes] = useState(NOTES.map((n) => n.id));
  const start = useRef(null);
  const dragRef = useRef(0);

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 10000); return () => clearInterval(id); }, []);

  const unlock = (then) => {
    if (leaving) return;
    setLeaving(true);
    track('mobile/unlock');
    setTimeout(() => { onUnlock(); if (then) then(); }, 420);
  };

  const onStart = (e) => {
    // dragging inside the notification list scrolls it, it does not unlock
    const list = e.target.closest?.('.lock-notes');
    if (list && list.scrollHeight > list.clientHeight + 2) { start.current = null; return; }
    start.current = e.touches ? e.touches[0].clientY : e.clientY;
  };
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
  const shown = NOTES.filter((n) => notes.includes(n.id));

  return (
    <div
      className={`lock${leaving ? ' leaving' : ''}`}
      style={{ backgroundImage: `url(${import.meta.env.BASE_URL}lock-wallpaper.jpg)`, ...(!leaving && drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : {}) }}
      onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
      onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd}
      role="dialog" aria-label="Lock screen. Swipe up to open."
    >
      <img className="lock-eye" src="./stickers/evil-eye.png" alt="" />
      <div className="lock-top">
        <div className="lock-date">{date}</div>
        <div className="lock-time" aria-label={time}>
          <span>{time.split(':')[0]}</span><span className="lock-colon" aria-hidden="true"><i /><i /></span><span>{time.split(':')[1]}</span>
        </div>
        <div className="lock-name">{personalInfo.name} {personalInfo.lastName} <span>· Open to Summer 2027</span></div>
      </div>

      <div className="lock-notes">
        {shown.length > 0 && (
          <div className="lock-nc-head">
            <span>Notification Centre</span>
            <button aria-label="Clear all notifications" onClick={(e) => { e.stopPropagation(); setNotes([]); }}>
              <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
        )}
        {shown.map((n, k) => (
          <Note key={n.id} n={n} stacked={k === shown.length - 1 && shown.length > 1} delay={0.9 + NOTES.indexOf(n) * 0.7}
            onOpen={(x) => unlock(() => actions.project(x.project))}
            onClear={(id) => setNotes((s) => s.filter((k) => k !== id))} />
        ))}
      </div>

      <div className="lock-bottom">
        <button className="lock-simple" onClick={(e) => { e.stopPropagation(); track('mobile/lock-simple'); onSimple?.(); }} aria-label="Open the simple view">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span>Simple</span>
        </button>
        <button className="lock-swipe" onClick={() => unlock()}>
          <svg viewBox="0 0 24 14" aria-hidden="true"><path d="M3 11l9-8 9 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Swipe up to open</span>
          <i />
        </button>
        <span className="lock-bottom-spacer" aria-hidden="true" />
      </div>
    </div>
  );
}
