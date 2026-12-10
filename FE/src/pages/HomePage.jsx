export default function HomePage({ user, onNavigate }) {
  const showFeatures = () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });

  return <>
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">HACKATHON TEAM FORMATION PLATFORM</p>
        <h1>Build Better Teams.<span>Hack Smarter.</span></h1>
        <p className="lead">
          Hackitt helps hackathon organizers create balanced teams by intelligently
          distributing participants according to their skills.
        </p>
        <div className="hero-buttons">
          <button className="primary" onClick={() => onNavigate(user ? 'hackathons' : 'signup')}>
            Get Started
          </button>
          <button className="outline" onClick={showFeatures}>Explore Features</button>
        </div>
      </div>
    </section>

    <section className="about section" id="about">
      <p className="eyebrow">ABOUT HACKITT</p>
      <h2>Turn individual skills into <span>powerful teams.</span></h2>
      <p className="section-description">
        Hackitt is a skill-based team formation platform designed for hackathons.
        Participants showcase their skills while organizers generate balanced teams automatically.
      </p>
    </section>

    <section className="features" id="features">
      <p className="eyebrow">FEATURES</p>
      <h2>Everything you need to <span>build balanced teams.</span></h2>
      <div className="feature-grid">
        <article>
          <span>01</span>
          <h3>Skill-Based Matching</h3>
          <p>Participants select their technical and creative skills to help create well-balanced teams.</p>
        </article>
        <article>
          <span>02</span>
          <h3>Smart Team Generation</h3>
          <p>Our balancing algorithm distributes participants while minimizing skill imbalance.</p>
        </article>
        <article>
          <span>03</span>
          <h3>Organizer Control</h3>
          <p>Organizers can generate, re-shuffle and manage hackathon teams efficiently.</p>
        </article>
      </div>
    </section>
  </>;
}
