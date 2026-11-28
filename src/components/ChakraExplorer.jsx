import React, { useState } from 'react';
import './ChakraExplorer.css';

export const CHAKRAS_DATA = [
  {
    id: 'sahasrara',
    number: 7,
    sanskrit: 'Sahasrara',
    english: 'Crown Chakra',
    color: '#E04CFF',
    glow: 'rgba(224, 76, 255, 0.45)',
    location: 'Crown of the head & above',
    element: 'Cosmic Consciousness',
    affirmation: 'I am connected to the vast, peaceful presence of life.',
    description: 'The vortex of spiritual unity, timeless stillness, and transcendental awareness. In traditional yogic philosophy, Sahasrara represents the flowering of self-realization.',
    practice: 'Silent seated meditation; observing the breath as pure light moving beyond the crown.'
  },
  {
    id: 'ajna',
    number: 6,
    sanskrit: 'Ajna',
    english: 'Third Eye Chakra',
    color: '#6C5BFF',
    glow: 'rgba(108, 91, 255, 0.45)',
    location: 'Forehead, between the eyebrows',
    element: 'Subtle Light',
    affirmation: 'I trust my inner wisdom, clarity, and intuitive vision.',
    description: 'The seat of intuition, perspective, and inner stillness. Traditional teachings view Ajna as the inner eye that sees beyond duality and temporary agitation.',
    practice: 'Trataka (gentle candle gazing) or steady closed-eye brow-center concentration with slow inhalation.'
  },
  {
    id: 'vishuddha',
    number: 5,
    sanskrit: 'Vishuddha',
    english: 'Throat Chakra',
    color: '#21D7FF',
    glow: 'rgba(33, 215, 255, 0.45)',
    location: 'Throat, vocal center & neck',
    element: 'Ether / Space (Akasha)',
    affirmation: 'I express my authentic truth with clarity, kindness, and grace.',
    description: 'The center of harmonic communication, authentic voice, and sacred sound. Vishuddha invites us to speak truthfully and listen deeply.',
    practice: 'Gentle neck rolls followed by Brahmari (bee breath) humming to vibrate the throat cavity.'
  },
  {
    id: 'anahata',
    number: 4,
    sanskrit: 'Anahata',
    english: 'Heart Chakra',
    color: '#6EFF54',
    glow: 'rgba(110, 255, 84, 0.45)',
    location: 'Center of chest, heart space',
    element: 'Air (Vayu)',
    affirmation: 'I am open to giving and receiving compassion freely.',
    description: 'The bridge between the lower physical roots and upper spiritual realms. Anahata translates to "unstruck sound" — the pure resonance of compassion and forgiveness.',
    practice: 'Heart-opening supported fish pose (Matsyasana) with slow, expansive ribcage breathing.'
  },
  {
    id: 'manipura',
    number: 3,
    sanskrit: 'Manipura',
    english: 'Solar Plexus Chakra',
    color: '#FFD44F',
    glow: 'rgba(255, 212, 79, 0.45)',
    location: 'Upper abdomen, solar plexus',
    element: 'Fire (Agni)',
    affirmation: 'I honor my vitality, inner strength, and personal autonomy.',
    description: 'The internal furnace of digestion, willpower, and transformation. Manipura transmutes both food into energy and life experience into wisdom.',
    practice: 'Gentle spinal twists (Ardha Matsyendrasana) and diaphragmatic breath focusing on core warmth.'
  },
  {
    id: 'svadhisthana',
    number: 2,
    sanskrit: 'Svadhisthana',
    english: 'Sacral Chakra',
    color: '#FF852B',
    glow: 'rgba(255, 133, 43, 0.45)',
    location: 'Lower abdomen, pelvis, sacrum',
    element: 'Water (Jala)',
    affirmation: 'I allow my feelings to flow and celebrate my creative essence.',
    description: 'The center of emotional fluidity, creative inspiration, and adaptability. Like water, Svadhisthana teaches us to move gracefully through change.',
    practice: 'Bound angle pose (Baddha Konasana) with rhythmic pelvic rocking and conscious relaxation.'
  },
  {
    id: 'muladhara',
    number: 1,
    sanskrit: 'Muladhara',
    english: 'Root Chakra',
    color: '#FF3D43',
    glow: 'rgba(255, 61, 67, 0.45)',
    location: 'Base of the spine, pelvic floor',
    element: 'Earth (Prithvi)',
    affirmation: 'I am safe, supported by the earth, and deeply rooted in this moment.',
    description: 'The foundation of the entire energy architecture. Muladhara governs basic stability, trust in life, and physical embodiment.',
    practice: 'Mountain pose (Tadasana) with conscious awareness of soles pressing firmly into the ground.'
  }
];

