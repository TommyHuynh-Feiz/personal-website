// Turns the data in content.js into the HTML shown on each channel.
// Text comes from your own content.js, so it may contain HTML.

import { profile, channels } from './content.js';
import { ICON, LOGO } from './icons.js';
import { VOID } from './void.js';

/* ================= helpers ================= */

export const pad = (n) => String(n).padStart(2, '0');
export const LOST = 404; // the "channel" for addresses that don't exist

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

// links to other websites open in a new tab
const ext = (href) => (/^https?:/.test(href || '') ? ' target="_blank" rel="noopener"' : '');

const list = (items, fn) => (items || []).map(fn).join('');
const bullets = (items, cls = 'points') => `<ul class="${cls}">${list(items, (t) => `<li>${t}</li>`)}</ul>`;
const specs = (rows) => `<dl class="specs">${list(rows, ([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`;
const chips = (items) => `<div class="chips">${list(items, (s) => `<span class="chip">${s}</span>`)}</div>`;

// Blog posts: the address of a post comes from its date, e.g. FALL 2022 -> #blog/fall-2022
export const postSlug = (p) => p.slug || String(p.date).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const isWritten = (p) => Boolean(p?.body?.length);
const isReady = (p) => isWritten(p) || Boolean(p.href && p.href !== '#'); // has something to read

// Every public channel has its own address: / is Home, /blog/ is the Blog, /blog/fall-2022/ is a post.
export const pathOf = (ch, post) => (ch.id === 'home' ? '/' : `/${ch.path || ch.id}/${post ? `${post}/` : ''}`);

/** Browser tab title and search description for a page. */
export function pageInfo(ch, postId) {
  const post = postId && ch.posts?.find((p) => postSlug(p) === postId);
  if (post) return { title: `${post.title || post.date} · ${profile.name}`, description: plain(post.body[0]) };
  if (ch.id === 'home') return { title: `${profile.name} · ${profile.role}`, description: profile.description };
  return { title: `${ch.title} · ${profile.name}`, description: `${ch.subtitle} ${profile.description}` };
}
const plain = (html) => {
  const t = String(html).replace(/<[^>]*>/g, '');
  return t.length > 155 ? `${t.slice(0, 152).replace(/\s+\S*$/, '')}…` : t;
};

/* ================= shared pieces ================= */

// kicker, title and subtitle at the top of a page
const head = (ch) => `
  <p class="kicker">CH ${pad(ch.num)} · ${esc(ch.label.toUpperCase())}</p>
  <h1 class="title">${ch.title}</h1>
  ${ch.subtitle ? `<p class="sub">${ch.subtitle}</p>` : ''}`;

// a resume entry (job or school)
const job = (j) => `
  <div class="job">
    <div class="when">${j.when}</div>
    <div>
      <h3>${j.role}</h3>
      <div class="org">${j.org}</div>
      ${j.points?.length ? bullets(j.points, '') : ''}
    </div>
  </div>`;

// picture card: image on top (a placeholder shows until the picture exists), details below
const media = (it, ratio, icon, heading, body) => `
  <div class="card media">
    <div class="media-img" style="--ratio: ${ratio}">
      <span class="ph"><b>${it.emoji || icon}</b><small>ADD PHOTO</small></span>
      ${it.img ? `<img src="${esc(it.img.replace(/^(?!\/|https?:)/, '/'))}" alt="${esc(it.name)}" loading="lazy">` : ''}
    </div>
    <div class="media-body"><h3>${heading}</h3>${body}</div>
  </div>`;

const mediaGrid = (ch, items, card) => `<div class="grid media-grid ${ch.type}">${list(items, card)}</div>`;

const mediaPage = (ch, card) => `
  <div class="page">
    ${head(ch)}
    ${mediaGrid(ch, ch.items, card)}
  </div>`;

// 53 / 60 -> 53 MIN, 13.1 -> 13.1 HRS, '500+' -> 500+ HRS
const playtime = (h) => (h < 1 ? `${Math.round(h * 60)} MIN` : `${h} HRS`);
const gameCard = (g) => media(g, '2 / 3', '🎮', g.name, g.hours ? `<span class="level">${playtime(g.hours)}</span>` : '');

const stars = (n) => {
  const r = Math.max(0, Math.min(10, Math.round(Number(n) || 0)));
  return `
    <div class="rating" role="img" aria-label="Rated ${r} out of 10">
      <span class="stars" aria-hidden="true">${'★'.repeat(r)}<span class="off">${'★'.repeat(10 - r)}</span></span>
      <span class="score" aria-hidden="true">${r}/10</span>
    </div>`;
};

