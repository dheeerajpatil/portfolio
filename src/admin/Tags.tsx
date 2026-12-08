import { useEffect, useState, type FormEvent } from 'react';
import { adminDeleteTag, adminSaveTag, listTags } from '../lib/blog';
import type { Tag } from '../lib/types';
import { errorMessage, slugify } from '../lib/utils';
import { PageHeader, useConfirm, useToast } from './ui';
import { Spinner } from '../components/States';

type Row = Tag & { postCount: number };
const EMPTY = { name: '', slug: '' };

export default function Tags() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  const load = () => listTags().then(setRows).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  const reset = () => { setEditing(null); setForm(EMPTY); };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      await adminSaveTag(editing, { name: form.name.trim(), slug: form.slug || form.name });
      toast(editing ? 'Tag updated' : 'Tag created');
      reset();
      load();
    } catch (err) { toast(errorMessage(err), 'error'); } finally { setBusy(false); }
  }

  async function remove(t: Row) {
    const ok = await confirm({
      title: `Delete tag “${t.name}”?`,
      body: t.postCount ? `It will be removed from ${t.postCount} post(s). The posts themselves are kept.` : 'This tag is not used by any posts.',
      confirmLabel: 'Delete tag', danger: true,
    });
    if (!ok) return;
    try { await adminDeleteTag(t.id); toast('Tag deleted'); if (editing === t.id) reset(); load(); }
    catch (err) { toast(errorMessage(err), 'error'); }
  }

  return (
    <>
      <PageHeader title="Tags" subtitle="Tags are also created automatically when you add them in the post editor." />
      <div className="a-two-col a-two-col--form">
        <section className="a-panel">
          {error && <p className="a-error">{error}</p>}
          {!rows ? <Spinner /> : rows.length === 0 ? <p className="a-empty">No tags yet.</p> : (
            <table className="a-table">
              <thead><tr><th>Name</th><th>Slug</th><th>Posts</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id} className={editing === t.id ? 'is-editing' : ''}>
                    <td><strong>{t.name}</strong></td>
                    <td className="a-muted">{t.slug}</td>
                    <td>{t.postCount}</td>
                    <td className="a-row-actions">
                      <button className="a-btn a-btn--sm" onClick={() => { setEditing(t.id); setForm({ name: t.name, slug: t.slug }); }}>Edit</button>
                      <button className="a-btn a-btn--sm a-btn--danger-text" onClick={() => remove(t)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <form className="a-panel" onSubmit={onSubmit}>
          <h2>{editing ? 'Edit tag' : 'Add tag'}</h2>
          <div className="a-field">
            <label htmlFor="tag-name">Name</label>
            <input id="tag-name" className="a-input" required maxLength={40} value={form.name}
              onChange={(e) => setForm((f) => ({ name: e.target.value, slug: editing ? f.slug : slugify(e.target.value) }))} />
          </div>
          <div className="a-field">
            <label htmlFor="tag-slug">Slug</label>
            <input id="tag-slug" className="a-input" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              onBlur={() => setForm((f) => ({ ...f, slug: slugify(f.slug) }))} />
          </div>
          <div className="a-inline-actions">
            <button className="a-btn a-btn--primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add tag'}</button>
            {editing && <button type="button" className="a-btn" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>
    </>
  );
}
