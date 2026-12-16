import { useHoveredPart } from '../store/useHorologyStore.js';

export function PartTelemetryCard() {
  const hoveredPart = useHoveredPart();
  if (!hoveredPart) return null;

  const specsEntries =
    hoveredPart.specs && typeof hoveredPart.specs === 'object'
      ? Object.entries(hoveredPart.specs)
      : null;

  return (
    <aside className="part-telemetry-card" role="status" aria-live="polite">
      <div className="telemetry-eyebrow text-mono">COMPONENT TELEMETRY</div>
      <h4 className="telemetry-title text-display">{hoveredPart.name}</h4>
      <p className="telemetry-type text-mono">{hoveredPart.type || 'Mechanical Assembly'}</p>
      {specsEntries ? (
        <div className="telemetry-specs text-mono">
          {specsEntries.map(([k, v]) => (
            <div key={k}>{k.toUpperCase()}: {String(v)}</div>
          ))}
        </div>
      ) : hoveredPart.specs ? (
        <div className="telemetry-specs text-mono">{String(hoveredPart.specs)}</div>
      ) : null}
    </aside>
  );
}

export default PartTelemetryCard;
