// Who built the site (LOUPE-11): lib/builder.js, the page reader in lib/inject.js
// (collectBuilderSignals, run here on a small DOM over hand-written excerpts),
// humans.txt (lib/net.js) and the theme header (lib/tech.js). Modules are
// imported with a fallback so that, on a checkout without them, every test
// still runs and fails on its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHtml } from './helpers/fake-dom.js';
import { signalsFromHtml } from './helpers/html-signals.js';

globalThis.chrome ??= { runtime: { id: 'loupetestid', getURL: (p) => `chrome-extension://loupetestid/${p}` }, scripting: { executeScript: async () => [] } };
const B = await import('../../extension/lib/builder.js').catch(() => ({}));
const inject = await import('../../extension/lib/inject.js');
const net = await import('../../extension/lib/net.js');
const T = await import('../../extension/lib/tech.js').catch(() => ({}));
const { detectBuilder, findPhrases, parseHumans, humansUsable, safeUrl, CREDIT_PHRASES, PLATFORMS, NOT_BUILDER_HOSTS, ZONE_WORDS, STRIP_WORDS, META_NAMES, REL_NAMES } = B;
const { collectBuilderSignals } = inject;
const { fetchHumansTxt, HUMANS_BYTES } = net;

const F = JSON.parse(readFileSync(new URL('./fixtures/builder-excerpts.json', import.meta.url), 'utf8')).cases;
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

// ---- an excerpt through the real page reader, then detectBuilder ----------------

function signalsOf(html, url) {
  const u = new URL(url);
  const built = collectBuilderSignals(parseHtml(html), { href: url, hostname: u.hostname });
  return { ...built, comments: signalsFromHtml(html, url).comments };
}
function run(id, over = {}) {
  const x = F[id];
  assert.ok(x, `fixture ${id}`);
  const out = detectBuilder(signalsOf(x.html, x.url), { humans: x.humans ?? null, themes: x.themes ?? null, pageUrl: x.url, ...over });
  return out;
}
const shape = (out) => out.credits.map((c) => [c.name, c.kind, c.role, c.source, c.url]);

// ---- the fixtures: every case of the card, plus the look-alikes ---------------------

for (const [id, x] of Object.entries(F)) {
  test(`builder excerpt ${id}${x.note ? ` (${x.note})` : ''}`, () => {
    const out = run(id);
    assert.deepEqual(shape(out), x.expect.credits);
    assert.deepEqual(out.notes, x.expect.notes);
    if (x.details) assert.deepEqual(out.credits.map((c) => c.detail), x.details);
    if (x.evidence) assert.equal(out.credits[0].evidence.length, x.evidence, out.credits[0].evidence.join(' | '));
  });
}

test('the same agency in the footer and humans.txt shows once, both sources in its evidence', () => {
  const out = run('footer-and-humans');
  assert.equal(out.credits.length, 1);
  assert.deepEqual(out.credits[0].evidence, ['Footer: Site by Agence Gamma', 'humans.txt: Developer: Agence Gamma', 'Link: https://gamma.example/']);
});

test('no credit: nothing named, and the list of what was checked', () => {
  const out = run('meta-author-self', { humans: { url: 'x', status: 404, error: 'HTTP 404' } });
  assert.deepEqual(out.credits, []);
  assert.deepEqual(out.checked, ['footer', 'meta tags', 'HTML comments', 'humans.txt']);
  assert.deepEqual(run('theme-self-author').checked, ['footer', 'meta tags', 'HTML comments', 'theme header']);
});

test('the business itself is never the builder, whichever way the page names it', () => {
  const s = { title: 'Bistro Acme | Restaurant', siteName: null, zones: [{ kind: 'footer', text: 'Site web par Bistro Acme Inc.', links: [] }], metas: [{ name: 'author', content: 'bistro-acme.example' }] };
  assert.deepEqual(detectBuilder(s, { pageUrl: 'https://www.bistro-acme.example/' }).credits, []);
  const t = { zones: [{ kind: 'footer', text: 'Website by Café Olé', links: [] }], siteName: 'CAFE OLE' };
  assert.deepEqual(detectBuilder(t, { pageUrl: 'https://example.com/' }).credits, []);
});

// ---- the phrase list of the card, FR and EN -----------------------------------------

