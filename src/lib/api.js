// src/lib/api.js
/**
 * Universal WordPress Data Client (WPGraphQL + REST Fallback + Safe Offline Defaults)
 *
 * Why this architecture works:
 * 1. Primary path: Queries WPGraphQL (/graphql) when PUBLIC_WORDPRESS_API_URL ends with /graphql.
 * 2. Secondary path: Falls back to WordPress REST (/wp-json/wp/v2) cleanly by stripping trailing /graphql.
 * 3. Legacy builder & offline guard: If a page still contains Divi shortcodes ([et_pb_...]) or the CMS
 *    is unreachable, returns structured FALLBACK_PAGES content so builds never crash or leak raw shortcodes.
 */

const RAW_API_URL = (
  (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_WORDPRESS_API_URL) ||
  (typeof process !== 'undefined' && process.env?.PUBLIC_WORDPRESS_API_URL) ||
  'https://joeymatterhorn.com/wp-json/wp/v2'
).replace(/\/$/, '');

const isGraphQL = RAW_API_URL.endsWith('/graphql');
const REST_BASE_URL = isGraphQL
  ? `${RAW_API_URL.replace(/\/graphql$/, '')}/wp-json/wp/v2`
  : RAW_API_URL;

/**
 * Fallback starter data used if the WordPress CMS is unreachable, a page hasn't been created yet,
 * or a legacy page still contains unrendered Divi builder shortcodes.
 */
export const FALLBACK_PAGES = {
  home: {
    title: 'Home',
    slug: 'home',
    content:
      "<p>Joey Matterhorn's Marketing Academy gives entrepreneurs, marketers, and business owners a clear progression from foundational Academy courses ($9/mo) to internal SaaS lead-management tools ($99/mo) and full enterprise messaging infrastructure ($999/mo).</p><p>Start where you are today and step up to software and hands-on technical implementation as your campaigns grow.</p>",
    seo: {
      title: "Joey Matterhorn's Marketing Academy | Learn, Implement & Scale",
      metaDesc:
        'Start with $9/mo Academy courses, unlock LeadBranch, LanderPage, LanderForms, and Validiform at $99/mo, or scale SMS, email, and call center systems at $999/mo.',
    },
    templatePageFields: {
      heroKicker: "JOEY MATTERHORN'S MARKETING ACADEMY",
      heroHeadline: 'Learn Marketing. Implement the Tools. Scale at Volume.',
      heroSubheadline:
        'Meet your business where it is today: start with $9/month Academy courses, add our internal SaaS suite at $99/month, or unlock direct technical support at $999/month.',
      primaryCtaLabel: 'Join the Academy',
      primaryCtaUrl: 'https://www.skool.com/joe-delfgauw/about',
    },
  },
  about: {
    title: 'About',
    slug: 'about',
    content:
      "<p>Created by entrepreneur and digital marketer Joe Delfgauw, Joey Matterhorn began as a live experiment in building a recognizable, rankable brand from scratch using practical positioning, search strategy, and relentless execution.</p><p>Today, Joey Matterhorn's Marketing Academy pairs accessible Academy courses with the internal SaaS tools (LeadBranch, LanderPage, LanderForms, and Validiform) and experienced Development and Deployment teams his own ventures rely on.</p>",
    seo: {
      title: "About Joey Matterhorn | Founder Story & Marketing Academy",
      metaDesc:
        "Learn how Joe Delfgauw built Joey Matterhorn's Marketing Academy, the internal SaaS suite behind Tier 2, and the technical teams powering Tier 3 scale.",
    },
    templatePageFields: {
      heroKicker: 'ABOUT JOEY MATTERHORN',
      heroHeadline: 'Built by Operators Who Run the Campaigns, Not Classroom Theorists',
      heroSubheadline:
        'From late-1990s digital ventures to a three-tier Marketing Academy combining education, proprietary SaaS lead tools, and carrier-compliant messaging infrastructure.',
      primaryCtaLabel: 'Join the Academy',
      primaryCtaUrl: 'https://www.skool.com/joe-delfgauw/about',
    },
  },
};

/**
 * Decodes numeric, hex, and common named HTML entities returned by WordPress fields.
 */
export function decodeHtmlEntities(str = '') {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '…')
    .replace(/&nbsp;/g, ' ');
}

