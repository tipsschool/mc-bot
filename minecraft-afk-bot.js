/**
 * ============================================
 *   Minecraft AFK Bot for Aternos Servers
 *   Works with Java Edition
 * ============================================
 *
 * SETUP:
 *   1. Install Node.js from https://nodejs.org
 *   2. Open terminal/command prompt in this folder
 *   3. Run: npm install mineflayer
 *   4. Edit HOST below with your Aternos server address
 *   5. Run: node minecraft-afk-bot.js
 */

const mineflayer = require('mineflayer');

// =============================================
// 🔧 CONFIGURATION — Edit these!
// =============================================
const CONFIG = {
  host: 'myfriend-qSa3.aternos.me:41962',  // 👈 Change this to your Aternos address
  port: 25565,                      // Default Minecraft port
  username: 'AFKBot',               // Bot's in-game name (for cracked/offline servers)
  version: '1.20.10',               // Match your server's Minecraft version
  reconnectDelay: 10000,            // Reconnect after 10 seconds if disconnected
  walkInterval: 30000,              // Walk around every 30 seconds
  jumpInterval: 60000,              // Jump every 60 seconds
  chatInterval: 120000,             // Send a chat message every 2 minutes
  chatMessages: [
    'AFK Bot is keeping the server alive!',
    'Server is online and running.',
    'Still here! Server is active.',
  ],
};
// =============================================

let bot;
let walkTimer, jumpTimer, chatTimer;

function createBot() {
  console.log(`[BOT] Connecting to ${CONFIG.host}...`);

  bot = mineflayer.createBot({
    host: CONFIG.host,
    port: CONFIG.port,
    username: CONFIG.username,
    version: CONFIG.version,
    auth: 'offline', // Use 'microsoft' for premium accounts
  });

  // ── On spawn ──────────────────────────────
  bot.once('spawn', () => {
    console.log('[BOT] ✅ Spawned in the server!');
    startTasks();
  });

  // ── On login ─────────────────────────────
  bot.on('login', () => {
    console.log('[BOT] 🔐 Logged in successfully.');
  });

  // ── Chat listener ─────────────────────────
  bot.on('chat', (username, message) => {
    if (username === bot.username) return; // Ignore own messages
    console.log(`[CHAT] ${username}: ${message}`);

    // Respond to commands
    if (message === '!status') {
      bot.chat('✅ Bot is online and active!');
    }
    if (message === '!pos') {
      const pos = bot.entity.position;
      bot.chat(`📍 I'm at X:${Math.floor(pos.x)} Y:${Math.floor(pos.y)} Z:${Math.floor(pos.z)}`);
    }
    if (message === '!health') {
      bot.chat(`❤️ Health: ${Math.floor(bot.health)} | 🍗 Food: ${Math.floor(bot.food)}`);
    }
  });

  // ── On kicked ────────────────────────────
  bot.on('kicked', (reason) => {
    console.log(`[BOT] ⚠️ Kicked: ${reason}`);
    clearTasks();
    reconnect();
  });

  // ── On error ─────────────────────────────
  bot.on('error', (err) => {
    console.log(`[BOT] ❌ Error: ${err.message}`);
    clearTasks();
    reconnect();
  });

  // ── On end ───────────────────────────────
  bot.on('end', () => {
    console.log('[BOT] 🔴 Disconnected.');
    clearTasks();
    reconnect();
  });
}

// ── AFK Tasks ──────────────────────────────
function startTasks() {
  // Walk around randomly
  walkTimer = setInterval(() => {
    try {
      const x = bot.entity.position.x + (Math.random() * 4 - 2);
      const z = bot.entity.position.z + (Math.random() * 4 - 2);
      bot.setControlState('forward', true);
      setTimeout(() => {
        bot.setControlState('forward', false);
        // Randomly turn
        bot.entity.yaw = Math.random() * Math.PI * 2;
      }, 2000);
      console.log('[BOT] 🚶 Walking around...');
    } catch (e) {}
  }, CONFIG.walkInterval);

  // Jump occasionally
  jumpTimer = setInterval(() => {
    try {
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 500);
      console.log('[BOT] 🦘 Jumping...');
    } catch (e) {}
  }, CONFIG.jumpInterval);

  // Send chat messages
  chatTimer = setInterval(() => {
    try {
      const msg = CONFIG.chatMessages[Math.floor(Math.random() * CONFIG.chatMessages.length)];
      bot.chat(msg);
      console.log(`[BOT] 💬 Sent chat: ${msg}`);
    } catch (e) {}
  }, CONFIG.chatInterval);
}

function clearTasks() {
  clearInterval(walkTimer);
  clearInterval(jumpTimer);
  clearInterval(chatTimer);
}

function reconnect() {
  console.log(`[BOT] 🔄 Reconnecting in ${CONFIG.reconnectDelay / 1000}s...`);
  setTimeout(createBot, CONFIG.reconnectDelay);
}

// ── Start the bot ──────────────────────────
createBot();