test('every credit phrase of the card finds its name', () => {
  const strong = [
    'Site web par', 'Site par', 'Website by', 'Web design by', 'Design by', 'Designed and developed by', 'Designed & developed by', 'Developed by', 'Développé par', 'Built by', 'Made by',
    'Made with ♥ by', 'Crafted by', 'Réalisé par', 'Conception web par', 'Conception par', 'Conçu par', 'Création par', 'Site by', 'DÉVELOPPÉ PAR', 'Réalisation :', 'Design :',
  ];
  for (const phrase of strong) {
    const out = detectBuilder({ zones: [{ kind: 'footer', text: `© 2026 Acme. ${phrase} Agence Mu`, links: [] }] }, { pageUrl: 'https://acme.example/' });
    assert.deepEqual(out.credits.map((c) => c.name), ['Agence Mu'], phrase);
  }
  const weak = detectBuilder({ zones: [{ kind: 'footer', text: 'Agence web Agence Mu', links: [{ href: 'https://mu.example/', text: 'Agence Mu', block: 'Agence web Agence Mu' }] }] }, { pageUrl: 'https://acme.example/' });
  assert.deepEqual(weak.credits.map((c) => [c.name, c.url]), [['Agence Mu', 'https://mu.example/']]);
  const noLink = detectBuilder({ zones: [{ kind: 'footer', text: 'Agence web Agence Mu', links: [] }] }, { pageUrl: 'https://acme.example/' });
  assert.deepEqual(noLink.credits, [], 'agence web alone, with no link to another site, is the site describing itself');
  assert.ok(CREDIT_PHRASES.length >= 8);
});

test('phrases that are not credits: plural réalisations, "made in", "built with", "design" inside a word', () => {
  for (const text of ['Nos réalisations Agence Mu', 'Made in Montréal', 'Built with care', 'Redesign Agence Mu', 'Postdesign: nothing']) {
    assert.deepEqual(detectBuilder({ zones: [{ kind: 'footer', text, links: [] }] }, { pageUrl: 'https://acme.example/' }).credits, [], text);
  }
  assert.deepEqual(findPhrases('Design by A, développé par B').map((p) => p.role), ['Design', 'Development']);
});

test('where a name stops: copyright, pipes, dashes, line ends, "all rights reserved"', () => {
  for (const text of ['Site by Agence Mu © 2026', 'Site by Agence Mu | Mentions légales', 'Site by Agence Mu - Privacy', 'Site by Agence Mu\nContact', 'Site by Agence Mu. All rights reserved', 'Site by Agence Mu, Montréal']) {
    assert.deepEqual(detectBuilder({ zones: [{ kind: 'footer', text, links: [] }] }, { pageUrl: 'https://acme.example/' }).credits.map((c) => c.name), ['Agence Mu'], text);
  }
});

// ---- what never counts ---------------------------------------------------------------

test('platform credits are a note for every platform of the card, whatever the language', () => {
  for (const p of PLATFORMS.slice(0, 12)) {
    for (const phrase of ['Powered by', 'Propulsé par', 'Fièrement propulsé par']) {
      const out = detectBuilder({ zones: [{ kind: 'footer', text: `${phrase} ${p.name}`, links: [{ href: `https://www.${p.domains[0]}/`, text: p.name, block: `${phrase} ${p.name}` }] }] }, { pageUrl: 'https://acme.example/' });
      assert.deepEqual(out.credits, [], `${phrase} ${p.name}`);
      assert.deepEqual(out.notes, [`Platform credit: ${p.name}`], `${phrase} ${p.name}`);
    }
  }
  const named = detectBuilder({ zones: [{ kind: 'footer', text: 'Site by Wix', links: [{ href: 'https://www.wix.com/', text: 'Wix', block: 'Site by Wix' }] }] }, { pageUrl: 'https://acme.example/' });
  assert.deepEqual([named.credits, named.notes], [[], ['Platform credit: Wix']], 'a credit naming a platform is the platform');
});

