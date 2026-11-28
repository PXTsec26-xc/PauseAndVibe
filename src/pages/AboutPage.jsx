import React from 'react';
import { Link } from '../router/Router.jsx';
import './AboutPage.css';

export default function AboutPage() {
  return (
    <div className="subpage-container about-page">
      {/* Page Hero Header */}
      <section className="subpage-hero">
        <span className="subpage-eyebrow">A HOLISTIC SCHOOL OF TRANSFORMATION</span>
        <h1 className="subpage-title">About Pause &amp; Vibe</h1>
        <p className="subpage-lead">
          More than a conventional yoga studio, Pause &amp; Vibe is a holistic sanctuary and school 
          dedicated to the harmonious integration of mind, body, sound, and subtle energy.
        </p>
      </section>

      {/* Our Philosophy */}
      <section className="about-section">
        <div className="about-grid-2col">
          <div className="about-col-text">
            <span className="section-eyebrow">OUR PHILOSOPHY</span>
            <h2 className="section-title">The Sacred Art of Pausing</h2>
            <p className="body-paragraph">
              In a modern world conditioned by relentless acceleration, we often lose contact with our 
              internal rhythm. At Pause &amp; Vibe, we believe that profound healing does not begin with frantic 
              doing, but with the courage to stop, exhale, and become receptive.
            </p>
            <p className="body-paragraph">
              When you pause, you create space between your stimulus and your response. In that space lies 
              your capacity to heal, align your vibrational frequency, and remember your true nature.
            </p>
          </div>
          <div className="about-highlight-card">
            <div className="card-ornament">&#9670;</div>
            <h3 className="highlight-quote">
              "Feel Your Emotion. Heal Your Body."
            </h3>
            <p className="highlight-sub">
              Emotions are not abstract thoughts — they are somatic currents flowing through the physical vessel. 
              By feeling them fully in a safe, conscious environment, the body naturally releases chronic tension.
            </p>
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="about-section alt-bg">
        <div className="section-centered-header">
          <span className="section-eyebrow">INTEGRATIVE METHODOLOGY</span>
          <h2 className="section-title">Our Holistic Approach</h2>
          <p className="section-sub">
            We weave together classical yogic wisdom, vibrational sound immersion, and subtle energy awareness.
          </p>
        </div>

        <div className="approach-pillars-grid">
          <div className="pillar-card">
            <span className="pillar-num">01</span>
            <h4>Conscious Movement (Asana)</h4>
            <p>
              Moving not for aesthetic performance, but for internal somatic awareness, joint decompression, 
              and spinal alignment.
            </p>
          </div>
          <div className="pillar-card">
            <span className="pillar-num">02</span>
            <h4>Pranayama &amp; Breath Mastery</h4>
            <p>
              Calibrating the autonomic nervous system through conscious breath control, shifting the body 
              from stress into restorative parasympathetic tone.
            </p>
          </div>
          <div className="pillar-card">
            <span className="pillar-num">03</span>
            <h4>Sound &amp; Vibrational Resonance</h4>
            <p>
              Utilizing singing bowls and acoustic frequencies to soothe the electromagnetic field and induce 
              effortless brainwave slowdown.
            </p>
          </div>
          <div className="pillar-card">
            <span className="pillar-num">04</span>
            <h4>Subtle Energy &amp; Chakras</h4>
            <p>
              Reconnecting with the seven spiritual energy centers to understand emotional patterns and cultivate 
              internal harmony.
            </p>
          </div>
        </div>
      </section>

      {/* Meet Fatema Noorani */}
      <section className="about-section founder-section">
        <div className="founder-card-box">
          <div className="founder-profile-info">
            <span className="section-eyebrow">TEACHER &amp; PRACTITIONER</span>
            <h2 className="founder-name">Fatema Noorani</h2>
            
            <div className="founder-roles-list">
              <span className="role-tag">Yoga Instructor</span>
              <span className="role-tag">Garbha Sanskar Coach</span>
              <span className="role-tag">Chakra Healer</span>
              <span className="role-tag">Sound Therapist</span>
              <span className="role-tag">Yogic Nutritionist</span>
            </div>

            <p className="body-paragraph">
              As the guiding force behind Pause &amp; Vibe, Fatema Noorani brings an authentic, multifaceted 
              approach to holistic wellness. Her guidance unites the physical discipline of classical yoga with 
              the delicate vibrational arts of sound therapy, prenatal nurturing through Garbha Sanskar, and 
              traditional chakra alignment.
            </p>
            <p className="body-paragraph">
              Fatema's work focuses on meeting individuals exactly where they are — without judgment or dogma — 
              guiding each student to awaken their innate self-healing intelligence and cultivate enduring tranquility.
            </p>

            <div className="founder-cta-row">
              <Link to="/contact" className="btn-primary">
                Book a Session with Fatema
              </Link>
              <Link to="/services" className="founder-sec-link">
                Explore Offerings &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Pause & Vibe & Our Space */}
      <section className="about-section">
        <div className="about-grid-2col">
          <div className="space-info-box">
            <span className="section-eyebrow">THE SANCTUARY</span>
            <h2 className="section-title">Our Sacred Space</h2>
            <p className="body-paragraph">
              Every detail of Pause &amp; Vibe has been curated to evoke peace the moment you step through our doors. 
              From ambient midnight blue lighting and resonant natural acoustic materials to air infused with calming 
              herbal notes, our studio offers a protected container away from worldly static.
            </p>
            <p className="body-paragraph">
              Here, silence is honored, questions are welcomed, and your personal journey is treated with deep reverence.
            </p>
          </div>

          <div className="mission-info-box">
            <span className="section-eyebrow">OUR COMMITMENT</span>
            <h2 className="section-title">Our Mission</h2>
            <p className="body-paragraph">
              To empower seekers of all backgrounds to reconnect with their physical bodies, calm turbulent minds, 
              align subtle energetic frequencies, and awaken their inner spiritual presence through proven, gentle, 
              and authentic holistic traditions.
            </p>
            <div className="mission-quote-pill">
              "Pause. Breathe. Heal. Awaken."
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
