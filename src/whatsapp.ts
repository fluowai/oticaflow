import makeWASocket, { DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, jidNormalizedUser } from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import pino from "pino";
import { Server } from "socket.io";
import fs from "fs";
import path from "path";

const logger = pino({ level: "silent" });

export async function connectToWhatsApp(io: Server, tenantId: string) {
  const authPath = path.join(process.cwd(), "auth", tenantId);
  if (!fs.existsSync(authPath)) {
    fs.mkdirSync(authPath, { recursive: true });
  }

  const { state, saveCreds } = await useMultiFileAuthState(authPath);
  const { version, isLatest } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    browser: ["ÓticaFlow", "Chrome", "1.0.0"],
  });

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      io.emit(`whatsapp:qr:${tenantId}`, qr);
    }

    if (connection === "close") {
      const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("connection closed due to ", lastDisconnect?.error, ", reconnecting ", shouldReconnect);
      if (shouldReconnect) {
        connectToWhatsApp(io, tenantId);
      }
    } else if (connection === "open") {
      console.log("opened connection");
      io.emit(`whatsapp:status:${tenantId}`, "connected");
    }
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("messages.upsert", async (m) => {
    if (m.type === "notify") {
      for (const msg of m.messages) {
        if (!msg.key.fromMe && msg.message) {
          const from = msg.key.remoteJid;
          const pushName = msg.pushName || "Cliente";
          const text = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
          
          io.emit(`whatsapp:message:${tenantId}`, {
            from,
            pushName,
            text,
            timestamp: msg.messageTimestamp,
          });
        }
      }
    }
  });

  return sock;
}
