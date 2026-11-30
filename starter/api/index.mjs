// Vercel entry: reuses the supplied server's request handler for /api/* and /healthz.
// Static pages are served from public/ (see vercel.json). Events live in function memory only,
// so they are not durable on Vercel.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "../server/app.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = createApp({ root, release: "vercel", environment: "vercel" });

export default server.listeners("request")[0];
