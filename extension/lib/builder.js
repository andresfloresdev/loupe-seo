// Who built the site. Pure: no DOM, no browser APIs, unit-tested in Node
// (tests/unit/builder.test.js).
//
// Same rule as lib/tech.js: only what the site states or clearly implies,
// never a guess. The phrase lists, the platform and vendor lists and the
// exclusion lists are data, like lib/trackers.js and lib/tech.js: the
// quarterly upkeep (LOUPE-03) updates them here, never in the UI. Written from
// scratch for Loupe (MIT).
//
// A credit is a phrase plus a name or a link ("Site web par Agence X"), read in
// the page's credit zones (lib/inject.js collectBuilderSignals), the site's
// humans.txt, an HTML comment, the WordPress theme header or a meta tag.
// "Stated": the site says it. "Likely": inferred (a meta author, a theme
// Author, an AI builder's badge).

// ---- data -----------------------------------------------------------------

// Credit phrases. `role`: what the phrase names. `label`: a colon must follow
// (`Design : X`). `weak`: too common on its own ("Nos réalisations" is a
// portfolio link), so it needs a link to another site, or a colon after it.
// Longest first; written as RegExp sources, run with the `iu` flags.
export const CREDIT_PHRASES = [
  { source: String.raw`(?:web\s+)?design\s*(?:and|&(?:amp;)?|\+)\s*development\s+by|designed\s*(?:and|&(?:amp;)?|\+)\s*developed\s+by|conçu\s+et\s+développé\s+par|conception\s+et\s+développement\s+par`, role: 'Design and development' },
  { source: String.raw`(?:made|crafted|built|designed)\s+with\s+(?:♥|♡|❤|💛|💜|💙|love|<3|passion)\W{0,4}(?:by|par)`, role: null },
  { source: String.raw`web\s*design\s+by|website\s+design\s+by|site\s+design\s+by|designed\s+by|design\s+by|conception(?:\s+web)?\s+par|conçu(?:e)?\s+par`, role: 'Design' },
  { source: String.raw`web\s+development\s+by|website\s+development\s+by|developed\s+by|développé(?:e)?\s+par|développement\s+par`, role: 'Development' },
  { source: String.raw`site\s+(?:web|internet)\s+(?:réalisé\s+)?par|site\s+réalisé\s+par|site\s+par|web\s*site\s+by|site\s+by|built\s+by|made\s+by|crafted\s+by|réalisé(?:e)?\s+par|création\s+par`, role: null },
  { source: String.raw`design\s*:`, role: 'Design', label: true },
  { source: String.raw`(?:web\s+)?development\s*:|développement\s*:`, role: 'Development', label: true },
  { source: String.raw`réalisation(?![\p{L}\p{N}])\s*:?`, role: null, weak: true },
  { source: String.raw`agence\s+web`, role: null, weak: true },
];

// Platform credits: never a builder, a note line instead.
export const PLATFORM_PHRASES = String.raw`fièrement\s+propulsé\s+par|proudly\s+powered\s+by|powered\s+by|propulsé\s+par|made\s+in|(?:built|created|designed|made)\s+with|créé\s+avec|conçu\s+avec|fait\s+avec`;

export const PLATFORMS = [
  { name: 'WordPress', domains: ['wordpress.org', 'wordpress.com'] },
  { name: 'Shopify', domains: ['shopify.com'] },
  { name: 'Wix', domains: ['wix.com'] },
  { name: 'Squarespace', domains: ['squarespace.com'] },
  { name: 'Webflow', domains: ['webflow.com'] },
  { name: 'Framer', domains: ['framer.com'] },
  { name: 'GoDaddy', domains: ['godaddy.com'] },
  { name: 'HubSpot', domains: ['hubspot.com'] },
  { name: 'Weebly', domains: ['weebly.com'] },
  { name: 'Jimdo', domains: ['jimdo.com'] },
  { name: 'Ghost', domains: ['ghost.org'] },
  { name: 'Duda', domains: ['duda.co'] },
  { name: 'Drupal', domains: ['drupal.org'] },
  { name: 'Joomla', domains: ['joomla.org'] },
  { name: 'WooCommerce', domains: ['woocommerce.com'] },
  { name: 'BigCommerce', domains: ['bigcommerce.com'] },
  { name: 'PrestaShop', domains: ['prestashop.com'] },
  { name: 'Carrd', domains: ['carrd.co'] },
  { name: 'Strikingly', domains: ['strikingly.com'] },
];
// `Made in Framer` / `Made in Webflow` is a site builder badge (the owner
// likely made the site), not a note.
export const BADGE_PLATFORMS = ['Framer', 'Webflow'];

