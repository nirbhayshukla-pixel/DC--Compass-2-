import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CURRICULA_PATHWAYS } from '../data/curricula'

const FILTERS = [
  { id: 'all', label: 'All pathways' },
  { id: 'Indian pathway', label: 'Indian boards' },
  { id: 'International programme', label: 'International programmes' },
]

export default function BoardGuide() {
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState('cbse')
  const items = useMemo(() => filter === 'all' ? CURRICULA_PATHWAYS : CURRICULA_PATHWAYS.filter(x => x.family === filter), [filter])
  return (
    <main className="board-guide-page">
      <div className="wrap">
        <header className="board-guide-hero">
          <Link to="/" className="board-back">← Back to School Navigator</Link>
          <span className="eyebrow">A PARENT'S STARTING POINT</span>
          <h1>Choose a learning pathway with <em>clarity, not labels.</em></h1>
          <p>There is no universally best board. Start with your child’s needs, family circumstances and the way a particular school delivers its curriculum. Use this guide to ask better questions — then compare real campuses.</p>
          <div className="board-guide-note"><strong>Important distinction</strong><span>SSC, CBSE and CISCE are Indian school-board pathways. Cambridge and IB are international curriculum programmes. They are not identical systems, so compare their structure and the school’s actual offering carefully.</span></div>
        </header>

        <section className="board-filter-row" aria-label="Filter curriculum pathways">
          <div><span className="eyebrow">EXPLORE THE LANDSCAPE</span><h2>Boards and curricula</h2></div>
          <div className="board-filters" role="group" aria-label="Pathway type">
            {FILTERS.map(f => <button key={f.id} type="button" className={filter === f.id ? 'active' : ''} aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setExpanded('') }}>{f.label}</button>)}
          </div>
        </section>

        <section className="board-card-grid">
          {items.map((item, index) => <article className={'board-card' + (expanded === item.id ? ' is-open' : '')} key={item.id}>
            <div className="board-card-top"><span className="board-index">0{CURRICULA_PATHWAYS.findIndex(x => x.id === item.id) + 1}</span><span className="board-family">{item.family}</span></div>
            <h2>{item.name}</h2><div className="board-short">{item.short} <span>·</span> {item.type}</div>
            <p>{item.overview}</p>
            <button className="board-expand" type="button" aria-expanded={expanded === item.id} onClick={() => setExpanded(expanded === item.id ? '' : item.id)}>{expanded === item.id ? 'Close details' : 'Explore what to consider'} <span aria-hidden="true">{expanded === item.id ? '−' : '+'}</span></button>
            {expanded === item.id && <div className="board-details">
              <div><h3>Questions to consider</h3><ul>{item.consider.map(x => <li key={x}>{x}</li>)}</ul></div>
              <div><h3>Ask the school</h3><ul>{item.ask.map(x => <li key={x}>{x}</li>)}</ul></div>
              <a href={item.official} target="_blank" rel="noreferrer">{item.sourceLabel} ↗</a>
              <small>{item.sourceNote}</small>
            </div>}
          </article>)}
        </section>

        <section className="board-decision-panel">
          <div><span className="eyebrow">THE SCHOOL MATTERS AS MUCH AS THE BOARD</span><h2>Compare the campus, not just the curriculum name.</h2><p>Two schools following the same board can feel very different. Ask about teachers, language of instruction, class size, learning support, assessment, fees, commute and the school’s day-to-day culture.</p></div>
          <ol><li>Confirm the exact programme and grades offered.</li><li>Ask to see a real timetable, sample work and assessment approach.</li><li>Check current fees, transport, admissions and policies directly.</li><li>Visit the campus and speak with the people who teach your child.</li></ol>
        </section>

        <section className="board-guide-cta">
          <div><span className="eyebrow">READY TO MAKE IT PRACTICAL?</span><h2>Bring your priorities into the school search.</h2><p>The parent questionnaire will help organise location, grade, language, budget and learning preferences.</p></div>
          <Link className="btn" to="/login">Start a school search <span aria-hidden="true">→</span></Link>
        </section>
        <p className="board-guide-disclaimer">This guide is an orientation aid, not an endorsement or a personalised board recommendation. Programme availability, curriculum details and examination rules can change. Confirm current information with the relevant board and school.</p>
      </div>
    </main>
  )
}
