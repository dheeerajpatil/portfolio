import { useEffect, useRef, useState } from 'react';
import { listMedia, uploadMedia, type MediaItem } from '../lib/blog';
import { errorMessage } from '../lib/utils';
import { Spinner } from '../components/States';

/** Modal for choosing an existing image or uploading a new one. */
export function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => listMedia().then(setItems).catch((e) => setError(errorMessage(e)));
  useEffect(() => { ref.current?.showModal(); load(); }, []);

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const url = await uploadMedia(file);
      onPick(url);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="dialog dialog--wide" onCancel={(e) => { e.preventDefault(); onClose(); }} aria-labelledby="picker-title">
      <div className="dialog__inner">
        <div className="dialog__head">
          <h2 id="picker-title">Choose an image</h2>
          <label className="a-btn a-btn--primary">
            {busy ? 'Uploading…' : 'Upload new'}
            <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        </div>
        {error && <p className="a-error" role="alert">{error}</p>}
        {!items ? <Spinner /> : items.length === 0 ? (
          <p className="a-empty">No images yet. Upload your first one.</p>
        ) : (
          <ul className="a-media-grid a-media-grid--pick">
            {items.map((m) => (
              <li key={m.path}>
                <button type="button" onClick={() => onPick(m.path)} title={m.name}>
                  <img src={m.url} alt={m.name} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="dialog__actions">
          <button className="a-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </dialog>
  );
}
