import { useHorologyStore } from '../store/useHorologyStore.js';

export function Preloader() {
  const isLoading = useHorologyStore((s) => s.isLoading);
  if (!isLoading) return null;

  return (
    <div className="preloader" role="status" aria-label="Loading AETHEL Horology">
      <div className="preloader-inner">
        <div className="preloader-brand text-display">
          AETHEL <span>HOROLOGY</span>
        </div>
        <div className="preloader-sub text-mono">CALIBRE-01 • INITIALIZING MANUFACTURE</div>
      </div>
    </div>
  );
}

export default Preloader;
