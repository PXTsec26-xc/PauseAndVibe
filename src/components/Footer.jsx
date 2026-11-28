import React from 'react';
import { Link } from '../router/Router.jsx';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="sanctuary-footer">
      <div className="footer-inner-wrapper">
        {/* Top Brand Info */}
        <div className="footer-top-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-1">pause &amp;</span>
              <span className="footer-logo-2">वाइब</span>
            </Link>
            <p className="footer-tagline">Feel Your Emotion. Heal Your Body.</p>
            <p className="footer-subline">Pause. Breathe. Heal. Awaken.</p>
            <p className="footer-desc">
              A holistic school of yoga, sound resonance, and subtle energy integration guided by Fatema Noorani.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-nav-col">
            <h4 className="footer-col-title">Sanctuary</h4>
            <ul className="footer-links-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/awareness">Healing Begins With Awareness</Link></li>
              <li><Link to="/testimonials">Community Stories</Link></li>
              <li><Link to="/contact">Contact &amp; Bookings</Link></li>
            </ul>
          </div>

          {/* Services Links */}
          <div className="footer-nav-col">
            <h4 className="footer-col-title">Healing Services</h4>
            <ul className="footer-links-list">
              <li><Link to="/services/yoga">Yoga Practices</Link></li>
              <li><Link to="/services/chakra-healing">Chakra Alignment</Link></li>
              <li><Link to="/services/sound-healing">Sound Healing</Link></li>
              <li><Link to="/services/meditation">Guided Meditation</Link></li>
              <li><Link to="/services/pregnancy-yoga">Garbha Sanskar</Link></li>
              <li><Link to="/services/ayurvedic-nutrition">Ayurvedic Nutrition</Link></li>
              <li><Link to="/services/swara-yoga">Swara Yoga (Notice)</Link></li>
            </ul>
          </div>

          {/* Interactive Tools & Connect */}
          <div className="footer-nav-col">
            <h4 className="footer-col-title">Explore &amp; Connect</h4>
            <ul className="footer-links-list">
              <li><Link to="/explore/emotional-body-map">Emotional Body Map</Link></li>
              <li><Link to="/explore/sound-library">Sound Healing Library</Link></li>
              <li><a href="tel:+918306907788">+91 8306907788</a></li>
              <li><a href="tel:+919327422792">+91 9327422792</a></li>
              <li><a href="mailto:pausenvibe@gmail.com">pausenvibe@gmail.com</a></li>
            </ul>
          </div>
        </div>

        {/* Ethical Disclaimer */}
        <div className="footer-disclaimer-box">
          <p>
            <strong>Sanctuary Ethical Disclosure:</strong> Pause &amp; Vibe is a holistic school and sanctuary 
            for contemplative yoga, sound therapy, and subtle energy awareness. Our sessions, articles, and interactive 
            tools are offered for mindfulness, relaxation, and self-care. They do not constitute empirical medical 
            diagnoses, medical advice, psychotherapy, or clinical healthcare treatments.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p>&copy; {new Date().getFullYear()} PAUSE &amp; VIBE | The Healing Studio. All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/about">Our School</Link>
            <span>&bull;</span>
            <Link to="/services">Services</Link>
            <span>&bull;</span>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