/** The music player: in the side panel on PC, in Home's NOW PLAYING box on phones, and on the private room's home. */
export const player = (cls) => `
  <div class="${cls}" data-player>
    <div class="disc" aria-hidden="true"></div>
    <div class="player-info">
      <p class="np-label">NOW PLAYING</p>
      <p class="np-title" data-title>&nbsp;</p>
      <p class="np-artist" data-artist>&nbsp;</p>
      <div class="np-bar"><span data-progress></span></div>
      <div class="np-time"><span data-elapsed>0:00</span><span data-duration>0:00</span></div>
      <div class="np-controls">
        <button type="button" class="np-btn" data-act="prev" aria-label="Previous song">${ICON.prev}</button>
        <button type="button" class="np-btn np-play" data-act="toggle" data-music-toggle aria-label="Play">${ICON.play}${ICON.pause}</button>
        <button type="button" class="np-btn" data-act="next" aria-label="Next song">${ICON.next}</button>
      </div>
    </div>
  </div>`;

// a row with a label, dotted leader and value (About Me links, the About channel guide)
const guideRow = (tag, attrs, label, value, icon = '') => `
  <${tag} class="guide-row" ${attrs}>
    ${icon}<span class="g-label">${label}</span><span class="g-dots"></span><span class="g-value">${value}</span>
  </${tag}>`;

// rows of links to other websites, with a logo (About Me, Games)
const linkRows = (links) => `
  <div class="guide">${list(links, (l) =>
    guideRow(
      'a',
      `href="${esc(l.href)}"${ext(l.href)}`,
      l.label,
      l.value,
      LOGO[l.icon] ? `<span class="g-icon g-${l.icon}">${LOGO[l.icon]}</span>` : ''
    )
  )}</div>`;

/* ================= Home ================= */

// the RIGHT NOW list, on Home and About Me
const nowList = (now) => `
    <dl class="now">${list(now.items, (n) => `<div><dt>${n.label}</dt><dd>${n.text}</dd></div>`)}</dl>
    <p class="box-foot">Last updated ${now.updated}</p>`;

const nowBox = (now) => `
  <section class="box">
    <h2 class="box-h">RIGHT NOW</h2>
    ${nowList(now)}
  </section>`;

// phones and small windows only: on PC the player is in the side panel
const musicBox = () => `
  <section class="box music-box">
    <h2 class="box-h">NOW PLAYING</h2>
    ${player('player mini')}
    <p class="box-foot">Music starts off. Press ▶ or the ♪ button to turn it on.</p>
  </section>`;

// a section title with a small button next to it
const secHead = (title, goto, label) => `
  <div class="sec-head">
    <h2>${title}</h2>
    ${goto ? `<button class="sec-link" type="button" data-goto="${goto}">${label}</button>` : ''}
  </div>`;

const channel = (id) => channels.find((c) => c.id === id);

/* ================= pages, by channel type ================= */