test('social, map, booking and review links are never a builder', () => {
  assert.ok(NOT_BUILDER_HOSTS.length >= 20);
  const urls = [
    'https://www.facebook.com/agencex', 'https://instagram.com/agencex', 'https://www.linkedin.com/company/agencex', 'https://x.com/agencex', 'https://twitter.com/agencex', 'https://www.youtube.com/@agencex',
    'https://www.tiktok.com/@agencex', 'https://www.pinterest.com/agencex', 'https://www.google.com/maps/place/agencex', 'https://maps.app.goo.gl/abc', 'https://www.yelp.com/biz/agencex', 'https://www.tripadvisor.ca/Restaurant-agencex',
    'https://www.opentable.com/r/agencex', 'https://calendly.com/agencex',
  ];
  for (const href of urls) {
    const out = detectBuilder({ zones: [{ kind: 'footer', text: 'Site by Agence X', links: [{ href, text: 'Agence X', block: 'Site by Agence X' }] }] }, { pageUrl: 'https://acme.example/' });
    assert.deepEqual(out.credits, [], href);
  }
});

test('third-party scripts and consent banners name a product, not who installed it', () => {
  for (const name of ['Cookiebot', 'OneTrust', 'Axeptio', 'Didomi', 'CookieYes', 'Termly', 'Iubenda', 'Osano', 'Complianz', 'Usercentrics', 'Google', 'Hotjar', 'Yoast', 'Elementor']) {
    assert.deepEqual(detectBuilder({ zones: [{ kind: 'footer', text: `Developed by ${name}`, links: [] }] }, { pageUrl: 'https://acme.example/' }).credits, [], name);
    assert.deepEqual(detectBuilder({ comments: [`Built by ${name}`] }, { pageUrl: 'https://acme.example/' }).credits, [], name);
  }
});

test('a link flagged as sitting in a logo strip never names a builder', () => {
  const s = { zones: [{ kind: 'footer', text: 'Agence web Agence Mu', links: [{ href: 'https://mu.example/', text: 'Agence Mu', block: 'Agence web Agence Mu', strip: true }] }] };
  assert.deepEqual(detectBuilder(s, { pageUrl: 'https://acme.example/' }).credits, []);
  s.zones[0].links[0].strip = false;
  assert.equal(detectBuilder(s, { pageUrl: 'https://acme.example/' }).credits.length, 1);
});

test('meta credits: only author, designer, web_author, creator and publisher; CMS placeholders and lookalikes dropped', () => {
  const metas = (list) => detectBuilder({ metas: list }, { pageUrl: 'https://acme.example/' }).credits.map((c) => c.name);
  assert.deepEqual(metas([{ name: 'designer', content: 'Studio Pi' }, { name: 'web_author', content: 'Studio Rho' }, { name: 'creator', content: 'Studio Mu' }, { name: 'publisher', content: 'Studio Nu' }, { name: 'keywords', content: 'Studio Xi' }]), ['Studio Pi', 'Studio Rho', 'Studio Mu', 'Studio Nu']);
  assert.deepEqual(metas([{ name: 'author', content: 'Administrator' }, { name: 'author', content: 'jane@acme.example' }, { name: 'author', content: 'WordPress' }, { name: 'author', content: 'Lovable' }]), []);
  assert.deepEqual(metas([{ name: 'author', content: 'Studio Pi https://pi.example/' }]), ['Studio Pi']);
  assert.deepEqual(META_NAMES, ['author', 'designer', 'web_author', 'creator', 'publisher']);
  assert.deepEqual(REL_NAMES, ['author', 'designer', 'made']);
});

test('a link to the site itself never becomes the builder’s link', () => {
  const out = detectBuilder({ zones: [{ kind: 'footer', text: 'Site by Studio Pi', links: [{ href: 'https://acme.example/contact', text: 'Studio Pi', block: 'Site by Studio Pi' }] }] }, { pageUrl: 'https://acme.example/' });
  assert.deepEqual(out.credits.map((c) => [c.name, c.url]), [['Studio Pi', null]]);
});

test('only http and https links survive, mailto and javascript and data included', () => {
  assert.equal(safeUrl('https://a.example/x'), 'https://a.example/x');
  assert.equal(safeUrl('/x', 'https://a.example/'), 'https://a.example/x');
  for (const bad of ['javascript:alert(1)', 'data:text/html,hi', 'mailto:a@b.c', 'ftp://a.example/', 'vbscript:x', '']) assert.equal(safeUrl(bad), null, bad);
  const out = detectBuilder({ zones: [{ kind: 'footer', text: 'Site by Studio Pi', links: [{ href: 'data:text/html,x', text: 'Studio Pi', block: 'Site by Studio Pi' }] }] }, { pageUrl: 'https://acme.example/' });
  assert.deepEqual(out.credits.map((c) => [c.name, c.url]), [['Studio Pi', null]]);
});

