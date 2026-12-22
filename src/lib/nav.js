// Browser back button support. Every screen change pushes one history step
// with a function that undoes it. Pressing back runs the latest undo, so people
// go back to the screen they had open before, one step at a time.
const stack = [];
const sid = Math.random().toString(36).slice(2);
let restoring = false;

if (typeof window !== 'undefined') {
  try { window.history.replaceState({ nav: 0, sid }, ''); } catch { /* ignore */ }
  window.addEventListener('popstate', (e) => {
    const st = e.state || {};
    if (st.sid !== sid) {
      // an old step from before a refresh: keep going back past it
      if (st.nav > 0) window.history.back();
      return;
    }
    const target = st.nav || 0;
    restoring = true;
    try {
      while (stack.length > target) {
        const undo = stack.pop();
        try { undo(); } catch { /* ignore */ }
      }
    } finally { restoring = false; }
  });
}

export function navPush(undo) {
  if (restoring || typeof window === 'undefined') return;
  stack.push(undo);
  try { window.history.pushState({ nav: stack.length, sid }, ''); } catch { /* ignore */ }
}

export const isRestoring = () => restoring;
