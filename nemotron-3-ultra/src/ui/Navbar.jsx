/**
 * AETHEL HOROLOGY — Navigation Bar
 * Fixed top navigation with chapter links, edition selector, audio toggle
 */

import { useState, useEffect } from 'react';
import { useHorologyStore, useClockEdition, useSoundEnabled, useTimeMode, useSplitMode } from '../store/useHorologyStore.js';
import { getAllEditionNames, getEditionInfo } from '../three/materials/HorologyMaterials.js';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const clockEdition = useClockEdition();
  const soundEnabled = useSoundEnabled();
  const timeMode = useTimeMode();
  const splitMode = useSplitMode();
  const editionNames = getAllEditionNames();
  const { setClockEdition, setSoundEnabled, setTimeMode, setSplitMode, scrollToChapter } = useHorologyStore();

  // Track scroll for background opacity
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [setScrolled]);

  const handleEditionChange = (index) => {
    setClockEdition(index);
  };

  const handleSoundToggle = () => {
    setSoundEnabled(!soundEnabled);
  };

  const handleTimeModeChange = (mode) => {
    setTimeMode(mode);
  };

  const handleSplitModeChange = (mode) => {
    setSplitMode(mode);
  };

  const scrollTo = (chapter) => {
    // This would integrate with ScrollOrchestrator
    const progress = (chapter + 0.5) / 6;
    // In real implementation, use orchestrator.scrollToChapter(chapter)
  };

  return (
    <nav className={`nav ${scrolled ? 'scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <div className="nav-brand" onClick={() => scrollTo(0)}>
        AETHEL <span>HOROLOGY</span>
      </div>

      <div className={`nav-links ${isMenuOpen ? 'open' : ''}`} role="menubar">
        <button 
          className="nav-link" 
          role="menuitem"
          onClick={() => scrollTo(0)}
          aria-label="Hero - Sculpted Time"
        >
          Hero
        </button>
        <button 
          className="nav-link" 
          role="menuitem"
          onClick={() => scrollTo(1)}
          aria-label="Anatomy - 247 Components"
        >
          Anatomy
        </button>
        <button 
          className="nav-link" 
          role="menuitem"
          onClick={() => scrollTo(2)}
          aria-label="Escapement - 28,800 vph"
        >
          Escapement
        </button>
        <button 
          className="nav-link" 
          role="menuitem"
          onClick={() => scrollTo(3)}
          aria-label="Editions - Three Expressions"
        >
          Editions
        </button>
        <button 
          className="nav-link" 
          role="menuitem"
          onClick={() => scrollTo(4)}
          aria-label="Configurator - Atelier Lab"
        >
          Lab
        </button>
        <button 
          className="nav-link" 
          role="menuitem"
          onClick={() => scrollTo(5)}
          aria-label="Specifications - Bespoke Commission"
        >
          Specs
        </button>
      </div>

      <div className="nav-actions">
        {/* Edition Selector */}
        <div className="edition-selector" role="group" aria-label="Clock edition">
          {editionNames.map((name, index) => (
            <button
              key={index}
              className={`edition-btn ${clockEdition === index ? 'active' : ''}`}
              onClick={() => handleEditionChange(index)}
              aria-pressed={clockEdition === index}
              aria-label={name}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {/* Time Mode Selector */}
        <div className="time-mode-selector" role="group" aria-label="Time engine">
          <button
            className={`time-mode-btn ${timeMode === 'live' ? 'active' : ''}`}
            onClick={() => handleTimeModeChange('live')}
            aria-pressed={timeMode === 'live'}
            title="Live Local Time"
          >
            LIVE
          </button>
          <button
            className={`time-mode-btn ${timeMode === 'warp60x' ? 'active' : ''}`}
            onClick={() => handleTimeModeChange('warp60x')}
            aria-pressed={timeMode === 'warp60x'}
            title="60x Time Warp"
          >
            60×
          </button>
          <button
            className={`time-mode-btn ${timeMode === 'crownWind' ? 'active' : ''}`}
            onClick={() => handleTimeModeChange('crownWind')}
            aria-pressed={timeMode === 'crownWind'}
            title="Manual Crown Wind"
          >
            WIND
          </button>
        </div>

        {/* Audio Toggle */}
        <button
          className={`audio-toggle ${soundEnabled ? 'active' : ''}`}
          onClick={handleSoundToggle}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Disable soundscape' : 'Enable soundscape'}
          title={soundEnabled ? 'Soundscape ON' : 'Soundscape OFF'}
        >
          {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>

        {/* Mobile Menu Toggle */}
        <button
          className="nav-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;