// ---- humans.txt ------------------------------------------------------------------------

test('humans.txt: usable when text/plain, or when it has no <html>; a 404 page answered 200 is not', () => {
  assert.equal(humansUsable({ status: 200, type: 'text/plain', text: '/* TEAM */\nDeveloper: A' }), true);
  assert.equal(humansUsable({ status: 200, type: '', text: '/* TEAM */\nDeveloper: A' }), true);
  assert.equal(humansUsable({ status: 200, type: 'text/html', text: '<!doctype html><html><body>404</body></html>' }), false);
  assert.equal(humansUsable({ status: 200, type: '', text: '<HTML><body>x</body></HTML>' }), false);
  assert.equal(humansUsable({ status: 200, type: 'text/plain', text: '<!DOCTYPE html><title>x</title>' }), false);
  assert.equal(humansUsable({ error: 'HTTP 404' }), false);
  assert.equal(humansUsable(null), false);
  assert.equal(humansUsable({ status: 200, type: 'text/plain', text: '   ' }), false);
});

test('humans.txt: Developer, Designer, Design, Agency under TEAM or THANKS; Site and Web attach to the credit above', () => {
  const text = '/* TEAM */\n  Designer: Studio One\n  Web: https://one.example\n\n  Agency: Agence Deux\n  Site: https://deux.example\n\n/* THANKS */\n  Design: Studio Trois\n\n/* SITE */\n  Developer: Not Here\n';
  assert.deepEqual(
    parseHumans(text).map((c) => [c.name, c.role, c.url]),
    [['Studio One', 'Design', 'https://one.example/'], ['Agence Deux', null, 'https://deux.example/'], ['Studio Trois', 'Design', null]],
  );
  assert.deepEqual(parseHumans('# TEAM\nDeveloper: Studio Four <dev@four.example> (Montréal)\n'), [{ name: 'Studio Four', url: null, role: 'Development', snippet: 'Developer: Studio Four <dev@four.example> (Montréal)' }]);
  assert.deepEqual(parseHumans('/* TEAM */\nChef: Marie\nTwitter: @marie\n'), []);
});

test('humans.txt: the answer is read only when it is usable, and its credits are Stated', () => {
  const ok = detectBuilder({}, { humans: { status: 200, type: 'text/plain', text: '/* TEAM */\nDeveloper: Studio Five' }, pageUrl: 'https://acme.example/' });
  assert.deepEqual(shape(ok), [['Studio Five', 'stated', 'Development', 'humans.txt', null]]);
  const bad = detectBuilder({}, { humans: { status: 200, type: 'text/html', text: '<html>/* TEAM */\nDeveloper: Studio Five</html>' }, pageUrl: 'https://acme.example/' });
  assert.deepEqual(bad.credits, []);
});

async function withFetch(handler, fn) {
  const real = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url, opts) => {
    seen.push({ url: String(url), opts });
    return handler(String(url), opts);
  };
  try {
    await fn(seen);
  } finally {
    globalThis.fetch = real;
  }
}

test('fetchHumansTxt: one request, /humans.txt on the page’s origin, no cookies, redirects not followed', async () => {
  await withFetch(
    () => new Response('/* TEAM */\nDeveloper: A', { headers: { 'content-type': 'text/plain' } }),
    async (seen) => {
      const out = await fetchHumansTxt('https://example.com:8443/blog/post?x=1#top');
      assert.equal(seen.length, 1);
      assert.equal(seen[0].url, 'https://example.com:8443/humans.txt');
      assert.equal(seen[0].opts.credentials, 'omit');
      assert.equal(seen[0].opts.redirect, 'manual');
      assert.equal(out.status, 200);
      assert.match(out.type, /text\/plain/);
      assert.match(out.text, /Developer: A/);
    },
  );
});

