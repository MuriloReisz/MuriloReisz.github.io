// ============================================================
//  SITE IDENTITY — ⬅️  EDIT THIS FILE to make the site yours.
//  Everything shared across pages (name, brand, links, nav)
//  lives here. Section body-copy lives in each component.
// ============================================================

export const site = {
  brand: 'Murilo Reis',                 // company / personal brand (updated below via logo choice)
  name: 'Murilo Reis',                  // your full name
  // The headline role: job title first, then the company. The whole site tells
  // this one story. It is also written out in full sentences in the titles and
  // descriptions of pages/index.astro and pages/cv.astro, so a change here
  // needs the same change there.
  role: 'AI & Automation Engineer · Co-Founder, Cork AI Consulting',
  // The job title alone, for the spots where the full role is too long or the
  // company is already named right beside it: the home hero and the intro.
  roleShort: 'AI & Automation Engineer',
  location: 'Cork City, Ireland',
  tagline:
    'AI agents, automation and data pipelines that turn messy operational data and manual processes into systems people rely on every day.',
  // Who he is, in one sentence. Read by search engines and AI assistants
  // (the Person structured data and /llms.txt), so it is in the third person.
  summary:
    'Murilo Reis is an AI & Automation Engineer in Cork, Ireland, and co-founder of Cork AI Consulting.',
  // What this site is for, as against the company's own site. Read by
  // /llms.txt, right after the summary.
  scope:
    'This is his personal site. It holds his portfolio, his CV and his freelance or contract services.',

  // Facts for the structured data in Layout.astro. Not shown on a page.
  portrait: '/images/portrait.jpg',
  locality: 'Cork',
  countryCode: 'IE',
  // The company. `schemaId` is the "@id" its own site gives itself in its
  // structured data, so pointing at it tells a search engine the two sites
  // mean the same business. `desc` is its one line in /llms.txt.
  company: {
    name: 'Cork AI Consulting',
    url: 'https://www.corkaiconsulting.ie',
    schemaId: 'https://www.corkaiconsulting.ie/#business',
    desc: 'The consultancy he co-founded.',
  },

  email: 'muriloarielreisz@gmail.com',
  phone: '+353 87 384 1528',

  socials: {
    github: 'https://github.com/MuriloReisz',
    linkedin: 'https://www.linkedin.com/in/murilo-reis-data/',
  },

  // CV / résumé download (served from /public)
  resume: '/Murilo-Reis-CV.pdf',
  resumeDocx: '/Murilo-Reis-CV.docx',

  // Booking + chat integrations.
  //
  // bookingUrl drives every "Book a call" CTA on the site at once, across both
  // service pages and the hero (the meetup's buttons go to Eventbrite). Set it to '' and
  // they all fall back to that page's own contact anchor, so nothing breaks;
  // the buttons just scroll instead of booking. A 'mailto:' also works and
  // correctly gets no target="_blank".
  //
  // This is Murilo's own Cal.com discovery-call event, created for this site so
  // portfolio enquiries stay out of the Cork AI Consulting outreach funnel
  // (calendly.com/corkaiconsulting/30min, which is wired into the cold-email
  // signature instead). Deliberately NOT cal.com/douglas-woollam/* — those are
  // Douglas's, and offer.md records that only he can change them.
  //
  // The utm_source is what lets Cal.com's reporting tell a booking that came
  // from this site from one that came out of an email.
  bookingUrl: 'https://cal.com/murilo-reis-bzl0er/discoverycall?utm_source=website&utm_medium=cta&utm_campaign=muriloreisz-com',
  advisorUrl: '',  // e.g. a custom GPT / chatbot link for the "Ask the AI Advisor" button

  // Google Analytics 4. Off while this is ''.
  //
  // Empty means no analytics at all: no Google code in any built file, no
  // Google Analytics host in the security policy, and the consent notice,
  // the legal pop-up and /privacy read exactly as they did before this
  // setting existed.
  //
  // Paste a measurement id (it looks like G-ABC123XYZ9, from the web data
  // stream of a GA4 property) and the next build switches three things on
  // together: the loader in scripts/analytics.ts, the Google hosts in the
  // policy that tools/csp.mjs writes, and the wording that tells visitors
  // about it. Even then nothing is loaded until a visitor presses Accept.
  //
  // tools/csp.mjs reads the line below as text, so keep the id on that line.
  analyticsId: 'G-2DM95QCLQG',

  /** Last review date for the privacy copy — used by /privacy and the
      short version in the legal modal, so the two cannot drift apart. */
  privacyUpdated: '2 December 2026',
  /** The date shown instead while analyticsId is set, because the privacy copy
      is different then. Set it to the day you paste the id. */
  privacyUpdatedWithAnalytics: '2 December 2026',

  year: 2026,
} as const;

