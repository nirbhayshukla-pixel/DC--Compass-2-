import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSchools, saveSchools, resetSchools } from '../store'
import { curName, DOMAINS } from '../data/meta'
import { allIn } from '../logic'

export default function AdminSchools() {
  const nav = useNavigate()
  const [schools, setSchools] = useState(getSchools())
  const [q, setQ] = useState('')
  const list = schools.filter(s => (s.name + s.locality + curName(s.curriculum)).toLowerCase().includes(q.toLowerCase()))
  const needsReview = schools.filter(s => !s.safetyVerified || !s.recognised || s.demo).length
  const demoCount = schools.filter(s => s.demo).length
  const del = id => { if (!confirm('Delete this school?')) return; const n = schools.filter(s => s.id !== id); saveSchools(n); setSchools(n) }
  const reset = () => { if (!confirm('Restore the original sample schools? Your edits will be lost.')) return; resetSchools(); setSchools(getSchools()) }

  return (
    <div className="wrap admin-wrap">
      <div className="admin-heading"><div><span className="eyebrow">SCHOOL DATA WORKSPACE</span><h1>School directory</h1><p>Maintain campus details, admission information and the records that need a closer review.</p></div><Link to="/admin/schools/new" className="btn">+ Add a school</Link></div>
      <div className="admin-stats">
        <div><small>CAMPUSES IN THIS BROWSER</small><b>{schools.length}</b></div>
        <div><small>DEMO RECORDS</small><b>{demoCount}</b></div>
        <div><small>NEED REVIEW / VERIFICATION</small><b>{needsReview}</b></div>
      </div>
      <div className="admin-toolbar"><div><b>All campuses</b><span>{list.length} result{list.length === 1 ? '' : 's'}</span></div><label className="admin-search"><span>⌕</span><input type="search" aria-label="Search schools" placeholder="Search by school, area or curriculum…" value={q} onChange={e => setQ(e.target.value)} /></label></div>
      <div className="card tablewrap admin-table-card">
        <table className="t">
          <thead><tr><th>School / campus</th><th>Curriculum</th><th>Annual cost</th><th>Areas assessed</th><th>Record status</th><th></th></tr></thead>
          <tbody>
            {list.map(s => {
              const n = DOMAINS.filter(d => s.ratings[d.key] != null).length
              const status = s.demo ? 'Sample record' : !s.safetyVerified || !s.recognised ? 'Needs verification' : 'Review record'
              return <tr key={s.id}>
                <td><b>{s.name}</b><div className="muted small">{s.campus === s.locality || !s.locality ? s.campus : `${s.campus} · ${s.locality}`}</div></td>
                <td>{curName(s.curriculum)}</td>
                <td><b>₹{allIn(s).toLocaleString('en-IN')}</b><div className="muted small">{s.feeYear || 'Fee year not set'}</div></td>
                <td><span className={'pill ' + (n === 6 ? 'g' : 'n')}>{n} / 6</span></td>
                <td><div className="badge-row admin-status">{s.demo && <span className="pill n">Sample</span>}{!s.safetyVerified && <span className="pill r">Safety pending</span>}{!s.recognised && <span className="pill r">Recognition pending</span>}{!s.demo && s.safetyVerified && s.recognised && <span className="pill g">Baseline checked</span>}</div></td>
                <td className="admin-row-actions"><button className="btn ghost sm" onClick={() => nav('/admin/schools/' + s.id)}>Edit record</button><button className="link small" onClick={() => del(s.id)}>Delete</button></td>
              </tr>
            })}
            {!list.length && <tr><td colSpan="6" className="muted center" style={{ padding: 38 }}>No schools match “{q}”. Try another school name, area or curriculum.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="admin-footer-actions"><p className="small muted">Changes are saved only in this browser and do not update a shared directory.</p><button className="link small" onClick={reset}>Restore original sample schools</button></div>
      <div className="admin-demo-note"><b>Demonstration data</b><span>Sample records and ratings are fictional. Do not treat them as verified information about real schools.</span></div>
    </div>
  )
}
