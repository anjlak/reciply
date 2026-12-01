// Saves a thumbnail picture for each of your own saved Instagram posts, for use in Reciply.
// Usage: node reciply-thumbnails.mjs <saved_posts.html> [output folder] [--limit N]
// It goes slowly on purpose and can be stopped and run again: finished pictures are kept.
// Instagram's terms limit automated access, so use it sparingly and only on your own saves.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const flag = args.indexOf("--limit");
const limit = flag >= 0 ? Number(args.splice(flag, 2)[1]) : Infinity;
const [input, folder] = args;
if (!input) {
  console.log('Usage: node reciply-thumbnails.mjs "C:\\path\\to\\saved_posts.html" [folder]');
  process.exit(1);
}
const out = resolve(folder || join(homedir(), "reciply-thumbnails"));
mkdirSync(out, { recursive: true });

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const headers = { "User-Agent": "Mozilla/5.0 (compatible; ReciplyPersonalTool/1.0)" };
const get = (url) => fetch(url, { headers, signal: AbortSignal.timeout(20000) });

async function pictureFor(link) {
  const api = "https://www.instagram.com/api/v1/oembed/?url=";
  const info = await get(api + encodeURIComponent(link));
  if (info.status === 429 || info.status === 403) {
    throw Object.assign(new Error("slow down"), { stop: true });
  }
  if (!info.ok) throw new Error("not available (" + info.status + ")");
  const { thumbnail_url: picture } = await info.json();
  if (!picture) throw new Error("no picture");
  const image = await get(picture);
  if (!image.ok) throw new Error("picture " + image.status);
  return Buffer.from(await image.arrayBuffer());
}

const html = readFileSync(resolve(input), "utf8");
const found = new Map();
const link = /href="https:\/\/(?:www\.)?instagram\.com\/(reels?|p|tv)\/([\w-]+)/g;
for (const [, kind, id] of html.matchAll(link)) {
  const page = kind === "reels" ? "reel" : kind;
  if (!found.has(id)) found.set(id, `https://www.instagram.com/${page}/${id}/`);
}
const todo = [...found];
let saved = 0, kept = 0, failed = 0, row = 0, streak = 0;
console.log(`${todo.length} saved posts. Pictures go to ${out}`);
for (const [id, link] of todo) {
  row += 1;
  if (existsSync(join(out, id + ".jpg"))) { kept += 1; continue; }
  if (saved >= limit) break;
  try {
    writeFileSync(join(out, id + ".jpg"), await pictureFor(link));
    saved += 1; streak = 0;
    console.log(`[${row}/${todo.length}] saved ${id}`);
  } catch (error) {
    failed += 1; streak += 1;
    console.log(`[${row}/${todo.length}] skipped ${id}: ${error.message}`);
    if (error.stop || streak >= 10) {
      console.log("Instagram asked us to slow down, so we stopped. Run the same command again");
      console.log("in an hour or so. Pictures already saved are kept and it carries on.");
      break;
    }
  }
  await sleep(6000);
}
console.log(`Done. ${saved} new, ${kept} already there, ${failed} unavailable. Folder: ${out}`);