test('fetchHumansTxt: 64 KB at most, never throws (404, redirect, network error, timeout, odd URLs)', async () => {
  assert.equal(HUMANS_BYTES, 64 * 1024);
  await withFetch(() => new Response('x'.repeat(300 * 1024)), async () => {
    const out = await fetchHumansTxt('https://example.com/');
    assert.ok(out.text.length <= HUMANS_BYTES, String(out.text.length));
    assert.equal(out.capped, true);
  });
  await withFetch(() => new Response('nope', { status: 404 }), async () => assert.equal((await fetchHumansTxt('https://example.com/')).error, 'HTTP 404'));
  await withFetch(() => new Response(null, { status: 301, headers: { location: 'https://evil.example/humans.txt' } }), async () => assert.match((await fetchHumansTxt('https://example.com/')).error, /Redirected/));
  await withFetch(() => Promise.reject(new TypeError('network down')), async () => assert.match((await fetchHumansTxt('https://example.com/')).error, /network down/));
  await withFetch(() => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })), async () => assert.equal((await fetchHumansTxt('https://example.com/')).error, 'Timed out'));
  await withFetch(() => new Response('x'), async (seen) => {
    for (const bad of ['about:blank', 'chrome://extensions', 'file:///etc/passwd', 'not a url', '', undefined, null]) assert.ok((await fetchHumansTxt(bad)).error, String(bad));
    assert.equal(seen.length, 0, 'no request for a page that is not on the web');
  });
});

// ---- the page reader --------------------------------------------------------------------

test('collectBuilderSignals returns plain strings, at most 10 zones, 2,000 characters and 60 links each', () => {
  const links = Array.from({ length: 90 }, (_, i) => `<a href="/p${i}">Lien ${i}</a>`).join(' ');
  const zones = Array.from({ length: 14 }, (_, i) => `<div class="footer-col-${i}">${'mot '.repeat(900)}${i === 0 ? links : ''}</div>`).join('');
  const html = `<html><head><title>T</title></head><body><main>x</main><footer>${zones}</footer>${zones}</body></html>`;
  const out = collectBuilderSignals(parseHtml(html), { href: 'https://acme.example/', hostname: 'acme.example' });
  assert.deepEqual(JSON.parse(JSON.stringify(out)), out);
  assert.ok(out.zones.length <= 10);
  for (const z of out.zones) {
    assert.ok(z.text.length <= 2000, String(z.text.length));
    assert.ok(z.links.length <= 60);
    for (const l of z.links) for (const v of Object.values(l)) assert.ok(typeof v === 'string' || typeof v === 'boolean');
  }
});

test('collectBuilderSignals: zones, links with their block and strip flag, metas, rels, Lovable tells', () => {
  const html = `<html><head><title>Bistro Acme | Resto</title><meta property="og:site_name" content="Bistro Acme"><meta name="Author" content="Studio Pi"><meta name="keywords" content="x"><link rel="designer" href="/d" title="D"><link rel="stylesheet" href="/s.css"></head>
    <body><ul class="logo-carousel"><li><a href="https://c.example/">Client</a></li></ul><footer><p>Site by <a href="https://s.example/" title="Studio">Studio</a></p></footer></body></html>`;
  const out = collectBuilderSignals(parseHtml(html), { href: 'https://acme.example/', hostname: 'acme.example' });
  assert.equal(out.siteName, 'Bistro Acme');
  assert.equal(out.title, 'Bistro Acme | Resto');
  assert.deepEqual(out.metas, [{ name: 'author', content: 'Studio Pi' }]);
  assert.deepEqual(out.rels, [{ rel: 'designer', href: 'https://acme.example/d', title: 'D' }]);
  assert.equal(out.zones.length, 1);
  assert.equal(out.zones[0].text, 'Site by Studio');
  assert.deepEqual(out.zones[0].links, [{ href: 'https://s.example/', text: 'Studio', title: 'Studio', aria: '', alt: '', block: 'Site by Studio', strip: false }]);
});

