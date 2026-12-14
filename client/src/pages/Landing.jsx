import { Link } from 'react-router-dom'

const schools = [
  { name: 'Elpro International School', area: 'Chinchwad', board: 'CBSE · Cambridge · IB', note: 'Multi-pathway campus' },
  { name: 'Pratibha International School', area: 'Chinchwad', board: 'CBSE', note: 'Nursery to Std XII' },
  { name: 'ASM Empros International School', area: 'Chinchwad', board: 'CBSE', note: 'Nursery to Grade XII' },
  { name: 'Podar International School', area: 'Tanaji Nagar', board: 'CBSE', note: 'Senior Secondary' },
]

const steps = [
  { n: '01', title: 'Tell us what matters', body: 'Share the practical details, learning priorities and trade-offs that matter to your family.' },
  { n: '02', title: 'Explore real school profiles', body: 'Review local campuses, curriculum pathways, published facts and the information still worth confirming.' },
  { n: '03', title: 'Compare with confidence', body: 'Build a shortlist, compare the details side by side and take better questions into each school visit.' },
]

export default function Landing() {
  return (
    <main className="landing-page">
      <div className="wrap">
        <section className="hero hero-v2 editorial-hero">
          <div className="hero-copy reveal-up">
            <span className="eyebrow"><i /> A MORE THOUGHTFUL WAY TO CHOOSE</span>
            <h1>Every child is different. <em>School choice should be, too.</em></h1>
            <p className="lead">A calmer, clearer way for families to discover schools around Pune and PCMC — guided by your priorities, grounded in real campus information.</p>
            <div className="hero-actions">
              <Link to="/login" className="btn">Build your school shortlist <span aria-hidden="true">→</span></Link>
              <Link to="/boards" className="text-action">Understand boards & curricula <span>↗</span></Link>
            </div>
            <div className="hero-proof"><span><b>01</b> Parent-led</span><span><b>02</b> Local-first</span><span><b>03</b> Evidence-visible</span></div>
          </div>
          <div className="hero-art editorial-art" aria-label="Illustration of a parent comparing school pathways">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-card art-card-main">
              <div className="art-card-top"><span className="art-dot" /> YOUR FAMILY'S SHORTLIST <span className="art-more">✳</span></div>
              <div className="art-compass"><span>✳</span></div>
              <div className="art-card-title">A good fit<br /><em>starts with you.</em></div>
              <div className="art-lines"><i /><i /><i /></div>
              <div className="art-chip-row"><b>Learning</b><b>Language</b><b>Location</b></div>
            </div>
            <div className="art-note note-top"><span>↗</span><div><b>Real local schools</b><small>Explore the campus facts</small></div></div>
            <div className="art-note note-bottom"><span>✓</span><div><b>Clear next steps</b><small>Know what to ask next</small></div></div>
            <div className="art-asterisk">✳</div>
          </div>
        </section>

        <section className="local-schools-section reveal-up" id="school-directory">
          <div className="local-section-head"><div><span className="eyebrow">START CLOSE TO HOME</span><h2>A first look at PCMC schools.</h2></div><p>Explore public information from real school and official board sources. Profiles are a starting point — not endorsements or rankings.</p></div>
          <div className="local-school-grid">
            {schools.map((s, i) => <article className="local-school-tile" key={s.name} style={{ '--tile-index': i }}>
              <span className="tile-index">0{i + 1}</span><div><h3>{s.name}</h3><p>{s.area} · {s.board}</p><small>{s.note}</small></div><span className="tile-arrow">↗</span>
            </article>)}
          </div>
          <p className="source-caption">School names and listed pathways are sourced from school websites and CBSE public disclosures. Fees, routes, seats and safety documents need campus-level confirmation.</p>
        </section>

        <section className="board-intro-section reveal-up" aria-labelledby="board-intro-title">
          <div className="board-intro-copy">
            <span className="eyebrow">BEFORE YOU CHOOSE A SCHOOL</span>
            <h2 id="board-intro-title">First understand the learning pathway.</h2>
            <p>SSC, CBSE, ICSE, Cambridge and IB are not interchangeable labels. Explore what each pathway is, what varies by school, and which questions to ask before deciding.</p>
            <Link to="/boards" className="btn">Explore boards & curricula <span aria-hidden="true">→</span></Link>
          </div>
          <div className="board-intro-points">
            <div><b>01</b><span>Understand the pathway</span></div>
            <div><b>02</b><span>Compare the actual school</span></div>
            <div><b>03</b><span>Check the fit for your family</span></div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Product principles">
          <span>MADE FOR THE DECISIONS BEHIND THE SCHOOL SEARCH</span>
          <div><b>◈ Clear trade-offs</b><b>⌖ Local context</b><b>✓ Visible evidence</b></div>
        </section>

        <section className="landing-section reveal-up">
          <div className="section-intro"><span className="eyebrow">A BETTER WAY TO BEGIN</span><h2>Less scrolling. More clarity.</h2><p>School lists can tell you what exists. A good decision process helps you understand what matters, what fits, and what still needs a conversation.</p></div>
          <div className="pillar-grid">
            <article className="pillar-card"><span className="pillar-icon">⌖</span><small>01 / LOCAL DISCOVERY</small><h3>Start with your everyday geography.</h3><p>Bring locality, travel tolerance and the realities of a school day into the search.</p></article>
            <article className="pillar-card"><span className="pillar-icon">◈</span><small>02 / YOUR PRIORITIES</small><h3>Make the trade-offs visible.</h3><p>Balance curriculum, teaching approach, languages, fees and the things your family values.</p></article>
            <article className="pillar-card"><span className="pillar-icon">✓</span><small>03 / EVIDENCE FIRST</small><h3>Know what is known — and what is not.</h3><p>See source links, dates and open questions instead of invented ratings or false certainty.</p></article>
          </div>
        </section>

        <section className="journey-section reveal-up">
          <div className="section-intro"><span className="eyebrow">HOW IT WORKS</span><h2>From a big decision to a clearer next step.</h2></div>
          <div className="journey-grid">{steps.map(s => <article key={s.n} className="journey-card"><span>{s.n}</span><h3>{s.title}</h3><p>{s.body}</p></article>)}</div>
        </section>

        <section className="closing-cta reveal-up">
          <div><span className="eyebrow">YOUR FAMILY. YOUR PRIORITIES.</span><h2>Make your next school visit count.</h2><p>Start with your questions. Build a shortlist you can understand.</p></div>
          <Link to="/login" className="btn">Begin your search <span aria-hidden="true">→</span></Link>
        </section>
        <div className="pilot-note">Dream Catalyzer · School Navigator · Pune + PCMC pilot</div>
      </div>
    </main>
  )
}
