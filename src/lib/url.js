// src/lib/url.js

/**
 * Prefixes root-relative paths with Astro's configured `BASE_URL`
 * so links and public assets work both at `/` (Vercel/local) and
 * under a repository subpath (e.g., `/matterhorn/` on GitHub Pages).
 */
export function withBase(path = '/') {
  if (
    !path ||
    /^(https?:|mailto:|tel:|#|\/\/)/i.test(path)
  ) {
    return path;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;

  return `${base}${cleanPath}`;
}
