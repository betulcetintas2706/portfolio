import { useEffect, useRef, useState } from 'react';
import Extras from './Extras';
import { personalInfo } from '../data/portfolioData';
import AboutPage from './pages/AboutPage';
import ExperiencePage from './pages/ExperiencePage';
import ProjectsPage from './pages/ProjectsPage';
import AwardsPage from './pages/AwardsPage';
import SkillsPage from './pages/SkillsPage';
import ContactPage from './pages/ContactPage';

const sections = [
  { id: 'projects', label: 'Projects', C: ProjectsPage },
  { id: 'experience', label: 'Experience', C: ExperiencePage },
  { id: 'awards', label: 'Awards', C: AwardsPage },
  { id: 'about', label: 'About', C: AboutPage },
  { id: 'skills', label: 'Skills', C: SkillsPage },
  { id: 'contact', label: 'Contact', C: ContactPage },
];

export default function SimpleView({ onDesktop }) {
  const viewRef = useRef(null);
  const linksRef = useRef(null);
  const [active, setActive] = useState('top');
  const [showTop, setShowTop] = useState(false);

  const go = (id) => {
    const el = document.getElementById(`s-${id}`);
    const v = viewRef.current;
    if (!el || !v) return;
    const nav = v.querySelector('.simple-nav');
    v.scrollTo({ top: el.offsetTop - (nav ? nav.offsetHeight : 0) - 8, behavior: 'smooth' });
  };

  // highlight the section you are reading in the menu
  useEffect(() => {
    const v = viewRef.current;
    if (!v) return undefined;
    const onScroll = () => {
      const nav = v.querySelector('.simple-nav');
      const y = v.scrollTop + (nav ? nav.offsetHeight : 0) + 40;
      let cur = 'top';
      sections.forEach((sec) => { const el = document.getElementById(`s-${sec.id}`); if (el && el.offsetTop <= y) cur = sec.id; });
      setActive(cur);
      setShowTop(v.scrollTop > 600);
    };
    v.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => v.removeEventListener('scroll', onScroll);
  }, []);

  // keep the active menu item visible
  useEffect(() => {
    const b = linksRef.current?.querySelector(`[data-id="${active}"]`);
    if (b && linksRef.current) {
      const box = linksRef.current;
      box.scrollTo({ left: b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    }
  }, [active]);

  return (
    <div className="simple-view" ref={viewRef}>
      <Extras windowsOnly />
      <nav className="simple-nav">
        <span className="simple-brand" onClick={() => go('top')}>Betül Cetintas</span>
        <div className="simple-links" ref={linksRef}>
          {sections.map((s) => <button key={s.id} data-id={s.id} className={active === s.id ? 'on' : ''} onClick={() => go(s.id)}>{s.label}</button>)}
          <a href={personalInfo.resume} target="_blank" rel="noreferrer">Résumé</a>
        </div>
        <button className="simple-desktop-btn" onClick={onDesktop}>Desktop view</button>
      </nav>

      <main className="simple-main">
        <section id="s-top" className="simple-hero">
          <div className="framed-photo simple-framed"><img src={personalInfo.photo} alt={`${personalInfo.name} ${personalInfo.lastName}`} /><img className="frame-overlay" src="./frame.png" alt="" /></div>
          <div>
            <h1>Hi, I'm <span>{personalInfo.name}</span>.</h1>
            <p className="simple-tag">{personalInfo.headline}</p>
            <ul className="status-list">
              {personalInfo.status.map((line) => (
                <li key={line}><span className="status-check">✓</span>{line}</li>
              ))}
            </ul>
            <div className="simple-hero-links">
              <a href={personalInfo.resume} target="_blank" rel="noreferrer" data-goatcounter-click="resume/view">View résumé</a>
              <a href={personalInfo.resume} download="Betul_Cetintas_Resume.pdf" className="dl" data-goatcounter-click="resume/download">Download résumé ↓</a>
              <a href={personalInfo.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={personalInfo.devpost} target="_blank" rel="noreferrer">Devpost</a>
              <a href="https://www.linkedin.com/in/betul-cetintas/" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
        </section>

        {sections.map(({ id, C }) => (
          <section key={id} id={`s-${id}`} className="simple-section">
            <C showPage={go} simple />
          </section>
        ))}

        <button className={`simple-totop${showTop ? ' show' : ''}`} onClick={() => viewRef.current?.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>

        <footer className="simple-footer">
          Want the fun version? <button onClick={onDesktop}>Open desktop view</button>
        </footer>
      </main>
    </div>
  );
}
