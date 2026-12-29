import type { Session } from './types'

const KEYS = { sessions: 'mindmetric.sessions.v1', active: 'mindmetric.active.v1', theme: 'mindmetric.theme.v1' }
function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback } catch { return fallback }
}
export function getSessions(): Session[] { return read(KEYS.sessions, []) }
export function saveCompleted(session: Session) {
  const history = getSessions().filter((item) => item.id !== session.id)
  localStorage.setItem(KEYS.sessions, JSON.stringify([session, ...history].slice(0, 100)))
  localStorage.removeItem(KEYS.active)
}
export function getActiveSession(): Session | null { return read<Session | null>(KEYS.active, null) }
export function saveActiveSession(session: Session) { localStorage.setItem(KEYS.active, JSON.stringify(session)) }
export function clearAllData() { localStorage.removeItem(KEYS.sessions); localStorage.removeItem(KEYS.active) }
export function getTheme(): 'light' | 'dark' { return read(KEYS.theme, 'light') }
export function saveTheme(theme: 'light' | 'dark') { localStorage.setItem(KEYS.theme, JSON.stringify(theme)) }
