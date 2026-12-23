import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { personalInfo, contact } from '../data/portfolioData';
import WeatherWidget from './widgets/WeatherWidget';
import CalendarWidget from './widgets/CalendarWidget';
import MediaWidget, { TRACKS } from './widgets/MediaWidget';
import { track } from '../lib/track';
import { actions } from '../lib/actions';
import Greeting from './Greeting';
import LockScreen from './LockScreen';
import { projects } from '../data/portfolioData';
import { Icon as ProjectIcon, inFilter, name as projName } from './pages/ProjectsPage';

const A = {
  welcome: { label: 'Welcome', img: './icons/Welcome.png', page: 'home' },
  about: { label: 'About', img: './icons/About.png', page: 'about' },
  experience: { label: 'Experience', img: './icons/Experience.png', page: 'experience' },
  projects: { label: 'Projects', img: './icons/Projects.png', page: 'projects' },
  skills: { label: 'Skills', img: './icons/Skills.png', page: 'skills' },
  awards: { label: 'Awards', img: './icons/Awards.png', page: 'awards' },
  contact: { label: 'Contact', img: './icons/Contact.png', page: 'contact' },
  resume: { label: 'Résumé', tile: 'cv', href: personalInfo.resume },
  gallery: { label: 'Gallery', img: './fun/Gallery.png', extra: 'gallery' },
  music: { label: 'Music', img: './fun/Music.png', extra: 'music' },
  movies: { label: 'Movies', img: './fun/Movies.png', extra: 'movies' },
  terminal: { label: 'Terminal', tile: 'term', terminal: true },
  goldminer: { label: 'Gold Miner', img: './fun/GoldMiner.png', extra: 'goldminer' },
  cakes: { label: 'Comfy Cakes', img: './fun/ComfyCakes.png', extra: 'cakes' },
  github: { label: 'GitHub', tile: 'gh', href: contact.githubUrl },
  linkedin: { label: 'LinkedIn', tile: 'in', href: contact.linkedinUrl },
  devpost: { label: 'Devpost', tile: 'dp', href: contact.devpostUrl },
};

const DOCK = [A.projects, A.experience, A.resume, A.contact];

// the lock screen shows once per visit, not every time you come back to the home screen
let unlockedThisVisit = false;
let bannerShown = false; // the 'text from Betül' shows once per visit

// What happens when someone tries to delete an app in wiggle mode
const NO_DELETE = {
  Welcome: 'Rude. It literally says welcome.',
  About: 'Deleting About? But you just met.',
  Experience: "You can't delete Betül's experience. She worked very hard for that.",
  Projects: 'Nice try. All 15+ projects are staying right here.',
  Skills: 'Skills cannot be uninstalled. Only upgraded.',
  Awards: 'Those trophies are glued down. Harvard said so.',
  Contact: 'Then how would you email her about that internship?',
  'Résumé': "The résumé stays. It's how you hire her.",
  Terminal: 'sudo rm -rf betul\npermission denied.',
  GitHub: 'The commits are forever.',
  LinkedIn: "She'd rather you connect. Not delete.",
  Devpost: 'Five hackathon wins live in there. Not today.',
  Gallery: 'Delete the cats?? Absolutely not.',
  Movies: 'Movie night is non-negotiable.',
  Music: "But who's going to play Sen İstanbul'sun?",
  'Gold Miner': 'This game took a whole FPGA to build. It stays.',
  'Comfy Cakes': 'The cakes are FPGA-baked and very much staying.',
};

