// Runs after `vite build`.
// 1. Writes a real index.html for each known route (/work, /work/<slug>, /blog, /admin)
//    with route-specific <title>, description and canonical, so GitHub Pages serves them
//    with HTTP 200 and crawlers/social cards see the right metadata.
// 2. Copies index.html to 404.html so dynamic routes (e.g. /blog/<slug>) still load the SPA.
// 3. Generates sitemap.xml.
// Requires Node 22.18+ (imports a .ts data file using built-in type stripping).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = (process.env.VITE_SITE_URL || 'https://dheeerajpatil.github.io/portfolio').replace(/\/$/, '');
const { projects } = await import('../src/data/projects.ts');

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page({ path, title, description, image, noindex }) {
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}${path}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${SITE}${path}`);
  if (image) html = html.replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}/${image}`);
  if (noindex) html = html.replace('</head>', '  <meta name="robots" content="noindex,nofollow" />\n  </head>');
  const dir = join(dist, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

const routes = [
  { path: '/work/', title: 'Work | Dheeraj Kumar', description: 'Selected website design and development projects by Dheeraj Kumar: WordPress, React, UI/UX and print design.' },
  { path: '/blog/', title: 'Blog | Dheeraj Kumar', description: 'Articles by Dheeraj Kumar on frontend development, web design, React, WordPress, UI/UX and freelancing.' },
  ...projects.map((p) => ({
    path: `/work/${p.slug}/`,
    title: p.seo?.title ?? `${p.name}: Case Study | Dheeraj Kumar`,
    description: p.seo?.description ?? p.summary,
    image: p.cover?.src,
  })),
];
routes.forEach(page);
page({ path: '/admin/', title: 'Admin | Dheeraj Kumar', description: 'Admin', noindex: true });

writeFileSync(join(dist, '404.html'), template);

const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...routes.map((r) => r.path)];
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
);

console.log(`postbuild: wrote ${routes.length + 1} route pages, 404.html and sitemap.xml`);
