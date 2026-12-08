import React from 'react';
import { Link } from '../router/Router.jsx';
import MoodSelector from './MoodSelector.jsx';
import ChakraExplorer from './ChakraExplorer.jsx';
import './Sections.css';

const WELLNESS_PILLARS = [
  {
    title: 'Yoga & Movement',
    subtitle: 'Restore balance & strength',
    path: '/services/yoga',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="8.5" r="2.6" stroke="currentColor" strokeWidth="1.4" />
        <path d="M18 12.5V22M18 15.5L11.5 19.5M18 15.5L24.5 19.5M18 22L12.5 27.5H23.5L18 22Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Breathwork',
    subtitle: 'Calm your mind',
    path: '/services/swara-yoga',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M6 15.5C11.5 15.5 13 11 17 11C19.5 11 21 12.6 21 14.5C21 16.5 19.2 18 17 18H8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M7 22.5H24.5C27.2 22.5 29 20.6 29 18.2C29 16 27.2 14.5 25 14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M11 26.5H20.5C22.4 26.5 24 27.9 24 29.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Energy Healing',
    subtitle: 'Align your chakras',
    path: '/services/chakra-healing',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <ellipse cx="18" cy="27" rx="7.5" ry="2.6" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="18" cy="20.5" rx="5.8" ry="2.3" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="18" cy="14.5" rx="4.2" ry="2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="18" cy="9" r="2.2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    title: 'Emotional Awareness',
    subtitle: 'Release & heal',
    path: '/explore/emotional-body-map',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 8C16 13.5 16 18.5 18 24C20 18.5 20 13.5 18 8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M18 24C13.5 21.5 10.5 17 10 11.5C14 14 16.5 18.5 18 24Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M18 24C22.5 21.5 25.5 17 26 11.5C22 14 19.5 18.5 18 24Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M9.5 27.5C14 29.5 22 29.5 26.5 27.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Holistic Wellbeing',
    subtitle: 'Mind · Body · Energy',
    path: '/awareness',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M23.8 10.2A8.5 8.5 0 1 0 26.8 23.5A7.2 7.2 0 0 1 23.8 10.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="25.5" cy="12" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
];

const CHAKRA_STRIP_ORBS = [
  { name: 'Muladhara', color: '#E04B5A' },
  { name: 'Svadhisthana', color: '#F08A43' },
  { name: 'Manipura', color: '#ECCD4D' },
  { name: 'Anahata', color: '#58C983' },
  { name: 'Vishuddha', color: '#4EC4E8' },
  { name: 'Ajna', color: '#7D8CF5' },
  { name: 'Sahasrara', color: '#B987F5' },
];

export default function Sections() {
  return (
    <div className="additional-sections-container">
      {/* Five Sanctuary Pillars Bar */}
      <nav className="celestial-pillars-strip" aria-label="Sanctuary Wellness Pillars">
        {WELLNESS_PILLARS.map((pillar) => (
          <Link key={pillar.title} to={pillar.path} className="celestial-pillar-item">
            <span className="pillar-icon-ring">{pillar.icon}</span>
            <span className="pillar-item-title">{pillar.title}</span>
            <span className="pillar-item-sub">{pillar.subtitle}</span>
          </Link>
        ))}
      </nav>

      {/* Brand Introduction / Our Philosophy */}
      <section id="about" className="content-section intro-section">
        <div className="philosophy-showcase-grid">
          <div className="philosophy-visual-column">
            <div className="philosophy-arch-frame">
              <div className="philosophy-mandala-aura" aria-hidden="true" />
              <img
                src="/assets/celestial/philosophy-arch.jpg"
                alt="Meditating figure bathed in warm sunrise light over misty peaks"
                className="philosophy-arch-image"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="philosophy-copy-column">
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
              <Link to="/about" className="celestial-link-cta">
                Discover Our Holistic Philosophy &rarr;
              </Link>
            </div>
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
              <div>
                <span className="offering-badge">ACOUSTIC BATH</span>
                <h3>Sound Healing &amp; Vibration</h3>
                <p>Harnessing crystal singing bowls and therapeutic frequencies (432 Hz &amp; 528 Hz) to recalibrate cellular harmony.</p>
              </div>
              <Link to="/services/sound-healing" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>

            <div className="offering-card">
              <div>
                <span className="offering-badge">SUBTLE ANATOMY</span>
                <h3>Chakra Alignment</h3>
                <p>Rebalancing the seven energy vortices along the spinal axis for vitality, clarity, and emotional release.</p>
              </div>
              <Link to="/services/chakra-healing" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>

            <div className="offering-card">
              <div>
                <span className="offering-badge">MINDFUL ASANA</span>
                <h3>Yoga Practices</h3>
                <p>Conscious, breath-synchronized postures fostering flexibility, structural strength, balance, and stress release.</p>
              </div>
              <Link to="/services/yoga" className="offering-card-link">
                Learn More &rarr;
              </Link>
            </div>

            <div className="offering-card">
              <div>
                <span className="offering-badge">MATERNAL CARE</span>
                <h3>Garbha Sanskar</h3>
                <p>Prenatal yoga, gentle breathwork, and emotional bonding rituals for expectant mothers and babies.</p>
              </div>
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
              <div>
                <span className="prog-duration">4-Week Immersion</span>
                <h4>Chakra Vitality &amp; Somatic Reset</h4>
                <p>Systematic weekly exploration of the subtle energy vortices, paired with targeted pranayama and restorative asanas.</p>
              </div>
              <Link to="/services/chakra-healing" className="prog-link">Program Details &rarr;</Link>
            </div>

            <div className="program-card">
              <div>
                <span className="prog-duration">Trimester Pathway</span>
                <h4>Garbha Sanskar Prenatal Sanctuary</h4>
                <p>Comprehensive prenatal nurturing, soothing sound baths, positive affirmations, and mindful pelvic health.</p>
              </div>
              <Link to="/services/pregnancy-yoga" className="prog-link">Program Details &rarr;</Link>
            </div>

            <div className="program-card">
              <div>
                <span className="prog-duration">Weekend Intensive</span>
                <h4>Acoustic Sound Bath Mastery</h4>
                <p>Experiential deep dive into singing bowls, acoustic resonance, and nervous system recalibration.</p>
              </div>
              <Link to="/services/sound-healing" className="prog-link">Program Details &rarr;</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Your Energy Centers Showcase Banner */}
      <section className="content-section">
        <div className="energy-centers-banner">
          <div className="energy-banner-copy">
            <span className="section-eyebrow">INTERACTIVE SANCTUARY MAP</span>
            <h3 className="energy-banner-title">Explore Your Energy Centers</h3>
            <p className="energy-banner-text">
              Discover where emotions settle along the body and explore how all seven chakras relate to grounded vitality and stillness.
            </p>
            <Link to="/explore/emotional-body-map" className="btn-primary energy-banner-cta">
              Open Emotional Body Map &rarr;
            </Link>
          </div>

          <div className="energy-banner-visual" aria-hidden="true">
            <svg className="energy-lotus-backdrop" viewBox="0 0 220 120" fill="none">
              <path d="M110 14C102 38 102 65 110 88C118 65 118 38 110 14Z" stroke="rgba(216,189,131,0.42)" strokeWidth="1.4" />
              <path d="M110 88C91 77 77 57 74 34C91 45 103 65 110 88Z" stroke="rgba(216,189,131,0.34)" strokeWidth="1.3" />
              <path d="M110 88C129 77 143 57 146 34C129 45 117 65 110 88Z" stroke="rgba(216,189,131,0.34)" strokeWidth="1.3" />
              <path d="M110 90C80 88 57 74 44 52C66 56 89 70 110 90Z" stroke="rgba(185,169,214,0.32)" strokeWidth="1.2" />
              <path d="M110 90C140 88 163 74 176 52C154 56 131 70 110 90Z" stroke="rgba(185,169,214,0.32)" strokeWidth="1.2" />
            </svg>
            <div className="energy-orbs-row">
              {CHAKRA_STRIP_ORBS.map((orb) => (
                <span
                  key={orb.name}
                  className="energy-orb-dot"
                  style={{ '--orb-color': orb.color }}
                  title={orb.name}
                />
              ))}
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

      {/* Authentic Testimonials Preview */}
      <section id="testimonials" className="content-section">
        <div className="section-inner">
          <span className="section-eyebrow">AUTHENTIC STORIES</span>
          <h2 className="section-title">Words from Our Community</h2>
          <blockquote className="testimonial-quote celestial-quote-card">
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
        <div id="book" className="booking-box celestial-booking-showcase">
          <div className="booking-showcase-copy">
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
          <div className="booking-showcase-visual">
            <img
              src="/assets/celestial/sanctuary-stones-candle.jpg"
              alt="Calm sanctuary zen stones beside a warm candle in twilight water"
              className="booking-sanctuary-img"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
