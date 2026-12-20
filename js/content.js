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
      {
        date: 'SUMMER 2023',
        title: 'Travel 1',
        body: [
          'Summer 2023, I was 16 years old and wanted to go back to my hometown in Vietnam to see my grandparents. My mom was busy with work, so I traveled out of the country, BY MYSELF, at 16 years old. Later I realized it was so easy, nothing difficult, and traveling alone was a way different experience from traveling with someone. More freedom and more control, but the feeling of loneliness was hiding somewhere, and I could feel it.',
          "Going back to my hometown was fun. Grandma was always making fun of my “broken” Vietnamese, even though I know it's not, not at all.",
          "One thing I think every computer guy wants to experience once in their life is going to a Net Cafe. OMG, it was amazing. The second you sit down, you're stuck there; you cannot leave. You sit at a computer for the entire day, and someone is always bringing food and drinks right to your table, so you don't need to get up from the chair at all (the chair was very comfy too). One day I sat at the Net Cafe from 9am to 10pm, and the total cost, including food, was under $15. I just love Net Cafes, nothing else.",
          "That's pretty much it for summer, just having a good time.",
        ],
      },
      {
        date: 'SPRING 2023',
        title: 'Big Move',
        body: [
          'While continuing to learn about programming, I met many people at my school who also loved coding, so I joined the coding club. Coding club was very fun. It was the pre-AI era, so we were building fun, stupid things that were very simple but took multiple weeks. Looking back now, those things could be built with AI in like 15–20 minutes.',
          '<strong>AP exam:</strong> it was easy. The AP credit later transferred to my university, so it was worth it.',
        ],
      },
      {
        date: 'FALL 2022',
        title: 'Beginning of Learning CS',
        body: [
          'Fall 2022, I was still a teenager, moving up to 11th grade and into advanced classes like AP and Honors, so I had to meet new people: people who are smart and hardworking.',
          "My first ever AP class was AP Computer Science Principles. I was in the last year where they taught JavaScript instead of Python like nowadays. I did so many projects, and I think it was the first time I got interested in CS. I always wanted to work in tech but didn't know where to start, so that class was super special to me.",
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
  main: [{ title: 'Channel One', artist: 'Jazz', builtIn: 'main' }],
  darkHour: [{ title: 'Welcome Home', artist: 'Jazz', builtIn: 'darkHour' }],
};
