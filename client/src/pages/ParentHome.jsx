import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getFamily, saveFamily, getShortlist, getSchools, getVisitNotes } from '../store'
import { visibleQuestions, coverage, sampleAnswers } from '../logic'
import { MODULES } from '../data/meta'
import { useScrollReveal } from '../hooks/useScrollReveal'

export default function ParentHome({ session }) {
  useScrollReveal([])
  const nav = useNavigate()
  const [fam, setFam] = useState(getFamily(session.email))
  const [shortlist] = useState(() => getShortlist(session.email))
  const [visitNotes] = useState(() => getVisitNotes(session.email))
  const savedSchools = getSchools().filter(s => shortlist.includes(s.id))
  const cov = coverage(fam.answers)
  const total = visibleQuestions(fam.answers).length
  const count = Object.keys(fam.answers).length
  const upd = f => { setFam(f); saveFamily(session.email, f) }

  function consent() { upd({ ...fam, consent: true, consentAt: new Date().toISOString() }) }
  function sample() { upd({ ...fam, consent: true, answers: sampleAnswers(), done: true, step: 'review' }); nav('/app/report') }
  function reset() { if (confirm('Clear all answers for this account?')) upd({ consent: fam.consent, answers: {}, step: 0, done: false }) }

  if (!fam.consent) return (
    <div className="wrap consent-wrap">
      <div className="consent-card">
        <span className="eyebrow">BEFORE YOU BEGIN</span>
        <h1>Your family’s information deserves care.</h1>
        <p>School Navigator asks for a small set of details about your child and your family’s preferences to shape a school search. In this demonstration, information stays in this browser only and is not sent to a server.</p>
        <div className="consent-points"><div><b>Only what is useful</b><span>Several questions are optional, and you can skip anything you are not comfortable sharing.</span></div><div><b>Your family stays in control</b><span>You can review or clear your answers at any time.</span></div><div><b>No labels or grades</b><span>Observations help shape school-visit questions. They are not used to assess your child.</span></div></div>
        <p className="consent-legal">By continuing, you confirm that you are the parent or legal guardian and are authorised to provide this information for the demonstration.</p>
        <button className="btn" onClick={consent}>I understand. Continue <span>→</span></button>
      </div>
    </div>
  )

  return (
    <div className="wrap dashboard-wrap">
      <div className="dashboard-head"><div><span className="eyebrow">YOUR FAMILY WORKSPACE</span><h1>Welcome, {session.label}.</h1><p>One step at a time. Your answers save automatically as you go.</p></div><span className="dashboard-tag">PUNE + PCMC PILOT</span></div>
      <div className="dashboard-grid">
        <section className="dashboard-main">
          <article className="progress-card" data-reveal>
            <div className="progress-card-top"><div><span className="eyebrow">YOUR SCHOOL SEARCH</span><h2>{fam.done ? 'Your sample report is ready' : count ? 'Pick up where you left off' : 'Let’s get started'}</h2><p>{fam.done ? 'Revisit your answers or open your report.' : 'A guided set of questions helps organise the details that matter to your family.'}</p></div><div className="progress-number"><b>{cov.pct}%</b><small>complete</small></div></div>
            <div className="progress-track"><i style={{ width: cov.pct + '%' }} /></div>
            <div className="progress-meta"><span>{cov.answered} of {cov.eligible} eligible questions answered</span><span>About 15 minutes</span></div>
            <div className="progress-actions">{fam.done && <Link to="/app/report" className="btn ghost">Open report</Link>}<Link to="/app/questions" className="btn">{count ? 'Continue assessment' : 'Start assessment'} <span>→</span></Link></div>
          </article>
          <article className="module-card" data-reveal><div className="module-heading"><div><span className="eyebrow">THE JOURNEY</span><h2>What we’ll explore</h2></div><span className="muted small">4 short sections</span></div><div className="module-list">{Object.entries(MODULES).map(([k,m],i)=><div className="module-item" key={k}><span className="module-index">0{i+1}</span><div><b>{m.title}</b><small>{m.blurb}</small></div><span className="module-time">{m.time}</span></div>)}</div></article>
        </section>
        <section className="card parent-shortlist-card" data-reveal><div className="module-heading"><div><span className="eyebrow">YOUR SAVED CAMPUSES</span><h2>Your shortlist</h2></div><span className="dashboard-tag">{shortlist.length} saved</span></div>{savedSchools.length ? <><div className="parent-shortlist-list">{savedSchools.map(s => <article key={s.id}><div><b>{s.name}</b><small>{s.locality} · {(s.boards || []).join(' / ')}</small>{visitNotes[s.id] && <span className="small muted">Visit notes saved</span>}</div><a href={s.website} target="_blank" rel="noreferrer">Official site ↗</a></article>)}</div><Link to="/app/report" className="btn ghost sm">Open shortlist & visit planner →</Link></> : <div className="shortlist-empty"><p>Save campuses from your report to collect them here and keep visit notes together.</p><Link to="/app/report" className="btn ghost sm">Explore school profiles →</Link></div>}</section>
        <aside className="dashboard-side">
          <article className="sample-card" data-reveal><span className="sample-spark">✳</span><span className="eyebrow">TAKE A QUICK LOOK</span><h3>See a completed example.</h3><p>Explore a sample family report using source-linked school profiles from PCMC.</p><button className="btn amber" onClick={sample}>View sample report <span>→</span></button><small>Uses public school information; fees and verification gaps are labelled.</small></article>
          <article className="privacy-card" data-reveal><span className="privacy-icon">◈</span><h3>Your information stays local</h3><p>This demonstration uses browser storage only. Do not enter real child or sensitive family information.</p></article>
          {count > 0 && <button className="link small clear-answers" onClick={reset}>Clear all answers</button>}
        </aside>
      </div>
    </div>
  )
}
