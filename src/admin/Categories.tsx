import { useEffect, useState, type FormEvent } from 'react';
import { adminCategoriesWithCounts, adminDeleteCategory, adminSaveCategory } from '../lib/blog';
import type { Category } from '../lib/types';
import { errorMessage, slugify } from '../lib/utils';
import { PageHeader, useConfirm, useToast } from './ui';
import { Spinner } from '../components/States';

type Row = Category & { postCount: number };
const EMPTY = { name: '', slug: '', description: '' };

export default function Categories() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  const load = () => adminCategoriesWithCounts().then(setRows).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  function startEdit(c: Row) {
    setEditing(c.id);
    setForm({ name: c.name, slug: c.slug, description: c.description ?? '' });
  }
  function reset() { setEditing(null); setForm(EMPTY); }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      await adminSaveCategory(editing, { name: form.name.trim(), slug: form.slug || form.name, description: form.description.trim() });
      toast(editing ? 'Category updated' : 'Category created');
      reset();
      load();
    } catch (err) { toast(errorMessage(err), 'error'); } finally { setBusy(false); }
  }

  async function remove(c: Row) {
    const ok = await confirm({
      title: `Delete “${c.name}”?`,
      body: c.postCount ? `${c.postCount} post(s) use this category. They will become uncategorised.` : 'This category is not used by any posts.',
      confirmLabel: 'Delete category', danger: true,
    });
    if (!ok) return;
    try { await adminDeleteCategory(c.id); toast('Category deleted'); if (editing === c.id) reset(); load(); }
    catch (err) { toast(errorMessage(err), 'error'); }
  }

  return (
    <>
      <PageHeader title="Categories" subtitle="Group posts by topic. Categories appear as filters on the blog." />
      <div className="a-two-col a-two-col--form">
        <section className="a-panel">
          {error && <p className="a-error">{error}</p>}
          {!rows ? <Spinner /> : rows.length === 0 ? <p className="a-empty">No categories yet. Create one using the form.</p> : (
            <table className="a-table">
              <thead><tr><th>Name</th><th>Slug</th><th>Posts</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className={editing === c.id ? 'is-editing' : ''}>
                    <td><strong>{c.name}</strong>{c.description && <div className="a-muted a-small">{c.description}</div>}</td>
                    <td className="a-muted">{c.slug}</td>
                    <td>{c.postCount}</td>
                    <td className="a-row-actions">
                      <button className="a-btn a-btn--sm" onClick={() => startEdit(c)}>Edit</button>
                      <button className="a-btn a-btn--sm a-btn--danger-text" onClick={() => remove(c)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <form className="a-panel" onSubmit={onSubmit}>
          <h2>{editing ? 'Edit category' : 'Add category'}</h2>
          <div className="a-field">
            <label htmlFor="cat-name">Name</label>
            <input id="cat-name" className="a-input" required maxLength={60} value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: editing ? f.slug : slugify(e.target.value) }))} />
          </div>
          <div className="a-field">
            <label htmlFor="cat-slug">Slug</label>
            <input id="cat-slug" className="a-input" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} onBlur={() => setForm((f) => ({ ...f, slug: slugify(f.slug) }))} />
          </div>
          <div className="a-field">
            <label htmlFor="cat-desc">Description (optional)</label>
            <textarea id="cat-desc" className="a-input" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="a-inline-actions">
            <button className="a-btn a-btn--primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add category'}</button>
            {editing && <button type="button" className="a-btn" onClick={reset}>Cancel</button>}
          </div>
        </form>
      </div>
    </>
  );
}