// Social networks, maps, booking and review links: never a builder.
export const NOT_BUILDER_HOSTS = [
  'facebook.com', 'fb.com', 'fb.me', 'instagram.com', 'linkedin.com', 'x.com', 'twitter.com', 'youtube.com', 'youtu.be', 'tiktok.com', 'pinterest.com',
  'snapchat.com', 'threads.net', 'whatsapp.com', 'wa.me', 'vimeo.com', 'maps.google.com', 'maps.app.goo.gl', 'goo.gl', 'g.page', 'yelp.com', 'yelp.ca', 'opentable.com',
  'calendly.com', 'resy.com', 'booking.com', 'trustpilot.com',
];
export const NOT_BUILDER_HOST_PATTERNS = [/(?:^|\.)tripadvisor\.[a-z.]+$/i, /(?:^|\.)google\.[a-z.]+$/i, /(?:^|\.)yelp\.[a-z.]+$/i, /(?:^|\.)opentable\.[a-z.]+$/i];
// Third-party scripts and consent banners: they name a product, not who installed it.
export const THIRD_PARTY = [
  'Cookiebot', 'OneTrust', 'Axeptio', 'Didomi', 'CookieYes', 'Termly', 'Iubenda', 'Osano', 'Complianz', 'Usercentrics', 'Google', 'Google Tag Manager', 'Google Analytics', 'reCAPTCHA',
  'Hotjar', 'Clarity', 'Meta', 'Facebook', 'Yoast', 'Elementor', 'Divi', 'WPBakery', 'Slider Revolution', 'Jetpack', 'Akismet', 'Rank Math', 'WP Rocket', 'LiteSpeed', 'W3 Total Cache',
  'Stripe', 'PayPal', 'Cloudflare', 'Mailchimp', 'Trustpilot',
];
export const THIRD_PARTY_HOSTS = [
  'cookiebot.com', 'onetrust.com', 'axeptio.eu', 'didomi.io', 'cookieyes.com', 'termly.io', 'iubenda.com', 'osano.com', 'complianz.io', 'usercentrics.com', 'hotjar.com', 'yoast.com',
  'elementor.com', 'elegantthemes.com', 'wpbakery.com', 'stripe.com', 'paypal.com', 'cloudflare.com', 'mailchimp.com',
];