// Turkish coffee fortunes: every one is a real fact about me.
const FORTUNES = [
  // true facts
  'I see a girl who moved from Turkey to Iraq to Canada by the age of 13.',
  'I see a first place trophy from Harvard HSIL, for an app called Meducine.',
  'I see a chip that spots market crashes in 80 nanoseconds. Its name is NanoTrade.',
  'I see 10 internships and roles, in fintech, health tech, data and startups.',
  'I see a full scholarship to UofT Computer Engineering.',
  'I see a cake shop rebuilt in Verilog on an FPGA. Comfy Cakes.',
  'I see an underwater robot, and someone writing its ROS 2 software.',
  'I see 5 hackathon awards in one year.',
  'I see a circuit squeezed into a wristband. It said it was impossible. It was wrong.',
  // goals
  'I see a health tech company with my name on the founder line.',
  'I see me leading a tech team one day. In Toronto or San Francisco.',
  'I see Summer 2027... and an internship with my name on it.',
  // engineering humour
  'I see a bug. It was a missing semicolon all along.',
  'I see a merge conflict in your future. Breathe.',
  'I see tests passing on the first try. ...the cup is joking.',
  'I see a 3 a.m. breakthrough, powered by Turkish coffee.',
  'I see an LED finally blinking. Someone screams. It is joy.',
  'I see "it works on my machine" in your future. Deploy anyway.',
  'I see you hiring me. The coffee is never wrong.',
  'I see a timing violation. The FPGA forgives you. Eventually.',
  'I see a hackathon, zero sleep, and a demo that works exactly once. On stage.',
];

function Fortune() {
  const [i, setI] = useState(-1);
  const [shake, setShake] = useState(false);
  const read = () => {
    setShake(true);
    setTimeout(() => {
      setShake(false);
      setI((cur) => { let n = Math.floor(Math.random() * FORTUNES.length); if (n === cur) n = (n + 1) % FORTUNES.length; return n; });
      track('mobile/fortune');
    }, 650);
  };
  return (
    <button className={`m-w m-w-2x2 m-fortune${i >= 0 ? ' read' : ''}`} onClick={read} aria-live="polite" aria-label="Turkish coffee fortune. Tap to read it.">
      <img className="m-fortune-bg" src="./rug.png" alt="" />
      {i < 0 || shake ? (
        <>
          <img className={`m-fortune-cup${shake ? ' shake' : ''}`} src="./stickers/turkish-coffee.png" alt="" />
          <span className="m-fortune-tag">{shake ? 'reading the cup...' : 'tap for your fortune'}</span>
        </>
      ) : (
        <span className="m-fortune-card"><small>fal</small>{FORTUNES[i]}<em>tap again</em></span>
      )}
    </button>
  );
}

function Tile({ app }) {
  if (app.tile === 'cv') return <span className="m-tile m-tile-cv">CV</span>;
  if (app.tile === 'term') return <span className="m-tile m-tile-term">&gt;_</span>;
  if (app.tile === 'in') return <span className="m-tile m-tile-in">in</span>;
  if (app.tile === 'dp') return <span className="m-tile m-tile-dp">D</span>;
  if (app.tile === 'gh') {
    return (
      <span className="m-tile m-tile-gh">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
      </span>
    );
  }
  return <img src={app.img} alt="" draggable="false" />;
}

// App Library: every project is an app, sorted into folders
const LIB = [
  { key: 'Featured', label: 'Selected Work', list: () => projects.filter((p) => p.featured) },
  { key: 'AI', label: 'AI', list: () => projects.filter((p) => inFilter(p, 'AI')) },
  { key: 'Hardware', label: 'Hardware', list: () => projects.filter((p) => inFilter(p, 'Hardware')) },
  { key: 'iOS', label: 'iOS', list: () => projects.filter((p) => inFilter(p, 'iOS')) },
  { key: 'Full Stack', label: 'Full Stack', list: () => projects.filter((p) => inFilter(p, 'Full Stack')) },
  { key: 'Design', label: 'Design & Community', list: () => projects.filter((p) => inFilter(p, 'Design') || !(p.cats || []).length) },
];