const pages = {
  home: (ch) => {
    const blog = channel('blog');
    const projects = channel('projects').items;
    return `
    <div class="page home">
      <p class="kicker">${ch.kicker}</p>
      <h1 class="title big">${ch.title}</h1>
      <p class="lead">${ch.intro}</p>
      <ul class="facts">${list(ch.facts, (f) => `<li>${f}</li>`)}</ul>
      <div class="actions">
        <button class="btn" type="button" data-goto="resume">▶ Watch my resume</button>
        <button class="btn ghost" type="button" data-goto="projects">See projects</button>
      </div>
      ${musicBox()}
      ${ch.now ? nowBox(ch.now) : ''}
      <section class="sec">
        ${secHead('Latest', 'blog', 'All posts')}
        <div class="posts">${list(blog.posts.filter(isReady).slice(0, 4), (p) => postRow(blog, p))}</div>
      </section>
      ${projects.length ? `
      <section class="sec">
        ${secHead('Projects', 'projects', 'All projects')}
        <div class="grid">${list(projects, (p) => projectCard(p))}</div>
      </section>` : ''}
      <p class="tip">Tip: type a channel number on your keyboard to tune in. Click the cat for dark mode or the dog for light mode.</p>
    </div>`;
  },

  projects: (ch) => `
    <div class="page">
      ${head(ch)}
      <div class="grid">${list(ch.items, (p) => projectCard(p, true))}</div>
    </div>`,

  blog: (ch, postId) => {
    const open = postId && ch.posts.find((p) => isWritten(p) && postSlug(p) === postId);
    if (open) return postPage(ch, open);
    return `
    <div class="page">
      ${head(ch)}
      <div class="posts">${list(ch.posts.filter(isReady), (p) => postRow(ch, p, 'h2'))}</div>
      ${ch.posts.every(isReady) ? '' : `<p class="tip">${ch.moreNote}</p>`}
    </div>`;
  },

  resume: (ch) => `
    <div class="page">
      ${head(ch)}
      <div class="actions">
        ${downloadButton(ch.download)}
        <button class="btn ghost" type="button" data-goto="me">Contact me</button>
      </div>
      <h2 class="section-h">EXPERIENCE</h2>
      ${ch.experience?.length ? list(ch.experience, job) : `<p class="note">${ch.experienceNote || ''}</p>`}
      <h2 class="section-h">EDUCATION</h2>
      ${list(ch.education, job)}
      <h2 class="section-h">SKILLS</h2>
      ${chips(ch.skills)}
      ${ch.languages?.length ? `<h2 class="section-h">LANGUAGES</h2>${chips(ch.languages)}` : ''}
    </div>`,

  me: (ch) => `
    <div class="page me">
      ${head(ch)}
      <h2 class="section-h">INTRODUCTION</h2>
      ${list(ch.intro, (t) => `<p class="lead">${t}</p>`)}
      <h2 class="section-h">CONTACT</h2>
      <p class="note">${ch.contactNote}</p>
      ${linkRows(ch.links)}
      <h2 class="section-h">WHAT I'M DOING NOW</h2>
      ${nowList(channel('home').now)}
      <h2 class="section-h">TOOLS</h2>
      ${list(ch.tools, (t) => `<h3 class="tool-h">${t.label}</h3>${t.specs ? specs(t.specs) : chips(t.items)}`)}
    </div>`,

  about: (ch) => `
    <div class="page about">
      ${head(ch)}
      <h2 class="section-h">CHANNEL GUIDE</h2>
      <div class="guide">${list(channels, (c) =>
        guideRow('a', `href="${pathOf(c)}" data-goto="${c.id}"`, `CH ${pad(c.num)} · ${esc(c.label.toUpperCase())}`, c.subtitle || 'Start here.')
      )}</div>
      <h2 class="section-h">WHEN AND WHY</h2>
      ${list(ch.why, (t) => `<p class="lead">${t}</p>`)}
      <h2 class="section-h">HOW IT WORKS</h2>
      ${bullets(ch.how)}
      <h2 class="section-h">BUILT WITH</h2>
      ${bullets(ch.builtWith)}
      <h2 class="section-h">CREDITS</h2>
      ${bullets(ch.credits)}
      <h2 class="section-h">UPDATES</h2>
      <ul class="log">${list(ch.updates, (u) => `<li><time>${u.date}</time><span>${u.text}</span></li>`)}</ul>
    </div>`,

  // hidden channel: the game itself is js/game.js
  game: (ch) => `
    <div class="page">
      ${head(ch)}
      <div class="game" data-game>
        <canvas class="game-screen" role="img" aria-label="Signal Chase game screen"></canvas>
        <p class="game-hud"></p>
        <div class="game-cover">
          <p class="game-msg" aria-live="polite"></p>
          <button class="btn" type="button" data-play>▶ Play</button>
        </div>
      </div>
      <ul class="points">
        <li><b>Move:</b> arrow keys, A and D, or drag on the screen.</li>
        <li><b>Catch</b> the yellow signal. <b>Dodge</b> the red static. Three hits and the picture is gone.</li>
        <li><b>Catch the ball</b> and Static the dog runs in to clear the screen.</li>
      </ul>
    </div>`,

  // private room
  welcome: (ch) => `
    <div class="page">
      ${head(ch)}
      <p class="lead">${ch.text}</p>
      ${player('player')}
    </div>`,

  artists: (ch) =>
    mediaPage(ch, (a) =>
      media(a, '1', '🎤', a.name, `<p class="media-label">TOP 3 SONGS</p><ol class="songs">${list(a.songs, (s) => `<li>${s}</li>`)}</ol>`)
    ),

  // games without hours sit in their own section at the bottom
  games: (ch) => {
    const played = ch.items.filter((g) => g.hours);
    const rest = ch.items.filter((g) => !g.hours);
    return `
    <div class="page">
      ${head(ch)}
      ${linkRows(ch.links)}
      ${mediaGrid(ch, played, gameCard)}
      ${rest.length ? `<h2 class="section-h">NO PLAYTIME</h2>${mediaGrid(ch, rest, gameCard)}` : ''}
    </div>`;
  },

  food: (ch) => mediaPage(ch, (f) => media(f, '1', '🍽️', f.name, stars(f.rating))),

  movies: (ch) =>
    mediaPage(ch, (m) => media(m, '2 / 3', '🎬', `${m.name}${m.year ? ` <span class="year">(${m.year})</span>` : ''}`, stars(m.rating))),
};

