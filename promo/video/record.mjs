// Filme la démo dans Chrome headless via le protocole DevTools (screencast).
// Usage : node record.mjs <largeurCSS> <hauteurCSS> <url> <dossierSortie>
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [W, H, url, out] = [+process.argv[2], +process.argv[3], process.argv[4], process.argv[5]];
const SCALE = +(process.argv[6] || 2), K = +(process.argv[7] || 1), PORT = 9300 + Math.floor(Math.random() * 500);
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const profile = join(tmpdir(), "souk-rec-" + PORT);

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  `--window-size=${W},${H}`, "--hide-scrollbars", "--mute-audio", "--lang=en-US",
  "--no-first-run", "--allow-file-access-from-files", "about:blank",
], { stdio: "ignore" });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (targets.length) break; } catch {}
  await sleep(200);
}
const page = targets.find(t => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));

let id = 0; const pending = new Map(); const frames = [];
ws.addEventListener("message", ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); return; }
  if (m.method === "Page.screencastFrame") {
    const { data, metadata, sessionId } = m.params;
    const file = `f${String(frames.length).padStart(5, "0")}.jpg`;
    writeFileSync(join(out, file), Buffer.from(data, "base64"));
    frames.push({ file, t: metadata.timestamp });
    send("Page.screencastFrameAck", { sessionId });
  }
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: SCALE, mobile: false });
await send("Animation.enable");
await send("Animation.setPlaybackRate", { playbackRate: 1 / K });
await send("Page.navigate", { url });
await sleep(400);
// Captures d'écran à taille fixe (le screencast change de taille quand l'écran de victoire s'ouvre)
const t0 = Date.now(); let n = 0;
while (Date.now() - t0 < 30000 * K) {
  const t = (Date.now() - t0) / 1000 / K;
  const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 90, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  const file = `f${String(frames.length).padStart(5, "0")}.jpg`;
  writeFileSync(join(out, file), Buffer.from(r.data, "base64"));
  frames.push({ file, t });
  if (++n % 10 === 0) {
    const d = await send("Runtime.evaluate", { expression: "window.__done === true", returnByValue: true });
    if (d?.result?.value) break;
  }
}
await sleep(300);
writeFileSync(join(out, "frames.json"), JSON.stringify(frames));
console.log(`${frames.length} images, ${(frames.at(-1).t - frames[0].t).toFixed(1)} s`);
ws.close(); chrome.kill();
await sleep(500); try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