/**
 * Detects legacy Divi Page Builder shortcodes (e.g. [et_pb_section ...]) in raw WP content.
 */
export function hasLegacyBuilderShortcodes(html = '') {
  return typeof html === 'string' && /\[\/?et_pb_/.test(html);
}

/**
 * Guards against empty bodies or legacy Divi shortcodes leaking into static HTML.
 */
function sanitizeCmsBody(html, fallbackHtml, slug) {
  if (!html || typeof html !== 'string' || !html.trim()) {
    return fallbackHtml;
  }
  if (hasLegacyBuilderShortcodes(html)) {
    console.warn(
      `[CMS Notice] Legacy Divi shortcodes detected on "${slug}" — using structured fallback body until migrated to Gutenberg/ACF on wp.joeymatterhorn.com.`
    );
    return fallbackHtml;
  }
  return html;
}

/**
 * Core GraphQL execution helper.
 * Sends an HTTP POST request with `{ query, variables }` to WPGraphQL.
 */
export async function fetchWP(query, variables = {}) {
  const endpoint = isGraphQL ? RAW_API_URL : `${RAW_API_URL.replace(/\/wp-json\/.*$/, '')}/graphql`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`WPGraphQL HTTP Error: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  if (json.errors) {
    console.error('[WPGraphQL Errors]:', JSON.stringify(json.errors, null, 2));
    throw new Error(json.errors[0]?.message || 'GraphQL query returned errors');
  }

  return json.data;
}

/**
 * Fetches a single WordPress Page by its slug (e.g., "home" or "about").
 * Priority order:
 * 1. WPGraphQL query (including Yoast SEO and ACF `templatePageFields`)
 * 2. WordPress REST API (`/wp-json/wp/v2/pages?slug=...`)
 * 3. Safe local fallback (`FALLBACK_PAGES[slug]`) so builds never crash when CMS is offline.
 */
export async function getPageBySlug(slug) {
  const cleanSlug = String(slug || '').toLowerCase().trim();
  const fallback = FALLBACK_PAGES[cleanSlug] || FALLBACK_PAGES.home;

  // Attempt 1: WPGraphQL
  if (isGraphQL) {
    try {
      const data = await fetchWP(
        `
        query GetPageBySlug($slug: ID!) {
          page(id: $slug, idType: URI) {
            title
            slug
            content
            seo {
              title
              metaDesc
            }
            templatePageFields {
              heroKicker
              heroHeadline
              heroSubheadline
              primaryCtaLabel
              primaryCtaUrl
            }
          }
        }
        `,
        { slug: cleanSlug }
      );

      if (data?.page) {
        const rawContent = data.page.content || '';
        const usesLegacyDivi = hasLegacyBuilderShortcodes(rawContent);
        return {
          title: decodeHtmlEntities(data.page.title || fallback.title),
          slug: data.page.slug || cleanSlug,
          content: sanitizeCmsBody(rawContent, fallback.content, cleanSlug),
          seo: {
            title: decodeHtmlEntities(data.page.seo?.title || fallback.seo.title),
            metaDesc: decodeHtmlEntities(data.page.seo?.metaDesc || fallback.seo.metaDesc),
          },
          templatePageFields: {
            heroKicker: data.page.templatePageFields?.heroKicker || fallback.templatePageFields.heroKicker,
            heroHeadline:
              data.page.templatePageFields?.heroHeadline ||
              (!usesLegacyDivi ? decodeHtmlEntities(data.page.title) : '') ||
              fallback.templatePageFields.heroHeadline,
            heroSubheadline:
              data.page.templatePageFields?.heroSubheadline || fallback.templatePageFields.heroSubheadline,
            primaryCtaLabel:
              data.page.templatePageFields?.primaryCtaLabel || fallback.templatePageFields.primaryCtaLabel,
            primaryCtaUrl:
              data.page.templatePageFields?.primaryCtaUrl || fallback.templatePageFields.primaryCtaUrl,
          },
        };
      }
    } catch (graphqlError) {
      console.warn(
        `[CMS Notice] WPGraphQL lookup for "${cleanSlug}" unavailable (${graphqlError.message}). Trying REST fallback...`
      );
    }
  }

  // Attempt 2: WordPress Native REST API Fallback
  try {
    const res = await fetch(`${REST_BASE_URL}/pages?slug=${encodeURIComponent(cleanSlug)}`);
    if (res.ok) {
      const pages = await res.json();
      if (Array.isArray(pages) && pages.length > 0) {
        const p = pages[0];
        const rawContent = p.content?.rendered || '';
        const usesLegacyDivi = hasLegacyBuilderShortcodes(rawContent);
        return {
          title: decodeHtmlEntities(p.title?.rendered || fallback.title),
          slug: p.slug || cleanSlug,
          content: sanitizeCmsBody(rawContent, fallback.content, cleanSlug),
          seo: {
            title: decodeHtmlEntities(p.yoast_head_json?.title || fallback.seo.title),
            metaDesc: decodeHtmlEntities(p.yoast_head_json?.description || fallback.seo.metaDesc),
          },
          templatePageFields: {
            heroKicker: p.acf?.heroKicker || fallback.templatePageFields.heroKicker,
            heroHeadline:
              p.acf?.heroHeadline ||
              (!usesLegacyDivi ? decodeHtmlEntities(p.title?.rendered) : '') ||
              fallback.templatePageFields.heroHeadline,
            heroSubheadline: p.acf?.heroSubheadline || fallback.templatePageFields.heroSubheadline,
            primaryCtaLabel: p.acf?.primaryCtaLabel || fallback.templatePageFields.primaryCtaLabel,
            primaryCtaUrl: p.acf?.primaryCtaUrl || fallback.templatePageFields.primaryCtaUrl,
          },
        };
      }
    }
  } catch (restError) {
    console.warn(
      `[CMS Notice] REST lookup for "${cleanSlug}" unavailable (${restError.message}). Using safe local fallback.`
    );
  }

  // Attempt 3: Offline Fallback
  return fallback;
}

/**
 * Resolves featured image URL and alt text from WPGraphQL or WP REST (_embedded['wp:featuredmedia']).
 */
function resolveFeaturedImage(p, fallbackTitle = '') {
  const featured = p._embedded?.['wp:featuredmedia']?.[0];
  const sourceUrl =
    featured?.source_url ||
    featured?.media_details?.sizes?.large?.source_url ||
    featured?.media_details?.sizes?.full?.source_url ||
    p.jetpack_featured_media_url ||
    p.featured_image_url ||
    p.featuredImage?.node?.sourceUrl ||
    null;

  if (!sourceUrl) return null;

  const altText = decodeHtmlEntities(
    featured?.alt_text ||
      featured?.title?.rendered ||
      p.featuredImage?.node?.altText ||
      fallbackTitle
  );

  return {
    node: {
      sourceUrl,
      altText,
    },
  };
}

/**
 * Fetches latest blog posts for the Homepage preview section.
 */
export async function getRecentPosts(limit = 3) {
  if (isGraphQL) {
    try {
      const data = await fetchWP(
        `
        query GetRecentPosts($first: Int!) {
          posts(first: $first, where: { status: PUBLISH }) {
            nodes {
              databaseId
              title
              slug
              date
              uri
              excerpt
              featuredImage {
                node {
                  sourceUrl
                  altText
                }
              }
            }
          }
        }
        `,
        { first: limit }
      );

      if (data?.posts?.nodes?.length > 0) {
        return data.posts.nodes.map((post) => {
          const title = decodeHtmlEntities(post.title);
          return {
            id: post.databaseId,
            title,
            slug: post.slug,
            date: post.date,
            link: post.uri || `/${post.slug}/`,
            excerpt: post.excerpt || '',
            featuredImage: resolveFeaturedImage(post, title),
          };
        });
      }
    } catch {
      // Fall through to REST
    }
  }

  try {
    const res = await fetch(
      `${REST_BASE_URL}/posts?_fields=id,slug,title,excerpt,date,link,_links,_embedded&_embed=wp:featuredmedia&per_page=${limit}&page=1`
    );
    if (res.ok) {
      const posts = await res.json();
      if (Array.isArray(posts) && posts.length > 0) {
        return posts.map((p) => {
          const title = decodeHtmlEntities(p.title?.rendered || '');
          return {
            id: p.id,
            title,
            slug: p.slug,
            date: p.date,
            link: p.link || `/${p.slug}/`,
            excerpt: p.excerpt?.rendered || '',
            featuredImage: resolveFeaturedImage(p, title),
          };
        });
      }
    }
  } catch {
    // Return empty array if offline
  }

  return [];
}