// Home shows the short card; the Projects channel shows the full one with points and links
const projectCard = (p, full = false) => {
  const h = full ? 'h2' : 'h3'; // heading levels must not skip a step
  const body = `
    <${h}>${p.title}</${h}>
    ${p.status ? `<p class="status">${p.status}</p>` : ''}
    <p>${p.text}</p>
    ${full && p.points?.length ? bullets(p.points) : ''}
    ${p.tags?.length ? `<div class="tags">${list(p.tags, (t) => `<span class="tag">${t}</span>`)}</div>` : ''}`;
  if (!full) return `<a class="card" href="${pathOf(channel('projects'))}" data-goto="projects">${body}</a>`;
  return `<article class="card full">${body}
    ${p.links?.length ? `<div class="card-links">${list(p.links, projectLink)}</div>` : ''}
  </article>`;
};
const projectLink = (l) =>
  l.goto
    ? `<a class="sec-link" href="${pathOf(channel(l.goto))}" data-goto="${l.goto}">${l.label}</a>`
    : `<a class="sec-link" href="${esc(l.href)}"${ext(l.href)}>${l.label}</a>`;

// a row in the blog list: posts written here open on their own page, the others link out
const postRow = (ch, p, h = 'h3') => {
  const slug = postSlug(p);
  const link = isWritten(p) ? `href="${pathOf(ch, slug)}" data-goto="${ch.id}" data-open="${slug}"` : `href="${esc(p.href)}"${ext(p.href)}`;
  return `
    <a class="post" ${link}>
      <time>${p.date}</time>
      <div><${h}>${p.title || p.date}</${h}>${p.text ? `<p>${p.text}</p>` : ''}</div>
      <span class="go">▶</span>
    </a>`;
};

const postPage = (ch, p) => `
  <div class="page post-page">
    <button class="back-btn" type="button" data-goto="${ch.id}">◀ All posts</button>
    <p class="kicker">${p.date}</p>
    <h1 class="title">${p.title || p.date}</h1>
    <div class="post-body">${list(p.body, (para) => `<p>${para}</p>`)}</div>
  </div>`;

// shows up once the PDF is set in content.js
const downloadButton = (d) => (d?.href && d.href !== '#' ? `<a class="btn" href="${esc(d.href)}" download>${d.label}</a>` : '');

const noSignal = (num) => `
  <div class="nosig">
    <div class="nosig-box">
      <h1>NO SIGNAL</h1>
      <p>${num === LOST ? 'There is no page at this address.' : `Nothing on CH ${pad(num)}. Try another number.`}</p>
      <a class="btn" href="/" data-goto="home">Back to Home</a>
    </div>
  </div>`;

/* ================= what main.js calls ================= */

/** The page for a channel: { html, backdrop, vhs }. `ch` is null for an empty channel number. */
export function renderChannel(ch, num, postId) {
  if (!ch) return { html: noSignal(num), backdrop: '' };
  const type = ch.type || ch.id;
  const isWelcome = type === 'welcome';
  return {
    html: pages[type](ch, postId),
    backdrop: isWelcome ? '<canvas class="viz" aria-hidden="true"></canvas>' : '',
    vhs: isWelcome,
  };
}

/** Small contact icons for the side panel. */
export const renderSocials = () =>
  list(channel('me').links, (l) => `<a href="${esc(l.href)}"${ext(l.href)} aria-label="${esc(l.label)}" title="${esc(l.value)}">${LOGO[l.icon] || ''}</a>`);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The question screen in front of the private room. */
export function renderGate(g) {
  const months = MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
  const days = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
  return {
    backdrop: VOID,
    vhs: true,
    html: `
    <div class="page gate">
      <p class="kicker">CH ${pad(g.num)} · ${esc(g.label.toUpperCase())}</p>
      <h1 class="title">${g.title}</h1>
      <p class="sub">${g.subtitle}</p>
      <form class="gate-form" data-gate autocomplete="off">
        <p class="gate-q" id="gate-q">${g.question}</p>
        ${g.note ? `<p class="gate-note">${g.note}</p>` : ''}
        <div class="gate-row" role="group" aria-labelledby="gate-q">
          <select name="month" aria-label="Month"><option value="">Month</option>${months}</select>
          <select name="day" aria-label="Day"><option value="">Day</option>${days}</select>
          <button class="btn" type="submit">Enter ▶</button>
        </div>
        <p class="gate-msg" aria-live="polite"></p>
      </form>
      <p class="tip">Press the power button to go back.</p>
    </div>`,
  };
}