function AppLibrary({ onOpenFolder, onOpenProject }) {
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const hits = term
    ? projects.filter((p) => [p.title, p.desc, ...(p.tags || []), ...(p.cats || []), p.award || ''].join(' ').toLowerCase().includes(term))
      .sort((a, b) => a.title.localeCompare(b.title))
    : [];
  return (
    <>
      <label className="m-lib-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="App Library" aria-label="Search projects" enterKeyHint="search" />
        {q
          ? <button type="button" className="m-lib-clear" onClick={() => setQ('')} aria-label="Clear search">×</button>
          : <span>{projects.length} projects</span>}
      </label>
      {term ? (
        <div className="m-lib-results">
          {hits.length === 0 && <p className="m-lib-none">No projects match "{q}".</p>}
          {hits.map((p) => (
            <button key={p.title} className="m-lib-row" onClick={() => onOpenProject(p.title)}>
              <span className="m-lib-ic"><ProjectIcon p={p} /></span>
              <span className="m-lib-row-text"><b>{projName(p.title)}</b><small>{(p.tags || []).slice(0, 3).join(' · ')}</small></span>
            </button>
          ))}
        </div>
      ) : LIB.map((f) => {
        const list = f.list();
        const big = list.slice(0, 3);
        const rest = list.slice(3, 7);
        return (
          <button key={f.key} className="m-w m-w-2x2 m-lib-folder" onClick={() => onOpenFolder(f.key)} aria-label={`${f.label}, ${list.length} projects`}>
            <span className="m-lib-grid">
              {big.map((p) => <span key={p.title} className="m-lib-ic"><ProjectIcon p={p} /></span>)}
              {rest.length > 0 && (
                <span className="m-lib-mini">{rest.map((p) => <span key={p.title} className="m-lib-ic"><ProjectIcon p={p} /></span>)}</span>
              )}
            </span>
            <span className="m-lib-label">{f.label}</span>
          </button>
        );
      })}
    </>
  );
}

