// Makes the page files: index.html, /projects/, /blog/, each blog post, 404.html, plus sitemap.xml and robots.txt.
// Run it after editing tools/page.html, or after adding a blog post or a channel:  node tools/build.mjs
//
// Visitors always see the newest js/content.js, even without running this. The text stored in the page files
// is for search engines, link previews and people without JavaScript.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile, channels } from '../js/content.js';
import { renderChannel, pathOf, pageInfo, postSlug, LOST } from '../js/render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const template = readFileSync(join(root, 'tools/page.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const links = channels.find((c) => c.id === 'me').links.map((l) => l.href).filter((h) => h.startsWith('https:'));
const person = { '@type': 'Person', name: profile.name, url: `${profile.url}/`, description: profile.description, sameAs: links };

function head({ title, description, path }) {
  const url = profile.url + path;
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(profile.name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${profile.url}/og.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="A retro TV showing the name ${esc(profile.name)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ];
  if (path === '/' || path === '/about-me/') {
    const data = { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: person };
    tags.push(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`);
  }
  return tags;
}

const icons = [
  '<link rel="icon" href="/favicon.ico" sizes="32x32" />',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
  '<meta name="theme-color" content="#0b0b0b" />',
];

const nav = (current) =>
  channels
    .map((c) => `<a class="ch-btn" href="${pathOf(c)}"${c === current ? ' aria-current="page"' : ''}><span class="led"></span><span class="num">${String(c.num).padStart(2, '0')}</span><span class="lbl">${c.label}</span></a>`)
    .join('');

function write(file, tags, ch, html) {
  const parts = {
    head: [...tags, ...icons].map((t) => `  ${t}`).join('\n'),
    content: html,
    brand: profile.brand,
    bio: profile.bio,
    nav: nav(ch),
  };
  const page = template.replace(/\{\{(\w+)\}\}/g, (_, k) => parts[k]).replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Made by tools/build.mjs. Edit js/content.js or tools/page.html instead. -->');
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), page);
}

const paths = [];
for (const ch of channels) {
  const posts = (ch.posts ?? []).filter((p) => p.body?.length).map(postSlug);
  for (const post of [undefined, ...posts]) {
    const path = pathOf(ch, post);
    paths.push(path);
    write(`${path.slice(1)}index.html`, head({ ...pageInfo(ch, post), path }), ch, renderChannel(ch, ch.num, post).html);
  }
}

// GitHub Pages shows 404.html for every address that doesn't exist
write('404.html', [`<title>NO SIGNAL · ${esc(profile.name)}</title>`, '<meta name="robots" content="noindex" />'], null, renderChannel(null, LOST).html);

writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${profile.url}${p}</loc></url>`).join('\n')}\n</urlset>\n`
);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${profile.url}/sitemap.xml\n`);
console.log(`Made ${paths.length} pages, 404.html, sitemap.xml and robots.txt`);
