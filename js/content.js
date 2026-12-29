// ✏️ Edit this file to make the TV yours. Every text on the site comes from here.
// Links set to '#' show a "coming soon" message until you add a real one.

export const profile = {
  name: 'Tommy Huynh', // shown in the browser tab and search results
  role: 'Software Engineering Student',
  url: 'https://tommyhuynhnet.com',
  description: 'Tommy Huynh is a software engineering student at Kennesaw State University. Projects, blog and resume, on a retro TV you can flip through.',
  brand: 'TOMMY', // printed on the TV frame like a brand logo
  // short intro in the side panel (PC only)
  bio: "I'm Tommy, a software engineering student. This website is built around the idea of a TV, so take your time and explore.",
};

// Channels in button order. `num` is the number you type on the keypad.
export const channels = [
  {
    num: 1,
    id: 'home',
    label: 'Home',
    kicker: 'NOW SHOWING',
    title: 'Hello World',
    intro: "Hi! I'm Tommy, a 4th-year Software Engineering student at Kennesaw State University (KSU), passionate about technology, software development, and artificial intelligence.",
    facts: ['United States', 'Kennesaw State University', 'Open to internships'],
    // The "Right now" box, also shown on About Me. Change these whenever things change, and update the date.
    now: {
      updated: 'December 2026',
      items: [
        { label: 'CURRENT WORK', text: 'Software Engineering student at KSU, looking for an internship' },
        { label: 'PROJECT', text: 'Personal TV website and personal library website' },
        { label: 'READING', text: 'Nothing' },
      ],
    },
  },
  {
    num: 2,
    id: 'projects',
    label: 'Projects',
    title: 'Projects',
    subtitle: 'Things I have built.',
    // `points` and `links` show on the Projects channel only. Add `img: 'img/name.png'` later if you like.
    items: [
      {
        title: 'This TV',
        text: 'My personal website as a retro TV: channels to flip through, a hidden room, and music the browser plays live.',
        tags: ['HTML', 'CSS', 'JavaScript'],
        points: [
          'No frameworks: plain HTML, CSS and JavaScript modules.',
          'The songs are not audio files. The browser plays every note with the Web Audio API.',
          'Works with a keyboard, a mouse or a finger, and calms down for people who turn animations off.',
          'Built with help from Claude, an AI assistant.',
        ],
        links: [
          { label: 'See the code', href: 'https://github.com/TommyHuynh-Feiz/personal-website' },
          { label: 'How it works', goto: 'about' },
        ],
      },
      {
        title: 'Moonlight Library',
        text: 'My book library, online for anyone to browse: what I want, own, am reading and have finished, with ratings and reviews.',
        tags: ['React', 'TypeScript', 'Vite'],
        points: [
          'Started as one HTML file, then rebuilt in React and TypeScript.',
          'Everyone sees the same shelves on any device. Only I can edit them, with a private key.',
          'No database: the books are files on GitHub, saved through its API.',
          'Search, sorting, a section for each genre, my own photos as covers, and a checklist.',
        ],
        links: [
          { label: 'Open the library', href: 'https://tommyhuynh-feiz.github.io/moonlight-library/' },
          { label: 'See the code', href: 'https://github.com/TommyHuynh-Feiz/moonlight-library' },
        ],
      },
    ],
  },
  {
    num: 3,
    id: 'blog',
    label: 'Blog',
    title: 'Blog',
    subtitle: 'What I did and learned each semester.',
    moreNote: 'More semesters are on the way.', // shown while some posts are still unwritten
    // One post per semester, newest first.
    // A post with a `body` (a list of paragraphs) opens as its own page; the others stay hidden until you write them.
    posts: [
      { date: 'SPRING 2027', title: 'New Chapter', href: '#' },
      { date: 'FALL 2026', title: 'Vibe Coding', href: '#' },
      { date: 'SUMMER 2026', title: 'World Cup', href: '#' },
      { date: 'SPRING 2026', title: 'Software Engineering Grind 2', href: '#' },
      { date: 'FALL 2025', title: 'Software Engineering Grind', href: '#' },
      { date: 'SUMMER 2025', title: 'Travel 2', href: '#' },
      { date: 'SPRING 2025', title: 'Best Semester', href: '#' },
      { date: 'FALL 2024', title: 'University CS and the Beginning of the AI Era', href: '#' },
      { date: 'SUMMER 2024', title: 'Unity Game', href: '#' },
      { date: 'SPRING 2024', title: 'Graduation', href: '#' },
      { date: 'FALL 2023', title: 'That One Guy Brought Me Into CS', href: '#' },
      { date: 'SUMMER 2023', title: 'Travel 1', href: '#' },
      { date: 'SPRING 2023', title: 'Big Move', href: '#' },
      {
        date: 'FALL 2022',
        title: 'Beginning of Learning CS',
        body: [
          "In Fall 2022, my first AP class was AP Computer Science Principles. I was in the last year that was taught JavaScript instead of Python, which they teach nowadays. I did so many school projects, and I think it was the first time I got interested in CS. I had always wanted to work in tech but didn't know where to start, so this class is where it all started.",
        ],
      },
    ],
  },
  {
    num: 4,
    id: 'resume',
    label: 'Resume',
    title: 'Resume',
    subtitle: 'Experience, education and skills.',
    // Put your PDF next to index.html and set href to its file name, e.g. '/resume.pdf'. The button shows up after that.
    download: { label: 'Download PDF', href: '#' },
    // Add jobs like: { when: 'Summer 2026', role: 'Software Intern', org: 'Company', points: ['What you did.'] }
    experience: [],
    experienceNote: "Nothing here yet. I'm looking for an internship.", // shown while experience is empty
    education: [
      { when: '2024 – 2027', role: 'Bachelor’s Degree in Software Engineering', org: 'Kennesaw State University', points: [] },
      { when: '2020 – 2024', role: 'High School Diploma', org: 'Paul Duke STEM High School', points: ['Honors Graduate', 'Academic Excellence Student title'] },
    ],
    skills: ['Python', 'Java', 'C', 'C++', 'C#', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'SQL'],
    languages: ['English · Fluent', 'Vietnamese · Fluent'],
  },
  {
    num: 5,
    id: 'me',
    path: 'about-me', // the page address: tommyhuynhnet.com/about-me/
    label: 'About Me',
    title: 'About Me',
    subtitle: 'Who I am, how to reach me and what I use.',
    intro: [
      "Hi! I'm Tommy, a 4th-year Software Engineering student at Kennesaw State University (KSU), passionate about technology, software development, and artificial intelligence.",
    ],
    // `specs` shows as rows (name and value), `items` as small tags.
    tools: [
      {
        label: 'My PC',
        specs: [
          ['CPU', 'AMD Ryzen 7 5800XT'],
          ['Graphics', 'NVIDIA GeForce RTX 3070 Ti, 8 GB'],
          ['Memory', 'Corsair Vengeance LPX 64 GB (4 × 16 GB) DDR4'],
          ['Motherboard', 'Gigabyte B550M K'],
          ['Storage', 'Intel 660p 1 TB SSD<br>WD SN740 512 GB SSD'],
        ],
      },
      {
        label: 'My Laptop',
        specs: [
          ['Model', 'Razer Blade 15 (2022)'],
          ['CPU', 'Intel Core, 12th generation'],
          ['Memory', '32 GB'],
          ['OS', 'Windows 11'],
        ],
      },
      {
        label: 'Accessories',
        specs: [
          ['Monitors', 'Alienware AW2521HF, 240 Hz<br>Gigabyte G25F2, 200 Hz<br>Acer KG251Q, 200 Hz'],
          ['Keyboards', 'Razer Huntsman Mini<br>Razer Ornata Chroma'],
          ['Mouse', 'Logitech G PRO X2 SUPERSTRIKE'],
          ['Microphone', 'Razer Seiren V3 Mini'],
          ['Controller', '8BitDo wireless controller'],
        ],
      },
      {
        label: 'Software',
        specs: [
          ['OS', 'CachyOS (Arch-based Linux)'],
          ['Desktop', 'KDE Plasma 6 on Wayland'],
          ['Terminal', 'kitty, Alacritty, Konsole'],
          ['Shell', 'fish, Zsh, Bash'],
          ['Editors', 'Visual Studio Code, Vim, Kate'],
          ['Languages', 'Python, Node.js, Java (OpenJDK), GCC, Clang'],
          ['Build tools', 'CMake, Ninja, Make, npm, pnpm'],
          ['Dev tools', 'Git, GitHub CLI, Docker, SQLite, Claude Code'],
          ['Virtual machines', 'QEMU, virt-manager'],
          ['Networking', 'OpenSSH, Nmap, UFW firewall'],
          ['Command line', 'ripgrep, fzf, bat, eza, btop, fastfetch, FFmpeg'],
          ['Packages', 'pacman, paru, Flatpak'],
          ['Other', 'OBS Studio, OpenRGB, Steam'],
        ],
      },
    ],
    contactNote: 'Say hi. I usually reply within a day.',
    // `icon` picks the logo: email, linkedin, github, facebook or instagram
    links: [
      { label: 'EMAIL', icon: 'email', value: 'tommy.huynh2607@gmail.com', href: 'mailto:tommy.huynh2607@gmail.com' },
      { label: 'LINKEDIN', icon: 'linkedin', value: 'linkedin.com/in/tommy-huynh-99957734b', href: 'https://www.linkedin.com/in/tommy-huynh-99957734b' },
      { label: 'GITHUB', icon: 'github', value: 'github.com/TommyHuynh-Feiz', href: 'https://github.com/TommyHuynh-Feiz' },
      { label: 'FACEBOOK', icon: 'facebook', value: 'facebook.com/tommy.ngo.710', href: 'https://www.facebook.com/tommy.ngo.710' },
      { label: 'INSTAGRAM', icon: 'instagram', value: 'instagram.com/feiz.tom.h', href: 'https://www.instagram.com/feiz.tom.h/' },
    ],
  },
  {
    num: 6,
    id: 'about',
    path: 'about-site',
    type: 'about',
    label: 'About Site',
    title: 'About This Site',
    subtitle: 'How and why this TV exists.',
    why: [
      "I had wanted to start my personal website since 2025, but I didn't have an idea for it until early December 2026. I wanted the website to have everything work-related about me, but also to be my own little playground on the internet. The idea of a TV came from my favorite game, Persona 4 Golden, and the color theme is based on Persona 5 Royal.",
    ],
    how: [
      'Every button is a channel. You can also type a channel number on your keyboard.',
      'Click Pixel the cat for dark mode, or Static the dog for light mode.',
      'The ♪ button turns the music on or off. The music is made live by the page itself, not a recording.',
      "Not every channel has a button. One of them is a game (hint: the same digit twice), and one only opens if you know me well enough.",
    ],
    builtWith: [
      'Plain HTML, CSS and JavaScript, no frameworks',
      'Music made live in the browser with the Web Audio API',
      'Hosted on GitHub Pages, domain from Porkbun',
      'Built with help from Claude, an AI assistant',
    ],
    credits: [
      'Fonts: Barlow Condensed and IBM Plex Sans, from Google Fonts',
      'Colors inspired by Persona 5 Royal',
      'Home page idea inspired by <a href="https://mistakemp4.neocities.org/" target="_blank" rel="noopener">mistakemp4</a>',
      'Side panel layout inspired by <a href="https://www.taniarascia.com/" target="_blank" rel="noopener">Tania Rascia</a>',
      'Album, game and movie pictures belong to their owners',
    ],
    // Newest first
    updates: [
      { date: 'DEC 25, 2026', text: 'Light mode. Click the dog to turn it on, and the cat to go back to dark.' },
      { date: 'DEC 24, 2026', text: 'Real projects, a page address for every channel, and a game on a hidden channel.' },
      { date: 'DEC 24, 2026', text: 'Smoother fonts, and two new pets on the TV: Pixel the cat and Static the dog.' },
      { date: 'DEC 24, 2026', text: 'New layout: channel buttons on the side, and an About Me channel.' },
      { date: 'DEC 20, 2026', text: 'New song, Midnight Signal: acid jazz in the spirit of Persona 5. Pixel cat and dog moved in.' },
      { date: 'DEC 20, 2026', text: 'New dashboard Home and this About Site channel.' },
      { date: 'DEC 20, 2026', text: 'Went live at tommyhuynhnet.com.' },
      { date: 'DEC 19, 2026', text: 'Built the TV: channels, blog, resume and a hidden channel.' },
    ],
  },
];

