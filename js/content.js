// ✏️ Edit this file to make the TV yours. Every text on the site comes from here.
// Links set to '#' show a "coming soon" message until you add a real one.

export const profile = {
  name: 'Tommy',
  role: 'Software Engineering Student',
  brand: 'TOMMY', // printed on the TV frame like a brand logo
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
    facts: ['📍 United States', '🎓 Kennesaw State University', '💼 Open to internships'],
    // The "Right now" box. Change these whenever things change, and update the date.
    now: {
      updated: 'December 2026',
      items: [
        { label: 'JOB', text: 'Software Engineering student at KSU, looking for an internship' },
        { label: 'PROJECT', text: 'This website: a retro TV you can flip through' },
        { label: 'READING', text: 'Description' },
      ],
    },
  },
  {
    num: 2,
    id: 'projects',
    label: 'Projects',
    title: 'Projects',
    subtitle: 'Things I have built.',
    items: [
      { title: 'Project One', text: 'Description', tags: ['React', 'Node'], href: '#' },
      { title: 'Project Two', text: 'Description', tags: ['Python', 'Data'], href: '#' },
      { title: 'Project Three', text: 'Description', tags: ['Design'], href: '#' },
      { title: 'This TV', text: 'Description', tags: ['HTML', 'CSS', 'JS'], href: '#' },
    ],
  },
  {
    num: 3,
    id: 'blog',
    label: 'Blog',
    title: 'Blog',
    subtitle: 'What I did and learned each semester.',
    // One post per semester, newest first.
    // A post with a `body` (a list of paragraphs) opens as its own page; the others say "coming soon" when clicked.
    posts: [
      { date: 'SPRING 2027', title: 'New Chapter', href: '#' },
      { date: 'FALL 2026', title: 'Vibe Coding', href: '#' },
      { date: 'SUMMER 2026', title: 'World Cup', href: '#' },
      { date: 'SPRING 2026', title: 'Software Engineering Grind 2', href: '#' },
      { date: 'FALL 2025', title: 'Software Engineering Grind', href: '#' },
      { date: 'SUMMER 2025', title: 'Travel 2', href: '#' },
      { date: 'SPRING 2025', title: 'Best Semester', href: '#' },
      { date: 'FALL 2024', title: 'University CS and the Beginning of AI Era', href: '#' },
      { date: 'SUMMER 2024', title: 'Unity Game', href: '#' },
      { date: 'SPRING 2024', title: 'Graduation', href: '#' },
      { date: 'FALL 2023', title: 'That One Guy Brought Me Into CS', href: '#' },
      { date: 'SUMMER 2023', title: 'Travel 1', href: '#' },
      { date: 'SPRING 2023', title: 'Big Move', href: '#' },
      {
        date: 'FALL 2022',
        title: 'Beginning of Learning CS',
        body: [
          "Fall 2022, my first AP class was AP Computer Science Principles. I was in the last year where they taught JavaScript instead of Python like nowadays. I did so many school projects, and I think it was the first time I got interested in CS. I always wanted to work in tech but didn't know where to start, so this class is where all things started.",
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
    // Put your PDF next to index.html and set href to its file name, e.g. 'resume.pdf'.
    download: { label: '⬇ Download PDF', href: '#' },
    // Add jobs like: { when: 'Summer 2026', role: 'Software Intern', org: 'Company', points: ['What you did.'] }
    experience: [],
    experienceNote: 'Description: add jobs, internships or research here later.', // shown while experience is empty
    education: [
      { when: '2024 – 2027', role: 'Bachelor’s Degree in Software Engineering', org: 'Kennesaw State University', points: [] },
      { when: '2020 – 2024', role: 'High School Diploma', org: 'Paul Duke STEM High School', points: ['Honors Graduate', 'Academic Excellence Student title'] },
    ],
    skills: ['Python', 'Java', 'C', 'C++', 'C#', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'SQL'],
    languages: ['English · Fluent', 'Vietnamese · Fluent'],
  },
  {
    num: 5,
    id: 'contact',
    label: 'Contact',
    title: 'Contact',
    subtitle: 'Say hi. I usually reply within a day.',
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
    type: 'about',
    label: 'About Site',
    title: 'About This Site',
    subtitle: 'How and why this TV exists.',
    why: [
      'I started this site in December 2026. I wanted one place that works as my resume and also as my own little playground on the internet, so I made it look like an old TV you can flip through.',
    ],
    how: [
      'Every button is a channel. You can also type a channel number on your keyboard.',
      'The ♪ button turns the music on or off. Songs play through Spotify; log in to Spotify in your browser to hear them in full.',
      "Not every channel has a button. If you know me well enough, you might find one.",
    ],
    builtWith: [
      'Plain HTML, CSS and JavaScript, no frameworks',
      'Music from Spotify (embedded player), plus jazz made live with the Web Audio API',
      'Hosted on GitHub Pages, domain from Porkbun',
      'Built with help from Claude, an AI assistant',
    ],
    credits: [
      'Fonts: VT323 and IBM Plex Mono, from Google Fonts',
      'Colors inspired by Persona 5 Royal',
      'Song: Beneath the Mask (instrumental) by ATLUS Sound Team (Persona 5), played through Spotify',
      'Home page idea inspired by <a href="https://mistakemp4.neocities.org/" target="_blank" rel="noopener">mistakemp4</a>',
      'Album, game and movie pictures belong to their owners',
    ],
    // Newest first
    updates: [
      { date: 'DEC 20, 2026', text: 'Music now plays Beneath the Mask (instrumental) from Spotify. Pixel cat and dog moved in.' },
      { date: 'DEC 20, 2026', text: 'New dashboard Home and this About Site channel.' },
      { date: 'DEC 20, 2026', text: 'Went live at tommyhuynhnet.com.' },
      { date: 'DEC 19, 2026', text: 'Built the TV: channels, blog, resume and a hidden channel.' },
    ],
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
    subtitle: 'Hmmm, what a mysterious channel',
    question: 'What is my birthday?',
    note: 'Everyone is welcome as long as you know me well enough',
  },
  channels: [
    {
      num: 1,
      id: 'private',
      label: 'Home',
      type: 'welcome',
      title: 'Welcome in',
      subtitle: 'Looks like you know me well enough.',
      text: "Hello, it's me Tommy, this is my lovely corner on the internet where I put everything I like in it.",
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
      subtitle: 'My favorite games and how many hours I put into each.',
      items: [
        // hours = total playtime from your Steam library (League and Valorant aren't on Steam: estimates)
        { name: 'League of Legends', img: 'img/league-of-legends.jpg', hours: '1000+' },
        { name: 'Counter-Strike 2', img: 'img/counter-strike-2.jpg', hours: 613.4 },
        { name: 'Valorant', img: 'img/valorant.jpg', hours: '500+' },
        { name: 'F1 25', img: 'img/f1-25.jpg', hours: 112.1 },
        { name: 'Stardew Valley', img: 'img/stardew-valley.jpg', hours: 93.6 },
        { name: 'Persona 5 Royal', img: 'img/persona-5-royal.jpg', hours: 73.9 },
        { name: 'Persona 3 Reload', img: 'img/persona-3-reload.jpg', hours: 72.4 },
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

// Background music: one playlist for the main channels, one for the Dark Hour.
// Music starts muted. Visitors turn it on with the ♪ button on the TV, and the site remembers their choice.
// (Overall loudness is VOLUME at the top of js/music.js.)
// Tracks without `src` are built-in tunes the browser plays live (no files needed).
// To add your own: put an mp3 in a `music` folder and add { title: '...', artist: '...', src: 'music/file.mp3' }.
// Only add music you have the rights to share: a public site that plays other people's songs can be taken down.
export const music = {
  // `spotify` songs play through Spotify's player (visitors logged in to Spotify hear the full song).
  main: [
    { title: 'Beneath the Mask', artist: 'Instrumental · ATLUS Sound Team', spotify: 'spotify:track:2Il4l22OHAP17Xvts61GHq' },
    { title: 'Channel One', artist: 'Jazz', builtIn: 'main' },
  ],
  darkHour: [{ title: 'Welcome Home', artist: 'Jazz', builtIn: 'darkHour' }],
};
