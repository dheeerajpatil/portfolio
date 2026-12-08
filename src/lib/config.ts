// Base URL of the PHP API, without a trailing slash.
//   Local dev:  /api  (Vite proxies it to XAMPP: see vite.config.ts)
//   Production: the full URL of your PHP host, e.g. https://api.example.com
// When empty, the blog shows a "coming soon" state and the contact form falls back to email.
export const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').trim().replace(/\/+$/, '');

export const isBackendConfigured = API_BASE !== '';
