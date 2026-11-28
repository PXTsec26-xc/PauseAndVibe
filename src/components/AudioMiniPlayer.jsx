import React, { useState } from 'react';
import { useAudioPlayer } from '../context/AudioPlayerContext.jsx';
import './AudioMiniPlayer.css';

export default function AudioMiniPlayer() {
  const {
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
    isMiniPlayerVisible,
    isExpanded,
    showEmbedPlayer,
    isSynthLayerActive,
    favorites,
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
    setIsMiniPlayerVisible,
    setIsExpanded,
    setShowEmbedPlayer
  } = useAudioPlayer();

  const [isSpeedMenuOpen, setIsSpeedMenuOpen] = useState(false);

  if (!isMiniPlayerVisible || !currentTrack) {
    return null;
  }

  // Format seconds to mm:ss or hh:mm:ss
  const formatTime = (secs) => {
    if (!secs || isNaN(secs) || secs < 0) return '0:00';
    const s = Math.floor(secs);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const remSecs = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (hrs > 0) {
      return `${hrs}:${pad(mins)}:${pad(remSecs)}`;
    }
    return `${mins}:${pad(remSecs)}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isFav = favorites.includes(currentTrack.id);

  return (
    <>
      {/* 
        Persistent Bottom Mini-Player Bar
      */}
      <aside 
        className={`pv-mini-player ${isExpanded ? 'hidden-when-expanded' : ''}`}
        aria-label="Audio Playback Controller"
      >
        {/* Top Slim Progress Bar */}
        <div 
          className="mini-progress-bar-container"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickPos = (e.clientX - rect.left) / rect.width;
            seek(clickPos * duration);
          }}
        >
          <div 
            className="mini-progress-fill" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mini-player-content">
          {/* Left: Artwork, Track Info & Expand trigger */}
          <div className="mini-track-col" onClick={() => setIsExpanded(true)}>
            <div className="mini-artwork-wrap">
              <img 
                src={currentTrack.artwork_url || '/assets/artwork/track-432-om.svg'} 
                alt={currentTrack.title} 
                className="mini-artwork-img"
              />
              {isPlaying && <div className="mini-playing-pulse" />}
            </div>

            <div className="mini-meta">
              <span className="mini-title" title={currentTrack.title}>
                {currentTrack.title}
              </span>
              <span className="mini-artist" title={currentTrack.artist}>
                {currentTrack.artist}
                {currentTrack.frequency && <span className="mini-freq-pill">{currentTrack.frequency} Hz</span>}
              </span>
            </div>
          </div>

          {/* Center: Playback Controls & Timeline (Desktop) */}
          <div className="mini-controls-center">
            <div className="mini-buttons-row">
              <button 
                className={`mini-btn mini-btn-subtle ${isShuffle ? 'active' : ''}`}
                onClick={toggleShuffle}
                title={isShuffle ? 'Shuffle On' : 'Shuffle Off'}
                aria-label="Toggle Shuffle"
              >
                🔀
              </button>

              <button 
                className="mini-btn mini-btn-prev"
                onClick={prevTrack}
                title="Previous Track"
                aria-label="Previous Track"
              >
                ⏮
              </button>

              <button 
                className={`mini-btn mini-btn-play ${isPlaying ? 'playing' : ''}`}
                onClick={togglePlay}
                title={isPlaying ? 'Pause' : 'Play'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isLoading ? (
                  <span className="mini-spinner" />
                ) : isPlaying ? (
                  '⏸'
                ) : (
                  '▶'
                )}
              </button>

              <button 
                className="mini-btn mini-btn-next"
                onClick={nextTrack}
                title="Next Track"
                aria-label="Next Track"
              >
                ⏭
              </button>

              <button 
                className={`mini-btn mini-btn-subtle ${repeatMode !== 'off' ? 'active' : ''}`}
                onClick={toggleRepeat}
                title={`Repeat: ${repeatMode}`}
                aria-label={`Toggle Repeat (${repeatMode})`}
              >
                {repeatMode === 'one' ? '🔂' : '🔁'}
              </button>
            </div>

            {/* Desktop Seek Timeline */}
            <div className="mini-desktop-timeline">
              <span className="mini-time-text">{formatTime(currentTime)}</span>
              <input 
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={(e) => seek(Number(e.target.value))}
                className="mini-seek-slider"
                aria-label="Seek position"
              />
              <span className="mini-time-text">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right: Volume, Speed, Official Link, Expand */}
          <div className="mini-utilities-right">
            {/* Live Acoustic Synth Layer Toggle */}
            <button 
              className={`mini-util-btn synth-btn ${isSynthLayerActive ? 'active' : ''}`}
              onClick={toggleSynthLayer}
              title={isSynthLayerActive ? 'Harmonic Bowl Synth Layer: Active' : 'Harmonic Bowl Synth Layer: Off'}
            >
              🥣 {isSynthLayerActive ? 'Synth On' : 'Synth'}
            </button>

            {/* Playback Speed */}
            <div className="mini-speed-wrapper">
              <button 
                className="mini-util-btn speed-btn"
                onClick={() => setIsSpeedMenuOpen(!isSpeedMenuOpen)}
                title="Playback Speed"
              >
                {playbackSpeed}x
              </button>
              {isSpeedMenuOpen && (
                <div className="speed-dropdown-menu">
                  {[0.75, 1, 1.25, 1.5, 2].map(s => (
                    <button 
                      key={s} 
                      className={`speed-opt ${playbackSpeed === s ? 'active' : ''}`}
                      onClick={() => { setSpeed(s); setIsSpeedMenuOpen(false); }}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Volume Control */}
            <div className="mini-volume-box">
              <button 
                className="mini-util-btn mute-btn"
                onClick={toggleMute}
                title={isMuted ? 'Unmute' : 'Mute'}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
              </button>
              <input 
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolumeLevel(Number(e.target.value))}
                className="mini-vol-slider"
                aria-label="Volume level"
              />
            </div>

            {/* Favorite toggle */}
            <button 
              className={`mini-util-btn fav-btn ${isFav ? 'active' : ''}`}
              onClick={() => toggleFavorite(currentTrack.id)}
              title={isFav ? 'Remove from Sanctuary Favorites' : 'Save to Sanctuary Favorites'}
            >
              {isFav ? '❤️' : '🤍'}
            </button>

            {/* Expand Modal View */}
            <button 
              className="mini-util-btn expand-btn"
              onClick={() => setIsExpanded(true)}
              title="Expand Audio Sanctuary Player"
            >
              ⤢
            </button>

            {/* Dismiss Mini-Player */}
            <button 
              className="mini-util-btn close-btn"
              onClick={() => {
                if (isPlaying) togglePlay();
                setIsMiniPlayerVisible(false);
              }}
              title="Close Player"
            >
              ✕
            </button>
          </div>
        </div>
      </aside>

      {/* 
        Full Expanded Audio Sanctuary Overlay Player
      */}
      {isExpanded && (
        <div className="pv-player-modal-backdrop" onClick={() => setIsExpanded(false)}>
          <div 
            className="pv-player-expanded-card" 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Expanded Sound Healing Player"
          >
            {/* Top Bar with Dismiss */}
            <div className="expanded-topbar">
              <span className="expanded-kicker">PAUSE &bull; VIBE SANCTUARY AUDIO</span>
              <button 
                className="expanded-close-icon" 
                onClick={() => setIsExpanded(false)}
                aria-label="Collapse player"
              >
                ✕
              </button>
            </div>

            {/* Card Body */}
            <div className="expanded-body-grid">
              {/* Left Column: Big Artwork & Wave Animation */}
              <div className="expanded-artwork-col">
                <div className={`expanded-art-frame ${isPlaying ? 'is-resonating' : ''}`}>
                  <img 
                    src={currentTrack.artwork_url || '/assets/artwork/track-432-om.svg'} 
                    alt={currentTrack.title} 
                    className="expanded-hero-art"
                  />
                  {currentTrack.frequency && (
                    <div className="expanded-freq-badge">
                      {currentTrack.frequency} Hz
                    </div>
                  )}
                </div>

                {/* Audio Status Notice */}
                {audioError && (
                  <div className="expanded-error-banner" role="alert">
                    <span>ℹ️ {audioError}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Metadata, Controls, Embed & Official Link */}
              <div className="expanded-details-col">
                <div className="expanded-meta-block">
                  <span className="expanded-cat-tag">{currentTrack.category}</span>
                  <h2 className="expanded-track-title">{currentTrack.title}</h2>
                  <h3 className="expanded-artist-name">{currentTrack.artist}</h3>
                  <p className="expanded-description">{currentTrack.description}</p>
                </div>

                {/* Official Source / Streaming Verification Badge */}
                <div className="expanded-official-source-box">
                  <div className="official-source-header">
                    <span className="verified-badge">✓ Official Artist Recording</span>
                    <span className="duration-pill">Duration: {currentTrack.duration}</span>
                  </div>

                  <p className="official-source-notice">
                    Original composition by <strong>{currentTrack.artist}</strong>.
                    Pause &amp; Vibe respects recording copyrights. Access official streaming release directly:
                  </p>

                  <div className="official-action-row">
                    {currentTrack.official_link && (
                      <a 
                        href={currentTrack.official_link}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn-secondary official-stream-link"
                      >
                        Listen on Official Channel &rarr;
                      </a>
                    )}

                    {currentTrack.embed_url && (
                      <button 
                        className={`btn-secondary embed-toggle-btn ${showEmbedPlayer ? 'active' : ''}`}
                        onClick={() => setShowEmbedPlayer(!showEmbedPlayer)}
                      >
                        {showEmbedPlayer ? 'Hide Official Stream' : 'Open Official Player'}
                      </button>
                    )}

                    <button 
                      className={`btn-secondary synth-layer-btn ${isSynthLayerActive ? 'active' : ''}`}
                      onClick={toggleSynthLayer}
                    >
                      {isSynthLayerActive ? '🥣 Live Synth Layer: Active' : '🥣 Activate Live Acoustic Bowl'}
                    </button>
                  </div>

                  {/* Official Embed Iframe if requested */}
                  {showEmbedPlayer && currentTrack.embed_url && (
                    <div className="expanded-embed-container">
                      <iframe 
                        src={currentTrack.embed_url} 
                        title={`Official player for ${currentTrack.title}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="official-embed-frame"
                      />
                    </div>
                  )}
                </div>

                {/* Timeline Slider */}
                <div className="expanded-timeline-container">
                  <div className="expanded-time-labels">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="expanded-slider"
                  />
                </div>

                {/* Main Player Buttons */}
                <div className="expanded-controls-row">
                  <button 
                    className={`expanded-ctrl-btn ${isShuffle ? 'active' : ''}`}
                    onClick={toggleShuffle}
                    title="Toggle Shuffle"
                  >
                    🔀
                  </button>

                  <button 
                    className="expanded-ctrl-btn"
                    onClick={prevTrack}
                    title="Previous Track"
                  >
                    ⏮
                  </button>

                  <button 
                    className="expanded-play-btn"
                    onClick={togglePlay}
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isLoading ? <span className="mini-spinner" /> : isPlaying ? '⏸' : '▶'}
                  </button>

                  <button 
                    className="expanded-ctrl-btn"
                    onClick={nextTrack}
                    title="Next Track"
                  >
                    ⏭
                  </button>

                  <button 
                    className={`expanded-ctrl-btn ${repeatMode !== 'off' ? 'active' : ''}`}
                    onClick={toggleRepeat}
                    title={`Repeat: ${repeatMode}`}
                  >
                    {repeatMode === 'one' ? '🔂' : '🔁'}
                  </button>
                </div>

                {/* Volume & Speed Controls */}
                <div className="expanded-secondary-controls">
                  <div className="expanded-vol-group">
                    <button className="icon-btn" onClick={toggleMute}>
                      {isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
                    </button>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={(e) => setVolumeLevel(Number(e.target.value))}
                      className="expanded-vol-slider"
                    />
                  </div>

                  <div className="expanded-speed-group">
                    <span className="speed-label">Speed:</span>
                    {[0.75, 1, 1.25, 1.5].map(s => (
                      <button 
                        key={s}
                        className={`speed-pill ${playbackSpeed === s ? 'active' : ''}`}
                        onClick={() => setSpeed(s)}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>

                  <button 
                    className={`expanded-fav-btn ${isFav ? 'active' : ''}`}
                    onClick={() => toggleFavorite(currentTrack.id)}
                  >
                    {isFav ? '❤️ Saved' : '🤍 Save Track'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