/** `site.analyticsId` as a plain string. The `as const` above types it as the
    literal '', which makes every comparison against it look pointless to
    TypeScript. */
export const analyticsId: string = site.analyticsId;

/** Is Google Analytics part of this build? Decides both what ships (the
    loader) and what the pages say about it. */
export const analyticsOn = analyticsId !== '';

/** The second cookie Google Analytics sets: "_ga_" plus the id without its
    "G-". Named in the privacy copy, next to "_ga". */
export const analyticsSessionCookie = `_ga_${analyticsId.replace(/^G-/, '')}`;

/** The "Last updated" date for the privacy copy that is being shown. */
export const privacyDate: string = analyticsOn
  ? site.privacyUpdatedWithAnalytics
  : site.privacyUpdated;

/** A resolved booking link: where it goes, plus the anchor attrs it needs. */
export type BookingLink = { href: string; attrs: Record<string, string> };

/**
 * Resolve the booking CTA for one page.
 *
 * Each page passes its own on-page fallback so the "no account yet" behaviour
 * is preserved exactly — `#services-book`, `#ai-services-book`, `/#contact`.
 * Callers must spread `attrs`, which is what opens a real scheduler in a new
 * tab; a mailto: deliberately gets no `target` (opening a mail client in a new
 * browser tab leaves the visitor on a blank page).
 */
export function bookingFor(fallbackAnchor: string): BookingLink {
  const url: string = site.bookingUrl.trim();
  if (!url) return { href: fallbackAnchor, attrs: {} };
  if (url.startsWith('mailto:')) {
    const href = url.includes('?') ? url : `${url}?subject=${encodeURIComponent('Discovery call')}`;
    return { href, attrs: {} };
  }
  return { href: url, attrs: { target: '_blank', rel: 'noopener' } };
}

// The pages worth pointing an AI assistant at, each with one plain line saying
// what is on it. Read by /llms.txt (src/pages/llms.txt.ts), which adds the
// case studies itself from projects.ts. Third person and facts only: an
// assistant quotes these lines as they are.
export const keyPages = [
  { label: 'Home', href: '/', desc: 'Who he is, what he builds and how to get in touch.' },
  { label: 'Portfolio', href: '/work/', desc: 'Every case study on one page, with search and a filter by tool.' },
  { label: 'CV', href: '/cv/', desc: 'Experience, skills, education and languages, with a PDF and DOCX download.' },
  { label: 'AI services', href: '/ai-services/', desc: 'His freelance or contract AI offer: a paid assessment, then an optional build and monthly support.' },
  { label: 'Analytics services', href: '/services/', desc: 'His freelance or contract analytics offer: a paid diagnostic, a fixed-scope build and an optional retainer.' },
  { label: 'Playground', href: '/playground/', desc: 'Six interactive data models that run in the browser.' },
  // Built and deployed from another repository; this line is that page's own description.
  { label: 'Ireland house prices dashboard', href: '/ireland-house-prices/', desc: 'Median sale prices for every county in Ireland since 2010, from the official Residential Property Price Register.' },
  // Also built and deployed from their own repositories.
  { label: 'Rent or buy in Ireland calculator', href: '/rent-vs-buy-ireland/', desc: 'Compares renting and buying a home in any Irish county, starting from its median sale price in the Property Price Register.' },
  { label: 'Concept websites', href: '/concept-sites/', desc: 'Nine concept websites he designed and built for made-up Irish small businesses, each with one interaction built for its trade, including a before-and-after website makeover.' },
  { label: 'Website help chat demo', href: '/site-chat-widget/', desc: 'A help chat for a made-up plumber that answers only from the business FAQ and asks for a callback when unsure.' },
  { label: 'Claude Code starter', href: '/claude-code-starter/', desc: 'His free, tested Claude Code setup: a hook that blocks secret files, a done notification and a session-notes skill.' },
];

