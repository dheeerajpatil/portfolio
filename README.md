# Dheeraj Kumar: Portfolio, Case Studies & Blog CMS

A React + TypeScript (Vite) portfolio with project case studies, a public blog and a private admin dashboard at `/admin/`.
The blog and admin run on a **PHP REST API with MySQL** (XAMPP locally). The static site itself can still be hosted on GitHub Pages.

```
src/                    React frontend
  data/site.ts            profile, experience, skills, services, FAQ, testimonials
  data/projects.ts        projects & case studies
  lib/api.ts              fetch wrapper (session cookie + CSRF header)
  lib/blog.ts             all blog/admin API calls
  admin/                  Studio CMS (login, dashboard, posts, editor, categories, tags, media, messages)
api/                    PHP backend
  public/                 ← the ONLY web-exposed folder (index.php router, uploads/)
  src/                    config, PDO, router, session, CSRF, auth, validation, controllers
  bin/create-admin.php    CLI: create / update / delete admin accounts
  .env.example            API configuration template (copy to api/.env)
database/
  schema.sql              tables, keys, indexes
  seed.sql                safe starter categories + tags (no users, no passwords)
  demo.sql                optional demo posts for local testing
scripts/postbuild.mjs   per-route HTML, 404.html, sitemap.xml
legacy/                 the previous portfolio (not deployed)
```

---

## Local Setup with XAMPP

Requirements: XAMPP (Apache + PHP 8.1+ + MySQL/MariaDB), Node 22.18+.

### 1. Keep the project where it is

The project does **not** need to move into `htdocs`. Only the API's public folder is exposed to Apache, through a directory junction (a folder shortcut). Run this once in an **administrator** Command Prompt:

```bat
mklink /J C:\xampp\htdocs\portfolio-api D:\Dheeraj_project\portfolio\portfolio\api\public
```

The API is then available at **http://localhost/portfolio-api/** with no Apache configuration changes and no restart.
To remove it later: `rmdir C:\xampp\htdocs\portfolio-api` (this deletes only the shortcut, not your files).

> Alternative: an Apache `Alias /portfolio-api "D:/Dheeraj_project/portfolio/portfolio/api/public"` with
> `<Directory>` → `AllowOverride All` + `Require all granted` in `httpd-xampp.conf`, then restart Apache.
> Never point Apache at the `api/` folder itself, only at `api/public/`.

Apache's `mod_rewrite` must be enabled (it is by default in XAMPP).

### 2. Create the database

Start **Apache** and **MySQL** in the XAMPP Control Panel.

