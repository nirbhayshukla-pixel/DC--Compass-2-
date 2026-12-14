import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getFamily, getSchools, getShortlist, saveShortlist, getVisitNotes, saveVisitNote } from '../store'
import { qById, DOMAINS, RATING_LABELS, curName, CURRICULA } from '../data/meta'
import { runMatch, coverage, confidence, visitChecklist, allIn } from '../logic'
import { Donut, PALETTE } from '../components/ui'
import { useScrollReveal } from '../hooks/useScrollReveal'

const inr = n => '₹' + Number(n).toLocaleString('en-IN')
const A = (ans, id) => { const a = ans[id]; if (!a || a.miss) return null; return Array.isArray(a.v) ? a.v.join(', ') : a.v }
const confCls = { High: 'g', Moderate: '', Limited: 'r' }

export default function Report({ session }) {
  useScrollReveal([])
  const fam = getFamily(session.email)
  const ans = fam.answers
  const cov = coverage(ans)
  const schools = getSchools()
  const m = runMatch(ans, schools)
  const loc = ans.A03?.v
  const c25 = ans.C25 && !ans.C25.miss ? qById.C25.options.map((o, i) => ({ label: o, value: ans.C25.v[i] })).filter(x => x.value > 0) : []
  const c08 = ans.C08 && !ans.C08.miss ? ans.C08.v : null
  const pathways = CURRICULA.map(c => ({ ...c, n: m.eligible.filter(x => x.s.curriculum === c.id).length })).filter(c => c.n)
  const [query, setQuery] = useState('')
  const [board, setBoard] = useState('All pathways')
  const [locality, setLocality] = useState('All localities')
  const [sortBy, setSortBy] = useState('Recommended order')
  const [compareIds, setCompareIds] = useState([])
  const [savedIds, setSavedIds] = useState(() => getShortlist(session.email))
  const [savedOnly, setSavedOnly] = useState(false)
  const [visitNotes, setVisitNotes] = useState(() => getVisitNotes(session.email))
  const [visitNoteOpen, setVisitNoteOpen] = useState(null)
  const boardOptions = ['All pathways', ...new Set(m.eligible.flatMap(x => x.s.boards || [curName(x.s.curriculum)]))]
  const localityOptions = ['All localities', ...new Set(m.eligible.map(({s}) => s.locality).filter(Boolean).sort((a,b) => a.localeCompare(b)))]
  const localityCounts = Object.entries(m.eligible.reduce((acc, item) => {
    const key = item.s.locality || 'Not listed'
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})).sort((a, b) => b[1] - a[1])
  const boardCounts = Object.entries(m.eligible.reduce((acc, item) => {
    ;(item.s.boards || [curName(item.s.curriculum)]).forEach(name => { acc[name] = (acc[name] || 0) + 1 })
    return acc
  }, {})).sort((a, b) => b[1] - a[1])
  const visible = useMemo(() => m.eligible.filter(({s}) => {
    const q = query.trim().toLowerCase()
    const matchesText = !q || [s.name, s.locality, s.campus, s.address].join(' ').toLowerCase().includes(q)
    const matchesBoard = board === 'All pathways' || (s.boards || [curName(s.curriculum)]).includes(board)
    const matchesLocality = locality === 'All localities' || s.locality === locality
    const matchesSaved = !savedOnly || savedIds.includes(s.id)
    return matchesText && matchesBoard && matchesLocality && matchesSaved
  }).sort((a,b) => sortBy === 'School name' ? a.s.name.localeCompare(b.s.name) : sortBy === 'Locality' ? (a.s.locality || '').localeCompare(b.s.locality || '') || a.s.name.localeCompare(b.s.name) : 0), [m.eligible, query, board, locality, sortBy, savedOnly, savedIds])
  const selected = schools.filter(s => compareIds.includes(s.id))
  const toggleCompare = id => setCompareIds(current => current.includes(id) ? current.filter(x => x !== id) : current.length < 3 ? [...current, id] : current)
  const toggleSaved = id => setSavedIds(current => { const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id]; saveShortlist(session.email, next); return next })
  const updateVisitNote = (id, value) => setVisitNotes(saveVisitNote(session.email, id, value))
  if (!fam.done) return <Navigate to="/app" replace />

  return (
    <div className="wrap report-page">
      <div className="rep-head report-hero">
        <div style={{ flex: 1, minWidth: 260 }}>
          <span className="eyebrow">YOUR FAMILY'S SCHOOL DISCOVERY REPORT</span>
          <h1>Good decisions begin with better questions.</h1>
          <p className="muted">{session.label} · Admission {ans.A02?.v || '—'} · {loc ? `${loc.locality}, ${loc.city}` : 'location not given'} · {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="noprint report-actions">
          <Link to="/app/questions" className="btn ghost sm">Edit answers</Link>
          <button className="btn sm" onClick={() => window.print()}>Save report as PDF ↗</button>
        </div>
      </div>

      <div className="report-intro">
        <div><span className="eyebrow">YOUR SEARCH AREA</span><h2>{loc?.locality || 'Pune + PCMC'}<span> / Maharashtra</span></h2><p>We have assembled real school profiles from the PCMC area using official school and board sources. This is a discovery shortlist, not a school ranking or admission recommendation.</p></div>
        <div className="report-intro-stamp"><span>DC</span><small>LOCAL<br/>SCHOOL<br/>GUIDE</small></div>
      </div>

      <div className="report-stat-grid" data-reveal>
        <div className="report-stat"><small>LOCAL PROFILES</small><b>{m.eligible.length}</b><span>schools to explore</span></div>
        <div className="report-stat"><small>QUALITY SCORES</small><b>—</b><span>not invented or inferred</span></div>
        <div className="report-stat"><small>FAMILY ANSWERS</small><b>{cov.pct}%</b><span>{cov.answered} of {cov.eligible} answered</span></div>
        <div className="report-stat"><small>COMPARISON</small><b>{compareIds.length}/3</b><span>campuses selected</span></div>
      </div>

      <div className="notice report-notice"><b>How to read this report.</b> School names, programme details and affiliation references are drawn from published sources linked in each profile. Fees, admissions, transport routes, age rules, safeguarding documents and seat availability must be reconfirmed directly with the campus. No parent reviews or Google star ratings are represented as verified evidence.</div>

      <section className="sec report-sec" data-reveal>
        <div className="report-section-heading"><div><span className="eyebrow">01 / YOUR FAMILY</span><h2>Your priorities, in one place.</h2></div><Link to="/app/questions" className="text-action noprint">Review answers ↗</Link></div>
        <div className="grid2">
          <div className="card priority-card">
            <h3>What matters most to you</h3>
            {c25.length ? <div className="priority-visual"><Donut data={c25} size={154}/><div className="legend">{c25.map((x, i) => <div key={x.label}><i style={{ background: PALETTE[qById.C25.options.indexOf(x.label) % PALETTE.length] }} />{x.label}<b>{x.value}</b></div>)}</div></div> : <p className="muted">You skipped the priority allocation. Review the questionnaire to add your own weighting.</p>}
          </div>
          <div className="card">
            <h3>In your words</h3>
            {c08 && <><p className="small muted">Preferred classroom balance</p><div className="stack"><i style={{ width: c08[0] + '%', background: PALETTE[0] }} /><i style={{ width: c08[1] + '%', background: PALETTE[1] }} /></div><p className="small">{c08[0]}% teacher-guided · {c08[1]}% independent / small-group exploration</p></>}
            <div className="qa report-answers">{['C01', 'C07', 'C09', 'C22'].map(id => A(ans, id) && <div key={id}><small>{qById[id].text}</small>{A(ans, id)}</div>)}</div>
          </div>
        </div>
      </section>

      <section className="sec report-sec">
        <div className="report-section-heading"><div><span className="eyebrow">02 / THE LOCAL LANDSCAPE</span><h2>School profiles worth exploring.</h2><p className="muted">Use the filters, open the source links and select up to three campuses to compare.</p></div></div>
        <div className="directory-visuals" data-reveal>
          <article className="directory-chart-card">
            <div className="directory-chart-head"><div><small>WHERE PROFILES ARE LOCATED</small><h3>Coverage by locality</h3></div><span>{m.eligible.length} campuses</span></div>
            {localityCounts.length ? <div className="directory-bars">{localityCounts.map(([name, count]) => <div className="directory-bar-row" key={name}><span>{name}</span><div className="directory-bar-track"><i style={{ width: (count / Math.max(...localityCounts.map(x => x[1])) * 100) + '%' }} /></div><b>{count}</b></div>)}</div> : <p className="muted small">No campuses in the current shortlist.</p>}
          </article>
          <article className="directory-chart-card">
            <div className="directory-chart-head"><div><small>PATHWAYS PUBLISHED BY CAMPUSES</small><h3>Curriculum mix</h3></div><span>Campus offerings</span></div>
            {boardCounts.length ? <div className="directory-bars">{boardCounts.map(([name, count]) => <div className="directory-bar-row" key={name}><span>{name}</span><div className="directory-bar-track"><i style={{ width: (count / Math.max(...boardCounts.map(x => x[1])) * 100) + '%' }} /></div><b>{count}</b></div>)}</div> : <p className="muted small">No published pathways in the current shortlist.</p>}
            <p className="directory-chart-note">A campus offering more than one pathway appears in more than one category. These are directory counts, not school ratings or rankings.</p>
          </article>
        </div>
        <div className="school-tools noprint">
          <label className="school-search"><span>⌕</span><input type="search" placeholder="Search school or locality" value={query} onChange={e => setQuery(e.target.value)} /></label>
          <label className="board-filter"><span>Curriculum</span><select value={board} onChange={e => setBoard(e.target.value)}>{boardOptions.map(b => <option key={b}>{b}</option>)}</select></label>
          <label className="board-filter"><span>Locality</span><select value={locality} onChange={e => setLocality(e.target.value)}>{localityOptions.map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="board-filter"><span>Sort by</span><select value={sortBy} onChange={e => setSortBy(e.target.value)}>{['Recommended order','School name','Locality'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="saved-filter"><input type="checkbox" checked={savedOnly} onChange={e => setSavedOnly(e.target.checked)} /> Saved shortlist ({savedIds.length})</label><span className="result-count">{visible.length} of {m.eligible.length} profiles</span>
        </div>
        <div className="directory-selection-note"><span>{compareIds.length} of 3 campuses selected</span><span>Select campuses to build a side-by-side comparison below.</span></div>
        {visible.map((it, i) => <SchoolCard key={it.s.id} it={it} index={i + 1} ans={ans} cov={cov} selected={compareIds.includes(it.s.id)} compareDisabled={compareIds.length >= 3 && !compareIds.includes(it.s.id)} onCompare={() => toggleCompare(it.s.id)} saved={savedIds.includes(it.s.id)} onSave={() => toggleSaved(it.s.id)} />)}
        {!visible.length && <div className="card empty-state"><h3>No school profiles match those filters.</h3><p>Try another locality or choose “All pathways”.</p><button className="btn ghost sm" onClick={() => { setQuery(''); setBoard('All pathways'); setLocality('All localities'); setSortBy('Recommended order') }}>Clear filters</button></div>}
        {m.excluded.length > 0 && <details className="excluded-list"><summary>Profiles not included in this shortlist ({m.excluded.length})</summary>{m.excluded.map(({s,why})=><p key={s.id}><b>{s.name}</b> — {why.join(' ')}</p>)}</details>}
      </section>

      {selected.length > 0 && <section className="sec compare-section" id="compare" data-reveal>
        <div className="report-section-heading"><div><span className="eyebrow">03 / SIDE-BY-SIDE</span><h2>Your comparison board.</h2><p className="muted">A practical comparison of published facts — unknowns remain visible.</p></div><button className="btn ghost sm noprint" onClick={() => setCompareIds([])}>Clear selection</button></div>
        <div className="compare-table-wrap">
          <table className="campus-compare-table">
            <thead><tr><th scope="col">Published detail</th>{selected.map(s => <th scope="col" key={s.id}>{s.name}<small>{s.locality}</small></th>)}</tr></thead>
            <tbody>
              <tr><th scope="row">Curriculum</th>{selected.map(s => <td key={s.id}>{(s.boards || [curName(s.curriculum)]).join(' · ')}</td>)}</tr>
              <tr><th scope="row">Grade range</th>{selected.map(s => <td key={s.id}>{s.grades || 'Confirm with school'}</td>)}</tr>
              <tr><th scope="row">Campus address</th>{selected.map(s => <td key={s.id}>{s.address || 'Not listed'}</td>)}</tr>
              <tr><th scope="row">Learning approach</th>{selected.map(s => <td key={s.id}>{s.pedagogy || 'Ask the campus'}</td>)}</tr>
              <tr><th scope="row">Published facilities / highlights</th>{selected.map(s => <td key={s.id}>{(s.highlights || []).join(' · ') || 'Not listed'}</td>)}</tr>
              <tr><th scope="row">Fees for selected session</th>{selected.map(s => <td key={s.id}>{s.tuition == null || s.otherFees == null ? 'Not verified — request a current grade-wise schedule' : inr(Number(s.tuition) + Number(s.otherFees))}</td>)}</tr>
              <tr><th scope="row">Transport route</th>{selected.map(s => <td key={s.id}>{s.transportAvail == null ? 'Confirm your exact route' : s.transportAvail ? 'School transport listed' : 'Not available'}</td>)}</tr>
              <tr><th scope="row">Safety evidence</th>{selected.map(s => <td key={s.id}>{s.safetyVerified === true ? 'Reviewed' : 'Not reviewed in this directory'}</td>)}</tr>
              <tr><th scope="row">Official source</th>{selected.map(s => <td key={s.id}><a href={s.website} target="_blank" rel="noreferrer">Open school website ↗</a></td>)}</tr>
            </tbody>
          </table>
        </div>
      </section>}

      <section className="sec report-sec">
        <div className="report-section-heading"><div><span className="eyebrow">04 / YOUR CHILD</span><h2>Observations to take into the conversation.</h2></div></div>
        <div className="card"><p className="muted small">Your observations are repeated back, not scored. Use them to discuss settling-in support and teaching approach with each school.</p><div className="qa">{['B01', 'B02', 'B05', 'B06', 'B03', 'B04'].map(id => <div key={id}><small>{qById[id].text}</small>{A(ans, id) || <span className="muted">Not answered / varies</span>}</div>)}</div></div>
      </section>

      <section className="sec report-sec">
        <div className="report-section-heading"><div><span className="eyebrow">05 / VISIT PREPARATION</span><h2>Make every school visit count.</h2></div></div>
        <div className="visit-grid">{(savedIds.length ? schools.filter(s => savedIds.includes(s.id)) : m.eligible.slice(0,3).map(it => it.s)).map(s => {
          const match = m.eligible.find(it => it.s.id === s.id)
          return <article className="visit-card visit-planner-card" key={s.id} data-reveal><small>{s.locality} · {savedIds.includes(s.id) ? 'SAVED CAMPUS' : 'SUGGESTED CAMPUS'}</small><h3>{s.name}</h3><ul>{match ? visitChecklist(ans, match).slice(0,5).map((q,i)=><li key={i}>{q}</li>) : <li>Review grade availability, fees, transport and safeguarding documents.</li>}</ul><a href={s.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps ↗</a><button className="link small visit-note-toggle" onClick={() => setVisitNoteOpen(visitNoteOpen === s.id ? null : s.id)}>{visitNoteOpen === s.id ? 'Hide visit notes −' : 'Add visit notes +'}</button>{visitNoteOpen === s.id && <label className="visit-note-field"><span>Your questions and observations</span><textarea rows="4" value={visitNotes[s.id] || ''} onChange={e => updateVisitNote(s.id, e.target.value)} placeholder="What would you like to ask? What did you notice?" /><small>Saved in this browser as you type.</small></label>}</article>
        })}</div>
      </section>

      <section className="sec report-sec">
        <div className="report-section-heading"><div><span className="eyebrow">06 / NEXT STEPS</span><h2>Before you decide.</h2></div></div>
        <div className="card next-steps-card"><ol><li>Shortlist two or three campuses that fit your geography and preferred pathway.</li><li>Request the current fee circular for your exact grade and academic session, including one-time and compulsory charges.</li><li>Confirm grade availability, age cut-off, admission dates and seat availability directly with the school.</li><li>Ask for current recognition, building, fire and safeguarding documents; this report has not independently audited them.</li><li>Visit the campus and compare the actual classroom experience, not just the board label.</li></ol><p className="muted small">This is an informational product demonstration. It does not submit enquiries, reserve visits or contact schools on your behalf.</p></div>
      </section>
    </div>
  )
}

function SchoolCard({ it, index, ans, cov, selected, compareDisabled, onCompare, saved, onSave }) {
  const { s } = it
  const fee = allIn(s)
  const status = s.safetyVerified === true ? 'Safety evidence reviewed' : 'Safety evidence not reviewed'
  return (
    <article className="card school real-school-card" data-reveal>
      <div className="real-school-top">
        <div className="school-monogram">{s.name.split(' ').map(w => w[0]).slice(0,3).join('')}</div>
        <div className="real-school-title"><div className="badge-row"><span className="pill g">PCMC · {s.locality}</span><span className="pill n">Source-linked profile</span><span className="pill">{status}</span></div><h3>{s.name}</h3><p>{s.address}</p></div>
        <div className="school-pathway"><small>Published pathway</small><b>{(s.boards || [curName(s.curriculum)]).join(' · ')}</b><small>{s.affiliation}</small></div>
      </div>
      <div className="real-school-content">
        <div className="school-overview"><p>{s.pedagogy}</p><div className="school-fact-grid"><div><small>Grades</small><b>{s.grades}</b></div><div><small>Annual fees</small><b>{fee == null ? 'Not verified for this session' : inr(fee)}</b></div><div><small>Transport</small><b>{s.transportAvail == null ? 'Ask about your route' : s.transportAvail ? 'Available' : 'Not available'}</b></div><div><small>Age eligibility</small><b>{s.ageVerified ? 'Minimum age ' + s.minAge : 'Confirm for your grade'}</b></div><div><small>Parent communication</small><b>{s.commLanguagesKnown ? s.commLanguages.join(', ') : 'Confirm available languages'}</b></div><div><small>Class size / ratio</small><b>{s.ratio || 'Not published'}</b></div><div><small>Admission session</small><b>{s.sessionsVerified ? s.sessions.join(', ') : 'Confirm current session'}</b></div><div><small>Campus format</small><b>{(s.formats || []).join(', ') || 'Confirm with school'}</b></div></div>
          {s.feeNotes && <p className="fee-note"><b>Fee note:</b> {s.feeNotes}</p>}
          <div className="school-highlights">{(s.highlights || []).map(x => <span key={x}>✓ {x}</span>)}</div>
          <div className="school-language-note"><b>Language:</b> {s.instruction || 'Confirm teaching and communication languages directly with the campus.'}</div>
        </div>
        <aside className="school-actions">
<button type="button" className={"btn sm shortlist-button" + (saved ? " is-saved" : "")} onClick={onSave} aria-pressed={saved}>{saved ? "♥ Saved to shortlist" : "♡ Save school"}</button>
          <label className={'compare-toggle ' + (selected ? 'is-selected' : '')}><input type="checkbox" checked={selected} onChange={onCompare} disabled={compareDisabled}/><span>{selected ? 'Added to compare' : 'Add to compare'}</span></label>
          <a className="btn sm" href={s.website} target="_blank" rel="noreferrer">Official website ↗</a>
          <a className="btn ghost sm" href={s.mapUrl} target="_blank" rel="noreferrer">Google Maps ↗</a>
        </aside>
      </div>
      <details className="school-sources"><summary>Sources and what to verify</summary><p>{s.sourceNote}</p><ul>{(s.sources || []).map(src => <li key={src.url}><a href={src.url} target="_blank" rel="noreferrer">{src.label} ↗</a></li>)}</ul><p className="small muted">Last profile review: 14 December 2026. School information can change; contact the campus before relying on it.</p></details>
    </article>
  )
}
