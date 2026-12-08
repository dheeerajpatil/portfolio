import { useEffect, useRef, useState, type DragEvent } from 'react';
import { listMedia, removeMedia, uploadMedia, type MediaItem } from '../lib/blog';
import { errorMessage } from '../lib/utils';
import { PageHeader, useConfirm, useToast } from './ui';
import { Spinner } from '../components/States';

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function Media() {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const confirm = useConfirm();

  const load = () => listMedia().then((m) => { setItems(m); setSelected((s) => (s ? m.find((x) => x.path === s.path) ?? null : null)); }).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  async function upload(files: FileList | File[] | null) {
    if (!files || !files.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try { await uploadMedia(f); ok++; } catch (e) { toast(`${f.name}: ${errorMessage(e)}`, 'error'); }
    }
    setBusy(false);
    if (ok) toast(`${ok} image${ok > 1 ? 's' : ''} uploaded`);
    load();
  }

  async function replace(file?: File) {
    if (!file || !selected) return;
    setBusy(true);
    try { await uploadMedia(file, selected.path); toast('Image replaced'); load(); }
    catch (e) { toast(errorMessage(e), 'error'); }
    finally { setBusy(false); if (replaceInput.current) replaceInput.current.value = ''; }
  }

  async function remove(m: MediaItem) {
    const ok = await confirm({ title: 'Remove this image?', body: 'Posts that use this image will show a broken image. This cannot be undone.', confirmLabel: 'Remove image', danger: true });
    if (!ok) return;
    try { await removeMedia(m.path); toast('Image removed'); setSelected(null); load(); }
    catch (e) { toast(errorMessage(e), 'error'); }
  }

  async function copy(text: string, what: string) {
    try { await navigator.clipboard.writeText(text); toast(`${what} copied`); } catch { toast('Could not copy to clipboard', 'error'); }
  }

  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); };
  const cleanUrl = selected?.url.split('?')[0] ?? '';

  return (
    <>
      <PageHeader title="Media" subtitle="Images for featured images and article content. JPG, PNG, WebP, GIF or SVG, up to 5 MB." />
      <label className={`a-dropzone a-dropzone--big ${drag ? 'is-drag' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={onDrop}>
        <input type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} disabled={busy} />
        {busy ? 'Uploading…' : <>Drag images here or <u>browse</u></>}
      </label>

      {error && <p className="a-error">{error}</p>}

      <div className="a-media-layout">
        {!items ? <Spinner /> : items.length === 0 ? <p className="a-empty">No images uploaded yet.</p> : (
          <ul className="a-media-grid">
            {items.map((m) => (
              <li key={m.path}>
                <button type="button" className={selected?.path === m.path ? 'is-selected' : ''} onClick={() => setSelected(m)} aria-label={`Select ${m.name}`}>
                  <img src={m.url} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {selected && (
          <aside className="a-panel a-media-detail" aria-label="Image details">
            <img src={selected.url} alt="" />
            <p className="a-small a-break"><strong>{selected.name}</strong></p>
            <p className="a-small a-muted">{kb(selected.size)}</p>
            <div className="a-stack">
              <button className="a-btn" onClick={() => copy(cleanUrl, 'URL')}>Copy URL</button>
              <button className="a-btn" onClick={() => copy(`![Describe the image](${selected.path})`, 'Markdown')}>Copy Markdown</button>
              <label className="a-btn">Replace image<input ref={replaceInput} type="file" accept="image/*" hidden onChange={(e) => replace(e.target.files?.[0])} /></label>
              <button className="a-btn a-btn--danger-text" onClick={() => remove(selected)}>Remove</button>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
