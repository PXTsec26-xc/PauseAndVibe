import React from 'react';
import { Link, useRouter } from '../router/Router.jsx';
import EmotionalBodyMap from '../components/EmotionalBodyMap.jsx';
import SoundLibrary from '../components/SoundLibrary.jsx';
import './ExplorePage.css';

export default function ExplorePage() {
  const { currentPath } = useRouter();

  const isBodyMap = currentPath.includes('/explore/emotional-body-map');
  const isSoundLibrary = currentPath.includes('/explore/sound-library');
  const isOverview = !isBodyMap && !isSoundLibrary;

  return (
    <div className="subpage-container explore-page">
      {/* Subpage Header */}
      <section className="subpage-hero">
        <span className="subpage-eyebrow">INTERACTIVE WELLNESS EXPERIENCES</span>
        <h1 className="subpage-title">Explore Sanctuary Tools</h1>
        <p className="subpage-lead">
          Engage with experiential mindfulness tools designed to deepen somatic awareness and acoustic harmony.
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
          <Link 
            to="/explore/sound-library" 
            className={`explore-nav-btn ${isSoundLibrary ? 'active' : ''}`}
          >
            Sound Healing Library
          </Link>
        </div>
      </section>

      {/* Overview Cards if on /explore */}
      {isOverview && (
        <div className="explore-overview-grid">
          <div className="explore-feature-card">
            <span className="feature-badge">3D INTERACTIVE SOMATICS</span>
            <h3>Emotional Body Map</h3>
            <p>
              Rotate a 360-degree human anatomical silhouette, explore where chronic stress and emotional tension 
              accumulate across seven primary bodily regions, and discover supportive movement and breath practices.
            </p>
            <div className="feature-tags">
              <span>360° Rotation</span>
              <span>Regional Focus</span>
              <span>Somatic Breathwork</span>
            </div>
            <Link to="/explore/emotional-body-map" className="btn-primary">
              Launch Body Map &rarr;
            </Link>
          </div>

          <div className="explore-feature-card">
            <span className="feature-badge">ACOUSTIC RESONANCE</span>
            <h3>Sound Healing Library</h3>
            <p>
              Immerse in authentic crystal and Tibetan singing bowl frequencies (including 432 Hz and 528 Hz harmonics). 
              Features real-time playback, volume controls, persistent favorites, and gentle meditation pacing.
            </p>
            <div className="feature-tags">
              <span>Singing Bowls</span>
              <span>432Hz &amp; 528Hz</span>
              <span>Save Favorites</span>
            </div>
            <Link to="/explore/sound-library" className="btn-primary">
              Enter Sound Library &rarr;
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

      {/* Render Sound Library */}
      {isSoundLibrary && (
        <section className="explore-tool-section">
          <SoundLibrary />
        </section>
      )}
    </div>
  );
}