export default function ChakraExplorer({ compact = false }) {
  const [selectedChakra, setSelectedChakra] = useState(CHAKRAS_DATA[3]); // default Anahata Heart

  return (
    <div className={`chakra-explorer-container ${compact ? 'compact' : ''}`}>
      {!compact && (
        <div className="chakra-explorer-header">
          <span className="chakra-eyebrow">SUBTLE ENERGY ANATOMY</span>
          <h3 className="chakra-title">Interactive Seven Chakras Experience</h3>
          <p className="chakra-subtitle">
            Explore the traditional Sanskrit vortices of awareness along the central spinal axis.
          </p>
        </div>
      )}

      <div className="chakra-interactive-body">
        {/* Chakra Selector Column / Alignment Line */}
        <div className="chakra-spine-column" role="tablist" aria-label="Seven Chakras Selector">
          <div className="spine-glow-line" aria-hidden="true" />
          {CHAKRAS_DATA.map((ch) => {
            const isSelected = selectedChakra.id === ch.id;
            return (
              <button
                key={ch.id}
                role="tab"
                aria-selected={isSelected}
                className={`chakra-pill-button ${isSelected ? 'active' : ''}`}
                style={{
                  '--chakra-col': ch.color,
                  '--chakra-glow': ch.glow
                }}
                onClick={() => setSelectedChakra(ch)}
              >
                <span className="chakra-dot" style={{ backgroundColor: ch.color }} />
                <span className="chakra-number">0{ch.number}</span>
                <span className="chakra-sanskrit-name">{ch.sanskrit}</span>
                <span className="chakra-eng-short">{ch.english}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Chakra Deep-Dive Card */}
        <div 
          className="chakra-detail-card"
          style={{
            borderColor: selectedChakra.color,
            boxShadow: `0 0 35px ${selectedChakra.glow}`
          }}
          role="tabpanel"
        >
          <div className="chakra-card-header">
            <div 
              className="chakra-card-orb"
              style={{
                backgroundColor: selectedChakra.color,
                boxShadow: `0 0 25px ${selectedChakra.color}`
              }}
            >
              <span>0{selectedChakra.number}</span>
            </div>
            <div>
              <span className="chakra-detail-sanskrit">{selectedChakra.sanskrit}</span>
              <h4 className="chakra-detail-english">{selectedChakra.english}</h4>
            </div>
          </div>

          <div className="chakra-meta-grid">
            <div className="chakra-meta-item">
              <span className="meta-label">LOCATION</span>
              <span className="meta-value">{selectedChakra.location}</span>
            </div>
            <div className="chakra-meta-item">
              <span className="meta-label">TRADITIONAL ELEMENT</span>
              <span className="meta-value">{selectedChakra.element}</span>
            </div>
          </div>

          <div className="chakra-body-text">
            <p className="chakra-desc">{selectedChakra.description}</p>
          </div>

          <div className="chakra-practice-box">
            <span className="practice-box-label">CONTEMPLATIVE PRACTICE:</span>
            <p className="practice-box-text">{selectedChakra.practice}</p>
          </div>

          <blockquote className="chakra-affirmation-box">
            "{selectedChakra.affirmation}"
          </blockquote>

          <div className="chakra-tradition-note">
            Traditional yogic subtle energy philosophy for mindfulness and relaxation. Not an empirical diagnostic tool.
          </div>
        </div>
      </div>
    </div>
  );
}
