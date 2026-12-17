import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { personalInfo } from '../../data/portfolioData';
// "Hi" types itself out in different languages: English, Turkish, Arabic, French and more.
const HELLOS = [
  { w: 'Hi', lang: 'en' },
  { w: 'Merhaba', lang: 'tr' },
  { w: 'مرحبا', lang: 'ar' },
  { w: 'Bonjour', lang: 'fr' },
  { w: 'Hola', lang: 'es' },
  { w: 'Ciao', lang: 'it' },
  { w: 'こんにちは', lang: 'ja' },
  { w: '안녕', lang: 'ko' },
];

function Greeting() {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(null);
  const [w, setW] = useState(null);
  const [ready, setReady] = useState(false);
  const ghost = useRef(null);

  // Measure the current word so the slot width changes smoothly
  useLayoutEffect(() => {
    if (ghost.current) setW(Math.ceil(ghost.current.getBoundingClientRect().width) + 6);
  }, [i]);

  useEffect(() => {
    const r = requestAnimationFrame(() => setReady(true));
    const onResize = () => ghost.current && setW(Math.ceil(ghost.current.getBoundingClientRect().width) + 6);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    return () => { cancelAnimationFrame(r); window.removeEventListener('resize', onResize); };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setPrev(i);
      setI((i + 1) % HELLOS.length);
    }, i === 0 ? 3200 : 2200);
    return () => clearTimeout(t);
  }, [i]);

  const h = HELLOS[i];
  return (
    <span className={'hello' + (ready ? ' ready' : '')} style={w ? { width: w } : undefined} aria-label="Hi">
      <span className="hello-ghost" ref={ghost} lang={h.lang} aria-hidden="true">{h.w}</span>
      {prev !== null && prev !== i && (
        <span key={`out-${prev}-${i}`} className="hello-word out" lang={HELLOS[prev].lang} aria-hidden="true">{HELLOS[prev].w}</span>
      )}
      <span key={`in-${i}`} className={'hello-word' + (prev !== null ? ' in' : '')} lang={h.lang} aria-hidden="true">{h.w}</span>
    </span>
  );
}
import { UserIcon, BriefcaseIcon, CodeIcon, LayersIcon, PhoneIcon, StarIcon, TrophyIcon } from '../Icons';

const navCards = [
  { page: 'projects', img: 'Projects', Icon: CodeIcon, title: 'Featured Work', desc: 'Meducine, NanoTrade, 49th, IRIS and more' },
  { page: 'experience', img: 'Experience', Icon: BriefcaseIcon, title: 'Experience', desc: "Where I've worked & built" },
  { page: 'awards', img: 'Awards', Icon: TrophyIcon, title: 'Awards', desc: '5 hackathon awards and scholarships' },
  { page: 'about', img: 'About', Icon: UserIcon, title: 'About Me', desc: 'Background, education & focus areas' },
  { page: 'skills', img: 'Skills', Icon: LayersIcon, title: 'Skills & Tools', desc: 'My technical toolkit' },
  { page: 'contact', img: 'Contact', Icon: PhoneIcon, title: 'Contact', desc: "Let's work together" },
];

const K = (t) => <span className="tk-k">{t}</span>;
const S = (t) => <span className="tk-s">{t}</span>;
const N = (t) => <span className="tk-n">{t}</span>;
const C = (t) => <span className="tk-c">{t}</span>;
const F = (t) => <span className="tk-f">{t}</span>;
const CODE = [
  <>{K('class')} {F('Betul')}(Engineer):</>,
  <>{'    '}focus   = [{S('"AI agents"')}, {S('"ASIC / FPGA"')}, {S('"iOS"')}]</>,
  <>{'    '}shipped = [{S('"Meducine"')}, {S('"NanoTrade"')}, {S('"IRIS"')}, {S('"49th"')}]</>,
  <>{'    '}roles   = {N('10')}  {C('# fintech, health tech, data, startups')}</>,
  <>{'    '}awards  = {N('5')}   {C('# incl. 1st @ Harvard HSIL 2026')}</>,
  <>{'    '}open_to = {S('"Summer 2027 internships"')}</>,
];

export default function WelcomePage({ showPage, simple }) {
  return (
    <div className="page active welcome-page">
      {!simple && (
        <div className="welcome-top-btns">
          <button className="skip-simple skip-big" onClick={() => window.dispatchEvent(new Event('go-simple'))}>
            In a hurry? Skip to simple view →
          </button>
          <button className="skip-simple tour-start" onClick={() => window.dispatchEvent(new Event('start-tour'))}>
            New here? Take a quick tour
          </button>
        </div>
      )}
      <div className="framed-photo hero-framed"><img src={personalInfo.photo} alt={`${personalInfo.name} ${personalInfo.lastName}`} /><img className="frame-overlay" src="./frame.png" alt="" /></div>

      <div>
        <div className="hero-title"><Greeting />, I'm <span>{personalInfo.name}</span>.</div>
      </div>

      <div className="hero-tagline">{personalInfo.headline}</div>

      <div className="hero-chips">
        <span>Software &amp; Hardware Engineer</span><i>·</i><span>5x Hackathon Winner</span><i>·</i><span>CompE @ UofT</span>
      </div>

      <div className="cta-row cta-hero">
        <button className="cta-btn cta-glow" onClick={() => showPage('projects')}>View Featured Work</button>
        <a className="cta-btn cta-glow" href={personalInfo.resume} target="_blank" rel="noreferrer">View Résumé</a>
        <button className="cta-btn outline cta-glow" onClick={() => showPage('contact')}>Contact Me</button>
      </div>

      <div className="code-card" aria-label="Current status">
        <div className="code-head">
          <span className="code-dots"><i /><i /><i /></span>
          <span className="code-file">status.py</span>
          <span className="code-live"><b />live</span>
        </div>
        <pre className="code-body">{CODE.map((ln, i) => (
          <div key={i} className="code-line"><span className="ln">{i + 1}</span><span>{ln}</span></div>
        ))}<div className="code-line"><span className="ln">{CODE.length + 1}</span><span className="caret">▍</span></div></pre>
      </div>

      <div className="nav-cards">
        {navCards.map(({ page, img, title, desc }) => (
          <div key={page} className="nav-card" onClick={() => showPage(page)}>
            <div className="nav-card-icon has-img"><img src={`./icons/${img}.png`} alt="" /></div>
            <div className="nav-card-text">
              <div className="nav-card-title">{title}</div>
              <div className="nav-card-desc">{desc}</div>
            </div>
            <button className="nav-card-btn img-btn" aria-label={`Open ${title}`}><img src="./open-btn.png" alt="Open" /></button>
          </div>
        ))}
      </div>

      {!simple && <div className="tip-bar"><span>• TIP</span> Click the ★ in the menu bar a few times for a surprise</div>}
    </div>
  );
}
