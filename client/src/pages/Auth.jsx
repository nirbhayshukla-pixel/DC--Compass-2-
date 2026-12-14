import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ADMIN, DEMO_PARENT, loginParent, loginAdmin, registerParent } from '../store'

export default function Auth({ role, onLogin }) {
  const admin = role === 'admin'
  const [mode, setMode] = useState('in')
  const [f, setF] = useState({ email: '', pass: '', label: '' })
  const [err, setErr] = useState('')
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const demo = admin ? ADMIN : DEMO_PARENT

  function submit(e) {
    e.preventDefault(); setErr('')
    const email = f.email.trim().toLowerCase()
    if (!email || !f.pass) return setErr('Please enter your email and password.')
    if (!admin && mode === 'up') {
      if (f.pass.length < 8) return setErr('Use at least 8 characters for the password.')
      const m = registerParent(email, f.pass, f.label.trim())
      if (m) return setErr(m)
    }
    const s = admin ? loginAdmin(email, f.pass) : loginParent(email, f.pass)
    s ? onLogin(s) : setErr('Email or password is not right.')
  }

  const fillDemo = () => { setMode('in'); setF({ ...f, email: demo.email, pass: demo.pass }); setErr('') }

  return (
    <div className="auth-page wrap">
      <section className="auth-aside">
        <span className="eyebrow">DREAM CATALYZER · SCHOOL NAVIGATOR</span>
        <h1>{admin ? 'Keep school information clear and current.' : 'A more considered school search starts here.'}</h1>
        <p>{admin ? 'Maintain campus details, admission information and the evidence behind each listing.' : 'Bring your family’s priorities together and turn a big decision into a series of clearer next steps.'}</p>
        <div className="auth-aside-foot"><span>✳</span><div><b>Pune + PCMC pilot</b><small>Built around the local school search</small></div></div>
      </section>
      <section className="auth-panel">
        <span className={'pill ' + (admin ? 'n' : 'g')}>{admin ? 'School data team' : 'Parent workspace'}</span>
        <h2>{admin ? 'Team sign in' : mode === 'in' ? 'Welcome back' : 'Create your family account'}</h2>
        <p className="muted small">{admin ? 'Sign in to manage the sample school directory.' : 'One shared space for your family’s school search.'}</p>
        {!admin && <div className="tabs"><button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => { setMode('in'); setErr('') }}>Sign in</button><button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => { setMode('up'); setErr('') }}>Create account</button></div>}
        <form onSubmit={submit}>
          {!admin && mode === 'up' && <div className="field"><label className="f" htmlFor="family-label">Family name <span className="muted">(optional)</span></label><input id="family-label" type="text" placeholder="e.g. Priya & Rahul" value={f.label} onChange={set('label')} /></div>}
          <div className="field"><label className="f" htmlFor="login-email">Email address</label><input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set('email')} required /></div>
          <div className="field"><label className="f" htmlFor="login-password">Password</label><input id="login-password" type="password" autoComplete={mode === 'up' ? 'new-password' : 'current-password'} placeholder="Enter your password" value={f.pass} onChange={set('pass')} required /></div>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn auth-submit">{mode === 'up' && !admin ? 'Create family account' : 'Sign in'} <span>→</span></button>
        </form>
        <div className="demo-access">
          <div><b>Want to explore the demo?</b><small>Use the pre-filled sample account. Demo data stays in this browser.</small></div>
          <button type="button" className="btn ghost sm" onClick={fillDemo}>Use demo account</button>
        </div>
        <p className="auth-switch">{admin ? <Link to="/login">← Parent sign in</Link> : <Link to="/admin/login">School data team sign in →</Link>}</p>
        <p className="auth-disclaimer">Demonstration environment only. Accounts and passwords are stored locally in this browser and are not suitable for real family or school data.</p>
      </section>
    </div>
  )
}
