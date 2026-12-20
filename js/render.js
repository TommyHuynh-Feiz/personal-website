// Turns the data in content.js into the HTML shown on each channel.
// Text comes from your own content.js, so it may contain HTML.

import { channels } from './content.js';

export const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ext = (href) => (/^https?:/.test(href || '') ? ' target="_blank" rel="noopener"' : '');
const list = (items, fn) => (items || []).map(fn).join('');

const head = (ch) =>
  `<p class="kicker">CH ${pad(ch.num)} · ${esc(ch.label.toUpperCase())}</p>
   <h2 class="title">${ch.title}</h2>
   ${ch.subtitle ? `<p class="sub">${ch.subtitle}</p>` : ''}`;

const job = (j) =>
  `<div class="job">
     <div class="when">${j.when}</div>
     <div>
       <h3>${j.role}</h3>
       <div class="org">${j.org}</div>
       ${j.points?.length ? `<ul>${list(j.points, (p) => `<li>${p}</li>`)}</ul>` : ''}
     </div>
   </div>`;

// Picture card: image on top (a placeholder shows until the picture exists), details below.
const media = (it, ratio, icon, heading, body) => `
  <div class="card media">
    <div class="media-img" style="--ratio: ${ratio}">
      <span class="ph"><b>${it.emoji || icon}</b><small>ADD PHOTO</small></span>
      ${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy">` : ''}
    </div>
    <div class="media-body"><h3>${heading}</h3>${body}</div>
  </div>`;

const stars = (n) => {
  const r = Math.max(0, Math.min(10, Math.round(Number(n) || 0)));
  return `<div class="rating" role="img" aria-label="Rated ${r} out of 10">
    <span class="stars" aria-hidden="true">${'★'.repeat(r)}<span class="off">${'★'.repeat(10 - r)}</span></span>
    <span class="score" aria-hidden="true">${r}/10</span>
  </div>`;
};

const mediaPage = (ch, card) => `
  <div class="page">
    ${head(ch)}
    <div class="grid media-grid">${list(ch.items, card)}</div>
  </div>`;

const ICON = {
  prev: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
  play: '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
};

// Platform logos for the Contact page (white marks on brand-colored badges).
const LOGO = {
  email:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4.5" y="9" width="3.2" height="10.5"/><circle cx="6.1" cy="5.8" r="1.9"/><path d="M10 9h3.1v1.5c.6-1.1 1.9-1.8 3.5-1.8 2.8 0 3.9 1.8 3.9 4.6v6.2h-3.2v-5.6c0-1.4-.4-2.4-1.7-2.4-1.4 0-2.2 1-2.2 2.4v5.6H10z"/></svg>',
  github:
    '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
  facebook:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 22v-8.1h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.5 1.6-1.5h1.7V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.8v3.2h2.7V22z"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/></svg>',
};

// Blog posts: the address of a post comes from its date, e.g. FALL 2022 -> #blog/fall-2022
export const postSlug = (p) => p.slug || String(p.date).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const postPage = (ch, p) => `
  <div class="page post-page">
    <button class="back-btn" type="button" data-goto="${ch.id}">◀ All posts</button>
    <p class="kicker">${p.date}</p>
    <h2 class="title">${p.title || p.date}</h2>
    <div class="post-body">${list(p.body, (para) => `<p>${para}</p>`)}</div>
  </div>`;

// The music player card (Dark Hour home and the NOW PLAYING box on Home)
const PLAYER = (cls) => `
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

