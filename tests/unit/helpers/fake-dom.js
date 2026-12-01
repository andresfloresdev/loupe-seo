// A small DOM for Node, just enough for lib/inject.js collectBuilderSignals to
// run as is on an HTML excerpt: elements, text, attributes, parents, children,
// getElementsByTagName and textContent. No selectors, no layout. Tolerant of
// excerpts (unclosed tags, no <html>): <html> and <body> are flattened into
// the document's own, <head> is kept so head tags stay out of the body's text.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', reg: '®', hearts: '♥', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', ocirc: 'ô', mdash: '—', ndash: '–' };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e.toLowerCase()] ?? m;
  });

class Node {
  constructor(nodeType) {
    this.nodeType = nodeType;
    this.parentNode = null;
    this.childNodes = [];
  }
  append(child) {
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
}

class Text extends Node {
  constructor(value) {
    super(3);
    this.nodeValue = value;
  }
  get textContent() {
    return this.nodeValue;
  }
}

class Comment extends Node {
  constructor(value) {
    super(8);
    this.nodeValue = value;
  }
}

class Element extends Node {
  constructor(name, attrs = {}) {
    super(1);
    this.tagName = name.toUpperCase();
    this.attrs = attrs;
  }
  getAttribute(name) {
    return Object.hasOwn(this.attrs, name.toLowerCase()) ? this.attrs[name.toLowerCase()] : null;
  }
  getElementsByTagName(name) {
    const want = name === '*' ? null : name.toUpperCase();
    const out = [];
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType !== 1) continue;
        if (!want || c.tagName === want) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  get textContent() {
    return this.childNodes.map((c) => (c.nodeType === 8 ? '' : c.textContent)).join('');
  }
}

function attributes(source) {
  const out = {};
  for (const m of source.matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return out;
}

export function parseHtml(html) {
  const documentElement = new Element('html');
  const head = documentElement.append(new Element('head'));
  const body = documentElement.append(new Element('body'));
  let cur = body;
  const TOKEN = /<!--([\s\S]*?)-->|<!doctype[^>]*>|<\/([a-z][\w:-]*)\s*>|<([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+|<)/gi;
  const src = String(html);
  TOKEN.lastIndex = 0;
  for (let m = TOKEN.exec(src); m; m = TOKEN.exec(src)) {
    if (m[1] !== undefined) cur.append(new Comment(m[1]));
    else if (m[2]) {
      const name = m[2].toLowerCase();
      if (name === 'head') cur = body;
      else if (name !== 'html' && name !== 'body') {
        for (let n = cur; n && n !== documentElement; n = n.parentNode) {
          if (n.tagName.toLowerCase() === name) {
            cur = n.parentNode;
            break;
          }
        }
      }
    } else if (m[3]) {
      const name = m[3].toLowerCase();
      const attrs = attributes(m[4].replace(/\/$/, ''));
      if (name === 'html') continue;
      if (name === 'body') {
        Object.assign(body.attrs, attrs);
        cur = body;
        continue;
      }
      if (name === 'head') {
        cur = head;
        continue;
      }
      const el = cur.append(new Element(name, attrs));
      if (RAW.has(name) && !/\/\s*$/.test(m[4])) {
        const end = new RegExp(`</${name}\\s*>`, 'i').exec(src.slice(TOKEN.lastIndex));
        const stop = end ? TOKEN.lastIndex + end.index : src.length;
        const raw = src.slice(TOKEN.lastIndex, stop);
        if (raw) el.append(new Text(name === 'title' || name === 'textarea' ? decode(raw) : raw));
        TOKEN.lastIndex = end ? stop + end[0].length : src.length;
      } else if (!VOID.has(name) && !/\/\s*$/.test(m[4])) cur = el;
    } else if (m[5] !== undefined && m[5] !== '<') cur.append(new Text(decode(m[5])));
  }
  return { documentElement, head, body, getElementsByTagName: (name) => documentElement.getElementsByTagName(name) };
}