**phpMyAdmin** (http://localhost/phpmyadmin):

1. **Import** → choose `database/schema.sql` → Go. This creates the `dheeraj_portfolio` database and tables.
2. Select the `dheeraj_portfolio` database → **Import** → `database/seed.sql`.
3. *(Optional, local only)* Import `database/demo.sql` for one published and one draft demo post.
4. Create a restricted database user: **User accounts → Add user account**
   - User name `portfolio_app`, Host `localhost`, generate a strong password
   - No global privileges. Then **Database** tab → `dheeraj_portfolio` → grant only `SELECT, INSERT, UPDATE, DELETE`.

**Or from a terminal:**

```bat
C:\xampp\mysql\bin\mysql.exe -u root < database\schema.sql
C:\xampp\mysql\bin\mysql.exe -u root < database\seed.sql
C:\xampp\mysql\bin\mysql.exe -u root < database\demo.sql
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE USER 'portfolio_app'@'localhost' IDENTIFIED BY 'YOUR-STRONG-PASSWORD'; GRANT SELECT, INSERT, UPDATE, DELETE ON dheeraj_portfolio.* TO 'portfolio_app'@'localhost';"
```

> If you connect with `DB_HOST=127.0.0.1`, also create `'portfolio_app'@'127.0.0.1'` with the same grant.

### 3. Configure the API

```bat
copy api\.env.example api\.env
```

Edit `api/.env` and set `DB_PASS` to the password from step 2. `api/.env` is gitignored, so it is never committed.

Check it works: http://localhost/portfolio-api/health should return `{"ok":true,"database":true,...}`.

### 4. Create your admin account

There is no public registration. Create the admin from the command line:

```bat
C:\xampp\php\php.exe api\bin\create-admin.php
```

You'll be asked for email, name and password (min. 12 characters, typing is hidden). Only a `password_hash()` is stored.
Run it again with the same email to change the password. Remove an admin with `--email=you@example.com --delete`.

### 5. Run the frontend

```bat
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:5173/portfolio/ for the site and http://localhost:5173/portfolio/admin/ for the CMS.
The Vite dev server proxies `/api/*` to `http://localhost/portfolio-api`, so the browser sees one origin and the session cookie works without CORS.

Admin login: **http://localhost:5173/portfolio/admin/login**

| What | URL |
|---|---|
| Site (Vite dev server) | http://localhost:5173/portfolio/ |
| Admin login | http://localhost:5173/portfolio/admin/login |
| API, as the browser calls it | http://localhost:5173/api/… (proxied by Vite) |
| API, directly through Apache | http://localhost/portfolio-api/… |
| API health check | http://localhost/portfolio-api/health |

`VITE_API_BASE_URL=/api` in `.env.local` is relative on purpose: it keeps the browser on one origin, so no CORS is involved locally.
Database credentials live only in `api/.env`. Never put them in a `VITE_` variable, because those are bundled into the public JavaScript.
Restart `npm run dev` after changing `.env.local` or `vite.config.ts`.

### 6. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `/api/...` returns the site's HTML instead of JSON | The Vite proxy isn't active. Stop the dev server (Ctrl+C) and run `npm run dev` again, especially after a branch switch or a `vite.config.ts` change. |
| `/health` says `"database": false` | MySQL isn't running, or `DB_*` in `api/.env` is wrong. Check that `portfolio_app` exists for the host in `DB_HOST` (`localhost` and `127.0.0.1` are separate MySQL users). |
| http://localhost/portfolio-api/health returns 404 | The junction is missing (`dir C:\xampp\htdocs`) or `mod_rewrite` is disabled. |
| Apache won't start | Port 80 or 443 is in use (often Skype or IIS). Use XAMPP Control Panel → Netstat, or change `Listen` in `httpd.conf`. |
| Login says the session expired, or returns 403 `csrf` | The session cookie was dropped. Use `localhost` consistently (not a mix of `localhost` and `127.0.0.1`), and keep `SESSION_SECURE=0` locally (no HTTPS). |
| Login returns 429 | Too many failed attempts from your IP: wait 15 minutes, or clear them in phpMyAdmin (`login_attempts` table). |
| "Incorrect email or password" for a known email | Reset the password: `C:\xampp\php\php.exe api\bin\create-admin.php --email=you@example.com` (this updates the existing account; it doesn't create a duplicate). |
| CORS error in the console | You're calling Apache directly from another origin. Use `VITE_API_BASE_URL=/api`, or add that origin to `CORS_ALLOWED_ORIGINS` in `api/.env`. |
| Uploads fail | The image is larger than `UPLOAD_MAX_MB`, or larger than PHP's `upload_max_filesize`/`post_max_size` in `C:\xampp\php\php.ini` (restart Apache after changing it). |

---

## Security overview

| Area | Implementation |
|---|---|
| Passwords | `password_hash()` / `password_verify()`, automatic rehash, timing-safe check for unknown emails |
| Sessions | HttpOnly cookie, SameSite (configurable), Secure on HTTPS, strict mode, ID regenerated on login, idle timeout |
| CSRF | Per-session token required in the `X-CSRF-Token` header for login, logout and every admin write; rotated on login |
| Brute force | Max 8 failed logins per IP per 15 minutes (HTTP 429) |
| Authorization | Every `/admin/*` endpoint requires a signed-in, active admin; public endpoints only return published posts whose date has passed |
| SQL | PDO with real prepared statements (emulation off); LIKE wildcards escaped |
| Validation | Server-side validation of every field (lengths, slugs, emails, dates, enums, IDs, image paths) |
| Uploads | Max 5 MB; type detected from file content (`finfo`) and re-checked with `getimagesize`; JPG/PNG/WebP/GIF only (no SVG); random file names; PHP execution disabled in `uploads/` |
| Exposure | Only `api/public` is web-accessible; `api/.htaccess` denies everything else; `.env` and dotfiles are never served |
| CORS | Credentialed cross-origin requests only from `CORS_ALLOWED_ORIGINS` |
| Contact form | Validation, honeypot field, rate limit of 5/hour per IP and 3/hour per email |

## API reference

Base URL: `http://localhost/portfolio-api` (local). Responses are JSON. Errors look like `{"error":{"status":422,"message":"…","fields":{…}}}`.

| Method | Path | Auth |
|---|---|---|
| GET | `/health` | public |
| GET | `/posts?page=&pageSize=&category=&search=` | public (published only) |
| GET | `/posts/featured` · `/posts/{slug}` · `/posts/{slug}/related` | public |
| GET | `/categories` | public |
| POST | `/contact` | public |
| GET | `/auth/session` | returns login state + CSRF token |
| POST | `/auth/login` · `/auth/logout` | CSRF |
| GET | `/admin/stats` · `/admin/activity` | admin |
| GET/POST | `/admin/posts` | admin (+CSRF for POST) |
| GET/PUT/DELETE | `/admin/posts/{id}` | admin (+CSRF) |
| POST | `/admin/posts/{id}/status` | admin + CSRF |
| GET/POST, PUT/DELETE `{id}` | `/admin/categories`, `/admin/tags` | admin (+CSRF) |
| GET/POST/DELETE | `/admin/media` · POST `/admin/media/replace` | admin (+CSRF) |
| GET, PATCH/DELETE `{id}` | `/admin/messages` | admin (+CSRF) |

Images are stored as paths relative to the API (`uploads/2026/12/<random>.jpg`), in posts and Markdown alike, so content keeps working if the API moves to another domain.

---

## Deployment

**GitHub Pages cannot run PHP or MySQL.** The XAMPP API on your computer is not reachable from the public website.

- **Frontend only (current setup):** pushing to `main` builds and deploys the static site via `.github/workflows/deploy.yml`. Without an API URL, the blog shows "Articles are on their way", the admin shows "Backend not connected", and the contact form opens the visitor's email app.
- **With the blog live:** host `api/` + MySQL on any PHP hosting (shared hosting, VPS, etc.):
  1. Upload the `api/` folder; point the (sub)domain's document root to `api/public`.
  2. Import `schema.sql` + `seed.sql` (not `demo.sql`), create a restricted DB user, create `api/.env` on the server with `APP_ENV=production`, `SESSION_SECURE=1`, HTTPS only.
  3. Set `CORS_ALLOWED_ORIGINS` to your site's origin (e.g. `https://dheeerajpatil.github.io`).
  4. In GitHub → Settings → Secrets and variables → Actions → **Variables**, set `VITE_API_BASE_URL` to the API URL, then redeploy.

**Cookies and hosting choice:** the admin login uses a session cookie. If the site and the API are on **different sites** (e.g. `github.io` + `yourhost.com`), you must set `SESSION_SAMESITE=None` + HTTPS, and some browsers (Safari, and Chrome with third-party cookies blocked) may still refuse the cookie, which would break admin login. The reliable setup is a **custom domain for both**, e.g. `yourname.dev` (site) and `api.yourname.dev` (API), where `SESSION_SAMESITE=Lax` works. Public blog reading is unaffected either way.

---

## Content you still need to provide

- **Résumé**: put the PDF in `public/resume/` and set `profile.resumePath` in `src/data/site.ts`.
- **Testimonials**: add real quotes to `testimonials` in `src/data/site.ts` (the section stays hidden while empty).
- **Richer case studies**: optional `challenge`, `designApproach`, `developmentApproach`, `features`, `outcome`, `year`, `gallery` fields in `src/data/projects.ts`.
- **Larger screenshots**: current project images are 460×410.
