# Twitch Chat TTS

Reads your Twitch chat messages aloud in real time, using your browser's built-in
speech synthesis. Designed to run as an OBS Browser Source so the audio mixes
straight into your stream.

## How it works

- `server.js` connects anonymously to your channel's chat (via `tmi.js`) and
  forwards each message over a WebSocket.
- `overlay.html` is a browser page that connects to that WebSocket and speaks
  incoming messages using the Web Speech API. You add this page as a Browser
  Source in OBS.

No Twitch login or API keys are required to just read public chat.

## Setup

### 1. Install Node.js

Download and install Node.js (LTS version) from https://nodejs.org if you
don't already have it. This gives you `node` and `npm` on the command line.

### 2. Install dependencies

Open a terminal in this folder and run:

```
npm install
```

This downloads the two libraries the server needs: `tmi.js` (Twitch chat) and
`ws` (WebSocket server).

### 3. Set your channel name

Open `server.js` and change this line near the top to your Twitch username
(all lowercase):

```js
const TWITCH_CHANNEL = process.env.TWITCH_CHANNEL || "your_channel_name";
```

### 4. Run the server

```
npm start
```

You should see:

```
Connected to #your_channel_name chat.
TTS overlay running at http://localhost:3000
```

### 5. Add it to OBS

In OBS: Sources → Add → Browser Source → set URL to `http://localhost:3000`,
set width/height (e.g. 800x400 is plenty since it's mostly for audio), and
check "Control audio via OBS" so you can adjust its volume in the mixer.

That's it — chat messages will now be spoken aloud whenever your stream is live
and OBS has that source loaded. You can also just open `http://localhost:3000`
in a regular Chrome tab to test it without OBS.

## Running it with pm2 (recommended for daily streaming use)

Instead of `npm start` in a terminal you have to keep open, pm2 runs the
server as a background process, so you can close every terminal window and
it keeps running.

### 1. Install pm2 (one-time)

```
npm install -g pm2
```

### 2. Set your channel name

Open `ecosystem.config.js` and change `TWITCH_CHANNEL` to your Twitch
username (all lowercase).

### 3. Start it

From this folder:

```
pm2 start ecosystem.config.js
```

That's it — the server is now running in the background. You can close the
terminal window entirely.

### Everyday commands

```
pm2 status              # check if it's running
pm2 logs twitch-tts      # view live logs (chat messages, connection status)
pm2 restart twitch-tts   # restart it (e.g. after editing server.js/overlay.html)
pm2 stop twitch-tts      # stop it
pm2 delete twitch-tts    # remove it from pm2's list entirely
```

### Optional: auto-start when your PC boots

If you want it running automatically every time you turn on your computer
(so you never have to think about it before streaming):

```
pm2 save
pm2-startup install
```

Note: `pm2 startup` (the built-in command) is Linux/Mac-oriented. On Windows,
install the `pm2-windows-startup` package instead:

```
npm install -g pm2-windows-startup
pm2-startup install
```

## Notes / next steps

- Voice quality uses your OS/browser's built-in voices (Chrome recommended).
  For more natural voices later, this can be swapped for a cloud TTS API
  (ElevenLabs, Google Cloud TTS, Amazon Polly).
- No filtering is applied yet — every chat message gets read aloud. If you
  want to skip bot commands, require a `!tts` prefix, or block certain words,
  that logic can be added in `server.js`'s `message` event handler.
- The server must be running whenever you want TTS active during a stream.
