// Visitor stats (GoatCounter). Counts which pages and projects people open.
export function track(name) {
  try { window.goatcounter?.count?.({ path: name, title: name, event: true }); } catch { /* ignore */ }
}
