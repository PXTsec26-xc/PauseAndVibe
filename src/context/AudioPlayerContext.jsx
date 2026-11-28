import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const AudioPlayerContext = createContext(null);

export const DEFAULT_TRACKS = [
  {
    id: 'track-396-liberation',
    title: '396 Hz Liberation from Fear',
    artist: 'Source Vibrations',
    duration: '4:45',
    duration_seconds: 285,
    frequency: 396,
    category: 'Solfeggio Frequencies',
    description: 'Resonant 396 Hz grounding soundscape by Jason Eric Welch from Solfeggio Harmonics Vol. 1. Traditionally associated with releasing subconscious fear, guilt, and emotional blockage.',
    artwork_url: '/assets/artwork/track-396-liberation.svg',
    audio_url: null,
    official_link: 'https://www.youtube.com/watch?v=AUZIYQHKOftLiqXDAmuhzjOEabOud7F7hmmBdffNxgiwNdLQv4QieS_JrBgQpTf2looGtjScUOyxUVyr4qLtII9XFYZBydj3akJ9K3XgyCfObexfBX1J-LDTN5UzToNPhLrIW30D',
    embed_url: 'https://www.youtube-nocookie.com/embed/AUZIYQHKOftLiqXDAmuhzjOEabOud7F7hmmBdffNxgiwNdLQv4QieS_JrBgQpTf2looGtjScUOyxUVyr4qLtII9XFYZBydj3akJ9K3XgyCfObexfBX1J-LDTN5UzToNPhLrIW30D',
    is_featured: 1,
    is_published: 1,
    order_index: 1
  },
  {
    id: 'track-dhyana',
    title: 'Dhyāna',
    artist: 'Elof Sunflower',
    duration: '4:22',
    duration_seconds: 262,
    frequency: 432,
    category: 'Meditation',
    description: 'Contemplative acoustic and atmospheric soundscape for quiet stillness, mindful breath, and internal focus from the album Mindful Meditation.',
    artwork_url: '/assets/artwork/track-dhyana.svg',
    audio_url: null,
    official_link: 'https://music.youtube.com/search?q=Elof+Sunflower+Dhyana',
    embed_url: null,
    is_featured: 1,
    is_published: 1,
    order_index: 2
  },
  {
    id: 'track-deep-theta',
    title: 'Deep Theta 7 Hz, Pt. 10 (Revised)',
    artist: 'Steven Halpern',
    duration: '5:18',
    duration_seconds: 318,
    frequency: 7,
    category: 'Theta Waves',
    description: 'Pioneering brainwave entrainment by Steven Halpern from Deep Theta. Utilizes Rhodes electric piano and 7 Hz theta pulses for deep restorative states.',
    artwork_url: '/assets/artwork/track-deep-theta.svg',
    audio_url: null,
    official_link: 'https://www.youtube.com/watch?v=AUZIYQG-6xQC0TugwLzYF23exaexG6ewXKFfb4SPzyJxhTLZg7edqOduC_9xLPak1wtGW8THPF8GZHHt25-hQIziUti1jjee8FTnyFz9S4ljJyrS4YC8GArAkR16B9OKNiSRQ_GM',
    embed_url: 'https://www.youtube-nocookie.com/embed/AUZIYQG-6xQC0TugwLzYF23exaexG6ewXKFfb4SPzyJxhTLZg7edqOduC_9xLPak1wtGW8THPF8GZHHt25-hQIziUti1jjee8FTnyFz9S4ljJyrS4YC8GArAkR16B9OKNiSRQ_GM',
    is_featured: 1,
    is_published: 1,
    order_index: 3
  },
  {
    id: 'track-528-dna',
    title: '528 Hz DNA Repair Frequency',
    artist: 'Yevhenii Khonin',
    duration: '1:12:03',
    duration_seconds: 4323,
    frequency: 528,
    category: 'Solfeggio Frequencies',
    description: 'Extended harmonic composition centered around 528 Hz from Space Music Meditation Interstellar Deep Space Journey. Popularly embraced for heart expansion and peaceful renewal.',
    artwork_url: '/assets/artwork/track-528-dna.svg',
    audio_url: null,
    official_link: 'https://www.youtube.com/watch?v=AUZIYQH1DIRwMCYSlrOghSdwECMNxclDSK07za2HnwN7mUFLORTaX6V7RebZ9t-kbgQSbwRiLnipvcgjQt_MKtDnXlWVUu6ifmeIkvYmRT5gX0uuG4nK6NdvbPu3jiBsiPY17mxa',
    embed_url: 'https://www.youtube-nocookie.com/embed/AUZIYQH1DIRwMCYSlrOghSdwECMNxclDSK07za2HnwN7mUFLORTaX6V7RebZ9t-kbgQSbwRiLnipvcgjQt_MKtDnXlWVUu6ifmeIkvYmRT5gX0uuG4nK6NdvbPu3jiBsiPY17mxa',
    is_featured: 1,
    is_published: 1,
    order_index: 4
  },
  {
    id: 'track-417-solfeggio',
    title: '417 Hz Solfeggio Frequency',
    artist: 'Sound Healing Vibes',
    duration: '1:00:00',
    duration_seconds: 3600,
    frequency: 417,
    category: 'Solfeggio Frequencies',
    description: 'Pure 417 Hz tuning fork and acoustic crystal sound bath designed to facilitate deep energy cleansing and gentle emotional transformation.',
    artwork_url: '/assets/artwork/track-417-solfeggio.svg',
    audio_url: null,
    official_link: 'https://www.youtube.com/watch?v=AUZIYQGV8Ri9SGa70vGctgGHon2Q0CWywOfYTgGKY7YR8scQWvHKej8J2xrrZ5eCn0kCLtB0m4GJRCZ_snqYrys-XNAwfWq7bWhWReSCUyvotXuTyDmE88WU0ddL6JminhaDZ9l_zer2',
    embed_url: 'https://www.youtube-nocookie.com/embed/AUZIYQGV8Ri9SGa70vGctgGHon2Q0CWywOfYTgGKY7YR8scQWvHKej8J2xrrZ5eCn0kCLtB0m4GJRCZ_snqYrys-XNAwfWq7bWhWReSCUyvotXuTyDmE88WU0ddL6JminhaDZ9l_zer2',
    is_featured: 0,
    is_published: 1,
    order_index: 5
  },
  {
    id: 'track-396-unconscious',
    title: '396 Hz Destroy Unconscious Blockages and Negativity',
    artist: 'Music Body and Spirit',
    duration: '41:59',
    duration_seconds: 2519,
    frequency: 396,
    category: 'Solfeggio Frequencies',
    description: 'Deep resonance meditation combining 396 Hz solfeggio tones with ambient harmonics for releasing subconscious emotional barriers and grounding the nervous system.',
    artwork_url: '/assets/artwork/track-396-unconscious.svg',
    audio_url: null,
    official_link: 'https://www.youtube.com/watch?v=AUZIYQEGRW_0dyBKsPbhFeOfpwblYEVRDRb2Iltctnhu6zlmXZhhzydnfUfBPHpnEDbIuTzTZk2nby1DsdorpxF90YmcSEWmOKhA4DA4u8RhwklnZMF1PdSyoOJGXdHEhGoyw6Q',
    embed_url: 'https://www.youtube-nocookie.com/embed/AUZIYQEGRW_0dyBKsPbhFeOfpwblYEVRDRb2Iltctnhu6zlmXZhhzydnfUfBPHpnEDbIuTzTZk2nby1DsdorpxF90YmcSEWmOKhA4DA4u8RhwklnZMF1PdSyoOJGXdHEhGoyw6Q',
    is_featured: 0,
    is_published: 1,
    order_index: 6
  },
  {
    id: 'track-432-om',
    title: 'OM Chanting at 432Hz',
    artist: 'Meditative Mind',
    duration: '29:49',
    duration_seconds: 1789,
    frequency: 432,
    category: 'OM Chanting',
    description: 'Sacred primordial OM (AUM) mantra chanted in harmonic 432 Hz alignment by Dilpreet Bhatia. Anchors breathwork, yoga, and contemplative meditation in deep calm.',
    artwork_url: '/assets/artwork/track-432-om.svg',
    audio_url: null,
    official_link: 'https://www.youtube.com/watch?v=AUZIYQGa1QgkkXVmjkOHWUvml-N91BTNWd6uXVNsAi50d6TL_UXQLpPpxyJ4pj_RmznikcfAmfHC05YzJkMrzvlNxoGgPCnEAGzuSdu9EQDn1pY7pCWo_BAPUOwuDLVYpMAKTTf_',
    embed_url: 'https://www.youtube-nocookie.com/embed/AUZIYQGa1QgkkXVmjkOHWUvml-N91BTNWd6uXVNsAi50d6TL_UXQLpPpxyJ4pj_RmznikcfAmfHC05YzJkMrzvlNxoGgPCnEAGzuSdu9EQDn1pY7pCWo_BAPUOwuDLVYpMAKTTf_',
    is_featured: 1,
    is_published: 1,
    order_index: 7
  }
];

