import React, { useState, useMemo } from 'react';
import { useAudioPlayer } from '../context/AudioPlayerContext.jsx';
import './SoundLibrary.css';

export default function SoundLibrary() {
  const {
    tracks,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackSpeed,
    repeatMode,
    isShuffle,
    isLoading,
    audioError,
    showEmbedPlayer,
    isSynthLayerActive,
    favorites,
    recentlyPlayed,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolumeLevel,
    toggleMute,
    setSpeed,
    toggleRepeat,
    toggleShuffle,
    toggleFavorite,
    toggleSynthLayer,
    setShowEmbedPlayer,
    setIsExpanded
  } = useAudioPlayer();

  const [activeCategory, setActiveCategory] = useState('All');
  const [activeFrequency, setActiveFrequency] = useState('All');
  const [activeViewTab, setActiveViewTab] = useState('all'); // 'all', 'featured', 'recent', 'favorites'
  const [searchQuery, setSearchQuery] = useState('');
  const [isSpeedOpen, setIsSpeedOpen] = useState(false);

  // Available categories & frequencies
  const CATEGORIES = [
    'All',
    'Solfeggio Frequencies',
    'Meditation',
    'Theta Waves',
    'OM Chanting',
    'Deep Relaxation',
    'Chakra Soundscapes'
  ];

  const FREQUENCIES = ['All', '396', '417', '432', '528', '7'];

  // Format seconds to mm:ss or hh:mm:ss
  const formatTime = (secs) => {
    if (!secs || isNaN(secs) || secs < 0) return '0:00';
    const s = Math.floor(secs);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const remSecs = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(remSecs)}`;
    return `${mins}:${pad(remSecs)}`;
  };

  // Filtered tracks list
  const filteredTracks = useMemo(() => {
    return tracks.filter((track) => {
      // Category filter
      if (activeCategory !== 'All' && track.category !== activeCategory) {
        return false;
      }
      // Frequency filter
      if (activeFrequency !== 'All' && String(track.frequency) !== activeFrequency) {
        return false;
      }
      // View tab filter
      if (activeViewTab === 'featured' && !track.is_featured) {
        return false;
      }
      if (activeViewTab === 'favorites' && !favorites.includes(track.id)) {
        return false;
      }
      if (activeViewTab === 'recent' && !recentlyPlayed.includes(track.id)) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = track.title.toLowerCase().includes(q);
        const matchesArtist = track.artist.toLowerCase().includes(q);
        const matchesDesc = track.description?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesArtist && !matchesDesc) {
          return false;
        }
      }
      return true;
    });
  }, [tracks, activeCategory, activeFrequency, activeViewTab, searchQuery, favorites, recentlyPlayed]);

  const isCurrentFav = favorites.includes(currentTrack?.id);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="sound-library-container">
      {/* Header */}
      <header className="sound-library-header">
        <span className="library-eyebrow">ACOUSTIC SANCTUARY &bull; COMPLETE AUDIO SUITE</span>
        <h2 className="library-title">Sound Healing &amp; Vibration Library</h2>
        <p className="library-subtitle">
          Immerse in verified solfeggio frequencies, binaural brainwave entrainment, and sacred vocal mantras. 
          Curated for meditative stillness, nervous system regulation, and deep somatic harmony.
        </p>
      </header>

      {/* 
        MASTER PLAYER STATION
      */}
      {currentTrack && (
        <section className="active-player-station" aria-label="Active Sound Healing Station">
          <div className="station-grid">
            {/* Left: Interactive Artwork Card */}
            <div className="station-art-col">
              <div 
                className={`station-art-wrapper ${isPlaying ? 'is-playing-resonance' : ''}`}
                onClick={() => setIsExpanded(true)}
                title="Click to view full sanctuary player"
              >
                <img 
                  src={currentTrack.artwork_url || '/assets/artwork/track-432-om.svg'} 
                  alt={currentTrack.title}
                  className="station-art-img" 
                />
                {currentTrack.frequency && (
                  <span className="station-freq-badge">
                    {currentTrack.frequency} Hz
                  </span>
                )}
                {isPlaying && <div className="station-ripple-aura" aria-hidden="true" />}
              </div>
            </div>

            {/* Right: Master Controls & Track Metadata */}
            <div className="station-info-col">
              <div className="station-meta-header">
                <div className="station-badge-row">
                  <span className="station-cat-pill">{currentTrack.category}</span>
                  <span className="station-duration-pill">{currentTrack.duration}</span>
                  {currentTrack.is_featured ? <span className="station-featured-pill">★ Featured</span> : null}
                </div>
                <h3 className="station-track-title">{currentTrack.title}</h3>
                <h4 className="station-track-artist">Artist: <strong>{currentTrack.artist}</strong></h4>
                <p className="station-track-desc">{currentTrack.description}</p>
              </div>

              {/* Verified Source / Official Listening Options */}
              <div className="station-source-card">
                <div className="source-card-header">
                  <span className="source-verified-tag">✓ Official Artist Recording</span>
                  <span className="source-legal-note">Original Master Recording</span>
                </div>

                <div className="source-buttons-row">
                  {currentTrack.official_link && (
                    <a 
                      href={currentTrack.official_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="source-action-btn primary-source-btn"
                    >
                      Listen on Official Channel &rarr;
                    </a>
                  )}

                  {currentTrack.embed_url && (
                    <button 
                      className={`source-action-btn embed-btn ${showEmbedPlayer ? 'active' : ''}`}
                      onClick={() => setShowEmbedPlayer(!showEmbedPlayer)}
                    >
                      {showEmbedPlayer ? 'Hide Official Stream' : 'Open Official Player'}
                    </button>
                  )}

                  <button 
                    className={`source-action-btn synth-btn ${isSynthLayerActive ? 'active' : ''}`}
                    onClick={toggleSynthLayer}
                  >
                    {isSynthLayerActive ? '🥣 Live Synth Layer: Active' : '🥣 Activate Live Acoustic Bowl'}
                  </button>
                </div>

                {/* Inline Embed Player if toggled */}
                {showEmbedPlayer && currentTrack.embed_url && (
                  <div className="station-embed-drawer">
                    <iframe 
                      src={currentTrack.embed_url} 
                      title={`Official stream for ${currentTrack.title}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="station-embed-iframe"
                    />
                  </div>
                )}
              </div>

              {/* Progress Slider */}
              <div className="station-timeline-box">
                <div className="timeline-labels">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <div 
                  className="timeline-slider-wrap"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = (e.clientX - rect.left) / rect.width;
                    seek(ratio * duration);
                  }}
                >
                  <div className="timeline-track-bg">
                    <div 
                      className="timeline-track-fill" 
                      style={{ width: `${progressPercent}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Player Controls Row */}
              <div className="station-controls-bar">
                <div className="controls-left">
                  <button 
                    className={`ctrl-icon-btn ${isShuffle ? 'active' : ''}`}
                    onClick={toggleShuffle}
                    title="Toggle Shuffle"
                    aria-label="Toggle Shuffle"
                  >
                    🔀
                  </button>

                  <button 
                    className="ctrl-icon-btn"
                    onClick={prevTrack}
                    title="Previous Track"
                    aria-label="Previous Track"
                  >
                    ⏮
                  </button>

                  <button 
                    className="station-master-play-btn"
                    onClick={togglePlay}
                    title={isPlaying ? 'Pause' : 'Play'}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isLoading ? (
                      <span className="station-loading-spinner" />
                    ) : isPlaying ? (
                      '⏸ Pause'
                    ) : (
                      '▶ Play Session'
                    )}
                  </button>

                  <button 
                    className="ctrl-icon-btn"
                    onClick={nextTrack}
                    title="Next Track"
                    aria-label="Next Track"
                  >
                    ⏭
                  </button>

                  <button 
                    className={`ctrl-icon-btn ${repeatMode !== 'off' ? 'active' : ''}`}
                    onClick={toggleRepeat}
                    title={`Repeat: ${repeatMode}`}
                    aria-label={`Repeat mode ${repeatMode}`}
                  >
                    {repeatMode === 'one' ? '🔂' : '🔁'}
                  </button>
                </div>

                <div className="controls-right">
                  {/* Volume Control */}
                  <div className="station-vol-group">
                    <button className="ctrl-icon-btn" onClick={toggleMute} aria-label="Toggle mute">
                      {isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
                    </button>
                    <input 
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={(e) => setVolumeLevel(Number(e.target.value))}
                      className="station-vol-slider"
                      aria-label="Volume slider"
                    />
                  </div>

                  {/* Playback Speed Menu */}
                  <div className="station-speed-wrapper">
                    <button 
                      className="speed-trigger-btn"
                      onClick={() => setIsSpeedOpen(!isSpeedOpen)}
                    >
                      {playbackSpeed}x
                    </button>
                    {isSpeedOpen && (
                      <div className="speed-dropdown">
                        {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                          <button 
                            key={s}
                            className={`speed-dropdown-item ${playbackSpeed === s ? 'active' : ''}`}
                            onClick={() => { setSpeed(s); setIsSpeedOpen(false); }}
                          >
                            {s}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Favorite Toggle */}
                  <button 
                    className={`ctrl-icon-btn fav-star ${isCurrentFav ? 'favorited' : ''}`}
                    onClick={() => toggleFavorite(currentTrack.id)}
                    title={isCurrentFav ? 'Remove from favorites' : 'Add to favorites'}
                    aria-label="Favorite"
                  >
                    {isCurrentFav ? '❤️' : '🤍'}
                  </button>
                </div>
              </div>

              {audioError && (
                <div className="station-audio-note" role="alert">
                  <span>ℹ️ {audioError}</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 
        BROWSING & FILTER SECTION
      */}
      <section className="library-browsing-section" aria-label="Browse Audio Catalogue">
        {/* Top Control Bar: Search & View Tabs */}
        <div className="catalogue-top-bar">
          <div className="catalogue-view-tabs" role="tablist">
            <button 
              className={`catalogue-tab ${activeViewTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveViewTab('all')}
              role="tab"
              aria-selected={activeViewTab === 'all'}
            >
              All Tracks ({tracks.length})
            </button>
            <button 
              className={`catalogue-tab ${activeViewTab === 'featured' ? 'active' : ''}`}
              onClick={() => setActiveViewTab('featured')}
              role="tab"
              aria-selected={activeViewTab === 'featured'}
            >
              Featured Sanctuary Tracks
            </button>
            <button 
              className={`catalogue-tab ${activeViewTab === 'recent' ? 'active' : ''}`}
              onClick={() => setActiveViewTab('recent')}
              role="tab"
              aria-selected={activeViewTab === 'recent'}
            >
              Recently Played
            </button>
            <button 
              className={`catalogue-tab ${activeViewTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setActiveViewTab('favorites')}
              role="tab"
              aria-selected={activeViewTab === 'favorites'}
            >
              Saved Favorites ({favorites.length})
            </button>
          </div>

          <div className="catalogue-search-box">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input 
              type="text"
              placeholder="Search by track title, artist, or frequency..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="catalogue-search-input"
              aria-label="Search sound library"
            />
            {searchQuery && (
              <button 
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div className="filters-row">
          <span className="filter-label">Category:</span>
          <div className="filter-chips-list">
            {CATEGORIES.map((cat) => (
              <button 
                key={cat}
                className={`filter-chip ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Frequency Filters */}
        <div className="filters-row frequency-row">
          <span className="filter-label">Frequency:</span>
          <div className="filter-chips-list">
            {FREQUENCIES.map((freq) => (
              <button 
                key={freq}
                className={`filter-chip freq-chip ${activeFrequency === freq ? 'active' : ''}`}
                onClick={() => setActiveFrequency(freq)}
              >
                {freq === 'All' ? 'All Frequencies' : `${freq} Hz`}
              </button>
            ))}
          </div>
        </div>

        {/* Tracks Grid */}
        <div className="tracks-catalogue-grid">
          {filteredTracks.length === 0 ? (
            <div className="no-tracks-found">
              <h4>No Sanctuary Tracks Found</h4>
              <p>No tracks match the selected filters or search query. Try clearing filters or searching for another tone.</p>
              <button 
                className="btn-secondary"
                onClick={() => {
                  setActiveCategory('All');
                  setActiveFrequency('All');
                  setActiveViewTab('all');
                  setSearchQuery('');
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredTracks.map((track) => {
              const isSelected = currentTrack?.id === track.id;
              const isFav = favorites.includes(track.id);

              return (
                <article 
                  key={track.id}
                  className={`track-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => playTrack(track)}
                >
                  <div className="track-card-art-box">
                    <img 
                      src={track.artwork_url || '/assets/artwork/track-432-om.svg'} 
                      alt={track.title}
                      className="track-card-art" 
                    />
                    {track.frequency && (
                      <span className="card-freq-tag">{track.frequency} Hz</span>
                    )}
                    <div className="card-hover-play">
                      {isSelected && isPlaying ? '⏸' : '▶'}
                    </div>
                  </div>

                  <div className="track-card-content">
                    <div className="card-meta-top">
                      <span className="card-cat">{track.category}</span>
                      <span className="card-duration">{track.duration}</span>
                    </div>

                    <h4 className="track-card-title">{track.title}</h4>
                    <span className="track-card-artist">{track.artist}</span>
                    <p className="track-card-desc">{track.description}</p>

                    <div className="track-card-actions">
                      <button 
                        className={`card-play-action ${isSelected && isPlaying ? 'playing' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isSelected) {
                            togglePlay();
                          } else {
                            playTrack(track);
                          }
                        }}
                      >
                        {isSelected && isPlaying ? 'Pause ⏸' : 'Play ▶'}
                      </button>

                      {track.official_link && (
                        <a 
                          href={track.official_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-stream-link"
                          onClick={(e) => e.stopPropagation()}
                          title="Listen on official channel"
                        >
                          Official Stream ↗
                        </a>
                      )}

                      <button 
                        className={`card-fav-action ${isFav ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(track.id);
                        }}
                        title={isFav ? 'Favorited' : 'Favorite'}
                        aria-label="Toggle favorite"
                      >
                        {isFav ? '❤️' : '🤍'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Ethical Audio Care Notice */}
      <footer className="sound-ethical-note">
        <span className="note-star">&#10022;</span>
        <div>
          <h4>Sanctuary Audio Integrity &amp; Ethical Care</h4>
          <p>
            Sound healing and acoustic frequencies support parasympathetic nervous system down-regulation, 
            contemplative stillness, and mindfulness pacing. In accordance with ethical wellness standards, 
            sound frequencies are not medical cures or psychological treatments. Pause &amp; Vibe respects 
            recording artists and maintains links to verified artist streaming channels.
          </p>
        </div>
      </footer>
    </div>
  );
}
