import { useState, useEffect } from 'react';
import { useHorologyStore, useCommissionModal, useClockEdition } from '../store/useHorologyStore.js';
import { getAllEditionNames } from '../three/materials/HorologyMaterials.js';
import { X, Check } from 'lucide-react';

const STORAGE_KEY = 'aethel_commission_draft';

export function CommissionModal() {
  const isOpen = useCommissionModal();
  const clockEdition = useClockEdition();
  const { setShowCommissionModal, addToast } = useHorologyStore();
  const editions = getAllEditionNames();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [engraving, setEngraving] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setName(parsed.name);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.engraving) setEngraving(parsed.engraving);
      }
    } catch {
      // ignore storage errors
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDraftPreview = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ name: name.trim(), email: email.trim(), engraving: engraving.trim(), edition: editions[clockEdition] })
      );
    } catch {
      // ignore
    }
    setPreviewMode(true);
  };

  const handleConfirm = () => {
    addToast?.({ message: `Commission request recorded for ${name.trim()}`, type: 'success' });
    setPreviewMode(false);
    setShowCommissionModal?.(false);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Request Private Commission">
      <div className="modal">
        <div className="modal-header">
          <h3 className="text-display">Request Private Commission</h3>
          <button type="button" className="modal-close" onClick={() => setShowCommissionModal?.(false)} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {!previewMode ? (
          <form onSubmit={handleDraftPreview} className="modal-form">
            <label className="modal-field">
              <span className="text-mono">COLLECTOR NAME</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Manjot Singh" />
            </label>
            <label className="modal-field">
              <span className="text-mono">CONTACT EMAIL</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="collector@example.com" />
            </label>
            <label className="modal-field">
              <span className="text-mono">CASEBACK ENGRAVING (OPTIONAL)</span>
              <input type="text" maxLength={40} value={engraving} onChange={(e) => setEngraving(e.target.value)} placeholder="Calibre-01 Bespoke" />
            </label>
            <div className="modal-actions">
              <button type="button" className="split-mode-btn" onClick={() => setShowCommissionModal?.(false)}>Cancel</button>
              <button type="submit" className="cta-primary">Review Draft Preview</button>
            </div>
          </form>
        ) : (
          <div className="modal-preview">
            <p className="text-mono">DRAFT PREVIEW — CONFIRM DETAILS</p>
            <div className="preview-box">
              <div><strong>Edition:</strong> {editions[clockEdition]}</div>
              <div><strong>Collector:</strong> {name}</div>
              <div><strong>Email:</strong> {email}</div>
              <div><strong>Engraving:</strong> {engraving || 'None'}</div>
            </div>
            <div className="modal-actions">
              <button type="button" className="split-mode-btn" onClick={() => setPreviewMode(false)}>Edit</button>
              <button type="button" className="cta-primary" onClick={handleConfirm}>
                <Check size={16} /> Confirm Commission
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommissionModal;
