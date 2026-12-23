import { useEffect, useRef, useState } from 'react';
import { projects, skills, personalInfo, experiences } from '../data/portfolioData';
import { Icon as ProjectIcon, name as projName } from './pages/ProjectsPage';
import { actions } from '../lib/actions';
import { track } from '../lib/track';

// iPhone style search (Spotlight) for the phone view: projects, pages, skills, experience and apps.
const PAGES = [
  { label: 'About', img: './icons/About.png', go: () => actions.page('about'), words: 'about me story education uoft' },
  { label: 'Experience', img: './icons/Experience.png', go: () => actions.page('experience'), words: 'experience work internships jobs' },
  { label: 'Projects', img: './icons/Projects.png', go: () => actions.page('projects'), words: 'projects work portfolio' },
  { label: 'Skills', img: './icons/Skills.png', go: () => actions.page('skills'), words: 'skills tools languages tech stack' },
  { label: 'Awards', img: './icons/Awards.png', go: () => actions.page('awards'), words: 'awards hackathons wins scholarships' },
  { label: 'Contact', img: './icons/Contact.png', go: () => actions.page('contact'), words: 'contact email message hire linkedin' },
  { label: 'Résumé', tile: 'CV', go: () => actions.resume(), words: 'resume cv pdf' },
];
const APPS = [
  { label: 'Gallery', img: './fun/Gallery.png', go: () => window.dispatchEvent(new CustomEvent('open-extra', { detail: 'gallery' })), words: 'gallery photos cats places' },
  { label: 'Music', img: './fun/Music.png', go: () => window.dispatchEvent(new CustomEvent('open-extra', { detail: 'music' })), words: 'music songs playlist' },
  { label: 'Movies', img: './fun/Movies.png', go: () => window.dispatchEvent(new CustomEvent('open-extra', { detail: 'movies' })), words: 'movies films' },
  { label: 'Gold Miner', img: './fun/GoldMiner.png', go: () => actions.play('goldminer'), words: 'gold miner game play fpga' },
  { label: 'Comfy Cakes', img: './fun/ComfyCakes.png', go: () => actions.play('cakes'), words: 'comfy cakes game play fpga' },
  { label: 'Terminal', tile: '>_', go: () => actions.terminal(), words: 'terminal command line' },
];
const SKILLS = [
  ...skills.languages.map((l) => l.name),
  ...skills.categories.flatMap((c) => c.chips || []),
].filter((v, i, a) => a.indexOf(v) === i);
const SUGGEST = ['Meducine', 'NanoTrade', '49th', 'Kavodax Agentic Payments'];

const Tile = ({ it }) => (it.img ? <img src={it.img} alt="" /> : <span className="sp-tile">{it.tile}</span>);

export default function Spotlight({ onClose, initial = '' }) {
  const [q, setQ] = useState(initial);
  const inputRef = useRef(null);
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 50); }, []);
  const t = q.trim().toLowerCase();
  const has = (s) => s.toLowerCase().includes(t);

  const go = (fn, what) => { track(`search/open/${what}`); onClose(); setTimeout(fn, 60); };
  const proj = t ? projects.filter((p) => has([p.title, p.desc, ...(p.tags || []), ...(p.cats || []), p.award || ''].join(' '))) : projects.filter((p) => SUGGEST.includes(p.title));
  const pages = t ? PAGES.filter((p) => has(`${p.label} ${p.words}`)) : PAGES.slice(0, 4);
  const apps = t ? APPS.filter((a) => has(`${a.label} ${a.words}`)) : [];
  const sk = t ? SKILLS.filter((s) => has(s)).slice(0, 12) : [];
  const xp = t ? experiences.filter((e) => has(`${e.role} ${e.company} ${(e.tags || []).join(' ')}`)).slice(0, 5) : [];
  const nothing = t && !proj.length && !pages.length && !apps.length && !sk.length && !xp.length;

  return (
    <div className="sp" role="dialog" aria-label="Search">
      <div className="sp-bar">
        <label className="sp-input">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, skills, pages" aria-label="Search" enterKeyHint="search" />
          {q && <button className="sp-clear" onClick={() => setQ('')} aria-label="Clear">×</button>}
        </label>
        <button className="sp-cancel" onClick={onClose}>Cancel</button>
      </div>

      <div className="sp-body">
        {!t && <h4>Suggestions</h4>}
        {!t && (
          <div className="sp-apps">
            {[...proj, { title: '__cv' }].map((p) => p.title === '__cv'
              ? <button key="cv" className="sp-app" onClick={() => go(actions.resume, 'resume')}><span className="sp-ic"><span className="sp-tile">CV</span></span><span>Résumé</span></button>
              : <button key={p.title} className="sp-app" onClick={() => go(() => actions.project(p.title), p.title)}><span className="sp-ic"><ProjectIcon p={p} /></span><span>{projName(p.title)}</span></button>)}
          </div>
        )}

        {t && proj.length > 0 && <h4>Projects</h4>}
        {t && proj.length > 0 && (
          <div className="sp-list">
            {proj.map((p) => (
              <button key={p.title} className="sp-row" onClick={() => go(() => actions.project(p.title), p.title)}>
                <span className="sp-ic"><ProjectIcon p={p} /></span>
                <span className="sp-row-text"><b>{projName(p.title)}</b><small>{(p.tags || []).slice(0, 3).join(' · ')}</small></span>
              </button>
            ))}
          </div>
        )}

        {pages.length > 0 && <h4>{t ? 'Pages' : 'Go to'}</h4>}
        {pages.length > 0 && (
          <div className="sp-list">
            {pages.map((p) => (
              <button key={p.label} className="sp-row" onClick={() => go(p.go, p.label)}>
                <span className="sp-ic"><Tile it={p} /></span>
                <span className="sp-row-text"><b>{p.label}</b></span>
              </button>
            ))}
          </div>
        )}

        {xp.length > 0 && <h4>Experience</h4>}
        {xp.length > 0 && (
          <div className="sp-list">
            {xp.map((e) => (
              <button key={e.role + e.company} className="sp-row" onClick={() => go(() => actions.page('experience'), 'experience')}>
                <span className="sp-ic"><img src="./icons/Experience.png" alt="" /></span>
                <span className="sp-row-text"><b>{e.role}</b><small>{e.company.split(' · ')[0]} · {e.date}</small></span>
              </button>
            ))}
          </div>
        )}

        {sk.length > 0 && <h4>Skills</h4>}
        {sk.length > 0 && (
          <div className="sp-chips">{sk.map((s) => <button key={s} onClick={() => go(() => actions.page('skills'), `skill-${s}`)}>{s}</button>)}</div>
        )}

        {apps.length > 0 && <h4>Apps</h4>}
        {apps.length > 0 && (
          <div className="sp-list">
            {apps.map((a) => (
              <button key={a.label} className="sp-row" onClick={() => go(a.go, a.label)}>
                <span className="sp-ic"><Tile it={a} /></span>
                <span className="sp-row-text"><b>{a.label}</b></span>
              </button>
            ))}
          </div>
        )}

        {nothing && <p className="sp-none">No results for "{q}". Try "AI", "Verilog" or "iOS".</p>}
        {!t && <p className="sp-foot">{personalInfo.name}'s phone · {projects.length} projects · {SKILLS.length} skills</p>}
      </div>
    </div>
  );
}