// Themes sold or shipped by a vendor: shown as a note (`Theme by <vendor>`),
// never as the builder. `match` is tried on the theme's Author, `hosts` on its
// Author URI. A ThemeForest author is a vendor whatever its name.
export const THEME_VENDORS = [
  { name: 'Elegant Themes', match: /elegant\s*themes/i, hosts: ['elegantthemes.com'] },
  { name: 'Automattic', match: /automattic/i, hosts: ['automattic.com'] },
  { name: 'the WordPress team', match: /wordpress\s*(?:team|\.org)|the wordpress/i, hosts: ['wordpress.org'] },
  { name: 'Brainstorm Force', match: /brainstorm\s*force/i, hosts: ['brainstormforce.com', 'wpastra.com'] },
  { name: 'Kadence WP', match: /kadence\s*(?:wp|wordpress)?/i, hosts: ['kadencewp.com'] },
  { name: 'GeneratePress', match: /generatepress|tom\s+usborne/i, hosts: ['generatepress.com', 'tomusborne.com'] },
  { name: 'Themeisle', match: /themeisle/i, hosts: ['themeisle.com'] },
  { name: 'StudioPress', match: /studiopress/i, hosts: ['studiopress.com'] },
  { name: 'Elementor', match: /elementor/i, hosts: ['elementor.com'] },
  { name: 'Oxygen', match: /^oxygen(?:\s+team|\s+builder)?$/i, hosts: ['oxygenbuilder.com'] },
  { name: 'Bricks', match: /^bricks(?:\s+team|\s+builder)?$/i, hosts: ['bricksbuilder.io'] },
  { name: 'ThemeFusion', match: /theme-?\s*fusion/i, hosts: ['theme-fusion.com'] },
  { name: 'Themify', match: /themify/i, hosts: ['themify.me'] },
  { name: 'UpSolution', match: /upsolution/i, hosts: ['us-themes.com'] },
  { name: 'OceanWP', match: /oceanwp/i, hosts: ['oceanwp.org'] },
  { name: 'CreativeThemes', match: /creative\s*themes/i, hosts: ['creativethemes.com'] },
  { name: 'ThemeGrill', match: /themegrill/i, hosts: ['themegrill.com'] },
];
export const THEME_MARKETS = ['themeforest.net'];

// The same lists as lib/inject.js collectBuilderSignals reads them from: that
// function runs inside the page and cannot import, so it keeps its own copies
// and the unit tests check they match.
export const ZONE_WORDS = ['footer', 'copyright', 'credit', 'colophon'];
export const STRIP_WORDS = ['marquee', 'logo', 'client', 'partner', 'carousel', 'swiper', 'slider', 'ticker'];
export const META_NAMES = ['author', 'designer', 'web_author', 'creator', 'publisher'];
export const REL_NAMES = ['author', 'designer', 'made'];

// humans.txt: the keys that name who made the site, under TEAM or THANKS.
const HUMANS_SECTIONS = /^(?:team|thanks|équipe|equipe|remerciements|credits|crédits)$/i;
const HUMANS_ROLES = [
  [/^(?:web\s+)?developers?$|^development$|^dev$|^programmers?$|^développeu[rs]e?$|^développement$/i, 'Development'],
  [/^(?:web\s+)?designers?$|^(?:web\s*)?design$|^concepteu[rs]e?$|^conception$/i, 'Design'],
  [/^agency$|^agence$|^studio$|^built\s+by$|^made\s+by$|^created\s+by$|^réalisation$/i, null],
];
const HUMANS_SITE_KEYS = /^(?:site|web|website|url|link)$/i;

const GENERIC_NAMES = /^(?:hand|hands|humans?|people|us|me|you|myself|our\s+team|the\s+team|the\s+owner|owner|nous|moi|vous|notre\s+équipe|des\s+humains|la\s+main|love|passion|coffee|scratch|ai|chatgpt|claude|a\s+human|real\s+people)(?![\p{L}\p{N}])/iu;
const GENERIC_META = /^(?:admin|administrator|webmaster|root|user|author|anonymous|null|undefined|unknown|n\/a|none|wordpress|editor|test|site\s+admin|your\s+name|john\s+doe|jane\s+doe|name|team|staff|équipe|equipe|me|you|nous|moi)$/i;
const LEGAL_SUFFIX = /[\s,]+(?:inc|ltd|ltée|ltee|llc|sarl|sas|gmbh|enr|corp|limited)\.?$/i;

const ORDER = { footer: 0, humans: 1, comment: 2, theme: 3, meta: 4, badge: 5 };

// ---- helpers ----------------------------------------------------------------

