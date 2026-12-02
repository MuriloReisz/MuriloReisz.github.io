import type { APIRoute } from 'astro';
import { projects } from '../data/projects';

/**
 * sitemap.xml, generated at build time.
 *
 * Hand-rolled rather than pulling in @astrojs/sitemap: the route list is short
 * and fully known here, and the site ships with zero dependencies beyond astro.
 * Static routes carry a priority; case studies are derived from the data, so
 * adding a project adds its sitemap entry automatically.
 *
 * /meetup is deliberately absent and noindex: the meetup's own page is on
 * corkaiconsulting.ie, and this one only keeps already-shared links working.
 */
interface Entry {
  path: string;
  /**
   * The day the page last really changed, as YYYY-MM-DD: its text, its title
   * and description, its structured data or its links. Leave it out when that
   * day is not known. A guessed date is worse than none, because a search
   * engine stops trusting the field for the whole site once it catches one
   * that is wrong. So this is never "today" at build time.
   */
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

// When a page below changes, set its own `lastmod` to that day.
const STATIC_ROUTES: Entry[] = [
  { path: '/', lastmod: '2026-12-02', priority: '1.0', changefreq: 'monthly' },
  { path: '/work/', lastmod: '2026-12-02', priority: '0.9', changefreq: 'monthly' },
  { path: '/playground/', lastmod: '2026-12-02', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/', lastmod: '2026-12-02', priority: '0.8', changefreq: 'monthly' },
  { path: '/ai-services/', lastmod: '2026-12-02', priority: '0.8', changefreq: 'monthly' },
  { path: '/cv/', lastmod: '2026-12-02', priority: '0.4', changefreq: 'monthly' },
  { path: '/privacy/', lastmod: '2026-12-02', priority: '0.3', changefreq: 'yearly' },
];

// Pages that live on this domain but are built and deployed from another
// repository, so nothing here knows when they last changed. Listed with their
// address only, so search engines can still find them from this sitemap.
const EXTERNAL_ROUTES: Entry[] = [
  { path: '/ireland-house-prices/' },
  { path: '/rent-vs-buy-ireland/' },
  { path: '/concept-sites/' },
  { path: '/site-chat-widget/' },
  { path: '/claude-code-starter/' },
];

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export const GET: APIRoute = ({ site }) => {
  // Without `site` set there is no absolute URL to advertise, so emit an empty
  // (but valid) sitemap rather than a document full of broken relative links.
  const base = site?.href.replace(/\/$/, '') ?? '';

  const urls: Entry[] = [
    ...STATIC_ROUTES,
    ...projects.map((p) => ({
      path: `/work/${p.slug}/`,
      // Only when the project says so: see `updated` in data/projects.ts.
      lastmod: p.updated,
      priority: '0.7',
      changefreq: 'yearly',
    })),
    ...EXTERNAL_ROUTES,
  ];

  for (const u of urls) {
    if (u.lastmod !== undefined && !ISO_DAY.test(u.lastmod)) {
      throw new Error(`sitemap: lastmod for ${u.path} must look like 2026-12-02, got "${u.lastmod}"`);
    }
  }

  // Child order is fixed by the sitemap schema: loc, lastmod, changefreq, priority.
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) =>
    [
      '  <url>',
      `    <loc>${base}${u.path}</loc>`,
      u.lastmod && `    <lastmod>${u.lastmod}</lastmod>`,
      u.changefreq && `    <changefreq>${u.changefreq}</changefreq>`,
      u.priority && `    <priority>${u.priority}</priority>`,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n')
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
