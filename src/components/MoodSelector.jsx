import React, { useState } from 'react';
import { Link } from '../router/Router.jsx';
import './MoodSelector.css';

const MOODS = [
  {
    id: 'overwhelmed',
    emoji: '🌊',
    feeling: 'Overwhelmed & Busy Mind',
    tagline: 'When thoughts are racing and the nervous system seeks gentle stillness.',
    practices: [
      { name: '4-7-8 Calming Pranayama', duration: '5 mins', category: 'Breathwork', link: '/awareness/breath-meditation' },
      { name: '432 Hz Grounding Sound Bath', duration: '12 mins', category: 'Sound Therapy', link: '/services/sound-healing' },
      { name: 'Restorative Yin Release', duration: '20 mins', category: 'Yoga Practice', link: '/services/yoga' }
    ],
    reflection: 'Give yourself permission to pause. The world can wait while you return to your center.'
  },
  {
    id: 'depleted',
    emoji: '🕯️',
    feeling: 'Fatigued & Low Energy',
    tagline: 'When your reserves are drained and cellular renewal is needed.',
    practices: [
      { name: 'Solar Plexus (Manipura) Radiance', duration: '8 mins', category: 'Chakra Focus', link: '/services/chakra-healing' },
      { name: 'Gentle Vitalizing Flow', duration: '15 mins', category: 'Gentle Yoga', link: '/services/yoga' },
      { name: 'Ayurvedic Ojas Nourishment Guide', duration: 'Reading', category: 'Nutrition', link: '/services/ayurvedic-nutrition' }
    ],
    reflection: 'Energy returns not by pushing forward, but by resting deeply and replenishing from within.'
  },
  {
    id: 'restless',
    emoji: '🍃',
    feeling: 'Restless & Unsettled',
    tagline: 'When energy feels scattered and you yearn for emotional grounding.',
    practices: [
      { name: 'Root Chakra (Muladhara) Grounding', duration: '10 mins', category: 'Chakra Alignment', link: '/services/chakra-healing' },
      { name: 'Mindful Somatic Body Check', duration: '7 mins', category: 'Body Awareness', link: '/explore/emotional-body-map' },
      { name: 'Earth Resonance Sound Therapy', duration: '15 mins', category: 'Sound Therapy', link: '/services/sound-healing' }
    ],
    reflection: 'Root down like a banyan tree. The storm passes across the sky, but the earth beneath remains steady.'
  },
  {
    id: 'heavy-heart',
    emoji: '🌸',
    feeling: 'Tender Heart & Emotional Weight',
    tagline: 'When carrying unexpressed emotions and seeking compassionate release.',
    practices: [
      { name: 'Heart Chakra (Anahata) Awakening', duration: '12 mins', category: 'Chakra Alignment', link: '/services/chakra-healing' },
      { name: 'F-Note Singing Bowl Harmony', duration: '10 mins', category: 'Sound Bath', link: '/services/sound-healing' },
      { name: 'Loving-Kindness Meditation', duration: '15 mins', category: 'Meditation', link: '/services/meditation' }
    ],
    reflection: 'Every feeling has a sacred right to be felt. Breathe warmth into the space between your ribs.'
  },
  {
    id: 'seeking-peace',
    emoji: '✨',
    feeling: 'Seeking Inner Stillness',
    tagline: 'When you are ready to listen to the whisper of silence within.',
    practices: [
      { name: 'Crown Chakra (Sahasrara) Silence', duration: '15 mins', category: 'Spiritual Practice', link: '/services/chakra-healing' },
      { name: 'Tibetan Singing Bowl Meditation', duration: '20 mins', category: 'Sound Healing', link: '/awareness/sound-healing' },
      { name: 'Conscious Awareness Reading', duration: 'Insight', category: 'Education', link: '/awareness' }
    ],
    reflection: 'Silence is not the absence of sound, but the presence of your deepest essence.'
  }
];

export default function MoodSelector() {
  const [selectedMood, setSelectedMood] = useState(MOODS[0]);

  return (
    <div className="mood-selector-container">
      <div className="mood-selector-header">
        <span className="mood-eyebrow">TODAY'S INTENTION</span>
        <h3 className="mood-title">How Is Your Energy Feeling Today?</h3>
        <p className="mood-subtitle">
          Select what resonates with your present state to discover supportive holistic practices.
        </p>
      </div>

      {/* Mood Options Buttons */}
      <div className="mood-chips-grid" role="tablist" aria-label="Feeling Selector">
        {MOODS.map((item) => {
          const isSelected = selectedMood.id === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={isSelected}
              className={`mood-chip ${isSelected ? 'active' : ''}`}
              onClick={() => setSelectedMood(item)}
            >
              <span className="mood-emoji">{item.emoji}</span>
              <span className="mood-chip-text">{item.feeling}</span>
            </button>
          );
        })}
      </div>

      {/* Recommendation Panel */}
      <div className="mood-recommendation-panel" role="tabpanel">
        <div className="mood-panel-intro">
          <div className="mood-tagline-box">
            <h4>{selectedMood.feeling}</h4>
            <p className="mood-tagline">{selectedMood.tagline}</p>
          </div>
          <blockquote className="mood-reflection">
            "{selectedMood.reflection}"
          </blockquote>
        </div>

        <div className="mood-practices-list">
          <span className="practices-label">RECOMMENDED PRACTICES:</span>
          <div className="practices-cards-row">
            {selectedMood.practices.map((practice, idx) => (
              <div key={idx} className="practice-card">
                <div className="practice-card-top">
                  <span className="practice-category">{practice.category}</span>
                  <span className="practice-duration">{practice.duration}</span>
                </div>
                <h5 className="practice-name">{practice.name}</h5>
                <Link to={practice.link} className="practice-link">
                  Explore Practice &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Ethical disclaimer */}
        <div className="mood-disclaimer">
          <span className="disclaimer-dot" aria-hidden="true">•</span>
          <span>
            Non-diagnostic wellness recommendation. Pause &amp; Vibe practices support gentle self-care and relaxation. They are not intended to diagnose, treat, or replace professional medical or mental healthcare.
          </span>
        </div>
      </div>
    </div>
  );
}