// Live demos served on this domain from their own public repositories (each
// repo is a GitHub Pages project site under muriloreisz.com). Rendered as the
// "Live demos" grid on /work. Every business and dataset in them is either
// public data (house prices) or made up and labelled as such on the page.
export const liveDemos = [
  { title: 'Ireland house prices dashboard', href: '/ireland-house-prices/', repo: `https://github.com/MuriloReisz/ireland-house-prices`, kind: 'Dashboard · public data', image: '/images/demos/ireland-house-prices.jpg', alt: 'Ireland house prices dashboard: national median by month and every county ranked.', desc: 'Every full-market home sale in Ireland since 2010, from the Property Price Register, by county and month.' },
  { title: 'Rent or buy in Ireland?', href: '/rent-vs-buy-ireland/', repo: `https://github.com/MuriloReisz/rent-vs-buy-ireland`, kind: 'Calculator · public data', image: '/images/demos/rent-vs-buy.jpg', alt: 'Rent or buy calculator: county, price and mortgage sliders beside a chart of home equity against invested savings.', desc: 'Pick a county to start from its real median price, then compare owning with renting and investing, year by year.' },
  { title: 'Sales dashboard from a shop’s spreadsheet', href: '/sales-dashboard-demo/', repo: `https://github.com/MuriloReisz/sales-dashboard-demo`, kind: 'Dashboard · made-up data', image: '/images/demos/sales-dashboard.jpg', alt: 'Sales dashboard for a made-up homeware shop: plain-English headline, four KPI cards and revenue by month against last year.', desc: 'A made-up homeware shop’s sales export turned into a one-file dashboard with Python: filters, trends and dark mode.' },
  { title: 'Weekly sales report on autopilot', href: `https://github.com/MuriloReisz/n8n-weekly-sales-report`, repo: `https://github.com/MuriloReisz/n8n-weekly-sales-report`, kind: 'n8n workflow · made-up data', image: '/images/demos/n8n-weekly-report.jpg', alt: 'n8n workflow on a dark canvas beside the weekly sales email it sends.', desc: 'Every Monday an n8n workflow emails last week’s numbers, logs them to a sheet and pings Slack if revenue drops.' },
  { title: 'Website help chat that answers from your FAQ', href: '/site-chat-widget/', repo: `https://github.com/MuriloReisz/site-chat-widget`, kind: 'Website chat · made-up business', image: '/images/demos/site-chat-widget.jpg', alt: 'Help chat for a made-up plumber answering a question and naming the FAQ entry it used.', desc: 'Answers only from the business’s own FAQ, names its source, and asks for a callback instead of guessing.' },
  { title: 'Concept websites for small businesses', href: '/concept-sites/', repo: `https://github.com/MuriloReisz/concept-sites`, kind: 'Websites · made-up businesses', image: '/images/demos/concept-sites.jpg', alt: 'Gallery of concept websites for made-up Irish small businesses: a garden centre makeover, a hair salon and a wine bar.', desc: 'Nine sites for made-up Irish businesses, each with one interaction built for its trade. One is a before-and-after makeover you can drag across.' },
  { title: 'Claude Code starter', href: '/claude-code-starter/', repo: `https://github.com/MuriloReisz/claude-code-starter`, kind: 'Open source · Claude Code', image: '/images/demos/claude-code-starter.jpg', alt: 'Claude Code starter page: a terminal where a hook blocks reading a .env file, and 28 tests passing.', desc: 'Two hooks and a skill: keep Claude out of secret files, get a ping when it’s done, and leave notes for the next session.' },
];

// Primary navigation ("Services" mega-menu targets each real route).
// /meetup is intentionally not listed: the page still builds and is reachable
// by URL, but the meetup's own page is on corkaiconsulting.ie.
export const nav = {
  aboutMenu: [
    { label: 'Portfolio', href: '/work/' },
    { label: 'Live demos', href: '/work/#demos' },
    { label: 'Experience', href: '/#experience' },
    { label: 'Certifications & Achievements', href: '/#achievements' },
    { label: 'Playground', href: '/playground/' },
  ],
  servicesMenu: [
    { label: 'AI services', href: '/ai-services/', desc: 'Find 5+ hours a week or your money back, fee credited to a build' },
    { label: 'Analytics services', href: '/services/', desc: 'Dashboards, forecasts and automation you can trust' },
    { label: 'Cork AI Consulting ↗', href: 'https://corkaiconsulting.ie', desc: 'The consultancy I co-founded — engagements run through here' },
  ],
  mobile: [
    { label: 'About me', href: '/#about' },
    { label: 'Portfolio', href: '/work/' },
    { label: 'Playground', href: '/playground/' },
    { label: 'Experience', href: '/#experience' },
    { label: 'AI services', href: '/ai-services/' },
    { label: 'Analytics services', href: '/services/' },
  ],
};