// Channels without a button. Type the number to find them.
export const hiddenChannels = [
  {
    num: 88,
    id: 'signal',
    type: 'game',
    label: 'Signal Chase',
    title: 'Signal Chase',
    subtitle: 'The antenna fell off. Help Pixel catch the signal before the static takes over.',
  },
];

// Private room for close friends and family.
// The power button (or typing its channel number, 67) leads here. Visitors must answer the birthday question first.
// Heads-up: this keeps casual visitors out, but anyone who opens the page source can read this file,
// birthday included. Don't put anything here you'd mind a stranger seeing.
export const privateRoom = {
  birthday: { month: 7, day: 26 }, // July 26
  gate: {
    num: 67, // type this number to tune in
    label: '???',
    title: '???',
    subtitle: 'Hmmm, what a mysterious channel.',
    question: 'What is my birthday?',
    note: 'Everyone is welcome, as long as you know me well enough.',
  },
  channels: [
    {
      num: 1,
      id: 'private',
      label: 'Home',
      type: 'welcome',
      title: 'Welcome in',
      subtitle: 'Looks like you know me well enough.',
      text: "Hello, it's me, Tommy. This is my lovely corner of the internet, where I put everything I like.",
    },
    // Pictures go in the img folder next to index.html. Until a picture is there, a placeholder shows.
    {
      num: 2,
      id: 'music',
      label: 'Music',
      type: 'artists',
      title: 'Music',
      subtitle: 'My favorite artists and my top 3 songs from each.',
      items: [
        // Order and top 3 songs come from Apple Music Replay 2026 (by plays). Wren Evans: your own picks.
        { name: 'MCK', img: 'img/mck.jpg', songs: ['Xa Xôi (feat. Obito)', 'Baby (feat. marzuz)', 'IDK'] },
        { name: 'Dangrangto', img: 'img/dangrangto.jpg', songs: ['vùng vẫy', 'xương rồng (intro)', 'tốt cho anh'] },
        { name: 'The Weeknd', img: 'img/the-weeknd.jpg', songs: ['Timeless', 'After Hours', 'Heartless'] },
        { name: 'Obito', img: 'img/obito.jpg', songs: ['Đầu Đường Xó Chợ', 'Đánh Đổi', 'CL5 (interlude)'] },
        { name: 'HIEUTHUHAI', img: 'img/hieuthuhai.jpg', songs: ['Vacheron Louie V', 'Người Im Lặng Gặp Người Hay Nói', 'Nước Mắt Cá Sấu'] },
        { name: 'Wren Evans', img: 'img/wren-evans.jpg', songs: ['Nội Bài', 'Từng Quen', 'Mưa Vội Phóng'] },
      ],
    },
    {
      num: 3,
      id: 'games',
      label: 'Games',
      type: 'games',
      title: 'Games',
      subtitle: 'Every game I have and how many hours I put into each.',
      links: [{ label: 'STEAM', icon: 'steam', value: 'Feiz', href: 'https://steamcommunity.com/profiles/76561199156917467' }],
      items: [
        // hours = total playtime from your Steam library on Dec 29, 2026 (League and Valorant aren't on Steam: estimates).
        // Under an hour, write the minutes: 53 / 60 shows as 53 MIN.
        // Games without `hours` go to their own section at the bottom of the page.
        { name: 'League of Legends', img: 'img/league-of-legends.jpg', hours: '1000+' },
        { name: 'Counter-Strike 2', img: 'img/counter-strike-2.jpg', hours: 628.2 },
        { name: 'Valorant', img: 'img/valorant.jpg', hours: '500+' },
        { name: 'F1 25', img: 'img/f1-25.jpg', hours: 112.1 },
        { name: 'Stardew Valley', img: 'img/stardew-valley.jpg', hours: 93.6 },
        { name: 'Persona 3 Reload', img: 'img/persona-3-reload.jpg', hours: 90.3 },
        { name: 'Persona 5 Royal', img: 'img/persona-5-royal.jpg', hours: 88.5 },
        { name: 'Overwatch', img: 'img/overwatch.jpg', hours: 53.9 },
        { name: 'Metaphor: ReFantazio', img: 'img/metaphor-refantazio.jpg', hours: 52 },
        { name: 'F1 24', img: 'img/f1-24.jpg', hours: 51.9 },
        { name: 'Assetto Corsa', img: 'img/assetto-corsa.jpg', hours: 45.9 },
        { name: 'Grand Theft Auto V', img: 'img/grand-theft-auto-v.jpg', hours: 39.1 },
        { name: 'Phoenix Wright: Ace Attorney Trilogy', img: 'img/phoenix-wright-trilogy.jpg', hours: 37.9 },
        { name: 'God of War', img: 'img/god-of-war.jpg', hours: 27.2 },
        { name: 'ALTF4', img: 'img/altf4.jpg', hours: 26.8 },
        { name: 'Deadlock', img: 'img/deadlock.jpg', hours: 17.7 },
        { name: 'American Truck Simulator', img: 'img/american-truck-simulator.jpg', hours: 17.4 },
        { name: 'God of War Ragnarök', img: 'img/god-of-war-ragnarok.jpg', hours: 16.8 },
        { name: 'Grand Theft Auto IV', img: 'img/grand-theft-auto-iv.jpg', hours: 16.8 },
        { name: 'It Takes Two', img: 'img/it-takes-two.jpg', hours: 16.3 },
        { name: 'Split Fiction', img: 'img/split-fiction.jpg', hours: 15 },
        { name: 'Euro Truck Simulator 2', img: 'img/euro-truck-simulator-2.jpg', hours: 13.1 },
        { name: 'Assetto Corsa Competizione', img: 'img/assetto-corsa-competizione.jpg', hours: 9.6 },
        { name: 'Hogwarts Legacy', img: 'img/hogwarts-legacy.jpg', hours: 8.5 },
        { name: 'Elden Ring', img: 'img/elden-ring.jpg', hours: 7.5 },
        { name: 'Red Dead Redemption 2', img: 'img/red-dead-redemption-2.jpg', hours: 6.8 },
        { name: 'Overcooked! 2', img: 'img/overcooked-2.jpg', hours: 5.9 },
        { name: 'Assetto Corsa Rally', img: 'img/assetto-corsa-rally.jpg', hours: 5.9 },
        { name: 'The Witcher 3: Wild Hunt', img: 'img/the-witcher-3.jpg', hours: 4.8 },
        { name: 'Little Nightmares', img: 'img/little-nightmares.jpg', hours: 4.4 },
        { name: 'R.E.P.O.', img: 'img/repo.jpg', hours: 4.3 },
        { name: 'Horizon Zero Dawn', img: 'img/horizon-zero-dawn.jpg', hours: 3.8 },
        { name: 'Aimlabs', img: 'img/aimlabs.jpg', hours: 2.8 },
        { name: 'A Short Hike', img: 'img/a-short-hike.jpg', hours: 2.2 },
        { name: 'Meccha Chameleon', img: 'img/meccha-chameleon.jpg', hours: 2.2 },
        { name: 'Marvel Rivals', img: 'img/marvel-rivals.jpg', hours: 1.3 },
        { name: 'Supermarket Together', img: 'img/supermarket-together.jpg', hours: 1.3 },
        { name: 'BeamNG.drive', img: 'img/beamng-drive.jpg', hours: 1.1 },
        { name: 'Rocket League', img: 'img/rocket-league.jpg', hours: 53 / 60 },
        { name: 'Clair Obscur: Expedition 33', img: 'img/clair-obscur-expedition-33.jpg', hours: 36 / 60 },
        { name: 'Rainbow Six Siege', img: 'img/rainbow-six-siege.jpg', hours: 33 / 60 },
        { name: 'Little Nightmares II', img: 'img/little-nightmares-2.jpg', hours: 32 / 60 },
        { name: 'Hell Let Loose', img: 'img/hell-let-loose.jpg', hours: 30 / 60 },
        { name: 'Stumble Guys', img: 'img/stumble-guys.jpg', hours: 18 / 60 },
        { name: 'The Exit 8', img: 'img/the-exit-8.jpg', hours: 14 / 60 },
        { name: 'Scribble It!', img: 'img/scribble-it.jpg', hours: 10 / 60 },
        { name: 'Geometry Dash', img: 'img/geometry-dash.jpg', hours: 6 / 60 },
        { name: 'Dota 2', img: 'img/dota-2.jpg', hours: 5 / 60 },
        { name: 'Bro Falls: Ultimate Showdown', img: 'img/bro-falls.jpg', hours: 5 / 60 },
        { name: 'Dota Underlords', img: 'img/dota-underlords.jpg', hours: 1 / 60 },

        { name: 'Persona 4 Golden', img: 'img/persona-4-golden.jpg' },
        { name: 'Apex Legends', img: 'img/apex-legends.jpg' },
        { name: 'Grand Theft Auto V Enhanced', img: 'img/grand-theft-auto-v-enhanced.jpg' },
        { name: 'Hitman 2', img: 'img/hitman-2.jpg' },
        { name: 'Lethal Company', img: 'img/lethal-company.jpg' },
        { name: 'Little Nightmares Enhanced Edition', img: 'img/little-nightmares-enhanced.jpg' },
      ],
    },
    {
      num: 4,
      id: 'food',
      label: 'Food',
      type: 'food',
      title: 'Food',
      subtitle: 'My favorite food, rated out of 10.',
      items: [
        { name: 'Pizza', img: 'img/pizza.jpg', emoji: '🍕', rating: 8 },
      ],
    },
    {
      num: 5,
      id: 'movies',
      label: 'Movies',
      type: 'movies',
      title: 'Movies',
      subtitle: 'My favorite movies, rated out of 10.',
      items: [
        { name: 'A Silent Voice', year: 2016, img: 'img/a-silent-voice.jpg', rating: 9 },
      ],
    },
  ],
};

// Background music: one playlist for the main channels, one for the private room.
// Music starts off. Visitors turn it on with the ♪ button on the TV, and the site remembers their choice.
// Overall loudness is VOLUME at the top of js/music.js.
// `builtIn` songs are made live by the browser (see js/songs.js), so there are no audio files.
// To add your own: put an mp3 in a `music` folder and add { title: '...', artist: '...', src: 'music/file.mp3' }.
// Only add music you have the rights to share: a public site that plays other people's songs can be taken down.
export const music = {
  main: [
    { title: 'Midnight Signal', artist: 'Acid Jazz', builtIn: 'midnightSignal' },
    { title: 'Channel One', artist: 'Lounge Jazz', builtIn: 'channelOne' },
  ],
  private: [{ title: 'Welcome Home', artist: 'Noir Jazz', builtIn: 'welcomeHome' }],
};
