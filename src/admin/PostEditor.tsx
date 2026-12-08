import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminGetPost, adminSavePost, listCategories, listTags, type PostInput } from '../lib/blog';
import type { Category, Tag } from '../lib/types';
import { errorMessage, mediaUrl, postState, readingMinutes, slugify } from '../lib/utils';
import { ArticleView } from '../components/ArticleView';
import { Spinner } from '../components/States';
import { MediaPicker } from './MediaPicker';
import { StatusBadge, useConfirm, useToast } from './ui';

type Form = {
  title: string; slug: string; excerpt: string; content: string;
  cover_image_url: string; cover_image_alt: string; category_id: string;
  author_name: string; published_at: string; is_featured: boolean;
  seo_title: string; seo_description: string; tags: string[];
  status: 'draft' | 'published';
};

const EMPTY: Form = {
  title: '', slug: '', excerpt: '', content: '', cover_image_url: '', cover_image_alt: '', category_id: '',
  author_name: 'Dheeraj Kumar', published_at: '', is_featured: false, seo_title: '', seo_description: '', tags: [], status: 'draft',
};

// <input type="datetime-local"> works in local time without a timezone suffix.
const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

type ToolAction = { label: string; title: string; run: (sel: string) => { text: string; cursor?: number } };
const TOOLS: ToolAction[] = [
  { label: 'H2', title: 'Heading', run: (s) => ({ text: `\n## ${s || 'Heading'}\n` }) },
  { label: 'H3', title: 'Subheading', run: (s) => ({ text: `\n### ${s || 'Subheading'}\n` }) },
  { label: 'B', title: 'Bold', run: (s) => ({ text: `**${s || 'bold text'}**` }) },
  { label: 'I', title: 'Italic', run: (s) => ({ text: `*${s || 'italic text'}*` }) },
  { label: '• List', title: 'Bulleted list', run: (s) => ({ text: '\n' + (s || 'List item').split('\n').map((l) => `- ${l}`).join('\n') + '\n' }) },
  { label: '1. List', title: 'Numbered list', run: (s) => ({ text: '\n' + (s || 'List item').split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n') + '\n' }) },
  { label: 'Quote', title: 'Quote', run: (s) => ({ text: `\n> ${s || 'Quote'}\n` }) },
  { label: 'Link', title: 'Link', run: (s) => ({ text: `[${s || 'link text'}](https://)` }) },
  { label: '`code`', title: 'Inline code', run: (s) => ({ text: `\`${s || 'code'}\`` }) },
  { label: '{ } Block', title: 'Code block', run: (s) => ({ text: `\n\`\`\`js\n${s || '// code'}\n\`\`\`\n` }) },
];

export default function PostEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const [form, setForm] = useState<Form>(EMPTY);
  const [initial, setInitial] = useState<string>(JSON.stringify(EMPTY));
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [categories, setCategories] = useState<Category[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [picker, setPicker] = useState<null | 'cover' | 'inline'>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const textarea = useRef<HTMLTextAreaElement>(null);

  const dirty = JSON.stringify(form) !== initial;

  useEffect(() => {
    listCategories().then(setCategories).catch(() => {});
    listTags().then(setAllTags).catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) { setForm(EMPTY); setInitial(JSON.stringify(EMPTY)); setSlugTouched(false); return; }
    setLoading(true);
    adminGetPost(id!)
      .then((p) => {
        const f: Form = {
          title: p.title, slug: p.slug, excerpt: p.excerpt ?? '', content: p.content,
          cover_image_url: p.cover_image_url ?? '', cover_image_alt: p.cover_image_alt ?? '',
          category_id: p.category_id ?? '', author_name: p.author_name, published_at: toLocalInput(p.published_at),
          is_featured: p.is_featured, seo_title: p.seo_title ?? '', seo_description: p.seo_description ?? '',
          tags: (p.tags ?? []).map((t) => t.name), status: p.status,
        };
        setForm(f);
        setInitial(JSON.stringify(f));
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'title' && !slugTouched) next.slug = slugify(v as string);
      return next;
    });
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function applyTool(tool: ToolAction) {
    const ta = textarea.current;
    if (!ta) return;
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const { text } = tool.run(value.slice(a, b));
    const next = value.slice(0, a) + text + value.slice(b);
    set('content', next);
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(a + text.length, a + text.length); });
  }

  function insertImage(url: string) {
    const ta = textarea.current;
    const alt = 'Describe the image';
    const md = `\n![${alt}](${url})\n`;
    const pos = ta?.selectionStart ?? form.content.length;
    set('content', form.content.slice(0, pos) + md + form.content.slice(pos));
  }

  function addTag(raw: string) {
    const names = raw.split(',').map((t) => t.trim()).filter(Boolean);
    if (!names.length) return;
    setForm((f) => ({ ...f, tags: Array.from(new Set([...f.tags, ...names])) }));
    setTagDraft('');
  }

  function validate(target: 'draft' | 'publish' | 'schedule') {
    const e: typeof errors = {};
    if (!form.title.trim()) e.title = 'A title is required.';
    if (!slugify(form.slug || form.title)) e.slug = 'A valid URL slug is required.';
    if (target !== 'draft') {
      if (!form.content.trim()) e.content = 'Write some content before publishing.';
      if (form.cover_image_url && !form.cover_image_alt.trim()) e.cover_image_alt = 'Add alt text for the featured image.';
    }
    if (target === 'schedule') {
      if (!form.published_at || new Date(form.published_at).getTime() <= Date.now()) e.published_at = 'Choose a future date and time to schedule.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save(target: 'draft' | 'publish' | 'schedule') {
    if (!validate(target)) { toast('Please fix the highlighted fields.', 'error'); return; }
    setSaving(true);
    setError('');
    try {
      let published_at = fromLocalInput(form.published_at);
      if (target === 'publish' && (!published_at || new Date(published_at).getTime() > Date.now())) published_at = new Date().toISOString();
      const input: PostInput = {
        title: form.title.trim(),
        slug: slugify(form.slug || form.title),
        excerpt: form.excerpt.trim() || null,
        content: form.content,
        cover_image_url: form.cover_image_url || null,
        cover_image_alt: form.cover_image_alt.trim() || null,
        category_id: form.category_id || null,
        author_name: form.author_name.trim() || 'Dheeraj Kumar',
        status: target === 'draft' ? 'draft' : 'published',
        published_at,
        is_featured: form.is_featured,
        reading_minutes: readingMinutes(form.content),
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      };
      const newId = await adminSavePost(id ?? null, input, form.tags);
      const saved = { ...form, slug: input.slug, status: input.status, published_at: toLocalInput(published_at) };
      setForm(saved);
      setInitial(JSON.stringify(saved));
      setSlugTouched(true);
      toast(target === 'draft' ? 'Draft saved' : target === 'schedule' ? 'Post scheduled' : 'Post published');
      if (isNew) navigate(`/admin/posts/${newId}`, { replace: true });
    } catch (e) {
      setError(errorMessage(e));
      toast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function leave() {
    if (dirty && !(await confirm({ title: 'Discard unsaved changes?', body: 'Your latest edits have not been saved.', confirmLabel: 'Discard', danger: true }))) return;
    navigate('/admin/posts');
  }

  const previewPost = useMemo(() => ({
    title: form.title || 'Untitled post', excerpt: form.excerpt, content: form.content,
    cover_image_url: form.cover_image_url || null, cover_image_alt: form.cover_image_alt,
    author_name: form.author_name, published_at: fromLocalInput(form.published_at) ?? new Date().toISOString(),
    reading_minutes: readingMinutes(form.content),
    category: categories.find((c) => c.id === form.category_id) ?? null,
    tags: form.tags.map((t) => ({ id: t, name: t, slug: slugify(t) })),
  }), [form, categories]);

  if (loading) return <div className="a-center"><Spinner /></div>;

  const currentState = isNew ? 'draft' : postState({ status: form.status, published_at: fromLocalInput(form.published_at) });
  const isScheduledInput = form.published_at && new Date(form.published_at).getTime() > Date.now();

  return (
    <div className="a-editor">
      <header className="a-page-head a-editor__head">
        <div>
          <button type="button" className="a-link" onClick={leave}>← All posts</button>
          <h1>{isNew ? 'New post' : 'Edit post'} {!isNew && <StatusBadge state={currentState} />}</h1>
          {dirty && <p className="a-muted a-small">Unsaved changes</p>}
        </div>
        <div className="a-page-head__actions">
          {!isNew && form.status === 'published' && currentState === 'published' && (
            <a className="a-btn" href={`${import.meta.env.BASE_URL}blog/${form.slug}`} target="_blank" rel="noopener noreferrer">View live</a>
          )}
          {!isNew && <Link className="a-btn" to={`/admin/preview/${id}`} target="_blank">Full preview</Link>}
          <button className="a-btn" disabled={saving} onClick={() => save('draft')}>
            {form.status === 'published' && !isNew ? 'Unpublish & save draft' : 'Save draft'}
          </button>
          {isScheduledInput ? (
            <button className="a-btn a-btn--primary" disabled={saving} onClick={() => save('schedule')}>{saving ? 'Saving…' : 'Schedule'}</button>
          ) : (
            <button className="a-btn a-btn--primary" disabled={saving} onClick={() => save('publish')}>
              {saving ? 'Saving…' : form.status === 'published' && !isNew ? 'Update' : 'Publish'}
            </button>
          )}
        </div>
      </header>

      {error && <p className="a-error" role="alert">{error}</p>}

      <div className="a-editor__grid">
        <div className="a-editor__main">
          <div className={`a-field ${errors.title ? 'has-error' : ''}`}>
            <label htmlFor="title">Title</label>
            <input id="title" className="a-input a-input--title" value={form.title} onChange={(e) => set('title', e.target.value)} maxLength={200} placeholder="Post title" />
            {errors.title && <p className="a-field__err">{errors.title}</p>}
          </div>
          <div className={`a-field ${errors.slug ? 'has-error' : ''}`}>
            <label htmlFor="slug">URL slug</label>
            <div className="a-prefix">
              <span>/blog/</span>
              <input id="slug" className="a-input" value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} onBlur={() => set('slug', slugify(form.slug))} />
            </div>
            {errors.slug && <p className="a-field__err">{errors.slug}</p>}
          </div>
          <div className="a-field">
            <label htmlFor="excerpt">Excerpt <span className="a-muted">({form.excerpt.length}/400)</span></label>
            <textarea id="excerpt" className="a-input" rows={2} maxLength={400} value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} placeholder="One or two sentences shown on cards and in search results." />
          </div>

          <div className={`a-field ${errors.content ? 'has-error' : ''}`}>
            <div className="a-tabs" role="tablist">
              <button role="tab" aria-selected={tab === 'write'} className={tab === 'write' ? 'is-active' : ''} onClick={() => setTab('write')}>Write</button>
              <button role="tab" aria-selected={tab === 'preview'} className={tab === 'preview' ? 'is-active' : ''} onClick={() => setTab('preview')}>Preview</button>
              <span className="a-muted a-small a-tabs__meta">Markdown · ~{readingMinutes(form.content)} min read</span>
            </div>
            {tab === 'write' ? (
              <>
                <div className="a-md-toolbar" role="toolbar" aria-label="Formatting">
                  {TOOLS.map((t) => <button key={t.label} type="button" title={t.title} onClick={() => applyTool(t)}>{t.label}</button>)}
                  <button type="button" title="Insert image" onClick={() => setPicker('inline')}>Image</button>
                </div>
                <textarea ref={textarea} id="content" aria-label="Content" className="a-input a-md" value={form.content}
                  onChange={(e) => set('content', e.target.value)} placeholder={'Write your article in Markdown…\n\n## A section heading\n\nA paragraph with **bold** and *italic* text.'} />
              </>
            ) : (
              <div className="a-preview site-scope"><ArticleView post={previewPost} /></div>
            )}
            {errors.content && <p className="a-field__err">{errors.content}</p>}
          </div>
        </div>

        <aside className="a-editor__side">
          <section className="a-panel">
            <h2>Publishing</h2>
            <div className={`a-field ${errors.published_at ? 'has-error' : ''}`}>
              <label htmlFor="pubdate">Publication date</label>
              <input id="pubdate" type="datetime-local" className="a-input" value={form.published_at} onChange={(e) => set('published_at', e.target.value)} />
              <p className="a-hint">Leave empty to publish immediately. A future date schedules the post.</p>
              {errors.published_at && <p className="a-field__err">{errors.published_at}</p>}
            </div>
            <label className="a-check">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} /> Featured article
            </label>
            <div className="a-field">
              <label htmlFor="author">Author</label>
              <input id="author" className="a-input" value={form.author_name} onChange={(e) => set('author_name', e.target.value)} />
            </div>
          </section>

          <section className="a-panel">
            <h2>Featured image</h2>
            {form.cover_image_url ? (
              <div className="a-cover">
                <img src={mediaUrl(form.cover_image_url)} alt="" />
                <div className="a-cover__actions">
                  <button className="a-btn a-btn--sm" onClick={() => setPicker('cover')}>Replace</button>
                  <button className="a-btn a-btn--sm a-btn--danger-text" onClick={() => set('cover_image_url', '')}>Remove</button>
                </div>
              </div>
            ) : (
              <button className="a-dropzone" onClick={() => setPicker('cover')}>Choose or upload an image</button>
            )}
            <div className={`a-field ${errors.cover_image_alt ? 'has-error' : ''}`}>
              <label htmlFor="alt">Alt text</label>
              <input id="alt" className="a-input" value={form.cover_image_alt} onChange={(e) => set('cover_image_alt', e.target.value)} placeholder="Describe the image for screen readers" />
              {errors.cover_image_alt && <p className="a-field__err">{errors.cover_image_alt}</p>}
            </div>
          </section>

          <section className="a-panel">
            <h2>Organisation</h2>
            <div className="a-field">
              <label htmlFor="category">Category</label>
              <select id="category" className="a-input" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                <option value="">Uncategorised</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="a-field">
              <label htmlFor="tags">Tags</label>
              <input id="tags" className="a-input" list="tag-options" value={tagDraft} placeholder="Type a tag and press Enter"
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagDraft); } }}
                onBlur={() => addTag(tagDraft)} />
              <datalist id="tag-options">{allTags.map((t) => <option key={t.id} value={t.name} />)}</datalist>
              {form.tags.length > 0 && (
                <ul className="a-tags">
                  {form.tags.map((t) => (
                    <li key={t}>{t}<button type="button" aria-label={`Remove tag ${t}`} onClick={() => set('tags', form.tags.filter((x) => x !== t))}>×</button></li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="a-panel">
            <h2>SEO</h2>
            <div className="a-field">
              <label htmlFor="seo-title">Meta title <span className="a-muted">({form.seo_title.length}/70)</span></label>
              <input id="seo-title" className="a-input" maxLength={70} value={form.seo_title} onChange={(e) => set('seo_title', e.target.value)} placeholder={form.title} />
            </div>
            <div className="a-field">
              <label htmlFor="seo-desc">Meta description <span className="a-muted">({form.seo_description.length}/170)</span></label>
              <textarea id="seo-desc" className="a-input" rows={3} maxLength={170} value={form.seo_description} onChange={(e) => set('seo_description', e.target.value)} placeholder={form.excerpt} />
            </div>
            <div className="a-serp" aria-label="Search result preview">
              <p className="a-serp__title">{form.seo_title || form.title || 'Post title'}</p>
              <p className="a-serp__url">…/blog/{form.slug || 'post-slug'}</p>
              <p className="a-serp__desc">{form.seo_description || form.excerpt || 'Meta description appears here.'}</p>
            </div>
          </section>
        </aside>
      </div>

      {picker && (
        <MediaPicker onClose={() => setPicker(null)} onPick={(url) => {
          if (picker === 'cover') set('cover_image_url', url); else insertImage(url);
          setPicker(null);
        }} />
      )}
    </div>
  );
}
