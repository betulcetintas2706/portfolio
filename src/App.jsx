import { useState, useRef, useEffect } from 'react';
import { pageTitles } from './data/portfolioData';
import { caseStudies } from './data/caseStudies';
import MenuBar from './components/MenuBar';
import DesktopIcons from './components/DesktopIcons';
import Window from './components/Window';
import Dock from './components/Dock';
import DesktopWidgets from './components/DesktopWidgets';
import Stickers from './components/Stickers';
import SimpleView from './components/SimpleView';
import { track } from './lib/track';
import { navPush } from './lib/nav';
import Tour from './components/Tour';
import Terminal from './components/Terminal';
import MobileHome from './components/MobileHome';
import HackIntro from './components/HackIntro';
import Launcher from './components/Launcher';

// Every refresh starts fresh: desktop (or the phone home screen) at the top.
// Only a link with ?view=simple opens the simple view directly.
function startSimple() {
  try {
    localStorage.removeItem('view'); // clear the old remembered choice
    return new URLSearchParams(window.location.search).get('view') === 'simple';
  } catch { return false; }
}
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

export default function App() {
  // Phones get their own home screen (with its own music widget), so desktop widgets only load on bigger screens
  const [isPhone, setIsPhone] = useState(() => window.matchMedia('(max-width: 768px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const on = () => setIsPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const [activePage, setActivePage] = useState(() => (window.innerWidth <= 768 ? null : 'home')); // phones start on the home screen
  const [minimized, setMinimized] = useState(() => new URLSearchParams(window.location.search).has('hack'));
  const [simple, setSimple] = useState(startSimple);
  const [touring, setTouring] = useState(false);
  const [term, setTerm] = useState(false);
  const [launch, setLaunch] = useState(null); // null = closed, string = starting query
  // Intro game is off on first load for now. It only runs with ?hack=1 or the start-hack event.
  const [hack, setHack] = useState(() => new URLSearchParams(window.location.search).has('hack'));
  const windowBodyRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.classList.toggle('simple-mode', simple);
    track(simple ? 'view/simple' : 'view/desktop');
  }, [simple]);

  useEffect(() => {
    const replay = () => { setTerm(false); setMinimized(true); setHack(true); };
    window.addEventListener('start-hack', replay);
    return () => window.removeEventListener('start-hack', replay);
  }, []);

  useEffect(() => {
    const open = () => setTerm(true);
    const key = (e) => {
      const typing = /input|textarea/i.test(document.activeElement?.tagName || '');
      if (e.key === '`' && !typing) { e.preventDefault(); setTerm((t) => !t); }
    };
    window.addEventListener('open-terminal', open);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('open-terminal', open); window.removeEventListener('keydown', key); };
  }, []);

  useEffect(() => {
    const start = () => { setMinimized(true); setTouring(true); };
    window.addEventListener('start-tour', start);
    return () => window.removeEventListener('start-tour', start);
  }, []);

  useEffect(() => {
    const go = () => goSimple(true);
    window.addEventListener('go-simple', go);
    return () => window.removeEventListener('go-simple', go);
  }, []);

  // ⌘K / Ctrl+K search and command launcher
  useEffect(() => {
    const open = (e) => setLaunch(typeof e.detail === 'string' ? e.detail : '');
    const key = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setLaunch((l) => (l === null ? '' : null));
      }
    };
    window.addEventListener('open-launcher', open);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('open-launcher', open); window.removeEventListener('keydown', key); };
  }, []);

  const pageRef = useRef(activePage);
  pageRef.current = activePage;
  const showPage = (name) => {
    if (name) track(`page/${name}`);
    const prev = pageRef.current;
    if (name !== prev) navPush(() => { setActivePage(prev); setMinimized(false); });
    setActivePage(name);
    setMinimized(false);
    if (windowBodyRef.current && name) {
      windowBodyRef.current.scrollTop = 0;
    }
  };

  const simpleRef = useRef(simple);
  simpleRef.current = simple;
  const goSimple = (v) => {
    const cur = simpleRef.current;
    if (cur !== v) navPush(() => setSimple(cur));
    setSimple(v);
  };

  useEffect(() => {
    const go = (e) => showPage(e.detail);
    window.addEventListener('show-page', go);
    return () => window.removeEventListener('show-page', go);
  });

  if (simple) return <SimpleView onDesktop={() => goSimple(false)} />;

  return (
    <>
      <MenuBar showPage={showPage} onSimple={() => goSimple(true)} />
      <div className="desktop">
        <div className="desktop-widgets-wrapper">
          {!isPhone && <DesktopWidgets />}
        </div>
      </div>
      {isPhone && <MobileHome showPage={showPage} onSimple={() => goSimple(true)} />}
      <Stickers />
      <DesktopIcons activePage={activePage} showPage={showPage} />
      <Window
        activePage={activePage}
        showPage={showPage}
        title={pageTitles[activePage] || (activePage?.startsWith('case-') && caseStudies[activePage.slice(5)] ? `${caseStudies[activePage.slice(5)].title} · case study` : activePage)}
        windowBodyRef={windowBodyRef}
        minimized={minimized}
        setMinimized={setMinimized}
      />
      <Dock activePage={activePage} showPage={showPage} />
      {hack && <HackIntro onDone={() => { setHack(false); setMinimized(false); }} />}
      {launch !== null && <Launcher initial={launch} onClose={() => setLaunch(null)} />}
      {term && <Terminal onClose={() => setTerm(false)} showPage={showPage} />}
      {touring && (
        <Tour
          onClose={() => { setTouring(false); setMinimized(false); }}
          onFinish={() => { setTouring(false); showPage('projects'); }}
        />
      )}
    </>
  );
}
