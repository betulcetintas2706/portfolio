import { useEffect, useRef, useState } from 'react';
import { contact, personalInfo } from '../data/portfolioData';
import { track } from '../lib/track';

// Phone contact page as an iMessage chat. Nothing is sent from the site:
// at the end it opens a ready email in Gmail, Outlook or the Mail app.
const STEPS = [
  { key: 'name', ask: "Hi! I'm Betül. What's your name?", placeholder: 'Your name' },
  { key: 'email', ask: (a) => `Nice to meet you, ${a.name.split(' ')[0]}! What's your email, so I can write back?`, placeholder: 'you@example.com', type: 'email', skip: 'Skip' },
  { key: 'message', ask: 'What are you working on, or what would you like to talk about?', placeholder: 'iMessage', chips: ['A Summer 2027 internship', 'Working together on a project', 'Just saying hi'] },
];

export default function ChatContact() {
  const [msgs, setMsgs] = useState([]); // { from: 'me' | 'you', text }
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [done, setDone] = useState(false);
  const endRef = useRef(null);

  const say = (text, after = 900) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { from: 'me', text }]); }, after);
  };

  useEffect(() => { say(STEPS[0].ask, 700); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, typing, done]);

  const answer = (raw) => {
    const st = STEPS[step];
    const text = raw.trim();
    if (!text && !st.skip) return;
    const value = text;
    setMsgs((m) => [...m, { from: 'you', text: text || 'Skip' }]);
    setInput('');
    const next = { ...answers, [st.key]: value };
    setAnswers(next);
    if (step + 1 < STEPS.length) {
      const ns = STEPS[step + 1];
      setStep(step + 1);
      say(typeof ns.ask === 'function' ? ns.ask(next) : ns.ask);
    } else {
      setStep(STEPS.length);
      track('contact/chat-done');
      say('Love that. Pick how to send it and I will get back to you soon.', 1000);
      setTimeout(() => setDone(true), 1100);
    }
  };

  const subject = answers.message ? `${answers.message.slice(0, 60)}` : 'Hello from your portfolio';
  const body = `${answers.message || ''}\n\nFrom: ${answers.name || ''}${answers.email ? ` (${answers.email})` : ''}`;
  const enc = encodeURIComponent;
  const links = [
    { label: 'Gmail', href: `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(contact.email)}&su=${enc(subject)}&body=${enc(body)}` },
    { label: 'Outlook', href: `https://outlook.office.com/mail/deeplink/compose?to=${enc(contact.email)}&subject=${enc(subject)}&body=${enc(body)}` },
    { label: 'Mail app', href: `mailto:${contact.email}?subject=${enc(subject)}&body=${enc(body)}` },
  ];
  const st = STEPS[step];

  return (
    <div className="chat">
      <div className="chat-head">
        <img src={personalInfo.photo} alt="" />
        <b>{personalInfo.name}</b>
        <small>Open to Summer 2027</small>
      </div>

      <div className="chat-body">
        <div className="chat-day">Today</div>
        {msgs.map((m, i) => (
          <div key={i} className={`chat-msg ${m.from}`}><span>{m.text}</span></div>
        ))}
        {typing && <div className="chat-msg me"><span className="chat-typing"><i /><i /><i /></span></div>}
        {done && (
          <div className="chat-send">
            {links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" onClick={() => track(`contact/chat-${l.label}`)}>{l.label}</a>)}
            <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        )}
        {done && <div className="chat-delivered">Or email me directly: {contact.email}</div>}
        <div ref={endRef} />
      </div>

      {st && !typing && msgs.length > 0 && st.chips && (
        <div className="chat-chips">{st.chips.map((c) => <button key={c} onClick={() => answer(c)}>{c}</button>)}</div>
      )}
      <form className="chat-bar" onSubmit={(e) => { e.preventDefault(); answer(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} disabled={!st || typing}
          placeholder={st ? st.placeholder : 'Sent'} type={st?.type || 'text'} enterKeyHint="send" aria-label="Your reply" />
        {st?.skip && !input && !typing && <button type="button" className="chat-skip" onClick={() => answer('')}>{st.skip}</button>}
        <button type="submit" className="chat-go" disabled={!st || typing || !input.trim()} aria-label="Send">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </form>
    </div>
  );
}
