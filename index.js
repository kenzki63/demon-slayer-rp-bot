const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
} = require("@whiskeysockets/baileys");
const { Boom } = require("@hapi/boom");
const P = require("pino");
const qrcode = require("qrcode-terminal");
const { handleCommand } = require("./utils/commandHandler");
const { initFirebase } = require("./utils/firebase");

async function startBot() {
  await initFirebase();

  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: P({ level: "silent" }),
    auth: state,
    browser: ["KimetsuBot", "Chrome", "1.0.0"],
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log("Scan this QR code to connect:");
      qrcode.generate(qr, { small: true });
    }
    if (connection === "close") {
      const shouldReconnect =
        new Boom(lastDisconnect?.error)?.output?.statusCode !==
        DisconnectReason.loggedOut;
      console.log("Connection closed. Reconnecting:", shouldReconnect);
      if (shouldReconnect) startBot();
    } else if (connection === "open") {
      console.log("✅ KimetsuBot connected!");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const from = msg.key.remoteJid;
      const isGroup = from.endsWith("@g.us");
      const sender = isGroup ? msg.key.participant : from;
      const text =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        "";

      if (!text.startsWith(".")) continue;

      const [cmd, ...args] = text.trim().slice(1).split(" ");

      await handleCommand({
        sock,
        msg,
        from,
        sender,
        cmd: cmd.toLowerCase(),
        args,
        isGroup,
      });
    }
  });

  // Group participants update (for admin enforcement)
  sock.ev.on(
    "group-participants.update",
    async ({ id, participants, action }) => {
      if (action === "add") {
        for (const participant of participants) {
          await sock.sendMessage(id, {
            text: `⚔️ Welcome, Slayer!\n\nYou've entered the Kimetsu RP Group.\nUse *.register <CharacterName>* to claim your character and begin your journey.\n\n_"It's possible because I decided it is."_ — Tanjiro Kamado`,
          });
        }
      }
    },
  );
}

startBot();
