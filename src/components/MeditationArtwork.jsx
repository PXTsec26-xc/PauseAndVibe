import React, { useState, useEffect, useRef } from 'react';
import './MeditationArtwork.css';

/**
 * Seven Chakra Data
 * Traditional yogic energy centers with anatomical spine coordinates,
 * authentic bīja mantras, traditional symbolism, reflections, and awareness practices.
 */
const CHAKRAS = [
  {
    id: 'crown',
    number: 7,
    name: 'Crown Chakra',
    sanskrit: 'Sahasrāra',
    devanagari: 'सहस्रार',
    position: 'Crown of the head',
    colorName: 'Violet or white',
    colorHex: '#d980fa',
    glowRgba: 'rgba(217, 128, 250, 0.75)',
    elementOrSymbolism: 'Spiritual contemplation, expanded awareness, and transcendence',
    mantraDevanagari: 'ॐ',
    mantraRoman: 'Oṃ',
    mantraCommon: 'Om',
    meaning: 'Sahasrāra is traditionally associated with spiritual contemplation, the search for deeper understanding, and connection with the transcendent. It is often represented through lotus imagery and the symbolism of a thousand petals.',
    reflection: 'What does a sense of meaning, awareness, or spiritual connection mean to me?',
    practice: 'Spend a quiet moment observing your experience without trying to force a particular state of mind.',
    topPercent: 18.2,
    leftPercent: 46.9,
  },
  {
    id: 'third-eye',
    number: 6,
    name: 'Third Eye Chakra',
    sanskrit: 'Ājñā',
    devanagari: 'आज्ञा',
    position: 'Forehead, between the eyebrows',
    colorName: 'Indigo',
    colorHex: '#575fcf',
    glowRgba: 'rgba(87, 95, 207, 0.8)',
    elementOrSymbolism: 'Insight, attention, and inner observation',
    mantraDevanagari: 'ॐ',
    mantraRoman: 'Oṃ',
    mantraCommon: 'Om',
    meaning: 'Ājñā is traditionally associated with insight, discernment, concentration, and intuitive awareness. In spiritual practice, it can serve as a symbol for observing thoughts and examining one\'s perceptions.',
    reflection: 'What can I observe more clearly when I pause before reacting?',
    practice: 'Sit comfortably and observe thoughts as they arise, without needing to follow or suppress them.',
    topPercent: 27.4,
    leftPercent: 47.0,
  },
  {
    id: 'throat',
    number: 5,
    name: 'Throat Chakra',
    sanskrit: 'Viśuddha',
    devanagari: 'विशुद्ध',
    position: 'Throat',
    colorName: 'Light blue',
    colorHex: '#4bcffa',
    glowRgba: 'rgba(75, 207, 250, 0.8)',
    elementOrSymbolism: 'Space or ether in many traditional systems',
    mantraDevanagari: 'हं',
    mantraRoman: 'Haṃ',
    mantraCommon: 'Ham',
    meaning: 'Viśuddha is traditionally associated with communication, listening, self-expression, and speaking thoughtfully. It emphasizes the relationship between expressing oneself and listening with attention.',
    reflection: 'Am I expressing myself honestly and listening carefully to others?',
    practice: 'Take a comfortable breath and consider one thing you wish to communicate clearly and respectfully.',
    topPercent: 41.3,
    leftPercent: 46.8,
  },
  {
    id: 'heart',
    number: 4,
    name: 'Heart Chakra',
    sanskrit: 'Anāhata',
    devanagari: 'अनाहत',
    position: 'Center of the chest',
    colorName: 'Green',
    colorHex: '#2ed573',
    glowRgba: 'rgba(46, 213, 115, 0.8)',
    elementOrSymbolism: 'Air',
    mantraDevanagari: 'यं',
    mantraRoman: 'Yaṃ',
    mantraCommon: 'Yam',
    meaning: 'Anāhata is traditionally associated with compassion, love, kindness, connection, and emotional openness. It represents the importance of relating to oneself and others with care.',
    reflection: 'How can I approach myself and others with greater compassion?',
    practice: 'Bring to mind a person, moment, or quality for which you feel appreciation. Allow the experience to arise naturally.',
    topPercent: 52.2,
    leftPercent: 47.0,
  },
  {
    id: 'solar-plexus',
    number: 3,
    name: 'Solar Plexus Chakra',
    sanskrit: 'Maṇipūra',
    devanagari: 'मणिपूर',
    position: 'Upper abdomen, around the solar plexus',
    colorName: 'Yellow',
    colorHex: '#ffd32a',
    glowRgba: 'rgba(255, 211, 42, 0.8)',
    elementOrSymbolism: 'Fire',
    mantraDevanagari: 'रं',
    mantraRoman: 'Raṃ',
    mantraCommon: 'Ram',
    meaning: 'Maṇipūra is traditionally associated with personal agency, determination, confidence, discipline, and transformation. Fire symbolism represents energy and the capacity to take purposeful action.',
    reflection: 'What is one meaningful action I can take with intention today?',
    practice: 'Sit upright, breathe naturally, and reflect on a goal that matters to you.',
    topPercent: 63.2,
    leftPercent: 46.9,
  },
  {
    id: 'sacral',
    number: 2,
    name: 'Sacral Chakra',
    sanskrit: 'Svādhiṣṭhāna',
    devanagari: 'स्वाधिष्ठान',
    position: 'Lower abdomen',
    colorName: 'Orange',
    colorHex: '#ff9f1a',
    glowRgba: 'rgba(255, 159, 26, 0.8)',
    elementOrSymbolism: 'Water',
    mantraDevanagari: 'वं',
    mantraRoman: 'Vaṃ',
    mantraCommon: 'Vam',
    meaning: 'Svādhiṣṭhāna is traditionally associated with creativity, emotional experience, adaptability, pleasure, and movement. Water symbolism represents fluidity and the capacity to adapt to change.',
    reflection: 'Can I acknowledge my emotions without judging them?',
    practice: 'Notice your emotional state and allow yourself a moment of calm, without forcing any particular feeling.',
    topPercent: 74.4,
    leftPercent: 46.9,
  },
  {
    id: 'root',
    number: 1,
    name: 'Root Chakra',
    sanskrit: 'Mūlādhāra',
    devanagari: 'मूलाधार',
    position: 'Base of the spine',
    colorName: 'Red',
    colorHex: '#ff4757',
    glowRgba: 'rgba(255, 71, 87, 0.8)',
    elementOrSymbolism: 'Earth',
    mantraDevanagari: 'लं',
    mantraRoman: 'Laṃ',
    mantraCommon: 'Lam',
    meaning: 'Mūlādhāra is traditionally associated with grounding, stability, security, and one\'s relationship with the physical world. It represents the foundation of the seven-chakra system in many modern yoga traditions.',
    reflection: 'What helps me feel grounded, present, and secure?',
    practice: 'Sit comfortably, notice the support beneath your body, and observe your natural breathing.',
    topPercent: 85.4,
    leftPercent: 46.9,
  }
];

