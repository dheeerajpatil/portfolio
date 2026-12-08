import { API_BASE } from './config';

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

let csrfToken: string | null = null;
export const setCsrfToken = (t: string | null) => { csrfToken = t; };

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData;
  query?: Record<string, string | number | undefined | null>;
};

/** Admin and auth endpoints need the session CSRF token on every write. */
const needsCsrf = (path: string, method: string) => method !== 'GET' && (path.startsWith('/admin') || path.startsWith('/auth'));

async function fetchCsrf(): Promise<string> {
  const s = await request<{ csrfToken: string }>('/auth/session');
  csrfToken = s.csrfToken;
  return csrfToken;
}

async function request<T>(path: string, opts: Options = {}, retried = false): Promise<T> {
  const method = opts.method ?? 'GET';
  const qs = new URLSearchParams();
  Object.entries(opts.query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const url = `${API_BASE}${path}${qs.toString() ? `?${qs}` : ''}`;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (needsCsrf(path, method)) headers['X-CSRF-Token'] = csrfToken ?? (await fetchCsrf());

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'include', // send the admin session cookie
      body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and that the API is running.');
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Expired CSRF token: fetch a fresh one and retry once.
    if (res.status === 403 && data?.error?.code === 'csrf' && !retried && needsCsrf(path, method)) {
      await fetchCsrf();
      return request<T>(path, opts, true);
    }
    const err = data?.error;
    throw new ApiError(res.status, err?.message ?? `Request failed (${res.status}).`, err?.fields ?? {});
  }
  return data as T;
}

export const api = request;
