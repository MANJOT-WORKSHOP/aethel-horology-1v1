import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../store/useHorologyStore.js';

export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const cursorRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || window.innerWidth < 768) return;

    const onMove = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  if (reducedMotion) return null;
  return <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}

export default CustomCursor;