export function AudioPlayerProvider({ children }) {
  const [tracks, setTracks] = useState(DEFAULT_TRACKS);
  const [currentTrack, setCurrentTrack] = useState(DEFAULT_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(DEFAULT_TRACKS[0].duration_seconds || 285);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [isShuffle, setIsShuffle] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [isMiniPlayerVisible, setIsMiniPlayerVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showEmbedPlayer, setShowEmbedPlayer] = useState(false);
  const [isSynthLayerActive, setIsSynthLayerActive] = useState(false);

  // Client-side persistent Favorites & Recently Played
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('pv_sound_favorites');
      return saved ? JSON.parse(saved) : ['track-396-liberation', 'track-528-dna'];
    } catch {
      return ['track-396-liberation', 'track-528-dna'];
    }
  });

  const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
    try {
      const saved = localStorage.getItem('pv_sound_recent');
      return saved ? JSON.parse(saved) : ['track-396-liberation'];
    } catch {
      return ['track-396-liberation'];
    }
  });

  // Audio HTML5 element ref
  const audioRef = useRef(null);
  const synthCtxRef = useRef(null);
  const synthGainRef = useRef(null);
  const synthOsc1Ref = useRef(null);
  const synthOsc2Ref = useRef(null);
  const progressTimerRef = useRef(null);

  // Load tracks from database API
  useEffect(() => {
    let isMounted = true;
    const fetchCatalogue = async () => {
      try {
        const res = await fetch('/api/public/tracks');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.tracks) && data.tracks.length > 0) {
            if (isMounted) {
              setTracks(data.tracks);
              // If current track matches one in DB, sync it
              const matched = data.tracks.find(t => t.id === currentTrack.id);
              if (matched) setCurrentTrack(matched);
            }
          }
        }
      } catch (e) {
        // Fallback to default tracks if API is unreachable
      }
    };
    fetchCatalogue();
    return () => { isMounted = false; };
  }, []);

  // Web Audio Synth Engine for live harmonic bowl resonance
  const startSynth = useCallback((freq) => {
    try {
      stopSynth();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!synthCtxRef.current) {
        synthCtxRef.current = new AudioCtx();
      }
      if (synthCtxRef.current.state === 'suspended') {
        synthCtxRef.current.resume();
      }

      const ctx = synthCtxRef.current;
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(isMuted ? 0 : volume * 0.25, ctx.currentTime);
      gainNode.connect(ctx.destination);
      synthGainRef.current = gainNode;

      const baseFreq = freq || currentTrack.frequency || 432;

      // Primary sine oscillator
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, ctx.currentTime);

      // Subtle overtone
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 1.5, ctx.currentTime);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.2, ctx.currentTime);

      // Wobble LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.25, ctx.currentTime);
      lfoGain.gain.setValueAtTime(1.5, ctx.currentTime);
      lfo.connect(osc1.frequency);
      lfo.start();

      osc1.connect(gainNode);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gainNode);

      osc1.start();
      osc2.start();

      synthOsc1Ref.current = osc1;
      synthOsc2Ref.current = osc2;
    } catch (err) {
      console.warn('Synth error:', err);
    }
  }, [volume, isMuted, currentTrack]);

  const stopSynth = useCallback(() => {
    try {
      if (synthOsc1Ref.current) {
        synthOsc1Ref.current.stop();
        synthOsc1Ref.current.disconnect();
        synthOsc1Ref.current = null;
      }
      if (synthOsc2Ref.current) {
        synthOsc2Ref.current.stop();
        synthOsc2Ref.current.disconnect();
        synthOsc2Ref.current = null;
      }
    } catch (e) {}
  }, []);

  // Update synth gain on volume / mute
  useEffect(() => {
    if (synthGainRef.current && synthCtxRef.current) {
      const targetGain = isMuted ? 0 : volume * 0.25;
      synthGainRef.current.gain.setTargetAtTime(targetGain, synthCtxRef.current.currentTime, 0.05);
    }
  }, [volume, isMuted]);

  // Handle Play/Pause
  const togglePlay = useCallback(() => {
    if (!currentTrack) return;
    setIsMiniPlayerVisible(true);

    if (isPlaying) {
      // Pause
      if (audioRef.current && currentTrack.audio_url) {
        audioRef.current.pause();
      }
      if (isSynthLayerActive) {
        stopSynth();
      }
      setIsPlaying(false);
      clearInterval(progressTimerRef.current);
    } else {
      // Play
      setIsLoading(true);
      setAudioError(null);

      // Record recently played
      setRecentlyPlayed((prev) => {
        const next = [currentTrack.id, ...prev.filter(id => id !== currentTrack.id)].slice(0, 7);
        try { localStorage.setItem('pv_sound_recent', JSON.stringify(next)); } catch {}
        return next;
      });

      if (currentTrack.audio_url) {
        if (!audioRef.current) {
          audioRef.current = new Audio(currentTrack.audio_url);
        } else {
          if (audioRef.current.src !== currentTrack.audio_url) {
            audioRef.current.src = currentTrack.audio_url;
            audioRef.current.load();
          }
        }
        audioRef.current.volume = isMuted ? 0 : volume;
        audioRef.current.playbackRate = playbackSpeed;
        
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
            setIsLoading(false);
          })
          .catch((err) => {
            console.warn('Audio play error:', err.message);
            setIsLoading(false);
            setAudioError('Unable to stream direct recording. Official external stream available below.');
          });
      } else {
        // Direct stream not provided by user / rights holder
        setIsLoading(false);
        setIsPlaying(true);
        if (isSynthLayerActive) {
          startSynth(currentTrack.frequency);
        }
      }
    }
  }, [currentTrack, isPlaying, volume, isMuted, playbackSpeed, isSynthLayerActive, startSynth, stopSynth]);

  // Play a specific track
  const playTrack = useCallback((track) => {
    if (!track) return;
    setIsMiniPlayerVisible(true);
    setAudioError(null);
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(track.duration_seconds || 285);

    // Stop existing audio
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopSynth();
    clearInterval(progressTimerRef.current);

    // Record recently played
    setRecentlyPlayed((prev) => {
      const next = [track.id, ...prev.filter(id => id !== track.id)].slice(0, 7);
      try { localStorage.setItem('pv_sound_recent', JSON.stringify(next)); } catch {}
      return next;
    });

    if (track.audio_url) {
      setIsLoading(true);
      if (!audioRef.current) {
        audioRef.current = new Audio(track.audio_url);
      } else {
        audioRef.current.src = track.audio_url;
        audioRef.current.load();
      }
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.playbackRate = playbackSpeed;

      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch((err) => {
          setIsLoading(false);
          setIsPlaying(false);
          setAudioError('Direct audio file unavailable. Please use the official listening link or embed.');
        });
    } else {
      setIsPlaying(true);
      if (isSynthLayerActive) {
        startSynth(track.frequency);
      }
    }
  }, [volume, isMuted, playbackSpeed, isSynthLayerActive, startSynth, stopSynth]);

  // Next Track
  const nextTrack = useCallback(() => {
    if (!tracks || tracks.length === 0) return;
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
    let nextIndex;

    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * tracks.length);
      if (nextIndex === currentIndex && tracks.length > 1) {
        nextIndex = (currentIndex + 1) % tracks.length;
      }
    } else {
      nextIndex = (currentIndex + 1) % tracks.length;
    }

    playTrack(tracks[nextIndex]);
  }, [tracks, currentTrack, isShuffle, playTrack]);

  // Previous Track
  const prevTrack = useCallback(() => {
    if (!tracks || tracks.length === 0) return;
    if (currentTime > 3) {
      seek(0);
      return;
    }
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    playTrack(tracks[prevIndex]);
  }, [tracks, currentTrack, currentTime, playTrack]);

  // Seek
  const seek = useCallback((timeInSeconds) => {
    const clamped = Math.max(0, Math.min(timeInSeconds, duration));
    setCurrentTime(clamped);
    if (audioRef.current && currentTrack.audio_url) {
      audioRef.current.currentTime = clamped;
    }
  }, [duration, currentTrack]);

  // Volume
  const setVolumeLevel = useCallback((val) => {
    const clamped = Math.max(0, Math.min(val, 1));
    setVolume(clamped);
    if (isMuted && clamped > 0) setIsMuted(false);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, [isMuted]);

  // Toggle Mute
  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.volume = next ? 0 : volume;
      }
      return next;
    });
  }, [volume]);

  // Playback Speed
  const setSpeed = useCallback((speed) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, []);

  // Toggle Repeat Mode
  const toggleRepeat = useCallback(() => {
    setRepeatMode(prev => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  // Toggle Shuffle
  const toggleShuffle = useCallback(() => {
    setIsShuffle(prev => !prev);
  }, []);

  // Toggle Favorites
  const toggleFavorite = useCallback((trackId) => {
    setFavorites(prev => {
      const next = prev.includes(trackId)
        ? prev.filter(id => id !== trackId)
        : [...prev, trackId];
      try { localStorage.setItem('pv_sound_favorites', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  // Toggle Synth Layer
  const toggleSynthLayer = useCallback(() => {
    setIsSynthLayerActive(prev => {
      const next = !prev;
      if (next && isPlaying) {
        startSynth(currentTrack?.frequency);
      } else {
        stopSynth();
      }
      return next;
    });
  }, [isPlaying, currentTrack, startSynth, stopSynth]);

  // Simulation timer for progress when direct file is not streaming via HTML5 audio
  useEffect(() => {
    if (isPlaying && (!currentTrack?.audio_url || audioError)) {
      progressTimerRef.current = setInterval(() => {
        setCurrentTime(t => {
          if (t >= duration) {
            if (repeatMode === 'one') {
              return 0;
            } else if (repeatMode === 'all') {
              nextTrack();
              return 0;
            } else {
              setIsPlaying(false);
              stopSynth();
              return 0;
            }
          }
          return t + 1;
        });
      }, 1000);
    } else {
      clearInterval(progressTimerRef.current);
    }
    return () => clearInterval(progressTimerRef.current);
  }, [isPlaying, currentTrack, audioError, duration, repeatMode, nextTrack, stopSynth]);

  // Setup HTML5 audio listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      setDuration(audio.duration || currentTrack.duration_seconds || 285);
      setIsLoading(false);
    };
    const onEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else if (repeatMode === 'all') {
        nextTrack();
      } else {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);
    const onError = () => {
      setIsLoading(false);
      setAudioError('Direct audio file could not be loaded. Official listening channel available below.');
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('error', onError);
    };
  }, [currentTrack, repeatMode, nextTrack]);

  return (
    <AudioPlayerContext.Provider
      value={{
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
        isMiniPlayerVisible,
        isExpanded,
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
        setIsMiniPlayerVisible,
        setIsExpanded,
        setShowEmbedPlayer
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const context = useContext(AudioPlayerContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
}
