export type Theme = { id: string; name: string; bg: string; ink: string; btn: string; btnInk: string };

export const THEMES: Theme[] = [
  { id: 'clean', name: 'Clean', bg: '#ffffff', ink: '#141413', btn: '#141413', btnInk: '#ffffff' },
  { id: 'midnight', name: 'Midnight', bg: '#0f1020', ink: '#f2f2f7', btn: '#262842', btnInk: '#ffffff' },
  { id: 'sunset', name: 'Sunset', bg: 'linear-gradient(165deg,#ff8a4c,#ff3d6e 60%,#c2185b)', ink: '#ffffff', btn: 'rgba(255,255,255,.94)', btnInk: '#3a0f1e' },
  { id: 'mint', name: 'Mint', bg: '#d6f3e4', ink: '#0d3b2a', btn: '#0d3b2a', btnInk: '#d6f3e4' },
  { id: 'signal', name: 'Signal', bg: '#ffe600', ink: '#141413', btn: '#141413', btnInk: '#ffe600' },
  { id: 'ocean', name: 'Ocean', bg: 'linear-gradient(180deg,#0b3d91,#0a86c4)', ink: '#ffffff', btn: '#ffffff', btnInk: '#0b3d91' },
];

export const SHAPES: Record<string, string> = { round: '14px', pill: '999px', square: '2px' };

export function getTheme(id: string | null | undefined): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

// Usernames that would clash with the app's own pages.
export const RESERVED = new Set(['login', 'signup', 'dashboard', 'auth', 'go', 'api', 'admin', 'settings', 'about', 'pricing', 'help', 'terms', 'privacy']);

export function normalizeUrl(raw: string): string | null {
  const u = raw.trim();
  if (!u) return null;
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null; // block javascript: and other schemes
  if (u.includes('@') && !u.includes('/')) return 'mailto:' + u;
  return 'https://' + u;
}

export function initials(name: string): string {
  return (name.trim().split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2) || '?').toUpperCase();
}
