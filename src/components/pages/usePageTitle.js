import { useEffect } from 'react';

export const DEFAULT_TITLE = 'Biomedle: guess the country from its biomes';
export const SITE_ORIGIN = 'https://www.9904.io';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

/** Canonical URL for a path: the site origin plus the path, without query or trailing slash. */
export function canonicalUrl(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return SITE_ORIGIN + path;
}

/** Keeps one <link rel="canonical"> in the head, pointing at the current route. */
export function useCanonical(pathname) {
  useEffect(() => {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl(pathname));
  }, [pathname]);
}
