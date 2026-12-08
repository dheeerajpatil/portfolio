import { useEffect, useState } from 'react';
import { adminDeleteMessage, adminListMessages, adminMarkMessage } from '../lib/blog';
import type { ContactMessage } from '../lib/types';
import { errorMessage, formatDate } from '../lib/utils';
import { PageHeader, useConfirm, useToast } from './ui';
import { Spinner } from '../components/States';

export default function Messages() {
  const [items, setItems] = useState<ContactMessage[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  const load = () => adminListMessages().then(setItems).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  async function expand(m: ContactMessage) {
    setOpen(open === m.id ? null : m.id);
    if (!m.is_read) {
      await adminMarkMessage(m.id, true).catch(() => {});
      setItems((list) => list?.map((x) => (x.id === m.id ? { ...x, is_read: true } : x)) ?? null);
    }
  }

  async function remove(m: ContactMessage) {
    if (!(await confirm({ title: 'Delete this message?', body: `From ${m.name} <${m.email}>`, confirmLabel: 'Delete', danger: true }))) return;
    try { await adminDeleteMessage(m.id); toast('Message deleted'); load(); } catch (e) { toast(errorMessage(e), 'error'); }
  }

  return (
    <>
      <PageHeader title="Messages" subtitle="Enquiries sent through the contact form." />
      {error && <p className="a-error">{error}</p>}
      {!items ? <Spinner /> : items.length === 0 ? <p className="a-empty">No messages yet.</p> : (
        <ul className="a-messages">
          {items.map((m) => (
            <li key={m.id} className={m.is_read ? '' : 'is-unread'}>
              <button className="a-messages__head" aria-expanded={open === m.id} onClick={() => expand(m)}>
                <strong>{m.name}</strong>
                <span className="a-messages__subject">{m.subject || m.message.slice(0, 80)}</span>
                <span className="a-muted a-small">{formatDate(m.created_at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </button>
              {open === m.id && (
                <div className="a-messages__body">
                  <p className="a-small"><a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'Your enquiry'))}`}>{m.email}</a></p>
                  <p className="a-pre">{m.message}</p>
                  <div className="a-inline-actions">
                    <a className="a-btn a-btn--primary a-btn--sm" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'Your enquiry'))}`}>Reply by email</a>
                    <button className="a-btn a-btn--sm" onClick={() => adminMarkMessage(m.id, false).then(load)}>Mark unread</button>
                    <button className="a-btn a-btn--sm a-btn--danger-text" onClick={() => remove(m)}>Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
