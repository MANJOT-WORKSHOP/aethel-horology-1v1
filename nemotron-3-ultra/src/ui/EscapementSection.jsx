/**
 * AETHEL HOROLOGY — Escapement Section (Chapter 3)
 * Radial Burst: "The 28,800 vph Heart"
 * Deep macro dive into radially split escapement
 */

import { useHorologyStore, useSplitMode, useRadialBurstAmount } from '../store/useHorologyStore.js';
import { Heart, Zap, Settings, Maximize } from 'lucide-react';

export function EscapementSection() {
  const splitMode = useSplitMode();
  const radialAmount = useRadialBurstAmount();
  const { setSplitMode, setRadialBurstAmount, setXrayScan } = useHorologyStore();
  const isRadial = splitMode === 'radial';

  // Live beat rate calculation (4 Hz = 28,800 vph)
  const beatRate = 28800;
  const beatRateHz = 4;

  return (
    <div className="escapement-section">
      <header className="escapement-header">
        <h2 className="escapement-title text-display">The 28,800 vph Heart</h2>
        <p className="escapement-subtitle text-body">
          Swiss lever escapement with one-minute tourbillon. 
          Radial burst reveals the beating heart of the manufacture.
        </p>
      </header>

      {/* Mode Toggle */}
      <div className="split-mode-controls" role="group" aria-label="Escapement view mode">
        <button
          className={`split-mode-btn ${splitMode === 'assembled' ? 'active' : ''}`}
          onClick={() => { setSplitMode('assembled'); setRadialBurstAmount(0); }}
          aria-pressed={splitMode === 'assembled'}
        >
          Assembled
        </button>
        <button
          className={`split-mode-btn ${isRadial ? 'active' : ''}`}
          onClick={() => setSplitMode('radial')}
          aria-pressed={isRadial}
        >
          Radial Burst
        </button>
        <button
          className={`split-mode-btn ${splitMode === 'cutaway' ? 'active' : ''}`}
          onClick={() => { setSplitMode('cutaway'); setXrayScan(true); }}
          aria-pressed={splitMode === 'cutaway'}
        >
          X-Ray Cutaway
        </button>
      </div>

      {/* Radial Burst Slider */}
      {isRadial && (
        <div className="explode-slider-container" role="slider" aria-label="Radial burst amount">
          <div className="explode-slider-header">
            <span className="explode-slider-label">Radial Expansion</span>
            <span className="explode-slider-value text-mono">{Math.round(radialAmount * 100)}%</span>
          </div>
          <input
            type="range"
            className="explode-slider"
            min="0"
            max="100"
            value={Math.round(radialAmount * 100)}
            onChange={(e) => setRadialBurstAmount(e.target.value / 100)}
            aria-label="Radial burst amount"
          />
        </div>
      )}

      {/* Live Visualizer */}
      <div className="escapement-visualizer">
        {/* Beat Rate Display */}
        <div className="beat-rate">
          <div className="beat-rate-value text-mono">{beatRate.toLocaleString()}</div>
          <div className="beat-rate-label">VIBRATIONS PER HOUR</div>
          <div className="beat-rate-sub text-dim">{beatRateHz} Hz • 19,200 beats/hour per semi-oscillation</div>
        </div>

        {/* Oscillation Graph */}
        <div className="oscillation-graph" role="img" aria-label="Balance wheel oscillation waveform">
          <canvas id="oscillation-canvas" width={300} height={150}></canvas>
        </div>

        {/* Technical Specs */}
        <div className="escapement-specs">
          <h3 className="specs-title text-display">Technical Specification</h3>
          <dl className="specs-list">
            <div className="spec-item">
              <dt className="spec-term text-dim">ESCAPEMENT TYPE</dt>
              <dd className="spec-value text-mono">Swiss Lever (Free-sprung)</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">BEAT RATE</dt>
              <dd className="spec-value text-mono">28,800 vph (4 Hz)</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">LIFT ANGLE</dt>
              <dd className="spec-value text-mono">52°</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">DROP</dt>
              <dd className="spec-value text-mono">2°</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">ESCAPE WHEEL</dt>
              <dd className="spec-value text-mono">15 teeth, hardened steel</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">PALLET FORK</dt>
              <dd className="spec-value text-mono">Ruby pallets, angled impulse faces</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">BALANCE WHEEL</dt>
              <dd className="spec-value text-mono">Glucydur, 4-arm, timing weights</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">HAIRSPRING</dt>
              <dd className="spec-value text-mono">Nivarox, Breguet overcoil, 11 turns</dd>
            </div>
            <div className="spec-item">
              <dt className="spec-term text-dim">TOURBILLON</dt>
              <dd className="spec-value text-mono">1-minute rotation, titanium cage</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Live Animation Canvas */}
      <canvas id="escapement-canvas" className="escapement-live-canvas" width={400} height={300}></canvas>
    </div>
  );
}

export default EscapementSection;