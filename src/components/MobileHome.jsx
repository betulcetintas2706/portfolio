import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { personalInfo, contact } from '../data/portfolioData';
import WeatherWidget from './widgets/WeatherWidget';
import CalendarWidget from './widgets/CalendarWidget';
import MediaWidget from './widgets/MediaWidget';
import { track } from '../lib/track';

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

export default function MobileHome({ showPage, onSimple }) {
  const [time, setTime] = useState('');
  const [page, setPage] = useState(0);
  const pagesRef = useRef(null);

  useEffect(() => {
    const u = () => setTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, ''));
    u(); const id = setInterval(u, 10000); return () => clearInterval(id);
  }, []);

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
    if (p !== page) { setPage(p); track(`mobile/screen-${p + 1}`); }
  };
  const goTo = (p) => {
    const el = pagesRef.current;
    if (el) el.scrollTo({ left: p * el.clientWidth, behavior: 'smooth' });
  };

  const App = ({ app, label = true }) => (
    <button className="m-app" onClick={() => open(app)} aria-label={app.label}>
      <span className="m-icon"><Tile app={app} /></span>
      {label && <span className="m-label">{app.label}</span>}
    </button>
  );

  return (
    <div className="mobile-home">
      <div className="m-status">
        <span className="m-time">{time}</span>
        <span className="m-island" aria-hidden="true" />
        <span className="m-icons" aria-hidden="true">
          <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
          <svg viewBox="0 0 16 12"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C13.5 1.4 10.9.4 8 .4S2.5 1.4.5 3.4l1.2 1.3C3.4 3.1 5.6 2.2 8 2.2zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3C11.6 4.7 9.9 4 8 4s-3.6.7-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4zm0 3.6c-.5 0-1 .2-1.4.6L8 11.6l1.4-1.6c-.4-.4-.9-.6-1.4-.6z" /></svg>
          <span className="m-batt"><i /></span>
        </span>
      </div>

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
                <div className="m-hi">Hi, I'm <span>{personalInfo.name}</span>.</div>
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

            <div className="m-w m-w-4x2 m-photo">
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
            <div className="m-w m-w-2x2 m-photo"><img src="./rug.png" alt="" /></div>

            <button className="m-w m-w-4x2 m-feature" onClick={() => showPage('projects')}>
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
            <div className="m-w m-w-4x2 m-wrap m-media"><MediaWidget /></div>

            <App app={A.gallery} />
            <App app={A.movies} />
            <App app={A.goldminer} />
            <App app={A.cakes} />

            <div className="m-w m-w-4x2 m-photo"><img src="./lilies.png" alt="" /></div>

            <div className="m-w m-w-2x2 m-photo"><img src="./cats.jpg" alt="" /></div>
            <button className="m-w m-w-2x2 m-simplew" onClick={onSimple}>
              <img className="m-simplew-sticker" src="./stickers/turkish-coffee.png" alt="" />
              <b>Simple view</b>
              <span>All on one page →</span>
            </button>
          </div>
        </section>
      </div>

      <div className="m-dots" role="tablist" aria-label="Home screens">
        {[0, 1, 2].map((p) => (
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
