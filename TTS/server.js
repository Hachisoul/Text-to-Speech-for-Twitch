// Twitch Chat TTS - backend server
// Connects anonymously to a Twitch channel's chat and broadcasts each
// message to any connected browser page over a WebSocket.

const tmi = require("tmi.js");
const { WebSocketServer } = require("ws");
const http = require("http");
const fs = require("fs");
const path = require("path");

// ---- CONFIG ----
// Set your Twitch channel name here (all lowercase, no # symbol).
const TWITCH_CHANNEL = process.env.TWITCH_CHANNEL || "Your_Channel_Name";
const HTTP_PORT = process.env.PORT || 3000;
// ----------------

// Serve the frontend page (overlay.html) as a plain static file so it can be
// added directly as an OBS Browser Source, e.g. http://localhost:3000
const server = http.createServer((req, res) => {
  const filePath = path.join(__dirname, "overlay.html");
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end("Could not load overlay.html");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });

function broadcast(payload) {
  const message = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

// Anonymous connection - no OAuth token needed to just read public chat.
const client = new tmi.Client({
  channels: [TWITCH_CHANNEL],
});

client.connect().catch((err) => {
  console.error("Failed to connect to Twitch chat:", err.message);
});

client.on("connected", () => {
  console.log(`Connected to #${TWITCH_CHANNEL} chat.`);
});

client.on("message", (channel, tags, message, self) => {
  if (self) return; // ignore messages sent by this bot itself

  const username = tags["display-name"] || tags.username || "Unknown";
  console.log(`${username}: ${message}`);

  broadcast({ username, message });
});

server.listen(HTTP_PORT, () => {
  console.log(`TTS overlay running at http://localhost:${HTTP_PORT}`);
  console.log(`Add that URL as an OBS Browser Source.`);
});
