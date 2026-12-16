import { useToasts, useHorologyStore } from '../store/useHorologyStore.js';

export function ToastContainer() {
  const toasts = useToasts();
  const removeToast = useHorologyStore((s) => s.removeToast);

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type || 'info'}`} onClick={() => removeToast?.(t.id)}>
          <span className="text-mono">{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
