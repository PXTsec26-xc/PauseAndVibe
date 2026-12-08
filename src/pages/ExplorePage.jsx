import React from 'react';
import { Link, useRouter } from '../router/Router.jsx';
import EmotionalBodyMap from '../components/EmotionalBodyMap.jsx';
import './ExplorePage.css';

export default function ExplorePage() {
  const { currentPath } = useRouter();

  const isBodyMap = currentPath.includes('/explore/emotional-body-map');
  const isOverview = !isBodyMap;

  return (
    <div className="subpage-container explore-page">
      {/* Subpage Header */}
      <section className="subpage-hero">
        <span className="subpage-eyebrow">INTERACTIVE WELLNESS EXPERIENCES</span>
        <h1 className="subpage-title">Explore Sanctuary Tools</h1>
        <p className="subpage-lead">
          Engage with experiential mindfulness tools designed to deepen somatic awareness and mindful relaxation.
        </p>

        {/* Explore Sub-navigation Switcher */}
        <div className="explore-subnav" role="tablist" aria-label="Explore features">
          <Link 
            to="/explore" 
            className={`explore-nav-btn ${isOverview ? 'active' : ''}`}
          >
            Overview
          </Link>
          <Link 
            to="/explore/emotional-body-map" 
            className={`explore-nav-btn ${isBodyMap ? 'active' : ''}`}
          >
            Emotional Body Map
          </Link>
        </div>
      </section>

      {/* Overview Cards if on /explore */}
      {isOverview && (
        <div className="explore-overview-grid">
          <div className="explore-feature-card">
            <span className="feature-badge">7-CHAKRA INTERACTIVE ENERGY MAP</span>
            <h3>Emotional Body Map</h3>
            <p>
              Explore all seven subtle energy centres aligned along the human figure&apos;s central
              energy channel. Activate each chakra to reflect on its Sanskrit lineage, colour, body
              location, and emotional associations.
            </p>
            <div className="feature-tags">
              <span>7 Interactive Chakras</span>
              <span>Sanskrit &amp; English</span>
              <span>Self-Reflection</span>
            </div>
            <Link to="/explore/emotional-body-map" className="btn-primary">
              Launch Body Map &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Render Body Map */}
      {isBodyMap && (
        <section className="explore-tool-section">
          <EmotionalBodyMap />
        </section>
      )}
    </div>
  );
}
