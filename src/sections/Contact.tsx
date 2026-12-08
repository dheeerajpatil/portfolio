import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { profile, socials } from '../data/site';
import { SectionHead } from '../components/SectionHead';
import { Icon } from '../components/Icon';
import { isBackendConfigured } from '../lib/config';
import { cx, errorMessage } from '../lib/utils';

type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
const EMPTY: Fields = { name: '', email: '', subject: '', message: '' };

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.message.trim().length < 10) e.message = 'Please write at least a sentence or two (10+ characters).';
  if (f.message.length > 5000) e.message = 'Please keep your message under 5,000 characters.';
  return e;
}

export function Contact() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const startedAt = useRef(Date.now());
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    // Spam protection: hidden honeypot field + minimum time on page.
    if (honeypot.current?.value || Date.now() - startedAt.current < 3000) {
      setStatus('sent');
      return;
    }
    if (!isBackendConfigured) {
      const body = encodeURIComponent(`${fields.message}\n\n${fields.name} <${fields.email}>`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(fields.subject || 'Project enquiry')}&body=${body}`;
      return;
    }
    setStatus('sending');
    try {
      const { sendContactMessage } = await import('../lib/blog');
      await sendContactMessage({
        name: fields.name.trim(),
        email: fields.email.trim(),
        subject: fields.subject.trim() || undefined,
        message: fields.message.trim(),
      });
      setStatus('sent');
      setFields(EMPTY);
    } catch (err) {
      setServerError(errorMessage(err));
      setStatus('error');
    }
  }

  const linkedin = socials.find((s) => s.label === 'LinkedIn');
  const github = socials.find((s) => s.label === 'GitHub');

  return (
    <section id="contact" className="section section--dark contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionHead tone="dark" index="09" label="Contact" id="contact-title"
          title={<>Tell me about your <em>project</em>.</>}
          intro={<p>Freelance builds, contract roles or a long-term collaboration. I usually reply within one working day.</p>} />

        <div className="contact__grid">
          <aside className="contact__details" aria-label="Contact details">
            <ul>
              <li>
                <span className="mono">Email</span>
                <a href={`mailto:${profile.email}`} className="contact__big serif">{profile.email}</a>
              </li>
              <li>
                <span className="mono">Phone</span>
                {profile.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}
              </li>
              <li>
                <span className="mono">Profiles</span>
                {linkedin && <a href={linkedin.href} target="_blank" rel="noopener noreferrer">LinkedIn <Icon name="arrow-up-right" size={14} /></a>}
                {github && <a href={github.href} target="_blank" rel="noopener noreferrer">GitHub <Icon name="arrow-up-right" size={14} /></a>}
              </li>
              <li>
                <span className="mono">Based in</span>
                <span>{profile.location}, working with clients remotely</span>
              </li>
            </ul>
          </aside>

          {status === 'sent' ? (
            <div className="form-success" role="status">
              <Icon name="check" size={32} />
              <h3 className="serif">Thank you, your message is on its way.</h3>
              <p>I’ll get back to you at the email address you provided, usually within one working day.</p>
              <button className="btn btn--outline-light" onClick={() => { setStatus('idle'); startedAt.current = Date.now(); }}>Send another message</button>
            </div>
          ) : (
            <form ref={formRef} className="form" onSubmit={onSubmit} noValidate aria-describedby="form-note">
              <div className="form__row">
                <Field id="c-name" label="Your name" error={errors.name}>
                  <input id="c-name" name="name" autoComplete="name" value={fields.name} onChange={set('name')}
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? 'c-name-err' : undefined} required />
                </Field>
                <Field id="c-email" label="Email address" error={errors.email}>
                  <input id="c-email" name="email" type="email" autoComplete="email" value={fields.email} onChange={set('email')}
                    aria-invalid={!!errors.email} aria-describedby={errors.email ? 'c-email-err' : undefined} required />
                </Field>
              </div>
              <Field id="c-subject" label="Subject (optional)">
                <input id="c-subject" name="subject" value={fields.subject} onChange={set('subject')} maxLength={150} />
              </Field>
              <Field id="c-message" label="Project details" error={errors.message}>
                <textarea id="c-message" name="message" rows={6} value={fields.message} onChange={set('message')}
                  placeholder="What are you building, and when would you like to launch?"
                  aria-invalid={!!errors.message} aria-describedby={errors.message ? 'c-message-err' : undefined} required />
              </Field>
              {/* Honeypot: hidden from people, tempting for bots. */}
              <div className="hp" aria-hidden="true">
                <label htmlFor="c-website">Website</label>
                <input id="c-website" name="website" ref={honeypot} tabIndex={-1} autoComplete="off" />
              </div>
              {status === 'error' && (
                <p className="form__error" role="alert"><Icon name="alert" size={16} /> {serverError} You can also email me directly at {profile.email}.</p>
              )}
              <div className="form__foot">
                <p id="form-note" className="form__note">Your details are only used to reply to your enquiry.</p>
                <button type="submit" className="btn btn--signal" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending…' : <>Send message <Icon name="arrow-right" size={16} /></>}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className={cx('field', error && 'has-error')}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="field__error">{error}</p>}
    </div>
  );
}
