import {
  useHorologyStore,
  useSplitMode,
  useExplodeAmount,
  useRadialBurstAmount,
  useCutawayAmount,
  useClockEdition,
  useTimeMode,
  useXrayScan,
  useSoundEnabled,
} from '../store/useHorologyStore.js';
import { getAllEditionNames } from '../three/materials/HorologyMaterials.js';
import { Layers, Clock, Zap, Scan, Volume2, VolumeX, RotateCw } from 'lucide-react';

export function ConfiguratorSection() {
  const splitMode = useSplitMode();
  const explodeAmount = useExplodeAmount();
  const radialAmount = useRadialBurstAmount();
  const cutawayAmount = useCutawayAmount();
  const clockEdition = useClockEdition();
  const timeMode = useTimeMode();
  const xrayScan = useXrayScan();
  const soundEnabled = useSoundEnabled();

  const {
    setSplitMode,
    setSplitAmount,
    setClockEdition,
    setTimeMode,
    setXrayScan,
    setSoundEnabled,
    setCrownWindAmount,
  } = useHorologyStore();

  const editions = getAllEditionNames();
  const activeValue =
    splitMode === 'radial'
      ? radialAmount
      : splitMode === 'cutaway'
      ? cutawayAmount
      : explodeAmount;

  return (
    <div className="configurator-section">
      <header className="section-header">
        <span className="section-eyebrow text-mono">CHAPTER 05 • ATELIER LAB</span>
        <h2 className="section-title text-display">Inspect &amp; Craft</h2>
        <p className="section-subtitle text-body">
          360° OrbitControls unlocked. Drag the timepiece, inspect layers, and tune the calibre.
        </p>
      </header>

      <div className="control-panel">
        <div className="control-group">
          <label className="control-label text-mono">
            <Layers size={14} /> SPLIT MODE
          </label>
          <div className="split-mode-controls" role="group" aria-label="Configurator split mode">
            {[
              { id: 'assembled', label: 'Assembled' },
              { id: 'axial', label: 'Axial Split' },
              { id: 'radial', label: 'Radial Burst' },
              { id: 'cutaway', label: 'Cutaway' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={`split-mode-btn ${splitMode === m.id ? 'active' : ''}`}
                onClick={() => {
                  setSplitMode(m.id);
                  if (m.id === 'assembled') setSplitAmount(0, 'assembled');
                  else if (activeValue === 0) setSplitAmount(0.75, m.id);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <div className="explode-slider-header">
            <span className="explode-slider-label text-mono">EXPLODE / SEPARATION</span>
            <span className="explode-slider-value text-mono">{Math.round(activeValue * 100)}%</span>
          </div>
          <input
            type="range"
            className="explode-slider"
            min="0"
            max="100"
            value={Math.round(activeValue * 100)}
            onChange={(e) => setSplitAmount(Number(e.target.value) / 100, splitMode === 'assembled' ? 'axial' : splitMode)}
            aria-label="Explode amount"
          />
        </div>

        <div className="control-group">
          <label className="control-label text-mono">EDITION FINISH</label>
          <div className="split-mode-controls">
            {editions.map((name, idx) => (
              <button
                key={name}
                type="button"
                className={`split-mode-btn ${clockEdition === idx ? 'active' : ''}`}
                onClick={() => setClockEdition(idx)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label className="control-label text-mono">
            <Clock size={14} /> TIME ENGINE
          </label>
          <div className="split-mode-controls">
            <button
              type="button"
              className={`split-mode-btn ${timeMode === 'live' ? 'active' : ''}`}
              onClick={() => setTimeMode('live')}
            >
              Live Local
            </button>
            <button
              type="button"
              className={`split-mode-btn ${timeMode === 'warp60x' ? 'active' : ''}`}
              onClick={() => setTimeMode('warp60x')}
            >
              <Zap size={14} /> 60x Warp
            </button>
            <button
              type="button"
              className={`split-mode-btn ${timeMode === 'crownWind' ? 'active' : ''}`}
              onClick={() => {
                setTimeMode('crownWind');
                setCrownWindAmount(1);
              }}
            >
              <RotateCw size={14} /> Wind Crown
            </button>
          </div>
        </div>

        <div className="control-group control-toggles">
          <button
            type="button"
            className={`split-mode-btn ${xrayScan ? 'active' : ''}`}
            onClick={() => setXrayScan(!xrayScan)}
          >
            <Scan size={14} /> X-Ray Scan: {xrayScan ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`split-mode-btn ${soundEnabled ? 'active' : ''}`}
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />} Sound: {soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfiguratorSection;
