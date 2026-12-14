import { Link } from 'react-router-dom'

const steps = [
  { n: '01', title: 'Tell us what matters', body: 'Share your location, admission plans, learning priorities and practical needs.' },
  { n: '02', title: 'Explore a considered shortlist', body: 'See where each school appears to fit, what is still unknown, and what needs a conversation.' },
  { n: '03', title: 'Make confident visits', body: 'Take a tailored set of questions to school visits and compare the details that matter.' },
]

const pillars = [
  { icon: '⌖', title: 'Your search, grounded locally', body: 'Designed around the Pune and PCMC school landscape, with room for families whose plans may change.' },
  { icon: '◈', title: 'Clarity over league tables', body: 'Understand the reasons behind a match instead of relying on a single overall ranking.' },
  { icon: '✓', title: 'Evidence made visible', body: 'See what has been checked, what is still pending, and which questions to ask the school directly.' },
]

export default function Landing() {
  return (
    <div className="landing-page">
      <div className="wrap">
        <section className="hero hero-v2">
          <div className="hero-copy">
            <span className="eyebrow"><i /> SCHOOL SEARCH, MADE CLEARER</span>
            <h1>Find a school that fits <em>your family.</em></h1>
            <p className="lead">A thoughtful way to explore schools, compare what matters, and prepare for the conversations that help you choose well.</p>
            <div className="hero-actions">
              <Link to="/login" className="btn">Start your school search <span aria-hidden="true">→</span></Link>
              <Link to="/login" className="text-action">Explore the sample experience</Link>
            </div>
            <div className="hero-proof"><span>◉ Pune + PCMC pilot</span><span>◉ Parent-led priorities</span><span>◉ Evidence-aware information</span></div>
          </div>
          <div className="hero-art" aria-label="A visual illustration of a school search journey">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-card art-card-main">
              <div className="art-card-top"><span className="art-dot" /> YOUR SCHOOL SEARCH <span className="art-more">•••</span></div>
              <div className="art-compass"><span>✳</span></div>
              <div className="art-card-title">A clearer way<br />to choose.</div>
              <div className="art-lines"><i /><i /><i /></div>
              <div className="art-chip-row"><b>Curriculum</b><b>Learning</b><b>Location</b></div>
            </div>
            <div className="art-note note-top"><span>✓</span><div><b>Your priorities</b><small>Lead the search</small></div></div>
            <div className="art-note note-bottom"><span>◈</span><div><b>Evidence matters</b><small>Know what to verify</small></div></div>
            <div className="art-asterisk">✳</div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Product principles">
          <span>BUILT AROUND THE QUESTIONS PARENTS ACTUALLY ASK</span>
          <div>{pillars.map(p => <b key={p.title}>{p.icon} {p.title}</b>)}</div>
        </section>

        <section className="landing-section">
          <div className="section-intro"><span className="eyebrow">A BETTER WAY TO BEGIN</span><h2>Less noise. More of what matters.</h2><p>Choosing a school is a big decision. The process should help you think clearly—not overwhelm you with lists.</p></div>
          <div className="pillar-grid">{pillars.map((p, i) => <article className="pillar-card" key={p.title}><span className="pillar-icon">{p.icon}</span><small>0{i + 1}</small><h3>{p.title}</h3><p>{p.body}</p></article>)}</div>
        </section>

        <section className="journey-section">
          <div className="section-intro"><span className="eyebrow">HOW IT WORKS</span><h2>From questions to a clearer next step.</h2></div>
          <div className="journey-grid">{steps.map(s => <article key={s.n} className="journey-card"><span>{s.n}</span><h3>{s.title}</h3><p>{s.body}</p></article>)}</div>
        </section>

        <section className="closing-cta">
          <div><span className="eyebrow">YOUR FAMILY. YOUR PRIORITIES.</span><h2>Start with what matters to you.</h2><p>Take the first step towards a more informed school search.</p></div>
          <Link to="/login" className="btn">Begin your search <span aria-hidden="true">→</span></Link>
        </section>
        <div className="pilot-note">Pilot experience for Pune + PCMC · Sample school records are fictional and clearly marked.</div>
      </div>
    </div>
  )
}
