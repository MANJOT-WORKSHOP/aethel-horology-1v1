import { useEffect, useState } from 'react';
import { useHorologyStore } from '../store/useHorologyStore.js';
import { Globe, ArrowUpRight } from 'lucide-react';

const CITIES = [
  { city: 'Zurich', tz: 'Europe/Zurich' },
  { city: 'New Delhi', tz: 'Asia/Kolkata' },
  { city: 'Tokyo', tz: 'Asia/Tokyo' },
  { city: 'New York', tz: 'America/New_York' },
];

export function FooterSection() {
  const { setShowCommissionModal } = useHorologyStore();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="footer-section">
      <header className="section-header">
        <span className="section-eyebrow text-mono">CHAPTER 06 • SPECIFICATIONS &amp; COMMISSION</span>
        <h2 className="section-title text-display">Horological Manufacture</h2>
      </header>

      <div className="world-clocks-grid">
        {CITIES.map(({ city, tz }) => (
          <div key={city} className="world-clock-card">
            <div className="world-clock-city text-mono">
              <Globe size={13} /> {city.toUpperCase()}
            </div>
            <div className="world-clock-time text-mono">
              {now.toLocaleTimeString('en-US', { timeZone: tz, hour12: false })}
            </div>
          </div>
        ))}
      </div>

      <div className="specs-table-card">
        <dl className="specs-list">
          <div className="spec-item">
            <dt className="spec-term text-dim">CALIBER</dt>
            <dd className="spec-value text-mono">Aethel Calibre-01 (247 Components)</dd>
          </div>
          <div className="spec-item">
            <dt className="spec-term text-dim">FREQUENCY</dt>
            <dd className="spec-value text-mono">28,800 vph (4 Hz)</dd>
          </div>
          <div className="spec-item">
            <dt className="spec-term text-dim">CRYSTAL</dt>
            <dd className="spec-value text-mono">Domed Optical Sapphire (IOR 1.77)</dd>
          </div>
          <div className="spec-item">
            <dt className="spec-term text-dim">JEWELS</dt>
            <dd className="spec-value text-mono">33 Synthetic Rubies</dd>
          </div>
        </dl>

        <button
          type="button"
          className="cta-primary"
          onClick={() => setShowCommissionModal?.(true)}
        >
          Request Private Commission <ArrowUpRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default FooterSection;