const pages = {
  artists: (ch) =>
    mediaPage(ch, (a) =>
      media(a, '1', '🎤', a.name, `<p class="media-label">TOP 3 SONGS</p><ol class="songs">${list(a.songs, (s) => `<li>${s}</li>`)}</ol>`)
    ),

  games: (ch) => mediaPage(ch, (g) => media(g, '2 / 3', '🎮', g.name, `<span class="level">${g.hours} HRS</span>`)),

  food: (ch) => mediaPage(ch, (f) => media(f, '1', '🍽️', f.name, stars(f.rating))),

  movies: (ch) =>
    mediaPage(ch, (m) =>
      media(m, '2 / 3', '🎬', `${m.name}${m.year ? ` <span class="year">(${m.year})</span>` : ''}`, stars(m.rating))
    ),

  home: (ch) => {
    const blog = channels.find((c) => c.id === 'blog');
    const latest = blog?.posts.find((p) => p.body?.length);
    const contact = channels.find((c) => c.id === 'contact');
    const links = (ch.findMe || []).map((icon) => contact?.links.find((l) => l.icon === icon)).filter(Boolean);
    return `
    <div class="page home">
      <section class="hero">
        <p class="kicker">${ch.kicker}</p>
        <h1 class="title big">${ch.title}</h1>
        <p class="lead">${ch.intro}</p>
        <ul class="facts">${list(ch.facts, (f) => `<li>${f}</li>`)}</ul>
        <div class="actions">
          <button class="btn" type="button" data-goto="resume">▶ Watch my resume</button>
          <button class="btn ghost" type="button" data-goto="projects">See projects</button>
        </div>
      </section>
      <div class="dash">
        ${ch.now ? `<section class="box">
          <h2 class="box-h">RIGHT NOW</h2>
          <dl class="now">${list(ch.now.items, (n) => `<div><dt>${n.label}</dt><dd>${n.text}</dd></div>`)}</dl>
          <p class="box-foot">Last updated ${ch.now.updated}</p>
        </section>` : ''}
        ${latest ? `<section class="box">
          <h2 class="box-h">LATEST POST</h2>
          <a class="latest" href="#blog/${postSlug(latest)}" data-goto="blog" data-open="${postSlug(latest)}">
            <time>${latest.date}</time>
            <h3>${latest.title || latest.date}</h3>
            <span class="more">Read it ▶</span>
          </a>
          <button class="box-link" type="button" data-goto="blog">All posts ▶</button>
        </section>` : ''}
        <section class="box">
          <h2 class="box-h">NOW PLAYING</h2>
          ${PLAYER('player mini')}
          <p class="box-foot">Music starts off. Press ▶ or the ♪ button to turn it on.</p>
        </section>
        ${links.length ? `<section class="box">
          <h2 class="box-h">FIND ME</h2>
          <div class="find">${list(
            links,
            (l) => `<a class="find-row" href="${esc(l.href)}"${ext(l.href)}><span class="g-icon g-${l.icon}">${LOGO[l.icon]}</span><span>${l.value}</span></a>`
          )}</div>
          <button class="box-link" type="button" data-goto="contact">All contacts ▶</button>
        </section>` : ''}
      </div>
      <p class="tip">Tip: type a channel number on your keyboard to tune in</p>
    </div>`;
  },

  about: (ch) => `
    <div class="page about">
      ${head(ch)}
      <h3 class="section-h">CHANNEL GUIDE</h3>
      <div class="guide">${list(
        channels,
        (c) => `<button class="guide-row" type="button" data-goto="${c.id}">
          <span class="g-label">CH ${pad(c.num)} · ${esc(c.label.toUpperCase())}</span><span class="g-dots"></span><span class="g-value">${c.subtitle || 'Start here.'}</span>
        </button>`
      )}</div>
      <h3 class="section-h">WHEN AND WHY</h3>
      ${list(ch.why, (t) => `<p class="lead">${t}</p>`)}
      <h3 class="section-h">HOW IT WORKS</h3>
      <ul class="points">${list(ch.how, (t) => `<li>${t}</li>`)}</ul>
      <h3 class="section-h">BUILT WITH</h3>
      <ul class="points">${list(ch.builtWith, (t) => `<li>${t}</li>`)}</ul>
      <h3 class="section-h">CREDITS</h3>
      <ul class="points">${list(ch.credits, (t) => `<li>${t}</li>`)}</ul>
      <h3 class="section-h">UPDATES</h3>
      <ul class="log">${list(ch.updates, (u) => `<li><time>${u.date}</time><span>${u.text}</span></li>`)}</ul>
    </div>`,

  projects: (ch) => `
    <div class="page">
      ${head(ch)}
      <div class="grid">${list(
        ch.items,
        (p) => `<a class="card" href="${esc(p.href || '#')}"${ext(p.href)}>
          <h3>${p.title}</h3><p>${p.text}</p>
          ${p.tags?.length ? `<div class="tags">${list(p.tags, (t) => `<span class="tag">${t}</span>`)}</div>` : ''}
        </a>`
      )}</div>
    </div>`,

  blog: (ch, profile, postId) => {
    const open = postId && ch.posts.find((p) => p.body?.length && postSlug(p) === postId);
    if (open) return postPage(ch, open);
    return `
    <div class="page">
      ${head(ch)}
      <div class="posts">${list(ch.posts, (p) =>
        p.body?.length
          ? `<a class="post written" href="#${ch.id}/${postSlug(p)}" data-post="${postSlug(p)}">
          <time>${p.date}</time>
          <div><h3>${p.title || p.date}</h3></div>
          <span class="go">▶</span>
        </a>`
          : `<a class="post" href="${esc(p.href || '#')}"${ext(p.href)}>
          <time>${p.date}</time>
          <div>${p.title ? `<h3>${p.title}</h3>` : ''}${p.text ? `<p>${p.text}</p>` : ''}</div>
          <span class="go">▶</span>
        </a>`
      )}</div>
    </div>`;
  },

  resume: (ch) => {
    const d = ch.download;
    const download = !d
      ? ''
      : d.href && d.href !== '#'
        ? `<a class="btn" href="${esc(d.href)}" download>${d.label}</a>`
        : `<button class="btn" type="button" data-placeholder="pdf">${d.label}</button>`;
    return `
    <div class="page">
      ${head(ch)}
      <div class="actions">${download}<button class="btn ghost" type="button" data-goto="contact">Contact me</button></div>
      <h3 class="section-h">EXPERIENCE</h3>
      ${ch.experience?.length ? list(ch.experience, job) : `<p class="note">${ch.experienceNote || ''}</p>`}
      <h3 class="section-h">EDUCATION</h3>
      ${list(ch.education, job)}
      <h3 class="section-h">SKILLS</h3>
      <div class="chips">${list(ch.skills, (s) => `<span class="chip">${s}</span>`)}</div>
      ${ch.languages?.length ? `<h3 class="section-h">LANGUAGES</h3>
      <div class="chips">${list(ch.languages, (s) => `<span class="chip">${s}</span>`)}</div>` : ''}
    </div>`;
  },

  cards: (ch) => `
    <div class="page">
      ${head(ch)}
      <div class="grid">${list(
        ch.cards,
        (c) => `<div class="card"><span class="emoji">${c.emoji}</span><h3>${c.title}</h3><p>${c.text}</p></div>`
      )}</div>
    </div>`,

  contact: (ch) => `
    <div class="page">
      ${head(ch)}
      <div class="guide">${list(
        ch.links,
        (l) => `<a class="guide-row" href="${esc(l.href)}"${ext(l.href)}>
          ${LOGO[l.icon] ? `<span class="g-icon g-${l.icon}">${LOGO[l.icon]}</span>` : ''}<span class="g-label">${l.label}</span><span class="g-dots"></span><span class="g-value">${l.value}</span>
        </a>`
      )}</div>
    </div>`,

  welcome: (ch) => `
    <div class="page">
      ${head(ch)}
      <p class="lead">${ch.text}</p>
      ${PLAYER('player')}
    </div>`,
};

