/**
 * AETHEL HOROLOGY — Hero Section (Chapter 1)
 * Full assembled clock ticking in live local time
 * Live digital/mechanical parity readout, magnetic scroll cue, audio toggle
 */

import { useEffect, useRef } from 'react';
import { useHorologyStore, useClockEdition, useTimeMode, useSoundEnabled } from '../store/useHorologyStore.js';
import { getEditionInfo } from '../three/materials/HorologyMaterials.js';
import { ChevronDown, Volume2, VolumeX, Clock, Zap, Crown } from 'lucide-react';

export function HeroSection() {
  const { 
    scrollProgress, 
    chapterProgress, 
    currentChapter,
    setSoundEnabled,
    soundEnabled,
    timeMode,
    clockEdition,
  } = useHorologyStore();

  const timeRef = useRef(new Date());
  const editionInfo = getEditionInfo(clockEdition);

  // Update live time
  useEffect(() => {
    const updateTime = () => {
      timeRef.current = new Date();
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Format time for display
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
  };

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="hero-content">
      {/* Edition Badge */}
      <div className="hero-badge">
        <span className="badge-number">CALIBRE-0{clockEdition + 1}</span>
        <span className="badge-name">{editionInfo.name}</span>
      </div>

      {/* Main Title */}
      <h1 className="hero-title text-display">
        AETHEL <span className="text-accent">CALIBRE-01</span>
        <br />
        <span className="hero-subtitle-text">Sculpted Time</span>
      </h1>

      {/* Description */}
      <p className="hero-subtitle text-body">
        A mechanical horology showcase — 247 components, 28,800 vibrations per hour, 
        three expressions of time. Scroll to explore the anatomy.
      </p>

      {/* Live Time Readout */}
      <div className="hero-time-readout text-mono">
        <span id="live-time">{formatTime(timeRef.current)}</span>
        <span className="time-divider">:</span>
        <span id="live-ms">000</span>
      </div>

      {/* Date */}
      <div className="hero-date text-body text-dim">
        {formatDate(timeRef.current)}
      </div>

      {/* Mode Indicators */}
      <div className="hero-modes" role="group" aria-label="Time engine modes">
        <button
          className={`mode-btn ${timeMode === 'live' ? 'active' : ''}`}
          onClick={() => useHorologyStore.getState().setTimeMode('live')}
          aria-pressed={timeMode === 'live'}
          title="Live Local Time"
        >
          <Clock size={14} /> LIVE
        </button>
        <button
          className={`mode-btn ${timeMode === 'warp60x' ? 'active' : ''}`}
          onClick={() => useHorologyStore.getState().setTimeMode('warp60x')}
          aria-pressed={timeMode === 'warp60x'}
          title="60x Time Warp"
        >
          <Zap size={14} /> 60×
        </button>
        <button
          className={`mode-btn ${timeMode === 'crownWind' ? 'active' : ''}`}
          onClick={() => useHorologyStore.getState().setTimeMode('crownWind')}
          aria-pressed={timeMode === 'crownWind'}
          title="Manual Crown Wind"
        >
          <Crown size={14} /> WIND
        </button>
      </div>

      {/* Audio Toggle */}
      <button
        className={`audio-toggle-hero ${soundEnabled ? 'active' : ''}`}
        onClick={() => setSoundEnabled(!soundEnabled)}
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? 'Disable soundscape' : 'Enable soundscape'}
      >
        {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        <span>{soundEnabled ? 'SOUNDSCAPE ON' : 'SOUNDSCAPE OFF'}</span>
      </button>

      {/* Scroll Cue */}
      <div className="hero-scroll-cue" role="img" aria-label="Scroll to explore">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M19 12H5M12 5l7 7-7 7" />
        </svg>
        <span>SCROLL TO BEGIN</span>
      </div>

      {/* Edition Info */}
      <div className="hero-edition-info">
        <p className="text-body text-dim">{editionInfo.description}</p>
      </div>
    </div>
  );
}

export default HeroSection;