import { useHorologyStore, useClockEdition } from '../store/useHorologyStore.js';
import { getAllEditionNames, getEditionInfo } from '../three/materials/HorologyMaterials.js';
import { Sparkles, Check } from 'lucide-react';

export function CollectionSection() {
  const clockEdition = useClockEdition();
  const { setClockEdition, addToast } = useHorologyStore();
  const names = getAllEditionNames();

  const handleSelect = (idx) => {
    setClockEdition(idx);
    addToast?.({ message: `Switched to ${names[idx]}`, type: 'info' });
  };

  return (
    <div className="collection-section">
      <header className="section-header">
        <span className="section-eyebrow text-mono">CHAPTER 04 • EDITIONS</span>
        <h2 className="section-title text-display">Three Expressions of Time</h2>
        <p className="section-subtitle text-body">
          Switch between three complete procedural PBR material palettes in real time.
        </p>
      </header>

      <div className="edition-grid">
        {names.map((name, idx) => {
          const info = getEditionInfo(idx);
          const active = clockEdition === idx;
          return (
            <button
              key={name}
              type="button"
              className={`edition-card ${active ? 'active' : ''}`}
              onClick={() => handleSelect(idx)}
              aria-pressed={active}
            >
              <div className="edition-card-top">
                <span className="edition-index text-mono">0{idx + 1}</span>
                {active ? <Check size={16} /> : <Sparkles size={16} />}
              </div>
              <h3 className="edition-name text-display">{name}</h3>
              <p className="edition-desc text-body">{info?.description || 'Procedural Swiss-grade finish'}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CollectionSection;