export default function MeditationArtwork() {
  const [selectedChakra, setSelectedChakra] = useState(null);
  const [hoveredChakra, setHoveredChakra] = useState(null);
  const panelRef = useRef(null);
  const hotspotRefs = useRef({});

  // Close panel on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(e) {
      if (!selectedChakra) return;
      if (panelRef.current && panelRef.current.contains(e.target)) return;
      // Don't close if clicking another hotspot (handled by button onClick)
      const clickedHotspot = Object.values(hotspotRefs.current).some(
        btn => btn && btn.contains(e.target)
      );
      if (!clickedHotspot) {
        setSelectedChakra(null);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setSelectedChakra(null);
      }
    }

    if (selectedChakra) {
      document.addEventListener('pointerdown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedChakra]);

  const handleHotspotClick = (chakra) => {
    setSelectedChakra(prev => (prev?.id === chakra.id ? null : chakra));
  };

  return (
    <div className="meditation-artwork-container">
      {/* Background Cosmic Atmosphere & Radial Blue Aura */}
      <div className="cosmic-blue-glow" aria-hidden="true" />

      {/* Main Illustration Wrapper & Stage */}
      <div className="artwork-wrapper">
        <div className="artwork-stage">
          <img 
            src="/assets/meditation-artwork.webp" 
            alt="Meditation silhouette in lotus posture showing seven aligned glowing chakras, sacred geometry rings, and golden lotus flowers" 
            className="artwork-image"
            loading="eager"
          />

          {/* Interactive Chakras Layer - Seven Anatomical Points */}
          <div 
            className="chakra-interactive-layer" 
            role="group" 
            aria-label="Seven Chakras of the Human Energy System"
          >
            {CHAKRAS.map((chakra) => {
              const isSelected = selectedChakra?.id === chakra.id;
              const isHovered = hoveredChakra?.id === chakra.id;

              return (
                <div
                  key={chakra.id}
                  className={`chakra-hotspot-wrapper ${isSelected ? 'is-selected' : ''}`}
                  style={{
                    top: `${chakra.topPercent}%`,
                    left: `${chakra.leftPercent}%`
                  }}
                >
                  <button
                    ref={el => (hotspotRefs.current[chakra.id] = el)}
                    type="button"
                    className={`chakra-hotspot-btn chakra-${chakra.id} ${isSelected ? 'active' : ''}`}
                    aria-label={`${chakra.name} | ${chakra.sanskrit} (${chakra.devanagari}), ${chakra.position}. Click to view traditional meaning and reflection practice.`}
                    aria-expanded={isSelected}
                    aria-controls="chakra-info-panel"
                    onClick={() => handleHotspotClick(chakra)}
                    onMouseEnter={() => setHoveredChakra(chakra)}
                    onMouseLeave={() => setHoveredChakra(null)}
                    onFocus={() => setHoveredChakra(chakra)}
                    onBlur={() => setHoveredChakra(null)}
                    style={{
                      '--chakra-color': chakra.colorHex,
                      '--chakra-glow': chakra.glowRgba
                    }}
                  >
                    {/* Concentric subtle aura ring and luminous center */}
                    <span className="chakra-aura-ring" aria-hidden="true" />
                    <span className="chakra-core-point" aria-hidden="true" />
                  </button>

                  {/* Gentle hover/focus badge when panel is not open */}
                  {isHovered && !selectedChakra && (
                    <div className="chakra-hover-badge" role="tooltip" aria-hidden="true">
                      <span className="hover-sanskrit">{chakra.sanskrit}</span>
                      <span className="hover-devanagari">({chakra.devanagari})</span>
                      <span className="hover-sep">•</span>
                      <span className="hover-english">{chakra.name}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Compact Information Panel */}
          {selectedChakra && (
            <div 
              ref={panelRef}
              id="chakra-info-panel"
              className="chakra-info-panel"
              role="dialog"
              aria-modal="false"
              aria-label={`${selectedChakra.name} Traditional Symbolism`}
              style={{
                '--active-color': selectedChakra.colorHex,
                '--active-glow': selectedChakra.glowRgba
              }}
            >
              {/* Panel Header */}
              <div className="panel-header">
                <div className="panel-eyebrow">
                  <span className="eyebrow-pip" style={{ backgroundColor: selectedChakra.colorHex }} />
                  <span>CHAKRA {selectedChakra.number} • {selectedChakra.position.toUpperCase()}</span>
                </div>
                <button
                  type="button"
                  className="panel-close-btn"
                  onClick={() => setSelectedChakra(null)}
                  aria-label="Close chakra information panel"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Title Section */}
              <div className="panel-title-block">
                <div className="panel-title-main">
                  <span className="title-devanagari">{selectedChakra.devanagari}</span>
                  <span className="title-sanskrit">{selectedChakra.sanskrit}</span>
                </div>
                <div className="panel-title-english">{selectedChakra.name}</div>
              </div>

              {/* Attributes Grid / Chips */}
              <div className="panel-attributes-grid">
                <div className="attr-chip">
                  <span className="attr-label">Color:</span>
                  <span className="attr-val color-val">
                    <span className="color-swatch" style={{ backgroundColor: selectedChakra.colorHex }} />
                    {selectedChakra.colorName}
                  </span>
                </div>
                <div className="attr-chip">
                  <span className="attr-label">Element / Symbol:</span>
                  <span className="attr-val">{selectedChakra.elementOrSymbolism}</span>
                </div>
                <div className="attr-chip mantra-chip">
                  <span className="attr-label">Bīja Mantra:</span>
                  <span className="attr-val mantra-val">
                    <strong className="mantra-deva">{selectedChakra.mantraDevanagari}</strong>
                    <span className="mantra-trans">({selectedChakra.mantraRoman} / {selectedChakra.mantraCommon})</span>
                  </span>
                </div>
              </div>

              {/* Meaning */}
              <div className="panel-section">
                <div className="section-label">Traditional Meaning</div>
                <p className="panel-text">{selectedChakra.meaning}</p>
              </div>

              {/* Contemplative Reflection */}
              <div className="panel-section reflection-section">
                <div className="section-label">Contemplative Reflection</div>
                <blockquote className="panel-quote">"{selectedChakra.reflection}"</blockquote>
              </div>

              {/* Awareness Practice */}
              <div className="panel-section practice-section">
                <div className="section-label">Awareness Practice</div>
                <p className="panel-text practice-text">{selectedChakra.practice}</p>
              </div>

              {/* Yogic Symbolism Note */}
              <div className="panel-footer-note">
                Traditional spiritual symbolism for contemplative practice.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
