import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { cx } from '../lib/utils';

/* ------------------------------ Toasts ------------------------------- */
type Toast = { id: number; kind: 'ok' | 'error'; text: string };
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('toast', `toast--${t.kind}`)}>
            <Icon name={t.kind === 'ok' ? 'check' : 'alert'} size={16} /> {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

/* --------------------------- Confirm dialog -------------------------- */
type ConfirmOpts = { title: string; body?: string; confirmLabel?: string; danger?: boolean };
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOpts | null>(null);
  const resolver = useRef<(v: boolean) => void>();
  const ref = useRef<HTMLDialogElement>(null);

  const confirm = useCallback((o: ConfirmOpts) => {
    setOpts(o);
    return new Promise<boolean>((res) => { resolver.current = res; });
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (opts && !d.open) d.showModal();
    if (!opts && d.open) d.close();
  }, [opts]);

  const done = (v: boolean) => { resolver.current?.(v); setOpts(null); };

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <dialog ref={ref} className="dialog" onCancel={(e) => { e.preventDefault(); done(false); }} aria-labelledby="confirm-title">
        {opts && (
          <div className="dialog__inner">
            <h2 id="confirm-title">{opts.title}</h2>
            {opts.body && <p>{opts.body}</p>}
            <div className="dialog__actions">
              <button className="a-btn" onClick={() => done(false)} autoFocus>Cancel</button>
              <button className={cx('a-btn', opts.danger ? 'a-btn--danger' : 'a-btn--primary')} onClick={() => done(true)}>
                {opts.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmCtx.Provider>
  );
}
export const useConfirm = () => useContext(ConfirmCtx);

/* ------------------------------ Bits -------------------------------- */
export function StatusBadge({ state }: { state: 'draft' | 'scheduled' | 'published' }) {
  return <span className={cx('a-badge', `a-badge--${state}`)}>{state[0].toUpperCase() + state.slice(1)}</span>;
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="a-page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="a-page-head__actions">{actions}</div>}
    </header>
  );
}
