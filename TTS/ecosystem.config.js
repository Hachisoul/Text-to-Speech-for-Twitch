// pm2 process config for Twitch Chat TTS
// Run "pm2 start ecosystem.config.js" from this folder to launch.

module.exports = {
  apps: [
    {
      name: "twitch-tts",
      script: "server.js",
      // Change this to your actual Twitch channel name.
      env: {
        TWITCH_CHANNEL: "hachisoul",
        PORT: 3000,
      },
      // Auto-restart if it ever crashes.
      autorestart: true,
      // Don't restart in a tight loop if something's actually broken.
      max_restarts: 10,
      min_uptime: "10s",
    },
  ],
};