// CH 67 background: a dark void with drifting fog, floating daggers and eyes that blink in the dark.
const DAGGER = `<svg width="0" height="0" style="position:absolute"><defs>
  <linearGradient id="blade" x1="0" x2="1"><stop offset="0" stop-color="#2a2526"/><stop offset=".5" stop-color="#6b6163"/><stop offset="1" stop-color="#1c1819"/></linearGradient>
  <symbol id="dagger" viewBox="0 0 20 80">
    <path d="M10 79 L6.4 31 L13.6 31 Z" fill="url(#blade)" stroke="#ff4a1c" stroke-opacity=".55" stroke-width=".7"/>
    <rect x="1.5" y="27.5" width="17" height="4" rx="1.2" fill="#3a1416" stroke="#ff4a1c" stroke-opacity=".5" stroke-width=".6"/>
    <rect x="8.4" y="11" width="3.2" height="16.5" fill="#1d1213"/>
    <circle cx="10" cy="7.5" r="3.6" fill="#7a0a10" stroke="#ff6a2a" stroke-opacity=".6" stroke-width=".6"/>
  </symbol></defs></svg>`;
const DAGGERS = [
  { x: 64, y: 22, s: 0.9, r: 168, t: 9, d: 0 },
  { x: 86, y: 58, s: 1.15, r: 196, t: 11, d: -4 },
  { x: 71, y: 78, s: 0.7, r: 150, t: 8, d: -2 },
];
const EYES = [
  { x: 74, y: 40, s: 1.1, t: 11, d: 0 },
  { x: 90, y: 28, s: 0.7, t: 13, d: -5 },
  { x: 60, y: 63, s: 0.85, t: 9, d: -3 },
  { x: 88, y: 80, s: 0.6, t: 15, d: -9 },
];
const VOID =
  DAGGER +
  '<div class="void"><div class="fog f1"></div><div class="fog f2"></div>' +
  DAGGERS.map(
    (k) => `<svg class="dagger" style="left:${k.x}%;top:${k.y}%;--s:${k.s};--r:${k.r}deg;--t:${k.t}s;--d:${k.d}s"><use href="#dagger"/></svg>`
  ).join('') +
  EYES.map((e) => `<div class="eyes" style="left:${e.x}%;top:${e.y}%;--s:${e.s};--t:${e.t}s;--d:${e.d}s"><i></i><i></i></div>`).join('') +
  '</div><div class="void-shade"></div>';
const VIZ = '<canvas class="viz" aria-hidden="true"></canvas>';

const noSignal = (num) =>
  `<div class="nosig"><div class="nosig-box">NO SIGNAL<small>Nothing on CH ${pad(num)}. Try another number.</small></div></div>`;

/** Returns the page HTML and an optional background for a channel number. */
export function renderChannel(ch, num, profile, postId) {
  if (!ch) return { html: noSignal(num), backdrop: '' };
  const type = ch.type || ch.id;
  return { html: pages[type](ch, profile, postId), backdrop: type === 'welcome' ? VIZ : '', vhs: type === 'welcome' };
}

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
      <h2 class="title">${g.title}</h2>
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
