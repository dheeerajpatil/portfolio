import { useEffect } from 'react';

const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || 'https://dheeerajpatil.github.io/portfolio';
const DEFAULT_TITLE = 'Dheeraj Kumar | Frontend Developer & Web Designer';
const DEFAULT_DESC =
  'Dheeraj Kumar: frontend developer and web designer with 10+ years of experience building responsive websites with React, WordPress, Elementor, Webflow and Figma. Available for freelance and remote work.';

type Seo = { title?: string; absoluteTitle?: boolean; description?: string; image?: string | null; path?: string; type?: 'website' | 'article'; noindex?: boolean };

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

export function useSeo({ title, absoluteTitle, description, image, path = '/', type = 'website', noindex }: Seo) {
  useEffect(() => {
    const fullTitle = title ? (absoluteTitle ? title : `${title} | Dheeraj Kumar`) : DEFAULT_TITLE;
    const desc = description || DEFAULT_DESC;
    const url = SITE_URL + path;
    const img = image ? (image.startsWith('http') ? image : SITE_URL + '/' + image.replace(/^\//, '')) : SITE_URL + '/images/studio.jpg';
    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }, [title, absoluteTitle, description, image, path, type, noindex]);
}
