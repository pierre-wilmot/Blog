// Builds the blog into dist/.
//
//   node build.mjs            published posts only
//   node build.mjs --drafts   drafts too, each marked with a DRAFT banner
//
// A post is a folder in posts/: index.md (front matter + Markdown) and any files it uses,
// which are copied next to the generated page. Front matter is "key: value" lines between ---.
// Lines starting with "> TODO" render as a highlighted note in draft builds and fail a
// published build, so an unfinished post can't go out by accident.

import { marked } from 'marked';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, 'dist');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.json'), 'utf8'));
const DRAFTS = process.argv.includes('--drafts');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function parse(slug) {
  const dir = path.join(ROOT, 'posts', slug);
  const src = fs.readFileSync(path.join(dir, 'index.md'), 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${slug}: missing front matter`);
  const meta = Object.fromEntries(m[1].split('\n').filter(Boolean).map(l => {
    const i = l.indexOf(':');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  }));
  for (const k of ['title', 'date', 'summary']) if (!meta[k]) throw new Error(`${slug}: front matter needs ${k}`);
  return { slug, dir, ...meta, draft: meta.draft === 'true', body: m[2] };
}

function render(post) {
  const todos = (post.body.match(/^> TODO.*$/gm) || []).length;
  if (todos && !post.draft) throw new Error(`${post.slug}: ${todos} TODO note(s) left in a published post`);
  let html = marked.parse(post.body);
  html = html.replace(/<blockquote>\s*<p>TODO/g, '<blockquote class="todo"><p>TODO');
  return { html, todos };
}

const page = ({ title, description, body, depth }) => {
  const up = depth ? '../'.repeat(depth) : './';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}styles.css">
<link rel="alternate" type="application/rss+xml" title="${esc(SITE.title)}" href="${up}feed.xml">
</head>
<body>
<header class="site-header">
  <div class="wrap header-inner">
    <a href="${up}" class="logo">PW</a>
    <nav class="nav">
      <a href="${up}">Writing</a>
      <a href="${esc(SITE.homepage)}">About</a>
      <a href="${up}feed.xml">RSS</a>
    </nav>
  </div>
</header>
<main class="wrap">
${body}
</main>
<footer class="site-footer"><div class="wrap">${esc(SITE.author)} · <a href="${esc(SITE.homepage)}">${esc(SITE.homepage.replace(/^https?:\/\//, ''))}</a></div></footer>
</body>
</html>
`;
};

// ---------------------------------------------------------------------------------------------

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });

const POSTS = path.join(ROOT, 'posts');
const posts = (fs.existsSync(POSTS) ? fs.readdirSync(POSTS) : [])
  .filter(s => fs.existsSync(path.join(ROOT, 'posts', s, 'index.md')))
  .map(parse)
  .filter(p => DRAFTS || !p.draft)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

for (const p of posts) {
  const { html, todos } = render(p);
  const dest = path.join(OUT, 'posts', p.slug);
  fs.cpSync(p.dir, dest, { recursive: true, filter: f => !f.endsWith('index.md') });
  const banner = p.draft ? `<p class="draft-banner">DRAFT${todos ? ` · ${todos} TODO note${todos > 1 ? 's' : ''}` : ''}</p>` : '';
  fs.writeFileSync(path.join(dest, 'index.html'), page({
    title: `${p.title} · ${SITE.title}`,
    description: p.summary,
    depth: 2,
    body: `<article class="post">
${banner}
<h1>${esc(p.title)}</h1>
<p class="post-meta"><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.tags ? ' · ' + esc(p.tags) : ''}</p>
${html}
</article>`
  }));
  console.log(`${p.draft ? 'draft' : 'post '}  ${p.slug}${todos ? `  (${todos} TODO)` : ''}`);
}

const list = posts.map(p => `<li>
  <a href="posts/${p.slug}/"><h2>${esc(p.title)}</h2></a>
  <p class="post-meta"><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.draft ? ' · <span class="draft-tag">draft</span>' : ''}</p>
  <p>${esc(p.summary)}</p>
</li>`).join('\n');

fs.writeFileSync(path.join(OUT, 'index.html'), page({
  title: SITE.title,
  description: SITE.description.replace(/\s+/g, ' '),
  depth: 0,
  body: `<section class="intro"><h1>${esc(SITE.title)}</h1>${SITE.description.split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join('')}</section>
<ul class="post-list">
${list || '<li><p>Nothing published yet.</p></li>'}
</ul>`
}));

const items = posts.filter(p => !p.draft).map(p => `<item>
  <title>${esc(p.title)}</title>
  <link>${SITE.url}/posts/${p.slug}/</link>
  <guid>${SITE.url}/posts/${p.slug}/</guid>
  <pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate>
  <description>${esc(p.summary)}</description>
</item>`).join('\n');
fs.writeFileSync(path.join(OUT, 'feed.xml'), `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel>
<title>${esc(SITE.title)}</title>
<link>${SITE.url}/</link>
<description>${esc(SITE.description.replace(/\s+/g, ' '))}</description>
${items}
</channel></rss>
`);

console.log(`\n${posts.length} post(s) -> dist/`);
