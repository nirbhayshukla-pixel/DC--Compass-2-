// Everything lives in this browser's localStorage. Demo only: no server, no real security.
import { SAMPLE_SCHOOLS } from './data/schools'
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d } catch { return d } }
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

export const ADMIN = { email: 'admin@compass.demo', pass: 'admin123' }
export const DEMO_PARENT = { email: 'parent@compass.demo', pass: 'parent123' }

export const getSession = () => get('dc_session', null)
export const setSession = s => (s ? set('dc_session', s) : localStorage.removeItem('dc_session'))

export function registerParent(email, pass, label) {
  const users = get('dc_users', [])
  if (users.find(u => u.email === email) || email === ADMIN.email) return 'An account with this email already exists.'
  users.push({ email, pass, label }); set('dc_users', users); return null
}
export function loginParent(email, pass) {
  if (email === DEMO_PARENT.email && pass === DEMO_PARENT.pass) return { role: 'parent', email, label: 'Demo family' }
  const u = get('dc_users', []).find(u => u.email === email && u.pass === pass)
  return u ? { role: 'parent', email, label: u.label || email } : null
}
export const loginAdmin = (email, pass) => (email === ADMIN.email && pass === ADMIN.pass ? { role: 'admin', email, label: 'Admin' } : null)

// One shared answer set per family account (both parents answer together).
export const getFamily = email => get('dc_family_' + email, { consent: false, answers: {}, step: 0, done: false })
export const saveFamily = (email, f) => set('dc_family_' + email, f)

export const getSchools = () => {
  const saved = get('dc_schools', null)
  if (!saved) return SAMPLE_SCHOOLS
  const legacyDemoIds = ['s1','s2','s3','s4','s5','s6','s7']
  if (Array.isArray(saved) && saved.length === 7 && saved.every(s => s.demo === true && legacyDemoIds.includes(s.id))) {
    set('dc_schools', SAMPLE_SCHOOLS)
    return SAMPLE_SCHOOLS
  }
  return saved
}
export const saveSchools = s => set('dc_schools', s)
export const resetSchools = () => localStorage.removeItem('dc_schools')

const parentKey = (email, suffix) => 'dc_parent_' + encodeURIComponent(email || 'guest') + '_' + suffix
export const getShortlist = email => get(parentKey(email, 'shortlist'), [])
export const saveShortlist = (email, ids) => set(parentKey(email, 'shortlist'), [...new Set(ids)])
export const getVisitNotes = email => get(parentKey(email, 'visit_notes'), {})
export const saveVisitNote = (email, schoolId, note) => { const notes = getVisitNotes(email); const next = { ...notes, [schoolId]: note }; set(parentKey(email, 'visit_notes'), next); return next }
