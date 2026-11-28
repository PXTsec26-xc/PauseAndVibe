import React from 'react';
import './HeroContent.css';

export default function HeroContent() {
  return (
    <div className="hero-content">
      {/* Eyebrow */}
      <div className="hero-eyebrow">
        WELCOME TO PAUSE &amp; VIBE
      </div>

      {/* Main Heading */}
      <h1 className="hero-title">
        <span className="title-line-1">PAUSE &amp; VIBE</span>
        <span className="title-line-2">THE HEALING STUDIO</span>
      </h1>

      {/* Supporting Headline */}
      <h2 className="hero-supporting-headline">
        Pause. Breathe. Heal. Awaken.
      </h2>

      {/* Description */}
      <p className="hero-description">
        A sacred space to reconnect with your body, calm your <br className="desktop-br" />
        mind, align your energy and awaken your inner self.
      </p>

      {/* Action Buttons */}
      <div className="hero-actions">
        <a href="#about" className="btn-primary">
          Begin Your Journey
        </a>
        <a href="#healing" className="btn-secondary">
          <span>Explore Our Healing</span>
          <svg 
            className="chevron-icon" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </a>
      </div>
    </div>
  );
}
