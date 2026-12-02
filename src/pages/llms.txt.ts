import type { APIRoute } from 'astro';
import { keyPages, site } from '../data/site';
import { projects } from '../data/projects';

/**
 * /llms.txt, generated at build time.
 *
 * A short plain-text map of the site for AI assistants (ChatGPT, Claude,
 * Perplexity and the like), in the llms.txt layout: a title, a one-paragraph
 * summary in a blockquote, then lists of links with one line each. An
 * assistant that reads it can say who Murilo is and point at the right page
 * without having to work it out from the markup.
 *
 * Nothing is written here that is not already in the data files. The summary
 * and the page lines come from site.ts; the case studies come from
 * projects.ts, exactly like sitemap.xml.ts and work.json.ts, so adding a
 * project adds its line here.
 */

// The same wording the portfolio page uses for its "Illustrative" badge. It
// travels with the line, so an assistant cannot quote a made-up scenario as a
// delivered result.
const ILLUSTRATIVE =
  'Illustrative: an anonymised, representative scenario rather than a named client engagement.';

const link = (label: string, href: string, desc?: string) =>
  `- [${label}](${href})${desc ? `: ${desc}` : ''}`;

export const GET: APIRoute = ({ site: origin }) => {
  const base = origin?.href.replace(/\/$/, '') ?? '';

  const lines = [
    `# ${site.name}`,
    '',
    // "He builds" + the tagline reads as a sentence because the tagline opens
    // with what he builds. Reword this line if the tagline ever changes shape.
    `> ${site.summary} He builds ${site.tagline}`,
    '',
    `${site.scope} ${site.company.name} has its own site at ${site.company.url}.`,
    '',
    '## Pages',
    '',
    ...keyPages.map((p) => link(p.label, `${base}${p.href}`, p.desc)),
    '',
    '## Case studies',
    '',
    ...projects.map((p) =>
      link(
        p.title,
        `${base}/work/${p.slug}/`,
        p.illustrative ? `${p.summary} ${ILLUSTRATIVE}` : p.summary
      )
    ),
    '',
    '## Elsewhere',
    '',
    link('GitHub', site.socials.github),
    link('LinkedIn', site.socials.linkedin),
    link(site.company.name, site.company.url, site.company.desc),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
