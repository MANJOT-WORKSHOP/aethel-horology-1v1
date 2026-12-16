/**
 * AETHEL HOROLOGY — Anatomy Section (Chapter 2)
 * Axial Split-Out: "Anatomy of 247 Components"
 * Scrubbed 0% -> 100% axial explosion with synchronized editorial callouts
 */

import { useHorologyStore, useSplitMode, useExplodeAmount } from '../store/useHorologyStore.js';
import { Layers, MousePointer, Eye, Zap } from 'lucide-react';

const layerData = [
  { 
    number: '01', 
    name: 'PLINTH & PEDESTAL', 
    description: 'Architectural obsidian base with integrated vibration damping. Machined from single billet.',
    specs: { material: 'Obsidian Ceramic', weight: '2.4 kg', tolerance: '±2 μm' }
  },
  { 
    number: '02', 
    name: 'CASEBACK & EXHIBITION GLASS', 
    description: 'Screw-down exhibition back with sapphire crystal. Water resistant to 30m.',
    specs: { material: 'Grade 5 Titanium', glass: 'Sapphire 2.5mm', gasket: 'Viton' }
  },
  { 
    number: '03', 
    name: 'MAINPLATE & BRIDGES', 
    description: 'Skeletonized mainplate with perlage finishing. Three bridges: barrel, train, balance cock.',
    specs: { material: 'Brass / Rose Gold', finish: 'Perlage / Geneva', jewels: '21 Ruby' }
  },
  { 
    number: '04', 
    name: 'GEAR TRAIN (6 WHEELS)', 
    description: 'Mainspring barrel → 2nd wheel → 3rd wheel → 4th wheel → escape wheel → center wheel. All meshing at exact pitch.',
    specs: { ratio: '1 : 4 : 16 : 64 : 256', module: '0.8 mm', teeth: '80-60-40-30-15-48' }
  },
  { 
    number: '05', 
    name: 'TOURBILLON ESCAPEMENT', 
    description: 'One-minute tourbillon cage. Swiss anchor escapement with 15-tooth escape wheel. 4 Hz beat rate.',
    specs: { vph: '28,800', lift: '52°', drop: '2°', cage: 'Titanium' }
  },
  { 
    number: '06', 
    name: 'DIAL & HANDS', 
    description: 'Multi-layer chapter ring with applied indices. Dauphine hour/minute, needle seconds. Sub-dial at 6h.',
    specs: { material: 'Onyx / Brass', indices: 'Applied Baton', lume: 'Super-LumiNova C3' }
  },
  { 
    number: '07', 
    name: 'BEZEL, CROWN & SAPPHIRE', 
    description: 'Chamfered bezel with 6 hex screws. Fluted winding crown at 3h. Domed AR-coated sapphire.',
    specs: { bezel: 'Titanium', crown: 'Knurled Ti', crystal: 'Sapphire 4.5mm', AR: 'Double-sided' }
  },
];

export function AnatomySection() {
  const splitMode = useSplitMode();
  const explodeAmount = useExplodeAmount();
  const { setSplitMode, setExplodeAmount } = useHorologyStore();
  const isAxial = splitMode === 'axial';

  return (
    <div className="anatomy-section">
      <header className="anatomy-header">
        <h2 className="anatomy-title text-display">Anatomy of 247 Components</h2>
        <p className="anatomy-subtitle text-body">
          Each layer revealed through axial explosion. Hover any component for technical specifications.
        </p>
      </header>

      {/* Split Mode Toggle */}
      <div className="split-mode-controls" role="group" aria-label="Split visualization mode">
        <button
          className={`split-mode-btn ${splitMode === 'assembled' ? 'active' : ''}`}
          onClick={() => { setSplitMode('assembled'); setExplodeAmount(0); }}
          aria-pressed={splitMode === 'assembled'}
        >
          Assembled
        </button>
        <button
          className={`split-mode-btn ${isAxial ? 'active' : ''}`}
          onClick={() => setSplitMode('axial')}
          aria-pressed={isAxial}
        >
          Axial Split
        </button>
        <button
          className={`split-mode-btn ${splitMode === 'radial' ? 'active' : ''}`}
          onClick={() => setSplitMode('radial')}
          aria-pressed={splitMode === 'radial'}
        >
          Radial Burst
        </button>
      </div>

      {/* Explode Slider (when axial) */}
      {isAxial && (
        <div className="explode-slider-container" role="slider" aria-label="Explosion amount" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(explodeAmount * 100)}>
          <div className="explode-slider-header">
            <span className="explode-slider-label">Axial Explosion</span>
            <span className="explode-slider-value text-mono">{Math.round(explodeAmount * 100)}%</span>
          </div>
          <input
            type="range"
            className="explode-slider"
            min="0"
            max="100"
            value={Math.round(explodeAmount * 100)}
            onChange={(e) => setExplodeAmount(e.target.value / 100)}
            aria-label="Explosion amount"
          />
          <div className="explode-slider-marks">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>
      )}

      {/* Layer Cards */}
      <div className="anatomy-layers" role="list" aria-label="Clock layers">
        {layerData.map((layer, index) => (
          <article 
            key={layer.number}
            className="layer-card"
            role="listitem"
            tabIndex={0}
            onMouseEnter={() => useHorologyStore.getState().setHoveredPart({ 
              id: `layer-${index}`, 
              name: layer.name, 
              type: 'layer',
              specs: layer.specs,
              worldPosition: { x: 0, y: index * 2, z: 0 }
            })}
            onMouseLeave={() => useHorologyStore.getState().clearHoveredPart()}
          >
            <div className="layer-number text-mono">{layer.number}</div>
            <h3 className="layer-name text-display">{layer.name}</h3>
            <p className="layer-description text-body">{layer.description}</p>
            <div className="layer-specs">
              {Object.entries(layer.specs).map(([key, value]) => (
                <div key={key} className="layer-spec">
                  <span className="spec-label text-dim">{key.toUpperCase()}</span>
                  <span className="spec-value text-mono">{value}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Scroll Hint */}
      <div className="scroll-hint" aria-hidden="true">
        <MousePointer size={24} />
        <span>Hover cards for telemetry</span>
      </div>
    </div>
  );
}

export default AnatomySection;