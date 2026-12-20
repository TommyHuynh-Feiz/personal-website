// Songs from Spotify play through Spotify's own embedded player. Its iFrame API lets the ♪ button
// play and pause it. Spotify's player has to stay visible while it plays, so it sits in a small
// picture-in-picture window in the corner of the TV. Nothing loads from Spotify until someone turns the music on.

const API = 'https://open.spotify.com/embed/iframe-api/v1';
let api = null; // promise of Spotify's IFrameAPI
let ctrl = null; // promise of the one embed controller
let loadedUri = '';
let info = { paused: true, position: 0, duration: 0 };
let onUpdate = () => {};

function loadApi() {
  api ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement('script');
    s.src = API;
    s.async = true;
    s.onerror = reject;
    document.head.append(s);
  });
  return api;
}

function controller(uri) {
  ctrl ??= loadApi().then(
    (IFrameAPI) =>
      new Promise((resolve) => {
        const el = document.createElement('div');
        document.getElementById('pip-frame').append(el);
        IFrameAPI.createController(el, { uri, width: '100%', height: 80 }, (c) => {
          loadedUri = uri;
          c.addListener('playback_update', (e) => {
            const d = e.data;
            info = { paused: d.isPaused, position: d.position / 1000, duration: d.duration / 1000 };
            onUpdate(info);
          });
          c.addListener('ready', () => resolve(c));
        });
      })
  );
  return ctrl;
}

const showPip = (on) => document.getElementById('tv')?.classList.toggle('pip-on', on);

/** Plays a Spotify track. Returns the same kind of player object music.js uses for its other tracks. */
export function playSpotify(track, { onEnd, onChange }) {
  let stopped = false;
  info = { paused: true, position: 0, duration: 0 };
  showPip(true);
  onUpdate = (i) => {
    if (stopped) return;
    onChange?.();
    if (i.paused && i.duration && i.position >= i.duration - 1) onEnd?.();
  };
  controller(track.spotify)
    .then((c) => {
      if (stopped) return;
      if (loadedUri !== track.spotify) {
        c.loadUri(track.spotify);
        loadedUri = track.spotify;
      }
      c.play();
    })
    .catch(() => {});
  return {
    stop: () => {
      stopped = true;
      showPip(false);
      ctrl?.then((c) => c.pause());
    },
    paused: () => info.paused,
    resume: () => ctrl?.then((c) => c.resume()),
    position: () => info.position,
    duration: () => info.duration,
  };
}