const str = (v) => (typeof v === 'string' ? v : '');
const list = (v) => (Array.isArray(v) ? v : []);
const clip = (s, n = 120) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
export const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
const nameKey = (s) => norm(String(s ?? '').replace(LEGAL_SUFFIX, ''));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}
// Same site: equal hosts, or one a subdomain of the other.
function sameSite(a, b) {
  const x = hostOf(a);
  const y = hostOf(b);
  return !!x && !!y && (x === y || x.endsWith(`.${y}`) || y.endsWith(`.${x}`));
}
const onDomain = (host, domains) => domains.some((d) => host === d || host.endsWith(`.${d}`));

// Only http: and https: links are kept: a `javascript:` credit link keeps its
// name and loses the link.
export function safeUrl(href, base) {
  try {
    const u = new URL(String(href ?? ''), base || undefined);
    return /^https?:$/.test(u.protocol) ? u.href : null;
  } catch {
    return null;
  }
}

const platformByName = (name) => {
  const bare = String(name ?? '').replace(/\.(?:com|org|co|net|io)$/i, '');
  return PLATFORMS.find((p) => norm(p.name) === norm(bare)) ?? null;
};
function platformOf(name, url) {
  const host = hostOf(url);
  return platformByName(name) ?? PLATFORMS.find((p) => host && onDomain(host, p.domains)) ?? null;
}
function notBuilder(name, url) {
  const host = hostOf(url);
  if (host && (onDomain(host, NOT_BUILDER_HOSTS) || NOT_BUILDER_HOST_PATTERNS.some((re) => re.test(host)) || onDomain(host, THIRD_PARTY_HOSTS))) return true;
  if (url && /^https?:\/\/(?:www\.)?google\.[a-z.]+\/maps/i.test(url)) return true;
  const n = norm(name);
  return THIRD_PARTY.some((t) => norm(t) === n) || SOCIAL_NAMES.has(n);
}
const SOCIAL_NAMES = new Set(['facebook', 'instagram', 'linkedin', 'twitter', 'x', 'youtube', 'tiktok', 'pinterest', 'yelp', 'tripadvisor', 'opentable', 'calendly', 'googlemaps']);

// What counts as the business itself: og:site_name, the title's brand part,
// the host.
function selfKeys(s, pageUrl) {
  const keys = new Set();
  const add = (v) => {
    const k = nameKey(v);
    if (k.length >= (/[^\x00-\x7f]/.test(k) ? 2 : 3)) keys.add(k);
  };
  add(s.siteName);
  for (const part of str(s.title).split(/\s[|–—·•:-]\s|\s-\s|\|/)) add(part);
  const host = hostOf(pageUrl || s.url);
  if (host) {
    add(host);
    const labels = host.split('.');
    add(labels.length > 2 && labels.at(-2).length <= 3 ? labels.at(-3) : labels.at(-2) ?? labels[0]);
  }
  return keys;
}

// ---- phrases ----------------------------------------------------------------