test('the page reader’s word lists are the module’s: the reader runs inside the page and cannot import', () => {
  const src = collectBuilderSignals.toString();
  assert.ok(src.includes(`/${ZONE_WORDS.join('|')}/i`), 'zone words');
  assert.ok(src.includes(`/${STRIP_WORDS.join('|')}/i`), 'logo strip words');
  assert.ok(src.includes(JSON.stringify(META_NAMES).replace(/"/g, "'").replace(/,/g, ', ')), 'meta names');
  assert.ok(src.includes(JSON.stringify(REL_NAMES).replace(/"/g, "'").replace(/,/g, ', ')), 'rel names');
  assert.deepEqual(ZONE_WORDS, ['footer', 'copyright', 'credit', 'colophon']);
  assert.deepEqual(STRIP_WORDS, ['marquee', 'logo', 'client', 'partner', 'carousel', 'swiper', 'slider', 'ticker']);
  // Self-contained: executeScript serialises it, so no import or module name may be used inside.
  assert.ok(!/\b(?:safeUrl|detectBuilder|norm)\(/.test(src));
});

test('detectBuilder takes anything the page can send without throwing', () => {
  const junk = [null, undefined, 5, 'x', [], {}, { zones: 'x', metas: [null, 5, { name: 5 }], rels: [{}], comments: [1, {}, null], lovable: 'yes' }, { zones: [{ text: 5, links: 'x' }, null, { text: 'Site by Mu', links: [null, 5, {}] }] }];
  for (const j of junk) {
    const out = detectBuilder(j, { humans: j, themes: [null, 5, {}], tech: j, pageUrl: 'not a url' });
    assert.ok(Array.isArray(out.credits) && Array.isArray(out.notes) && Array.isArray(out.checked));
  }
});

// ---- the theme header ---------------------------------------------------------------------

test('parseThemeHeader also returns Author and Author URI, every existing field unchanged', () => {
  const css = '/*\nTheme Name: Zephyr\nVersion: 2.2\nTemplate: base\nAuthor:\tUpSolution\nAuthor URI: http://us-themes.com/\n*/';
  assert.deepEqual(T.parseThemeHeader(css), { name: 'Zephyr', version: '2.2', template: 'base', author: 'UpSolution', authorUri: 'http://us-themes.com/' });
  assert.deepEqual(T.parseThemeHeader('Theme Name: A'), { name: 'A', version: null, template: null, author: null, authorUri: null });
});

test('detectTech passes each theme’s Author and Author URI through, and marks the active one', () => {
  const S = { url: 'https://example.com/', scripts: [{ src: 'https://example.com/wp-content/themes/kid/a.js' }, { src: 'https://example.com/wp-content/themes/base/a.js' }], inline: [], resources: [], generators: ['WordPress 6.9.4'], links: [], comments: [], feeds: [], restLinks: [], bodyClass: 'wp-theme-base wp-child-theme-kid', dom: {}, live: null };
  const probes = {
    themes: [
      { slug: 'kid', text: '/*\nTheme Name: Kid\nTemplate: base\nAuthor: Atelier Delta\nAuthor URI: https://delta.example/\n*/' },
      { slug: 'base', text: '/*\nTheme Name: Base\nAuthor: Elegant Themes\nAuthor URI: https://www.elegantthemes.com\n*/' },
    ],
  };
  const r = T.detectTech(S, null, probes);
  const by = Object.fromEntries(r.wordpress.themes.map((t) => [t.slug, t]));
  assert.deepEqual([by.kid.author, by.kid.authorUri, by.kid.active], ['Atelier Delta', 'https://delta.example/', true]);
  assert.deepEqual([by.base.author, by.base.authorUri, by.base.active], ['Elegant Themes', 'https://www.elegantthemes.com', false]);
  const b = detectBuilder({}, { tech: r, pageUrl: S.url });
  assert.deepEqual(shape(b), [['Atelier Delta', 'likely', null, 'Child theme style.css: Author', 'https://delta.example/']]);
  assert.deepEqual(b.notes, ['Theme by Elegant Themes']);
  assert.ok(b.checked.includes('theme header'));
});

// ---- the copy list and the UI's rules --------------------------------------------------------

test('copyList starts with the Built by lines, then the technologies as before', () => {
  const builder = { credits: [{ name: 'Agence X', source: 'Footer' }, { name: 'Studio Y', source: 'humans.txt' }] };
  const tech = { tech: [{ id: 'wordpress', name: 'WordPress', group: 'platform', version: '6.9.4' }], wordpress: null };
  assert.equal(T.copyList({ ...tech, builder }), 'Built by: Agence X (Footer)\nBuilt by: Studio Y (humans.txt)\nWordPress 6.9.4');
  assert.equal(T.copyList(tech), 'WordPress 6.9.4');
  assert.equal(T.copyList({ ...tech, builder: { credits: [] } }), 'WordPress 6.9.4');
});

test('the Tech and Overview panels put page strings through h(), open builder links safely and show the web search', () => {
  const tech = read('../../extension/popup/panels/tech.js');
  const overview = read('../../extension/popup/panels/overview.js');
  for (const src of [tech, overview]) assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(src.replace(/^\s*\/\/.*$/gm, '')));
  assert.match(tech, /builderSection/);
  assert.match(tech, /target: '_blank'/);
  assert.match(tech, /rel: 'noopener noreferrer'/);
  assert.match(tech, /safeHref\(c\.url\)/);
  assert.match(tech, /googleSearchUrl\(`"\$\{domain\}" \(portfolio OR réalisations OR "site by" OR "site web par"\)`, ctx\.settings\?\.googleDomain\)/);
  assert.match(tech, /No credit on this site/);
  assert.match(tech, /Reading humans\.txt…/);
  assert.match(overview, /builderRow\(ctx\),\n\s+trackersRow\(ctx\)/, 'Built by sits under Built with');
});

test('Settings’ privacy line and the README name the humans.txt request; version 1.4.0', () => {
  assert.match(read('../../extension/popup/panels/settings.js'), /hreflang alternates, its humans\.txt;/);
  const readme = read('../../README.md');
  assert.match(readme, /humans\.txt/);
  assert.match(readme, /Built by/);
  assert.match(readme, /logo strip/);
  assert.match(readme, /Powered by/);
  assert.equal(JSON.parse(read('../../package.json')).version, '1.4.0');
  assert.equal(JSON.parse(read('../../extension/manifest.json')).version, '1.4.0');
  assert.equal(JSON.parse(read('../../package-lock.json')).version, '1.4.0');
});

test('the theme credit’s detail names the source once, with the author and its link', () => {
  const out = run('theme-child-author');
  assert.equal(out.credits[0].detail, 'Child theme style.css: Author: Atelier Delta (https://delta.example/)');
  assert.deepEqual(out.credits[0].evidence, ['Child theme style.css: Author: Atelier Delta (https://delta.example/)', 'Link: https://delta.example/']);
});

// ---- the attack round (found by a reader who did not build it) ---------------------------

const credits = (zoneText, links = [], extra = {}) => detectBuilder({ zones: [{ kind: 'footer', text: zoneText, links }], ...extra }, { pageUrl: 'https://acme.example/' });

test('a hostile humans.txt cannot freeze the popup: parsing stays linear', () => {
  for (const hostile of [`/*${' '.repeat(60000)}!`, `# ${'a '.repeat(30000)}`, `${'x'.repeat(60000)}: y`, `Developer: ${' '.repeat(60000)}z`]) {
    const t = Date.now();
    parseHumans(hostile);
    assert.ok(Date.now() - t < 200, `${hostile.slice(0, 12)}… took ${Date.now() - t} ms`);
  }
  const t = Date.now();
  const out = detectBuilder({ zones: [{ kind: 'footer', text: 'Site by '.repeat(300), links: [] }], comments: ['Developed by '.repeat(20)] }, { humans: { status: 200, type: 'text/plain', text: '/* TEAM */\n' + 'Developer: A\n'.repeat(4000) }, pageUrl: 'https://acme.example/' });
  assert.ok(Date.now() - t < 500 && out.credits.length >= 1, `${Date.now() - t} ms`);
});

test('“our team”, “notre équipe” and other placeholders are never a builder, whichever article comes first', () => {
  for (const text of ['Site web par notre équipe', 'Made with ♥ by the team', 'Crafted by our team in Montréal', 'Built by the owner', 'Réalisé par nous', 'Website by us']) {
    assert.deepEqual(credits(text).credits, [], text);
  }
  const themeAuthors = ['admin', 'Your Name', 'John Doe', 'Me', 'Administrator', 'team'];
  for (const author of themeAuthors) {
    const out = detectBuilder({}, { themes: [{ slug: 'x', author, authorUri: '', child: false, active: true }], pageUrl: 'https://acme.example/' });
    assert.deepEqual(out.credits, [], author);
  }
});

test('a platform named with its domain is the platform: Website by Wix.com', () => {
  const out = credits('Website by Wix.com');
  assert.deepEqual([out.credits, out.notes], [[], ['Platform credit: Wix']]);
});

test('a credit at the end of a long footer is found: the zone keeps its start and its end', () => {
  const nav = Array.from({ length: 150 }, (_, i) => `<li><a href="/page-${i}">Page numéro ${i}</a></li>`).join('');
  const html = `<html><body><main>x</main><footer><ul>${nav}</ul><p>Site web par <a href="https://agencex.example/">Agence X</a></p></footer></body></html>`;
  const sig = collectBuilderSignals(parseHtml(html), { href: 'https://acme.example/', hostname: 'acme.example' });
  assert.ok(sig.zones[0].text.length <= 2000);
  assert.ok(sig.zones[0].links.length <= 60);
  assert.deepEqual(shape(detectBuilder(sig, { pageUrl: 'https://acme.example/' })), [['Agence X', 'stated', null, 'Footer', 'https://agencex.example/']]);
  const head = `<html><body><footer><p>Site web par <a href="https://agencey.example/">Agence Y</a></p><ul>${nav}</ul></footer></body></html>`;
  const sig2 = collectBuilderSignals(parseHtml(head), { href: 'https://acme.example/', hostname: 'acme.example' });
  assert.deepEqual(detectBuilder(sig2, { pageUrl: 'https://acme.example/' }).credits.map((c) => c.name), ['Agence Y']);
});

test('a theme vendor named in the footer is a note, never the builder', () => {
  for (const [text, href, note] of [['Developed by ThemeIsle', 'https://themeisle.com/', 'Theme by Themeisle'], ['Designed by ThemeGrill', 'https://themegrill.com', 'Theme by ThemeGrill']]) {
    const out = credits(text, [{ href, text: text.split(' by ')[1], block: text }]);
    assert.deepEqual(out.credits, [], text);
    assert.equal(out.notes.length, 1, text);
    assert.match(out.notes[0], /^Theme by /);
  }
});

test('humans.txt: a Site line with a bare domain gives the credit above its link, never a credit of its own', () => {
  assert.deepEqual(parseHumans('/* TEAM */\nOwner: Marie Tremblay\nSite: marietremblay.ca\n'), []);
  assert.deepEqual(parseHumans('/* TEAM */\nDeveloper: Studio Six\nSite: studio-six.example\n').map((c) => [c.name, c.url]), [['Studio Six', 'https://studio-six.example/']]);
});

test('names in any script: the business itself is still itself, and two designers stay two rows', () => {
  const ru = detectBuilder({ title: 'Пекарня Москва', siteName: 'Пекарня Москва', metas: [{ name: 'author', content: 'Пекарня Москва' }] }, { pageUrl: 'https://pekarnya.example/' });
  assert.deepEqual(ru.credits, []);
  const jp = detectBuilder({ siteName: '株式会社ガンマ', metas: [{ name: 'author', content: '株式会社ガンマ' }] }, { pageUrl: 'https://gamma.example/' });
  assert.deepEqual(jp.credits, []);
  const two = credits('Design by 株式会社アルファ / Developed by 株式会社ベータ');
  assert.deepEqual(two.credits.map((c) => c.name), ['株式会社アルファ', '株式会社ベータ']);
});

test('a footer whose own class says logo or client still gives its credit; a strip inside it does not', () => {
  const html = `<html><body><footer class="footer-logo client-footer"><p>Site by <a href="https://agencez.example/">Agence Z</a></p><ul class="client-marquee"><li><a href="https://c.example/">Client C</a></li></ul></footer></body></html>`;
  const sig = collectBuilderSignals(parseHtml(html), { href: 'https://acme.example/', hostname: 'acme.example' });
  assert.deepEqual(detectBuilder(sig, { pageUrl: 'https://acme.example/' }).credits.map((c) => c.name), ['Agence Z']);
});

test('what was checked is only what was read: an unread page, a humans.txt that never answered', () => {
  const unread = detectBuilder({ unread: true, comments: [] }, { humans: { status: 404, error: 'HTTP 404' }, pageUrl: 'https://acme.example/' });
  assert.deepEqual(unread.checked, ['HTML comments', 'humans.txt']);
  const down = detectBuilder({}, { humans: { error: 'Timed out' }, pageUrl: 'https://acme.example/' });
  assert.deepEqual(down.checked, ['footer', 'meta tags', 'HTML comments']);
});
