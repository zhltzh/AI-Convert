// Sync sitemap.xml with reality: every indexable page's canonical URL must
// appear as a <loc> entry. Adds missing entries by mirroring an existing
// alternate group when possible, or building a new paired entry otherwise.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const smPath = join(root, 'sitemap.xml');
const sm = await readFile(smPath, 'utf8');
const TODAY = '2026-12-16';

// ---- 1. parse existing <url> blocks ----------------------------------------
const blocks = [...sm.matchAll(/<url>\s*([\s\S]*?)\s*<\/url>/g)].map((m) => m[0]);
const locOf = (b) => b.match(/<loc>([^<]+)<\/loc>/)?.[1];
const lastmodOf = (b) => b.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || TODAY;
const altOf = (b) => [...b.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)]
  .map((m) => [m[1], m[2]]);
const hasImage = (b) => /<image:image>/.test(b);

const locIndex = new Map(); // loc -> block
const altIndex = new Map(); // alternate href -> block
for (const b of blocks) {
  const loc = locOf(b);
  locIndex.set(loc, b);
  for (const [, href] of altOf(b)) altIndex.set(href, b);
}

// ---- 2. collect canonicals from disk --------------------------------------
async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (['.git', 'node_modules', 'js', 'css', 'assets', 'tools-fixtures'].includes(e.name)) continue;
      out.push(...await walk(join(dir, e.name)));
    } else if (e.name.endsWith('.html')) out.push(join(dir, e.name));
  }
  return out;
}
const pages = [];
for (const f of await walk(root)) {
  const label = relative(root, f).replaceAll('\\', '/');
  if (/^baidu_verify_/i.test(label) || label === '404.html') continue;
  const html = await readFile(f, 'utf8');
  if (/<meta\s+http-equiv="refresh"/i.test(html) || /name="robots"\s+content="[^"]*noindex/i.test(html)) continue;
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"(?:\s*\/)?>/i)?.[1];
  if (canonical) pages.push({ label, canonical });
}

// ---- 3. build the missing blocks ------------------------------------------
const added = [];
const localeMap = { en: 'en', zh: 'zh-CN', es: 'es', de: 'de', ja: 'ja', fr: 'fr', ko: 'ko' };
const prefixToLocale = (u) => {
  const m = u.match(/^https:\/\/md\.aixuno\.com\/(zh|es|de|ja|fr|ko)\//);
  return m ? m[1] : 'en';
};

const stillMissing = pages.filter((p) => !locIndex.has(p.canonical));
for (const p of stillMissing) {
  if (locIndex.has(p.canonical)) continue; // may have been paired while iterating
  if (!/^https:\/\/md\.aixuno\.com\//.test(p.canonical)) {
    console.warn('  ! skipping non-md.aixuno.com canonical: ' + p.label + ' -> ' + p.canonical);
    continue;
  }
  const src = altIndex.get(p.canonical); // an existing block already declares this page as an alternate
  if (src) {
    // mirror the whole group with our loc swapped in
    let b = src.replace(/<loc>[^<]+<\/loc>/, `<loc>${p.canonical}</loc>`);
    if (!/<lastmod>/.test(b)) b = b.replace(/(<loc>[^<]+<\/loc>)/, `$1\n    <lastmod>${TODAY}</lastmod>`);
    added.push(b);
    locIndex.set(p.canonical, b);
    continue;
  }
  // no group references it: pair with a sibling locale page of the same path, if any
  const myLocale = prefixToLocale(p.canonical);
  const suffix = p.canonical.replace(/^https:\/\/md\.aixuno\.com\/(zh\/|es\/|de\/|ja\/|fr\/|ko\/)?/, '');
  const pairLoc = myLocale === 'zh' ? `https://md.aixuno.com/${suffix}` : `https://md.aixuno.com/zh/${suffix}`;
  const pairPage = pages.find((x) => x.canonical === pairLoc);
  const pairBlock = locIndex.get(pairLoc);
  const alts = [];
  if (pairPage || pairBlock) {
    alts.push(`    <xhtml:link rel="alternate" hreflang="en" href="${pairLoc}"/>`);
    alts.push(`    <xhtml:link rel="alternate" hreflang="zh-CN" href="${p.canonical}"/>`);
    alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${pairLoc}"/>`);
  }
  const b = [
    '<url>',
    `    <loc>${p.canonical}</loc>`,
    `    <lastmod>${TODAY}</lastmod>`,
    ...alts,
    '  </url>',
  ].join('\n');
  added.push(b);
  locIndex.set(p.canonical, b);
  // also ensure the english twin gets a loc entry when it exists on disk but not in sitemap
  if (pairPage && !locIndex.has(pairLoc)) {
    const eb = [
      '<url>',
      `    <loc>${pairLoc}</loc>`,
      `    <lastmod>${TODAY}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${pairLoc}"/>`,
      `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${p.canonical}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${pairLoc}"/>`,
      '  </url>',
    ].join('\n');
    added.push(eb);
    locIndex.set(pairLoc, eb);
  }
}

if (!added.length) {
  console.log('sitemap already complete: no missing canonical loc entries');
  process.exit(0);
}

// ---- 4. append before </urlset> --------------------------------------------
const insertAt = sm.lastIndexOf('</urlset>');
const next = sm.slice(0, insertAt) + added.join('\n') + '\n' + sm.slice(insertAt);
await writeFile(smPath, next, 'utf8');
console.log(`added ${added.length} url entries:`);
for (const b of added) console.log('  + ' + locOf(b));