import React from 'react';
import { Link } from '../router/Router.jsx';
import MoodSelector from './MoodSelector.jsx';
import ChakraExplorer from './ChakraExplorer.jsx';
import './Sections.css';

export default function Sections() {
  return (
    <div className="additional-sections-container">
      {/* Brand Introduction */}
      <section id="about" className="content-section intro-section">
        <div className="section-inner">
          <span className="section-eyebrow">A HOLISTIC WELLNESS SANCTUARY</span>
          <h2 className="section-title">Feel Your Emotion. Heal Your Body.</h2>
          <p className="section-quote">"Pause. Breathe. Heal. Awaken."</p>
          <p className="section-text">
            Rooted in ancient yogic wisdom, vibrational acoustic resonance, and subtle energetic alignment, 
            Pause &amp; Vibe is a holistic school and sanctuary guided by Fatema Noorani. We believe that true healing 
            begins the moment you permit yourself to slow down, listen to your somatic frequency, and gently release 
            chronic emotional tension held within the physical vessel.
          </p>
          <div className="section-cta-group">
            <Link to="/about" className="btn-secondary">
              Discover Our Holistic Philosophy &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Today's Feeling / Mood Selector */}
      <section className="content-section mood-feature-section">
        <MoodSelector />
      </section>

      {/* Featured Services */}
      <section id="healing" className="content-section">
        <div className="section-inner">
          <span className="section-eyebrow">HEALING DISCIPLINES</span>
          <h2 className="section-title">Featured Studio Offerings</h2>
          <p className="section-text">
            Explore our integrated pathways combining physical embodiment, vibrational sound, and subtle energy rebalancing.
          </p>

          <div className="offerings-grid">
            <div className="offering-card">
              <span className="offering-badge">ACOUSTIC BATH</span>
              <h3>Sound Healing &amp; Vibration</h3>
              <p>Harnessing crystal singing bowls and therapeutic frequencies (432 Hz &amp; 528 Hz) to recalibrate cellular harmony.</p>
              <Link to="/services/sound-healing" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>

            <div className="offering-card">
              <span className="offering-badge">SUBTLE ANATOMY</span>
              <h3>Chakra Alignment</h3>
              <p>Rebalancing the seven energy vortices along the spinal axis for vitality, clarity, and emotional release.</p>
              <Link to="/services/chakra-healing" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>

            <div className="offering-card">
              <span className="offering-badge">MINDFUL ASANA</span>
              <h3>Yoga Practices</h3>
              <p>Conscious, breath-synchronized postures fostering flexibility, structural strength, balance, and stress release.</p>
              <Link to="/services/yoga" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>

            <div className="offering-card">
              <span className="offering-badge">MATERNAL CARE</span>
              <h3>Garbha Sanskar</h3>
              <p>Prenatal yoga, gentle breathwork, and emotional bonding rituals for expectant mothers and babies.</p>
              <Link to="/services/pregnancy-yoga" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>
          </div>

          <div className="center-view-all-cta">
            <Link to="/services" className="btn-primary">
              View All 7 Disciplines &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Programs */}
      <section id="programs" className="content-section">
        <div className="section-inner">
          <span className="section-eyebrow">STRUCTURED PATHWAYS</span>
          <h2 className="section-title">Transformational Programs</h2>
          <p className="section-text">
            Multi-week immersive journeys blending mindfulness, daily meditation rituals, and deep healing circles.
          </p>

          <div className="programs-grid">
            <div className="program-card">
              <span className="prog-duration">4-Week Immersion</span>
              <h4>Chakra Vitality &amp; Somatic Reset</h4>
              <p>Systematic weekly exploration of the subtle energy vortices, paired with targeted pranayama and restorative asanas.</p>
              <Link to="/services/chakra-healing" className="prog-link">Program Details &rarr;</Link>
            </div>

            <div className="program-card">
              <span className="prog-duration">Trimester Pathway</span>
              <h4>Garbha Sanskar Prenatal Sanctuary</h4>
              <p>Comprehensive prenatal nurturing, soothing sound baths, positive affirmations, and mindful pelvic health.</p>
              <Link to="/services/pregnancy-yoga" className="prog-link">Program Details &rarr;</Link>
            </div>

            <div className="program-card">
              <span className="prog-duration">Weekend Intensive</span>
              <h4>Acoustic Sound Bath Mastery</h4>
              <p>Experiential deep dive into singing bowls, acoustic resonance, and nervous system recalibration.</p>
              <Link to="/services/sound-healing" className="prog-link">Program Details &rarr;</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Seven Chakras Preview */}
      <section className="content-section">
        <div className="section-inner">
          <ChakraExplorer compact={true} />
          <div className="center-view-all-cta">
            <Link to="/awareness/chakras" className="btn-secondary">
              Read Educational Chakra Guide &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Sound Healing Preview Banner */}
      <section className="content-section">
        <div className="section-inner sound-preview-banner">
          <div className="sound-preview-content">
            <span className="section-eyebrow">ONLINE ACOUSTIC EXPERIENCE</span>
            <h3>Explore Our Sound Healing Library</h3>
            <p>
              Immerse yourself in authentic crystal singing bowl frequencies (432 Hz, 528 Hz) 
              with real-time audio playback, interactive controls, and soothing overtones.
            </p>
            <Link to="/explore/sound-library" className="btn-primary">
              Launch Sound Library &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Authentic Testimonials Preview */}
      <section id="testimonials" className="content-section">
        <div className="section-inner">
          <span className="section-eyebrow">AUTHENTIC STORIES</span>
          <h2 className="section-title">Words from Our Community</h2>
          <blockquote className="testimonial-quote">
            "Pause &amp; Vibe completely changed my relationship with stillness. The sound healing and chakra sessions brought me a clarity I hadn't felt in years."
            <cite>&mdash; Elena Vance, Wellness Seeker</cite>
          </blockquote>
          <div className="center-view-all-cta">
            <Link to="/testimonials" className="btn-secondary">
              Read Community Reflections &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Primary CTA: Begin Your Journey */}
      <section id="contact" className="content-section">
        <div id="book" className="section-inner booking-box">
          <span className="section-eyebrow">BEGIN YOUR JOURNEY</span>
          <h2 className="section-title">Step into Stillness &amp; Healing</h2>
          <p className="section-text">
            Connect with Fatema Noorani and our studio concierge to reserve a private session or join a mindful circle.
          </p>
          <div className="booking-action">
            <Link to="/contact" className="btn-primary session-submit-btn">
              Begin Your Journey &bull; Reserve a Session
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
