import { useEffect, useState } from 'react';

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

export default function Greeting() {
  const [i, setI] = useState(0);
  const [n, setN] = useState([...HELLOS[0].w].length); // starts fully typed, so a refresh shows "Hi" right away
  const [del, setDel] = useState(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const len = [...HELLOS[i].w].length;
    let t;
    if (reduce) {
      t = setTimeout(() => { const j = (i + 1) % HELLOS.length; setI(j); setN([...HELLOS[j].w].length); }, 2400);
    } else if (!del && n < len) t = setTimeout(() => setN(n + 1), 120);
    else if (!del) t = setTimeout(() => setDel(true), i === 0 ? 2800 : 1700);
    else if (n > 0) t = setTimeout(() => setN(n - 1), 70);
    else t = setTimeout(() => { setDel(false); setI((i + 1) % HELLOS.length); }, 300);
    return () => clearTimeout(t);
  }, [i, n, del, reduce]);

  const h = HELLOS[i];
  const typing = !reduce && (del || n < [...h.w].length);
  return (
    <span className="hello" aria-label="Hi">
      <span className="hello-word" lang={h.lang} aria-hidden="true">{[...h.w].slice(0, n).join('')}</span>
      <span className={'hello-caret' + (typing ? ' solid' : '')} aria-hidden="true" />
    </span>
  );
}
