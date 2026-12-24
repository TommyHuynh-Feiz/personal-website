# Tommy's TV

My personal website, built as a retro TV. Every page is a channel you can flip through with a button, a keyboard or a finger.

**Live site: [tommyhuynhnet.com](https://tommyhuynhnet.com)**

![A retro TV showing the name Tommy Huynh](og.png)

## What it does

- **Channels:** Home, Projects, Blog, Resume, About Me and About Site. Type a channel number to tune in.
- **Live music:** the songs are not audio files. The browser plays every note with the Web Audio API.
- **Hidden channels:** not every channel has a button. One of them is a small game.
- **Phone friendly:** the button panel slides away while you scroll down and comes back when you scroll up.
- **Accessible:** works with only a keyboard, and turns animations off for people who ask their device for less motion.

## How it is built

Plain HTML, CSS and JavaScript modules. No framework and no packages to install.

| File | What it does |
| --- | --- |
| `js/content.js` | All the text on the site. Start here to change anything. |
| `js/render.js` | Turns that text into the HTML for each channel. |
| `js/main.js` | Changes channels, and handles the address bar, the power button and the keypad. |
| `js/music.js`, `js/songs.js` | The music player and the songs, written as notes. |
| `js/game.js` | Signal Chase, the hidden game. |
| `style.css` | The TV and every page on it. |
| `tools/build.mjs` | Makes the page files, so search engines and link previews can read each channel. |

## Run it on your computer

You need Python 3 for the preview, and Node.js 22.7 or newer for the page builder.

```bash
python3 .claude/serve.py 5174
```

Then open http://localhost:5174.

After adding a blog post or a channel, remake the page files:

```bash
node tools/build.mjs
```

## Credits

- Designed by Tommy Huynh, built with help from Claude, an AI assistant.
- Fonts: Barlow Condensed and IBM Plex Sans, from Google Fonts.
- Album, game and movie pictures belong to their owners.