export default function MobileHome({ showPage, onSimple }) {
  const [page, setPage] = useState(0);
  const [locked, setLockedRaw] = useState(() => !unlockedThisVisit); // each visit starts on the lock screen
  const setLocked = (v) => { if (!v) unlockedThisVisit = true; setLockedRaw(v); };
  const [noDel, setNoDel] = useState(null); // app the visitor tried to delete
  // Control Center (pull down from the top right) and a one-time text from Betül
  const [folder, setFolder] = useState(null); // App Library folder that is open
  const [cc, setCcRaw] = useState(false);
  const setCc = (v) => { if (v) window.dispatchEvent(new Event('ask-track')); setCcRaw(v); };
  const [night, setNight] = useState(false);
  const [dim, setDim] = useState(100);
  const [song, setSong] = useState({ playing: false, title: '' });
  const [banner, setBanner] = useState(false);
  const ccStart = useRef(null);
  useEffect(() => {
    const onTrack = (e) => setSong((st) => ({ ...st, playing: !!e.detail?.playing, idx: e.detail?.idx }));
    window.addEventListener('track-state', onTrack);
    return () => window.removeEventListener('track-state', onTrack);
  }, []);
  useEffect(() => {
    if (locked || bannerShown) return undefined;
    const t = setTimeout(() => { bannerShown = true; setBanner(true); track('mobile/banner-shown'); }, 20000);
    return () => clearTimeout(t);
  }, [locked]);
  useEffect(() => {
    if (!banner) return undefined;
    const t = setTimeout(() => setBanner(false), 9000);
    return () => clearTimeout(t);
  }, [banner]);
  const ccTouchStart = (e) => {
    const p = e.touches[0];
    if (p.clientY < 46 && p.clientX > window.innerWidth * 0.55) ccStart.current = p.clientY; else ccStart.current = null;
  };
  const ccTouchMove = (e) => {
    if (ccStart.current === null) return;
    if (e.touches[0].clientY - ccStart.current > 50) { ccStart.current = null; setCc(true); track('mobile/control-center'); }
  };
  // first-time guide: shows after unlocking until the visitor finishes or skips it once (?guide=1 shows it again)
  const [guide, setGuide] = useState(null);
  const guideWanted = () => true; // the tour plays on every visit (once per page load)
  const [ringRect, setRingRect] = useState(null);
  useEffect(() => {
    setRingRect(null);
    const SEL = { 1: '.m-fortune', 2: '.m-lib-folder', 3: '.m-page .m-app[aria-label="About"] .m-icon', 4: '.m-cc-handle', 5: '.m-dock .m-app[aria-label="Contact"] .m-icon', 6: '.m-dock' };
    if (!SEL[guide]) return undefined;
    const t = setTimeout(() => {
      const el = document.querySelector(SEL[guide]);
      if (el) { const r = el.getBoundingClientRect(); setRingRect({ left: r.left, top: r.top, width: r.width, height: r.height }); }
    }, 700);
    return () => clearTimeout(t);
  }, [guide]);
  const endGuide = (how) => {
    setGuide(null);
    try { localStorage.setItem('seenPhoneGuide', '1'); } catch { /* ignore */ }
    track(`mobile/guide-${how}`);
  };
  useEffect(() => {
    if (!locked && guide === null && guideWanted() && !window.__guideShown) {
      window.__guideShown = true;
      const t = setTimeout(() => setGuide(0), 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [locked]);
  const [wiggle, setWiggle] = useState(false);
  const pressTimer = useRef(null);
  const longPressed = useRef(false);
  useEffect(() => () => clearTimeout(pressTimer.current), []);
  const pagesRef = useRef(null);


  // Shrink the screens on short phones so everything fits with no scrolling
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = pagesRef.current;
    if (!el) return undefined;
    const fit = () => {
      const page = el.querySelector('.m-page');
      if (!page) return;
      const cs = getComputedStyle(page);
      const avail = page.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const need = Math.max(...[...el.querySelectorAll('.m-grid')].map((g) => g.offsetHeight));
      setScale(need > 0 ? Math.min(1, avail / need) : 1);
    };
    el.scrollLeft = 0; // always open on the first screen
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const open = (app) => {
    if (app.href) window.open(app.href, '_blank', 'noopener');
    else if (app.extra) window.dispatchEvent(new CustomEvent('open-extra', { detail: app.extra }));
    else if (app.terminal) window.dispatchEvent(new Event('open-terminal'));
    else showPage(app.page);
  };

  const onScroll = () => {
    const el = pagesRef.current;
    if (!el) return;
    const p = Math.round(el.scrollLeft / el.clientWidth);
    if (p !== page) { setPage(p); track(`mobile/screen-${p + 1}`); if (guide === 0 && p > 0) setGuide(1); }
  };
  const goTo = (p) => {
    const el = pagesRef.current;
    if (el) el.scrollTo({ left: p * el.clientWidth, behavior: 'smooth' });
  };

  // apps zoom open from their icon, like on an iPhone
  const openFrom = (app, el) => {
    if (longPressed.current) { longPressed.current = false; return; }
    if (wiggle) return;
    const r = el.getBoundingClientRect();
    const root = document.documentElement.style;
    root.setProperty('--open-x', `${Math.round(r.left + r.width / 2)}px`);
    root.setProperty('--open-y', `${Math.round(r.top + r.height / 2)}px`);
    open(app);
  };
  // hold any app to make them all wiggle
  const pressStart = () => {
    clearTimeout(pressTimer.current);
    pressTimer.current = setTimeout(() => { longPressed.current = true; setWiggle(true); try { navigator.vibrate?.(12); } catch { /* ignore */ } }, 550);
  };
  const pressEnd = () => clearTimeout(pressTimer.current);

  const App = ({ app, label = true }) => (
    <button className="m-app" onClick={(e) => openFrom(app, e.currentTarget.querySelector('.m-icon'))} aria-label={app.label}
      onTouchStart={pressStart} onTouchEnd={pressEnd} onTouchMove={pressEnd} onContextMenu={(e) => e.preventDefault()}>
      <span className="m-icon">
        <Tile app={app} />
        {wiggle && (
          <span className="m-del" role="button" aria-label={`Delete ${app.label}`}
            onClick={(e) => { e.stopPropagation(); setNoDel(app.label); track(`mobile/try-delete/${app.label}`); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 10h8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </span>
        )}
      </span>
      {label && <span className="m-label">{app.label}</span>}
    </button>
  );

  return (
    <div className={`mobile-home${wiggle ? ' wiggle' : ''}${night ? ' night' : ''}`} onTouchStart={ccTouchStart} onTouchMove={ccTouchMove} onClick={(e) => { if (wiggle && !noDel && !e.target.closest('.m-app') && !e.target.closest('.m-done') && !e.target.closest('.m-alert-back')) { longPressed.current = false; setWiggle(false); } }}>
      {locked && <LockScreen onUnlock={() => setLocked(false)} onSimple={() => { setLocked(false); onSimple(); }} />}
      {guide !== null && (() => {
        const steps = [
          { k: 'swipe', title: 'Swipe left', text: 'There are 4 screens: Home, Work, Fun and an App Library where every project is its own app.' },
          { k: 'tap', title: 'Tap to open', text: 'Every app and widget opens something. Try the coffee cup: it reads your fortune.' },
          { k: 'library', title: 'App Library', text: 'Every project is its own app here, sorted into folders. Tap a folder, then a project.' },
          { k: 'hold', title: 'Hold an app', text: 'Press and hold any app for a little surprise.' },
          { k: 'cc', title: 'Control Center', text: 'Pull down from the top right corner, or tap the little handle, for Night mode, music and more.' },
          { k: 'chat', title: 'Text me', text: 'Contact opens like iMessage. Say hi and I will write back.' },
          { k: 'dock', title: 'The dock', text: 'Projects, Experience, Résumé and Contact are always down here. Enjoy!' },
        ];
        const st = steps[guide];
        const last = guide === steps.length - 1;
        return (
          <div className={`m-guide m-guide-${st.k}`} role="dialog" aria-label="Quick guide">
            {st.k === 'swipe' && <div className="m-guide-hand" aria-hidden="true"><i /><svg viewBox="0 0 48 48"><path d="M20 44c-3-4-9-10-9-14 0-2 2-3 4-2l4 3V10a3 3 0 0 1 6 0v12l1-.2a3 3 0 0 1 4 1.5 3 3 0 0 1 4 1.5 3 3 0 0 1 4 2V36c0 4-2 8-4 8H20z" fill="#fdf6f0" stroke="#3a0e1c" strokeWidth="2" strokeLinejoin="round" /></svg></div>}
            {['tap', 'library', 'hold', 'cc', 'chat', 'dock'].includes(st.k) && ringRect && (() => {
              const r = ringRect;
              const pad = st.k === 'dock' ? 4 : (st.k === 'tap' || st.k === 'library') ? 5 : 6;
              const round = st.k === 'chat';
              return <div className={`m-guide-ring${st.k === 'dock' ? ' is-dock' : ''}`} aria-hidden="true"
                style={{ left: r.left - pad, top: r.top - pad, width: r.width + pad * 2, height: r.height + pad * 2, borderRadius: round ? 20 : undefined }} />;
            })()}
            <div className="m-guide-card" style={ringRect ? (ringRect.top + ringRect.height / 2 > window.innerHeight / 2
                ? { top: 'auto', bottom: window.innerHeight - ringRect.top + 22 }
                : { top: ringRect.top + ringRect.height + 22, bottom: 'auto' }) : undefined}>
              <div className="m-guide-steps">{steps.map((x, i) => <i key={x.k} className={i === guide ? 'on' : ''} />)}</div>
              <b>{st.title}</b>
              <p>{st.text}</p>
              <div className="m-guide-btns">
                <button className="m-guide-skip" onClick={() => endGuide('skip')}>Skip</button>
                <button className="m-guide-next" onClick={() => {
                  if (last) { endGuide('done'); goTo(0); return; }
                  if (guide === 0) goTo(1);
                  if (guide === 1) goTo(3);
                  if (guide === 2) goTo(0);
                  setGuide(guide + 1);
                }}>{last ? 'Got it' : 'Next'}</button>
              </div>
            </div>
          </div>
        );
      })()}
      <button className="m-cc-handle" aria-label="Open Control Center" onClick={() => { setCc(true); track('mobile/control-center'); }}><i /><i /></button>
      {dim < 100 && <div className="m-dimmer" style={{ opacity: (100 - dim) / 140 }} aria-hidden="true" />}

      {banner && (
        <div className="m-banner" role="button" tabIndex={0} onClick={() => { setBanner(false); track('mobile/banner-tap'); window.open(personalInfo.resume, '_blank', 'noopener'); }}
          onTouchStart={(e) => { e.currentTarget.dataset.y = e.touches[0].clientY; e.currentTarget.dataset.x = e.touches[0].clientX; }}
          onTouchMove={(e) => { const t = e.touches[0]; if (t.clientY - e.currentTarget.dataset.y < -25 || Math.abs(t.clientX - e.currentTarget.dataset.x) > 70) setBanner(false); }}>
          <img src={personalInfo.photo} alt="" />
          <span className="m-banner-text">
            <span className="m-banner-head"><b>Betül</b><em>now</em></span>
            <span>thanks for stopping by! want my résumé?</span>
            <small className="m-banner-cta">Tap to open my résumé</small>
          </span>
          <button className="m-banner-x" aria-label="Dismiss" onClick={(e) => { e.stopPropagation(); setBanner(false); track('mobile/banner-dismiss'); }}>
            <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}

      {cc && (() => {
        const t = TRACKS[song.idx || 0] || TRACKS[0];
        const close = () => setCc(false);
        const setFromY = (e, el) => {
          const r = el.getBoundingClientRect();
          const y = (e.touches ? e.touches[0].clientY : e.clientY);
          const v = Math.round(40 + Math.max(0, Math.min(1, (r.bottom - y) / r.height)) * 60);
          setDim(v);
        };
        return (
          <div className="m-cc" onClick={close} role="dialog" aria-label="Control Center">
            <div className="m-cc-grid" onClick={(e) => e.stopPropagation()}>
              <div className="m-cc-tile m-cc-music">
                <button className="m-cc-music-info" onClick={() => { close(); open(A.music); }} aria-label="Open the song list">
                  <img src={`https://i.ytimg.com/vi/${t.id}/hqdefault.jpg`} alt="" />
                  <span><b>{t.title}</b><small>{song.playing ? t.artist : `${t.artist} · paused`}</small></span>
                </button>
                <div className="m-cc-music-btns">
                  <button aria-label="Previous song" onClick={() => window.dispatchEvent(new CustomEvent('play-track', { detail: ((song.idx || 0) - 1 + TRACKS.length) % TRACKS.length }))}>
                    <svg viewBox="0 0 24 24"><rect x="4" y="5" width="2.6" height="14" rx="1" fill="currentColor" /><path d="M19.5 5.6v12.8a.9.9 0 0 1-1.38.76L8.6 12.76a.9.9 0 0 1 0-1.52l9.52-6.4a.9.9 0 0 1 1.38.76z" fill="currentColor" /></svg>
                  </button>
                  <button aria-label={song.playing ? 'Pause' : 'Play'} onClick={() => window.dispatchEvent(new Event('toggle-track'))}>
                    {song.playing
                      ? <svg viewBox="0 0 24 24"><rect x="6" y="4" width="4.2" height="16" rx="1.2" fill="currentColor" /><rect x="13.8" y="4" width="4.2" height="16" rx="1.2" fill="currentColor" /></svg>
                      : <svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="currentColor" /></svg>}
                  </button>
                  <button aria-label="Next song" onClick={() => window.dispatchEvent(new CustomEvent('play-track', { detail: ((song.idx || 0) + 1) % TRACKS.length }))}>
                    <svg viewBox="0 0 24 24"><rect x="17.4" y="5" width="2.6" height="14" rx="1" fill="currentColor" /><path d="M4.5 5.6v12.8a.9.9 0 0 0 1.38.76l9.52-6.4a.9.9 0 0 0 0-1.52L5.88 4.84A.9.9 0 0 0 4.5 5.6z" fill="currentColor" /></svg>
                  </button>
                </div>
              </div>

              <button className={`m-cc-tile${night ? ' on' : ''}`} onClick={() => { setNight((n) => !n); track('mobile/night'); }}>
                <svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" /></svg><span>Night</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); onSimple(); }}>
                <svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg><span>Simple</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); window.open(personalInfo.resume, '_blank', 'noopener'); }}>
                <span className="m-cc-txt">CV</span><span>Résumé</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); showPage('contact'); }}>
                <svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.6 1.4 4.9 3.6 6.5L5 21.5l4-2.1c1 .3 2 .4 3 .4 5.5 0 10-3.8 10-8.5S17.5 3 12 3z" fill="currentColor" /></svg><span>Message</span>
              </button>

              <div className="m-cc-tile m-cc-slider" role="slider" aria-label="Brightness" aria-valuemin={40} aria-valuemax={100} aria-valuenow={dim}
                style={{ '--fill': `${((dim - 40) / 60) * 100}%` }}
                onTouchStart={(e) => setFromY(e, e.currentTarget)} onTouchMove={(e) => setFromY(e, e.currentTarget)}
                onMouseDown={(e) => setFromY(e, e.currentTarget)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></g></svg>
              </div>
              <button className="m-cc-tile" onClick={() => { close(); window.dispatchEvent(new Event('open-terminal')); }}>
                <span className="m-cc-txt">&gt;_</span><span>Terminal</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); window.dispatchEvent(new CustomEvent('open-extra', { detail: 'gallery' })); }}>
                <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="9" cy="10" r="1.8" fill="currentColor" /><path d="M4 17l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg><span>Gallery</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); window.dispatchEvent(new CustomEvent('open-extra', { detail: 'cakes' })); }}>
                <svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="19" height="11" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M7 10.5v4M5 12.5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="15.5" cy="11.5" r="1.2" fill="currentColor" /><circle cx="18" cy="14" r="1.2" fill="currentColor" /></svg><span>Play</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); setLocked(true); }}>
                <svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg><span>Lock</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); goTo(0); setTimeout(() => setGuide(0), 350); }}>
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M9.5 9.3a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="17" r="1.2" fill="currentColor" /></svg><span>Tour</span>
              </button>
              <button className="m-cc-tile" onClick={() => { close(); goTo(3); }}>
                <svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="currentColor" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="currentColor" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="currentColor" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="currentColor" /></svg><span>Projects</span>
              </button>
            </div>
            <p className="m-cc-hint">Tap anywhere to close</p>
          </div>
        );
      })()}
      {folder && (() => {
        const f = LIB.find((x) => x.key === folder);
        const list = f.list();
        return (
          <div className="m-folder" onClick={() => setFolder(null)} role="dialog" aria-label={f.label}>
            <h3>{f.label}</h3>
            <div className="m-folder-box" onClick={(e) => e.stopPropagation()}>
              {list.map((p) => (
                <button key={p.title} className="m-app" onClick={() => { setFolder(null); track(`project/${p.title}`); actions.project(p.title); }}>
                  <span className="m-icon m-proj-icon"><ProjectIcon p={p} /></span>
                  <span className="m-label">{projName(p.title)}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}
      {noDel && (
        <div className="m-alert-back" onClick={(e) => { e.stopPropagation(); setNoDel(null); }}>
          <div className="m-alert" role="alertdialog" aria-label={`Can't delete ${noDel}`} onClick={(e) => e.stopPropagation()}>
            <b>Can't Delete "{noDel}"</b>
            <p>{(NO_DELETE[noDel] || 'Betül built this with love (and a little Verilog). It stays.').split('\n').map((l) => <span key={l}>{l}</span>)}</p>
            <button onClick={() => setNoDel(null)}>Fair enough</button>
          </div>
        </div>
      )}
      {wiggle && <button className="m-done" onClick={() => { longPressed.current = false; setWiggle(false); }}>Done</button>}
      <div className="m-pages" ref={pagesRef} onScroll={onScroll} style={{ '--m-scale': scale }}>
        {/* Screen 1: Home */}
        <section className="m-page" aria-label="Home">
          <div className="m-grid">
            <button className="m-w m-w-4x2 m-profile" onClick={() => showPage('home')}>
              <div className="framed-photo m-framed">
                <img src={personalInfo.photo} alt={`${personalInfo.name} ${personalInfo.lastName}`} />
                <img className="frame-overlay" src="./frame.png" alt="" />
              </div>
              <div className="m-profile-text">
                <div className="m-hi"><span className="m-hi-l1"><Greeting />,</span><span className="m-hi-l2">I'm <span className="m-name">{personalInfo.name}</span>.</span></div>
                <div className="m-sub">Software, AI &amp; Hardware · Computer Engineering @ UofT</div>
                <div className="m-chip"><i /> Open to Summer 2027</div>
              </div>
              <img className="m-sticker m-sticker-cat" src="./stickers/cat-loaf.png" alt="" />
            </button>

            <div className="m-w m-w-2x2 m-wrap"><WeatherWidget /></div>
            <div className="m-w m-w-2x2 m-wrap"><CalendarWidget /></div>

            <App app={A.welcome} />
            <App app={A.about} />
            <App app={A.skills} />
            <App app={A.awards} />

            <div className="m-w m-w-4x2 m-photo m-quote">
              <i className="m-tape m-tape-quote" />
              <img src="./quote-bg.jpg" alt="Quote: just make it exist first, you can make it good later." />
              <img className="m-sticker m-sticker-pickle" src="./stickers/pickle-sleepy.png" alt="" />
            </div>
          </div>
        </section>

        {/* Screen 2: Work */}
        <section className="m-page" aria-label="Work">
          <div className="m-grid">
            <button className="m-w m-w-4x2 m-now" onClick={() => showPage('projects')}>
              <div className="m-now-date">
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}</span>
                <b>{new Date().getDate()}</b>
                <em>Open to Summer 2027</em>
              </div>
              <div className="m-now-list">
                {personalInfo.nowBuilding.map((item) => (
                  <div key={item}><small>Now building</small>{item}</div>
                ))}
              </div>
            </button>

            <App app={A.terminal} />
            <App app={A.github} />
            <App app={A.linkedin} />
            <App app={A.devpost} />

            <button className="m-w m-w-2x2 m-stats" onClick={() => showPage('awards')}>
              <div><b>15+</b><span>projects</span></div>
              <div><b>10</b><span>roles</span></div>
              <div><b>5</b><span>hackathon wins</span></div>
              <div><b>1st</b><span>Harvard HSIL</span></div>
            </button>
            <Fortune />

            <button className="m-w m-w-4x2 m-feature" onClick={() => actions.project('Meducine')}>
              <img className="m-feature-bg" src="./meducine/preview.jpg" alt="" />
              <div className="m-feature-text">
                <small>Featured project</small>
                <b>Meducine</b>
                <span>1st Place, Harvard HSIL Hackathon</span>
              </div>
              <img className="m-feature-icon" src="./meducine/icon.png" alt="" />
            </button>
          </div>
        </section>

        {/* Screen 3: Fun */}
        <section className="m-page" aria-label="Fun">
          <div className="m-grid">
            <div className="m-w m-w-4x2 m-wrap m-media"
              onClick={(e) => { if (!e.target.closest('button, .media-progress')) open(A.music); }}>
              <MediaWidget />
              <span className="m-media-hint">Tap for all songs</span>
            </div>

            <App app={A.gallery} />
            <App app={A.movies} />
            <App app={A.goldminer} />
            <App app={A.cakes} />

            <div className="m-w m-w-2x2 m-polaroid" style={{ '--r': '-3deg' }}>
              <i className="m-tape" />
              <img src="./lilies.png" alt="Lilies" />
              <span>lilies, always</span>
            </div>
            <div className="m-w m-w-2x2 m-note" style={{ '--r': '2.5deg' }}>
              <i className="m-tape m-tape-pink" />
              <p>psst!<br />hold any app and see what happens.</p>
              <p className="m-note-small">thanks for visiting ♡</p>
            </div>

            <div className="m-w m-w-2x2 m-polaroid" style={{ '--r': '2deg' }}>
              <i className="m-tape m-tape-gold" />
              <img src="./cats.jpg" alt="My cats" />
              <span>my babies</span>
            </div>
            <button className="m-w m-w-2x2 m-simplew" onClick={onSimple}>
              <img className="m-simplew-sticker" src="./stickers/turkish-coffee.png" alt="" />
              <img className="m-lace m-lace-tl" src="./stickers/lace-corner.png" alt="" />
              <img className="m-lace m-lace-br" src="./stickers/lace-corner.png" alt="" />
              <b>Simple view</b>
              <span>All on one page →</span>
            </button>
          </div>
        </section>
        {/* Screen 4: App Library, every project as an app */}
        <section className="m-page" aria-label="App Library">
          <div className="m-grid m-lib">
            <AppLibrary onOpenFolder={(k) => { setFolder(k); track(`mobile/library-${k}`); }} onOpenProject={(t) => { track(`project/${t}`); actions.project(t); }} />
          </div>
        </section>
      </div>

      <div className="m-dots" role="tablist" aria-label="Home screens">
        {[0, 1, 2, 3].map((p) => (
          <button key={p} className={p === page ? 'on' : ''} onClick={() => goTo(p)} aria-label={`Screen ${p + 1}`} />
        ))}
        <button className="m-search-pill" onClick={() => window.dispatchEvent(new CustomEvent('open-launcher', { detail: '' }))}>⌕ Search</button>
      </div>

      <nav className="m-dock">
        {DOCK.map((a) => <App key={a.label} app={a} label={false} />)}
      </nav>
    </div>
  );
}