const PHRASE_RES = CREDIT_PHRASES.map((p) => ({ ...p, re: new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${p.source})`, 'giu') }));
const PLATFORM_RE = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${PLATFORM_PHRASES})(?![\p{L}\p{N}])`, 'giu');
// Where a name stops.
const CUT = /[\n|•·©®™]|\s[–—-]\s|\s\/\s|[,;()[\]<>]|\.(?=\s|$)|\s(?:all\s+rights|tous\s+droits|copyright|privacy|politique|mentions|terms|conditions)\b/i;

// The credit phrases in a text, left to right, no overlaps.
export function findPhrases(text) {
  const t = str(text);
  const found = [];
  for (const p of PHRASE_RES) {
    p.re.lastIndex = 0;
    for (let m = p.re.exec(t); m; m = p.re.exec(t)) {
      found.push({ start: m.index, end: m.index + m[0].length, text: m[0], role: p.role, weak: !!p.weak, label: !!p.label });
      if (m[0].length === 0) p.re.lastIndex++;
    }
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const f of found) if (!out.length || f.start >= out.at(-1).end) out.push(f);
  return out;
}

// The text before the first delimiter.
const cutAtDelimiter = (raw) => {
  const t = String(raw ?? '').replace(/^[\s:–—-]+/, '');
  const m = CUT.exec(t);
  return m ? t.slice(0, m.index) : t;
};

function cleanName(raw) {
  // "our team", "notre équipe" and the like are checked before the article is dropped.
  const cut = cutAtDelimiter(raw);
  if (GENERIC_NAMES.test(cut.trim()) || GENERIC_META.test(cut.trim())) return '';
  let n = cut
    .replace(/^(?:l['’]\s*|the\s+|notre\s+|our\s+)/i, '')
    .replace(/[\s.:–—-]+$/, '')
    .replace(/[\s♥♡❤💛💜💙]+$/u, '')
    .replace(LEGAL_SUFFIX, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (n.split(' ').length > 6 || n.length > 60) n = '';
  return n;
}

const labelOf = (l) => clip(l?.text, 80) || clip(l?.alt, 80) || clip(l?.title, 80) || clip(l?.aria, 80);

// The credits in one text (a footer zone, a comment): phrase plus name or link.
// `links` are the zone's links; `pageUrl` tells links to the site itself apart.
function readText(text, links, pageUrl, { allowLinks = true } = {}) {
  const out = [];
  const platformNotes = [];
  const badges = [];
  const phrases = findPhrases(text);
  for (let i = 0; i < phrases.length; i++) {
    const ph = phrases[i];
    const next = phrases[i + 1]?.start ?? ph.end + 140;
    const rawRest = text.slice(ph.end, Math.min(next, ph.end + 140));
    const name = cleanName(rawRest);
    const snippet = clip(`${ph.text} ${cutAtDelimiter(rawRest)}`, 100);
    let link = null;
    if (allowLinks) {
      const nn = norm(name);
      const pn = norm(ph.text);
      const cands = list(links).filter((l) => l && !l.strip);
      link =
        cands.find((l) => {
          const label = norm(labelOf(l));
          return label.length >= 2 && ((nn && (nn.startsWith(label) || label.startsWith(nn) || label.includes(nn))) || label.includes(pn + nn));
        }) ?? null;
      // An image link with no text: its block carries the phrase.
      if (!link && !nn) link = cands.find((l) => !labelOf(l) && norm(l.block).includes(pn)) ?? null;
    }
    const url = link ? safeUrl(link.href) : null;
    const offsite = url && !sameSite(url, pageUrl);
    if (ph.weak && !offsite && !/:\s*$/.test(ph.text)) continue;
    let finalName = name || (offsite ? hostOf(url) : '');
    // Link text beats the rest of the line when the line only starts with it.
    const lname = link ? clip(link.text || link.alt || link.title || link.aria, 60) : '';
    if (lname && name && norm(name).startsWith(norm(lname)) && lname.length <= name.length) finalName = cleanName(lname) || finalName;
    // "Agence Web Rive-Sud" as one link: the phrase is part of the agency's name.
    if (ph.weak && lname && norm(lname).startsWith(norm(ph.text)) && norm(lname) !== norm(ph.text)) finalName = cleanName(lname) || finalName;
    if (!finalName || GENERIC_NAMES.test(finalName) || !/\p{L}/u.test(finalName)) continue;
    out.push({ name: finalName, url: offsite ? url : null, role: ph.role, snippet, weak: ph.weak });
  }
  // Platform credits and site builder badges.
  PLATFORM_RE.lastIndex = 0;
  for (let m = PLATFORM_RE.exec(text); m; m = PLATFORM_RE.exec(text)) {
    const rest = clip(text.slice(m.index + m[0].length, m.index + m[0].length + 60), 60);
    const word = (/^\W{0,3}([\p{L}\p{N}][\p{L}\p{N}.&-]*)/u.exec(rest)?.[1] ?? '').replace(/[.&-]+$/, '');
    const linked = list(links).find((l) => l && platformOf('', safeUrl(l.href)) && norm(l.block || labelOf(l)).includes(norm(m[0])));
    const platform = platformByName(word.replace(/\.(?:com|org|co)$/i, '')) ?? (linked ? platformOf('', safeUrl(linked.href)) : null);
    if (!platform) continue;
    if (/^made\s+in$/i.test(m[0]) && BADGE_PLATFORMS.includes(platform.name)) badges.push({ name: platform.name, snippet: clip(`${m[0]} ${platform.name}`, 60) });
    else platformNotes.push(platform.name);
  }
  if (/(?:designed|created|made)\s+with\s+the\s+(?:wix)?\s*\.?\s*com\s+website\s+builder/i.test(text)) badges.push({ name: 'Wix', snippet: 'Made with the Wix website builder' });
  return { credits: out, platformNotes, badges };
}

// ---- humans.txt -------------------------------------------------------------

// A humans.txt answer is usable when it is text: text/plain, or no <html at all
// (many sites answer their 404 page with a 200).
export function humansUsable(res) {
  if (!res || typeof res.text !== 'string' || !res.text.trim()) return false;
  if (res.status && res.status !== 200) return false;
  if (/text\/plain/i.test(str(res.type))) return !/<!doctype|<html\b/i.test(res.text.slice(0, 2000));
  return !/<!doctype|<html\b|<head\b|<body\b/i.test(res.text);
}

export function parseHumans(text) {
  const out = [];
  let section = null;
  let last = null;
  for (const raw of str(text).slice(0, 64 * 1024).split(/\r?\n/)) {
    if (out.length >= 20) break; // a team list that long is not a builder credit
    const line = raw.trim();
    if (line.length > 300) {
      last = null;
      continue;
    }
    if (!line) {
      last = null;
      continue;
    }
    const head = !line.includes(':') && /^(?:\/\*+|#+|=+)\s*([A-Za-zÀ-ÿ ]{2,30}?)\s*(?:\*+\/|#+|=+)?$/.exec(line);
    if (head) {
      section = head[1].trim();
      last = null;
      continue;
    }
    if (!section || !HUMANS_SECTIONS.test(section)) continue;
    const kv = /^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ ]{1,28}?)\s*:\s*(.+)$/.exec(line);
    if (!kv) continue;
    const key = kv[1].trim();
    const value = kv[2];
    const url = safeUrl(/https?:\/\/[^\s<>)]+/i.exec(value)?.[0]);
    const text2 = value
      .replace(/https?:\/\/[^\s<>)]+/gi, '')
      .replace(/<[^>]*>|\([^)]*\)/g, '')
      .replace(/[\s:–—,;-]+$/, '')
      .replace(/^[\s:–—,;-]+/, '')
      .trim();
    const role = HUMANS_ROLES.find(([re]) => re.test(key));
    if (role) {
      const name = cleanName(text2) || (url ? hostOf(url) : '');
      if (!name || GENERIC_NAMES.test(name)) continue;
      last = { name, url, role: role[1], snippet: clip(line, 100) };
      out.push(last);
    } else if (HUMANS_SITE_KEYS.test(key)) {
      // `Site:` and `Web:` only give the credit above its link, never a credit of their own.
      const link = url || (/^(?:www\.)?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+(?:\/\S*)?$/u.test(text2) ? safeUrl(`https://${text2}`) : null);
      if (link && last && !last.url) last.url = link;
    }
  }
  return out;
}

// ---- WordPress themes --------------------------------------------------------

function vendorOf(author, authorUri) {
  const host = hostOf(authorUri);
  for (const v of THEME_VENDORS) if (v.match.test(author) || (host && onDomain(host, v.hosts))) return v.name;
  if (host && onDomain(host, THEME_MARKETS)) return clip(author, 40) || 'ThemeForest';
  return null;
}

// ---- detection ---------------------------------------------------------------

// signals: collectBuilderSignals() plus `comments` (collectTechSignals).
// humans: fetchHumansTxt()'s answer (or null: not read yet).
// themes: tech.wordpress.themes (or null); tech: detectTech()'s result.
// Returns { credits: [{ name, url, kind, role, source, detail, evidence }], notes, checked }.
export function detectBuilder(signals, { humans = null, themes = null, tech = null, pageUrl = null } = {}) {
  const s = signals && typeof signals === 'object' ? signals : {};
  const page = pageUrl || str(s.url);
  const self = selfKeys(s, page);
  const isSelf = (name) => {
    const k = nameKey(name);
    return !!k && self.has(k);
  };
  const found = []; // { name, url, kind, role, source, rank, snippet, at }
  const notes = [];
  const note = (t) => !notes.includes(t) && notes.push(t);
  const push = (c, rank, source, kind) => {
    const name = clip(c.name, 60);
    if (!name || found.length >= 40 || isSelf(name) || notBuilder(name, c.url)) return;
    const vendor = rank === ORDER.theme ? null : THEME_VENDORS.find((v) => v.match.test(name) || (hostOf(c.url) && onDomain(hostOf(c.url), v.hosts)));
    if (vendor) {
      note(`Theme by ${vendor.name}`);
      return;
    }
    const platform = platformOf(name, c.url);
    if (platform) {
      note(`Platform credit: ${platform.name}`);
      return;
    }
    found.push({ name, url: c.url ? safeUrl(c.url) : null, kind, role: c.role ?? null, source, rank, snippet: c.snippet ?? '', at: found.length });
  };

  // Footer and other credit zones.
  for (const zone of list(s.zones)) {
    if (!zone || typeof zone.text !== 'string') continue;
    const r = readText(zone.text.slice(0, 2000), zone.links, page);
    for (const c of r.credits) push(c, ORDER.footer, zone.kind === 'tail' ? 'End of the page' : 'Footer', 'stated');
    for (const p of r.platformNotes) note(`Platform credit: ${p}`);
    for (const b of r.badges) found.push({ name: b.name, url: null, kind: 'likely', role: null, source: 'Site builder badge', rank: ORDER.badge, snippet: b.snippet, at: found.length, badge: true });
  }

  // humans.txt, TEAM and THANKS lines.
  const humansOk = humansUsable(humans);
  if (humansOk) for (const c of parseHumans(humans.text)) push(c, ORDER.humans, 'humans.txt', 'stated');

  // HTML comments.
  for (const comment of list(s.comments).slice(0, 300)) {
    if (typeof comment !== 'string' || comment.length > 300) continue;
    const r = readText(comment.replace(/\s+/g, ' '), [], page, { allowLinks: false });
    for (const c of r.credits) push({ ...c, url: null }, ORDER.comment, 'HTML comment', 'stated');
  }

  // The WordPress theme header: the active (child) theme's Author.
  const wpThemes = list(themes ?? tech?.wordpress?.themes);
  for (const t of wpThemes) {
    const author = clip(t?.author, 80);
    if (!author || GENERIC_META.test(author) || GENERIC_NAMES.test(author)) continue;
    const uri = safeUrl(t.authorUri);
    const vendor = vendorOf(author, uri);
    if (vendor) {
      note(`Theme by ${vendor}`);
      continue;
    }
    if (!t.active) continue;
    push({ name: author, url: uri && !sameSite(uri, page) ? uri : null, snippet: `${author}${uri ? ` (${clip(uri, 80)})` : ''}` }, ORDER.theme, t.child ? 'Child theme style.css: Author' : 'Theme style.css: Author', 'likely');
  }

  // Meta tags and link rels: Likely, a CMS often fills them with the editor's name.
  for (const m of list(s.metas)) {
    const name = str(m?.name).toLowerCase();
    if (!META_NAMES.includes(name)) continue;
    const content = clip(m.content, 120);
    const url = safeUrl(/https?:\/\/[^\s<>)]+/i.exec(content)?.[0]);
    const who = cleanName(content.replace(/https?:\/\/[^\s<>)]+/gi, ''));
    if (!who || /@/.test(who) || GENERIC_META.test(who) || GENERIC_NAMES.test(who) || /^(?:lovable|gpt[\s-]*engineer)$/i.test(who)) continue;
    push({ name: who, url: url && !sameSite(url, page) ? url : null, snippet: `meta name="${name}" content="${clip(content, 70)}"` }, ORDER.meta, 'Meta tag', 'likely');
  }
  for (const l of list(s.rels)) {
    const rel = str(l?.rel).toLowerCase();
    if (!REL_NAMES.includes(rel)) continue;
    const url = safeUrl(l.href, page);
    if (!url || sameSite(url, page)) continue;
    push({ name: clip(l.title, 60) || hostOf(url), url, snippet: `link rel="${rel}" href="${clip(url, 80)}"` }, ORDER.meta, 'Link tag', 'likely');
  }

  // AI site builders: Lovable's tells, one row under any real credit.
  const lv = s.lovable && typeof s.lovable === 'object' ? s.lovable : {};
  const tells = [];
  if (lv.badge) tells.push('lovable-badge element');
  if (lv.gptEngineer) tells.push('gpt-engineer script');
  for (const a of list(lv.assets).slice(0, 2)) tells.push(`asset ${clip(a, 80)}`);
  if (/(?:^|\.)lovable\.(?:app|dev)$/i.test(hostOf(lv.ogImage))) tells.push(`og:image ${clip(lv.ogImage, 80)}`);
  const lovable = tells.length ? { tells } : null;

  // Merge: the same name (or the same site) found twice is one row.
  const merged = [];
  for (const c of found) {
    if (lovable && /^(?:lovable|gpt[\s-]*engineer)$/i.test(c.name)) continue;
    const key = nameKey(c.name);
    const host = c.url ? hostOf(c.url) : '';
    const same = merged.find((m) => !m.badge && !c.badge && (nameKey(m.name) === key || (host && m.url && hostOf(m.url) === host)));
    const line = `${c.source}: ${c.snippet || c.name}`;
    if (!same) {
      merged.push({ ...c, lines: [line], roles: c.role ? [c.role] : [] });
      continue;
    }
    same.lines.push(line);
    if (c.role && !same.roles.includes(c.role)) same.roles.push(c.role);
    if (!same.url && c.url) same.url = c.url;
    if (c.kind === 'stated' && same.kind !== 'stated') same.kind = 'stated';
    if (c.rank < same.rank) {
      same.rank = c.rank;
      same.source = c.source;
      same.snippet = c.snippet;
    }
  }
  const kindRank = (c) => (c.kind === 'stated' ? 0 : 1);
  merged.sort((a, b) => Number(!!a.badge) - Number(!!b.badge) || kindRank(a) - kindRank(b) || a.rank - b.rank || a.at - b.at);

  const credits = merged.map((c) => {
    const role = c.roles.length > 1 ? 'Design and development' : c.roles[0] ?? null;
    const detail = c.badge ? 'Site builder badge, likely made by the owner' : `${role ? `${role} · ` : ''}${c.source}${c.snippet ? `: ${c.snippet}` : ''}`;
    const evidence = [...c.lines];
    if (c.url) evidence.push(`Link: ${clip(c.url, 120)}`);
    return { name: c.name, url: c.url, kind: c.kind, role, source: c.source, detail, evidence };
  });
  if (lovable) {
    credits.push({ name: 'Lovable', url: null, kind: 'likely', role: null, source: 'AI site builder', detail: 'AI site builder: made by the owner or a freelancer, likely', evidence: lovable.tells });
  }

  const checked = s.unread ? ['HTML comments'] : ['footer', 'meta tags', 'HTML comments'];
  if (humans && typeof humans.status === 'number') checked.push('humans.txt');
  if (tech?.wordpress || wpThemes.length) checked.push('theme header');
  return { credits, notes, checked };
}
