// ============================================================
//  Google Analytics 4, behind the consent notice.
//
//  Whether any of this exists is decided by `analyticsId` in data/site.ts.
//  While that is '', `analyticsOn` is false and every statement below sits
//  behind it, so the bundler drops the lot as dead code: no Google address
//  reaches any built file. To check after a build:
//    grep -rl googletagmanager dist     (prints nothing while the id is '')
//
//  With an id set, the rule is this. Google's script is requested only after
//  the visitor presses Accept on the consent notice, or on a later page view
//  whose stored answer is that same Accept. Before that, and after Decline,
//  no request goes to any Google Analytics host.
// ============================================================
import { analyticsId, analyticsOn, site } from '../data/site';

/* What the notice stores in localStorage under "consent".

   The yes carries a suffix while analytics is on. A plain "granted" was given
   to a notice that said no analytics was running, so it is not a yes to
   Google Analytics, and a visitor who has one stored is asked again. A no
   needs no such care: someone who declined then has not agreed to more now. */
export const CONSENT_YES = analyticsOn ? 'granted:ga' : 'granted';
export const CONSENT_NO = 'denied';

/** Should the notice be shown, given what is stored? Two whole functions, one
    per state, so the one that is not used leaves nothing behind in the build. */
export const needsAnswer: (stored: string | null) => boolean = analyticsOn
  ? (stored) => stored !== CONSENT_YES && stored !== CONSENT_NO
  : (stored) => !stored;

const w = window as unknown as Record<string, unknown>;

// Google's own switch: gtag.js checks window['ga-disable-<id>'] before it
// sends anything for that id.
const DISABLE_FLAG = `ga-disable-${analyticsId}`;

// 13 months, counted as 13 × 30 days so it is never longer than 13 calendar
// months.
const COOKIE_SECONDS = 13 * 30 * 24 * 60 * 60;

let requested = false; // gtag.js has been asked for in this page view
let allowed = false; // the visitor's answer, right now

function gtag(..._args: unknown[]) {
  // gtag.js only understands the `arguments` object itself. Push an array and
  // it is silently ignored.
  // eslint-disable-next-line prefer-rest-params
  (w.dataLayer as unknown[]).push(arguments);
}

/** Remove the cookies Google Analytics set: `_ga` and `_ga_<id>`. */
function clearCookies() {
  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((n) => n === '_ga' || n.startsWith('_ga_'));
  if (!names.length) return;
  // gtag.js sets its cookies on the widest domain it can, and a cookie is only
  // removed by naming the domain it was set on. So try the host and each of
  // its parents, with and without the leading dot.
  const parts = location.hostname.split('.');
  const domains = [''];
  for (let i = 0; i < parts.length - 1; i++) {
    const d = parts.slice(i).join('.');
    domains.push(d, `.${d}`);
  }
  for (const name of names) {
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/${d ? `; domain=${d}` : ''}`;
    }
  }
}

function start() {
  allowed = true;
  w[DISABLE_FLAG] = false;
  if (requested) {
    // Accepted again after a Decline in the same page view.
    gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  requested = true;
  w.dataLayer = w.dataLayer || [];
  // Analytics storage only. Everything to do with advertising stays denied.
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  gtag('config', analyticsId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    // Counted from the visitor's last visit: gtag.js renews its cookies on
    // each page load. /privacy says exactly that, so keep the two in step.
    cookie_expires: COOKIE_SECONDS,
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`;
  document.head.appendChild(s);
}

function stop() {
  allowed = false;
  // First, so nothing below can cause one last hit.
  w[DISABLE_FLAG] = true;
  if (requested) gtag('consent', 'update', { analytics_storage: 'denied' });
  clearCookies();
  // gtag.js can write its cookie once more while it handles that update.
  setTimeout(clearCookies, 400);
}

/** Called by the consent notice with the visitor's answer. */
export function setAnalytics(granted: boolean) {
  if (analyticsOn) {
    if (granted) start();
    else stop();
  }
}

if (analyticsOn) {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem('consent');
  } catch {}
  // The one gate on a normal page load: the stored answer has to be the yes.
  if (stored === CONSENT_YES) start();
  // No yes on record, so no Google cookie should be here either.
  else clearCookies();

  // A Decline in another tab has to stop this one too, without waiting for
  // its next page load. The browser tells every other tab when storage changes.
  addEventListener('storage', () => {
    let now: string | null = null;
    try {
      now = localStorage.getItem('consent');
    } catch {}
    if (allowed && now !== CONSENT_YES) stop();
  });

  /* Three things worth counting beyond page views. Each fires only while the
     visitor's answer is yes, and none carries anything the visitor typed. */
  const track = (name: string, params: Record<string, string> = {}) => {
    if (allowed) gtag('event', name, params);
  };

  // Every "book a call" link points at site.bookingUrl; compare without the
  // query string so a changed utm tag does not stop the count.
  const booking = site.bookingUrl.split('?')[0];
  const cvFiles: Record<string, string> = { [site.resume]: 'pdf', [site.resumeDocx]: 'docx' };

  document.addEventListener(
    'click',
    (e) => {
      if (!allowed || !(e.target instanceof Element)) return;
      const href = e.target.closest('a[href]')?.getAttribute('href');
      if (!href) return;
      if (booking && href.startsWith(booking)) track('booking_click');
      else if (cvFiles[href]) track('cv_download', { file_type: cvFiles[href] });
    },
    true
  );

  // On the document, so it runs after the form's own listener in site.ts,
  // which cancels the submit when a field fails validation.
  document.addEventListener('submit', (e) => {
    if (!allowed || e.defaultPrevented) return;
    const form = e.target;
    if (form instanceof HTMLFormElement && form.matches('form.cta__form')) {
      track('contact_form_submit', { form_id: form.id });
    }
  });
}
