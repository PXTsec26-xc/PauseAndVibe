import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { BODY_MAP_CHAKRAS } from '../data/chakrasData.js';
import './EmotionalBodyMap.css';

// Ordered top-to-bottom along the body for natural visual & keyboard tab order
const CHAKRAS_TOP_TO_BOTTOM = [...BODY_MAP_CHAKRAS].sort((a, b) => b.number - a.number);

export default function EmotionalBodyMap() {
  // Explicitly start with no chakra selected so visitors choose freely
  const [selectedChakraId, setSelectedChakraId] = useState(null);
  const [hoveredChakraId, setHoveredChakraId] = useState(null);
  const [imageStatus, setImageStatus] = useState('loading');
  const hotspotRefs = useRef({});
  const imageRef = useRef(null);

  useEffect(() => {
    const img = imageRef.current;
    if (img && img.complete) {
      setImageStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
    }
  }, []);

  const selectedChakra = useMemo(
    () => BODY_MAP_CHAKRAS.find((chakra) => chakra.id === selectedChakraId) || null,
    [selectedChakraId]
  );

  const selectedIndex = useMemo(
    () => BODY_MAP_CHAKRAS.findIndex((chakra) => chakra.id === selectedChakraId),
    [selectedChakraId]
  );

  const handleSelectChakra = useCallback((chakraId) => {
    setSelectedChakraId(chakraId);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedChakraId(null);
  }, []);

  const handlePreviousChakra = useCallback(() => {
    if (selectedIndex === -1) {
      setSelectedChakraId(BODY_MAP_CHAKRAS[BODY_MAP_CHAKRAS.length - 1].id);
      return;
    }
    const prevIdx = (selectedIndex - 1 + BODY_MAP_CHAKRAS.length) % BODY_MAP_CHAKRAS.length;
    setSelectedChakraId(BODY_MAP_CHAKRAS[prevIdx].id);
  }, [selectedIndex]);

  const handleNextChakra = useCallback(() => {
    if (selectedIndex === -1) {
      setSelectedChakraId(BODY_MAP_CHAKRAS[0].id);
      return;
    }
    const nextIdx = (selectedIndex + 1) % BODY_MAP_CHAKRAS.length;
    setSelectedChakraId(BODY_MAP_CHAKRAS[nextIdx].id);
  }, [selectedIndex]);

  // Arrow-key navigation between hotspot markers on the body
  const handleHotspotKeyDown = useCallback((event, chakra) => {
    const idx = CHAKRAS_TOP_TO_BOTTOM.findIndex((item) => item.id === chakra.id);
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      const next = CHAKRAS_TOP_TO_BOTTOM[(idx + 1) % CHAKRAS_TOP_TO_BOTTOM.length];
      setSelectedChakraId(next.id);
      hotspotRefs.current[next.id]?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev =
        CHAKRAS_TOP_TO_BOTTOM[(idx - 1 + CHAKRAS_TOP_TO_BOTTOM.length) % CHAKRAS_TOP_TO_BOTTOM.length];
      setSelectedChakraId(prev.id);
      hotspotRefs.current[prev.id]?.focus();
    } else if (event.key === 'Escape') {
      setSelectedChakraId(null);
    }
  }, []);

  const prevChakraTarget =
    selectedIndex !== -1
      ? BODY_MAP_CHAKRAS[(selectedIndex - 1 + BODY_MAP_CHAKRAS.length) % BODY_MAP_CHAKRAS.length]
      : null;

  const nextChakraTarget =
    selectedIndex !== -1
      ? BODY_MAP_CHAKRAS[(selectedIndex + 1) % BODY_MAP_CHAKRAS.length]
      : null;

  return (
    <section
      className="emotional-body-map-container"
      aria-label="Interactive 7-Chakra Emotional Body Map"
    >
      {/* Header */}
      <header className="body-map-header">
        <span className="map-eyebrow">SUBTLE ENERGY &amp; SOMATIC SELF-REFLECTION</span>
        <h2 className="map-title">
          Interactive 7-Chakra <span className="title-highlight">Emotional Body Map</span>
        </h2>
        <p className="map-subtitle">
          Explore the seven traditional energy centres aligned along the human body&apos;s central
          axis. Select any chakra on the figure to illuminate its centre and reflect on its
          traditional themes.
        </p>
      </header>

      {/* Main Split Workspace: Body Visualization + Information Panel */}
      <div className="chakra-map-workspace">
        {/* Left Column (Top on Mobile): Interactive Body Stage */}
        <div className="chakra-body-column">
          <div
            className="chakra-body-frame"
            style={
              selectedChakra
                ? {
                    '--active-chakra-color': selectedChakra.colorHex,
                    '--active-chakra-glow': selectedChakra.glowRgba
                  }
                : undefined
            }
          >
            <div className="chakra-body-stage">
              {imageStatus === 'loading' && (
                <div className="chakra-stage-status" role="status" aria-live="polite">
                  <span className="chakra-stage-spinner" aria-hidden="true" />
                  <span>Loading 7-chakra visual map...</span>
                </div>
              )}

              {imageStatus === 'error' ? (
                <div className="chakra-stage-fallback" role="alert">
                  <p className="chakra-fallback-title">Chakra visual illustration could not be loaded</p>
                  <p className="chakra-fallback-copy">
                    You can still explore all 7 energy centres along the axis or from the interactive
                    directory panel.
                  </p>
                </div>
              ) : (
                <img
                  ref={imageRef}
                  src="/assets/chakra-body-map.jpg"
                  alt="Realistic human figure showing all seven chakras illuminated along the central spine axis"
                  className={`chakra-body-image ${imageStatus === 'loaded' ? 'is-loaded' : 'is-loading'}`}
                  width="557"
                  height="1024"
                  draggable="false"
                  onLoad={() => setImageStatus('loaded')}
                  onError={() => setImageStatus('error')}
                />
              )}

              {/* Subtle Vertical Central Energy Channel Connecting All 7 Chakras */}
              <svg
                className={`energy-spine-svg ${selectedChakra ? 'has-selection' : ''}`}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="pvSushumnaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" stopOpacity="0.85" />
                    <stop offset="16%" stopColor="#6366f1" stopOpacity="0.85" />
                    <stop offset="33%" stopColor="#38bdf8" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#22c55e" stopOpacity="0.85" />
                    <stop offset="68%" stopColor="#eab308" stopOpacity="0.85" />
                    <stop offset="84%" stopColor="#f97316" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <line
                  x1="49.15"
                  y1="5.2"
                  x2="49.15"
                  y2="54.9"
                  stroke="url(#pvSushumnaGrad)"
                  strokeWidth={selectedChakra ? '0.65' : '0.45'}
                  strokeLinecap="round"
                  className="energy-spine-line"
                />
              </svg>

              {/* Seven Accurately Positioned Interactive Chakra Hotspots */}
              {CHAKRAS_TOP_TO_BOTTOM.map((chakra) => {
                const isSelected = selectedChakraId === chakra.id;
                const isHovered = hoveredChakraId === chakra.id;

                return (
                  <button
                    key={chakra.id}
                    ref={(el) => {
                      hotspotRefs.current[chakra.id] = el;
                    }}
                    type="button"
                    className={`chakra-hotspot ${isSelected ? 'is-active' : ''} ${
                      isHovered ? 'is-hovered' : ''
                    }`}
                    style={{
                      left: `${chakra.xPercent}%`,
                      top: `${chakra.yPercent}%`,
                      '--chakra-color': chakra.colorHex,
                      '--chakra-glow': chakra.glowRgba
                    }}
                    onClick={() => handleSelectChakra(chakra.id)}
                    onMouseEnter={() => setHoveredChakraId(chakra.id)}
                    onMouseLeave={() => setHoveredChakraId(null)}
                    onKeyDown={(e) => handleHotspotKeyDown(e, chakra)}
                    aria-pressed={isSelected}
                    aria-label={`${chakra.number}. ${chakra.sanskritDevanagari} (${chakra.sanskritName}) — ${chakra.englishName}, ${chakra.colorName}, located at ${chakra.location}`}
                    data-chakra-id={chakra.id}
                  >
                    {isSelected && <span className="chakra-hotspot-pulse" aria-hidden="true" />}
                    <span className="chakra-hotspot-ring" aria-hidden="true" />
                    <span className="chakra-hotspot-core" aria-hidden="true" />
                    <span
                      className={`chakra-hotspot-tag ${
                        isSelected || isHovered ? 'is-visible' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {chakra.sanskritName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="body-stage-hint">
            Click or tap any glowing marker along the central axis (use Up/Down keys when focused)
          </p>
        </div>

        {/* Right Column (Bottom on Mobile): Detailed Chakra Information Panel */}
        <div
          className="ebm-info-panel"
          aria-live="polite"
          style={
            selectedChakra
              ? {
                  '--panel-accent': selectedChakra.colorHex,
                  '--panel-glow': selectedChakra.glowRgba
                }
              : undefined
          }
        >
          {!selectedChakra ? (
            /* Unselected Initial Overview State */
            <div className="chakra-overview-state">
              <div className="panel-status-row">
                <span className="panel-status-dot idle" aria-hidden="true" />
                <span className="panel-status-label">ALL 7 CHAKRAS &bull; READY TO EXPLORE</span>
              </div>

              <h3 className="panel-overview-title">Choose a Chakra to Begin</h3>
              <p className="panel-overview-intro">
                No centre is pre-selected. Select any marker directly on the body illustration—or
                choose one of the seven traditional centres below—to illuminate its position and
                read its meaning.
              </p>

              <div className="chakra-directory-list" role="list" aria-label="Seven chakras directory">
                {BODY_MAP_CHAKRAS.map((chakra) => (
                  <button
                    key={chakra.id}
                    type="button"
                    role="listitem"
                    className="chakra-directory-item"
                    style={{
                      '--item-color': chakra.colorHex,
                      '--item-glow': chakra.glowRgba
                    }}
                    onClick={() => handleSelectChakra(chakra.id)}
                  >
                    <span className="directory-swatch" aria-hidden="true" />
                    <span className="directory-number">{chakra.number}.</span>
                    <span className="directory-names">
                      <span className="directory-sanskrit">
                        <span lang="sa">{chakra.sanskritDevanagari}</span> ({chakra.sanskritName})
                      </span>
                      <span className="directory-english">
                        {chakra.englishName} &middot; {chakra.location}
                      </span>
                    </span>
                    <span className="directory-color-label">{chakra.colorName}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Selected Active Chakra Detail Card */
            <div key={selectedChakra.id} className="chakra-detail-state">
              {/* Active-state Header & Colour Indicator */}
              <div className="panel-status-row is-active">
                <span className="panel-status-indicator">
                  <span className="panel-status-dot active" aria-hidden="true" />
                  <span className="panel-status-label">
                    ACTIVE CENTER &bull; {selectedChakra.number} OF 7
                  </span>
                </span>
                <span className="chakra-color-badge">
                  <span className="color-dot" aria-hidden="true" />
                  Colour: {selectedChakra.colorName}
                </span>
              </div>

              {/* Sanskrit Devanagari, Transliteration & English Name */}
              <div className="chakra-title-block">
                <span className="chakra-sanskrit-line">
                  <span className="chakra-devanagari" lang="sa">
                    {selectedChakra.sanskritDevanagari}
                  </span>
                  <span className="chakra-translit">({selectedChakra.sanskritName})</span>
                </span>
                <h3 className="chakra-english-heading">{selectedChakra.englishName}</h3>
              </div>

              {/* Anatomical Location */}
              <div className="chakra-meta-box">
                <span className="meta-box-label">ANATOMICAL LOCATION</span>
                <p className="meta-box-value">{selectedChakra.location}</p>
              </div>

              {/* Traditional Description */}
              <div className="chakra-description-block">
                <h4 className="detail-subheading">Traditional Meaning</h4>
                <p className="chakra-description-text">{selectedChakra.description}</p>
              </div>

              {/* Associated Emotional & Wellness Themes */}
              <div className="chakra-themes-block">
                <h4 className="detail-subheading">Associated Themes</h4>
                <ul className="chakra-themes-list" aria-label="Associated themes">
                  {selectedChakra.themes.map((theme) => (
                    <li key={theme} className="chakra-theme-chip">
                      {theme}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Previous / Next / Reset Navigation Controls */}
              <div className="chakra-controls-bar" role="group" aria-label="Chakra navigation controls">
                <button
                  type="button"
                  className="chakra-nav-control-btn"
                  onClick={handlePreviousChakra}
                  aria-label={`Previous chakra: ${prevChakraTarget?.sanskritName} (${prevChakraTarget?.englishName})`}
                >
                  &larr; Previous Chakra
                </button>

                <button
                  type="button"
                  className="chakra-nav-control-btn"
                  onClick={handleNextChakra}
                  aria-label={`Next chakra: ${nextChakraTarget?.sanskritName} (${nextChakraTarget?.englishName})`}
                >
                  Next Chakra &rarr;
                </button>

                <button
                  type="button"
                  className="chakra-reset-btn"
                  onClick={handleReset}
                  aria-label="Reset selection and view all seven chakras"
                >
                  Reset / View All Chakras
                </button>
              </div>

              {/* Quick Switcher for Direct Selection Across All 7 Chakras */}
              <div className="chakra-quick-switcher" aria-label="Switch directly to another chakra">
                <span className="quick-switcher-label">Select another chakra:</span>
                <div className="quick-switcher-pills">
                  {BODY_MAP_CHAKRAS.map((item) => {
                    const active = item.id === selectedChakra.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`quick-chakra-pill ${active ? 'active' : ''}`}
                        style={{
                          '--pill-color': item.colorHex,
                          '--pill-glow': item.glowRgba
                        }}
                        onClick={() => handleSelectChakra(item.id)}
                        aria-pressed={active}
                        aria-label={`Select ${item.sanskritName} (${item.englishName})`}
                        title={`${item.number}. ${item.sanskritName} — ${item.englishName}`}
                      >
                        <span className="quick-pill-dot" aria-hidden="true" />
                        <span>{item.sanskritName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Mandatory Educational & Non-Clinical Disclosure */}
          <footer className="chakra-wellness-disclaimer">
            <p>
              <strong>Wellness &amp; Self-Reflection Notice:</strong> This interactive body map
              shares traditional yogic chakra symbolism for mindfulness education and personal
              reflection only. It does not scientifically diagnose, treat, or cure any physical or
              mental health condition.
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
