import { useState } from 'react'
import { Link } from 'react-router-dom'
export const Logo = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <rect x="1" y="1" width="38" height="38" rx="13" fill="#123f38" />
    <circle cx="20" cy="20" r="12" fill="none" stroke="#ffffff55" strokeWidth="1" />
    <path d="M20 6l5 14-5 14-5-14z" fill="#eab85b" />
    <path d="M20 34l-5-14h10z" fill="#fff" opacity=".9" />
    <circle cx="20" cy="20" r="2" fill="#123f38" />
  </svg>
)
export function Topbar({ session, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return (
    <header className="top top-v2"><div className="wrap">
      <Link to="/" className="brand"><Logo /><span><b>School Navigator</b><small>by Dream Catalyzer</small></span></Link>
      <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(open => !open)}><span /><span /><span /></button>
      <nav id="primary-navigation" className={`top-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
        <Link to="/boards" onClick={closeMenu}>Boards & curricula</Link>
        <Link to="/#school-directory" onClick={closeMenu}>School discovery</Link>
      </nav>
      <span className="top-location">PILOT · PUNE + PCMC</span>
      <span className="spacer" />
      {session && <Link onClick={closeMenu} className="top-workspace" to={session.role === 'admin' ? '/admin' : '/app'}>{session.role === 'admin' ? 'Data workspace' : 'My workspace'} <span>↗</span></Link>}
      {session && <span className="small muted top-user">{session.role === 'admin' ? 'School data team' : session.label}</span>}
      {session && <button className="btn ghost sm" onClick={() => { closeMenu(); onLogout() }}>Sign out</button>}
      {!session && <Link to="/login" onClick={closeMenu} className="top-cta">Get started <span>→</span></Link>}
    </div></header>
  )
}
const COLORS = ['#123f38', '#eab85b', '#4d897b', '#c9742e', '#8bb4a6', '#8a6d3b', '#b9cfc8']
export const PALETTE = COLORS
export function Donut({ data, size = 190 }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1
  const R = 15.9155; let off = 25
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" role="img" aria-label="Your priority allocation">
      <circle cx="21" cy="21" r={R} fill="none" stroke="#ece6d8" strokeWidth="6" />
      {data.map((d, i) => { const len = (d.value / total) * 100; const el = (
        <circle key={i} cx="21" cy="21" r={R} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="6" strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={off} />
      ); off -= len; return el })}
    </svg>
  )
}
export function Ring({ value, size = 76 }) {
  const R = 15.9155, v = value ?? 0
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 42 42" width={size} height={size}>
        <circle cx="21" cy="21" r={R} fill="none" stroke="#ece6d8" strokeWidth="4" />
        {value != null && <circle cx="21" cy="21" r={R} fill="none" stroke="#17695f" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${v} ${100 - v}`} strokeDashoffset="25" />}
      </svg>
      <b>{value != null ? value : '–'}</b>
    </div>
  )
}
