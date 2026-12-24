// Pixel the cat (red scarf) and Static the dog (blue scarf) sit on top of the TV's button panel. Click one to say hi.
// Each sprite is a 16x16 grid: one letter per pixel, '.' is empty. Colors are in `colors`.

const SPRITES = {
  cat: {
    label: 'Pet Pixel the cat',
    says: 'meow!',
    colors: { o: '#1b120c', f: '#7d86a0', s: '#535b75', w: '#f1f3fa', e: '#c4f06a', p: '#ff8da1', r: '#e5191f' },
    body: [
      '.o........o.....',
      '.oo......oo.....',
      '.opo....opo.....',
      '.offooooffo.....',
      'offfsffsfffo....',
      'offeffffeffo....',
      'offffppffffo....',
      '.offfwwfffo.....',
      '.rrrrrrrrrr.....',
      '..rrrrrrrrrr....',
      '.offffffforro...',
      'osfffwwfffsro...',
      'offffwwffffo....',
      'osffffffffso..o.',
      'offffffffffo.ofo',
      'ofwwffffwwfooffo',
    ],
    eyes: [[3, 5], [8, 5]],
  },
  dog: {
    label: 'Pet Static the dog',
    says: 'woof!',
    colors: { o: '#1b120c', f: '#d08c48', d: '#8a5426', w: '#fff3e2', e: '#1b120c', n: '#1b120c', t: '#ff6f86', b: '#2f86d8' },
    body: [
      '.oo......oo.....',
      'odfo....ofdo....',
      'offfoooofffo....',
      'offffffffffo....',
      'offeffffeffo....',
      'offwwnnwwffo....',
      '.ofwwwwwwfo.....',
      '..offttffo......',
      '.bbbbbbbbbb.....',
      '..bbbbbbbb......',
      '.offfbbfffo.....',
      'offfwbbwfffo....',
      'offfwwwwfffo....',
      'offffffffffo....',
      'ofwwffffwwfo....',
      '.oooooooooo.....',
    ],
    eyes: [[3, 4], [8, 4]],
    // two tail frames (4 wide, placed at column 12, row 8) that swap to make it wag
    tail: [
      ['..o.', '.ofo', 'ofo.', 'fo..', 'o...'],
      ['.o..', 'ofo.', 'ofo.', 'fo..', 'o...'],
    ],
  },
};

// Turns rows of letters into SVG rectangles, joining same-color runs into one rect.
function rects(rows, colors, x0 = 0, y0 = 0) {
  let out = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x];
      let w = 1;
      while (row[x + w] === c) w++;
      if (c !== '.') out += `<rect x="${x + x0}" y="${y + y0}" width="${w}" height="1" fill="${colors[c]}"/>`;
      x += w;
    }
  });
  return out;
}

function sprite(s) {
  const lids = s.eyes.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${s.colors.f}"/>`).join('');
  const tail = (s.tail || []).map((frame, i) => `<g class="tail t${i}">${rects(frame, s.colors, 12, 8)}</g>`).join('');
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects(s.body, s.colors)}${tail}<g class="lid">${lids}</g></svg>`;
}

export function mountPets(panel) {
  const wrap = document.createElement('div');
  wrap.className = 'pets';
  for (const [name, s] of Object.entries(SPRITES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `pet ${name}`;
    b.setAttribute('aria-label', s.label);
    b.innerHTML = `${sprite(s)}<span class="pet-say" aria-hidden="true">${s.says}</span>`;
    let timer;
    b.addEventListener('click', () => {
      b.classList.remove('talk');
      void b.offsetWidth; // restart the hop
      b.classList.add('talk');
      clearTimeout(timer);
      timer = setTimeout(() => b.classList.remove('talk'), 1300);
    });
    wrap.append(b);
  }
  panel.append(wrap);
}
