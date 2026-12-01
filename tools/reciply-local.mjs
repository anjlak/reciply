// Opens Reciply on your own computer with your saved posts and thumbnails already loaded.
// Usage: node reciply-local.mjs [saved_posts.html] [thumbnail folder] [--port N] [--no-open]
// It only answers requests from this computer, and nothing is sent anywhere.
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { extname, join, normalize, resolve, sep } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const noOpen = args.includes("--no-open");
const flag = args.indexOf("--port");
const port = flag >= 0 ? Number(args.splice(flag, 2)[1]) : 5173;
const [givenPosts, givenThumbs] = args.filter((a) => !a.startsWith("--"));
const postsFile = resolve(givenPosts ||
  join(homedir(), "reciply-data", "your_instagram_activity", "saved", "saved_posts.html"));
const thumbs = resolve(givenThumbs || join(homedir(), "reciply-thumbnails"));
const here = fileURLToPath(new URL(".", import.meta.url));
const inSite = existsSync(join(here, "..", "app", "index.html"));
const site = resolve(here, inSite ? ".." : "../recipe-ripper");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };
const picture = /^[\w-]+\.jpg$/;

function reply(res, code, type, body) {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

const server = createServer((req, res) => {
  const host = (req.headers.host || "").replace(/:\d+$/, "");
  if (host !== "127.0.0.1" && host !== "localhost") return reply(res, 403, "text/plain", "No");
  let path = "";
  try { path = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch (error) { return reply(res, 400, "text/plain", "Bad request"); }
  if (path === "/") {
    res.writeHead(302, { Location: "/app/index.html" });
    return res.end();
  }
  if (path === "/local/index.json") {
    const names = existsSync(thumbs) ? readdirSync(thumbs).filter((f) => picture.test(f)) : [];
    const info = { posts: existsSync(postsFile), pictures: names };
    return reply(res, 200, types[".json"], JSON.stringify(info));
  }
  if (path === "/local/posts.html" && existsSync(postsFile)) {
    return reply(res, 200, types[".html"], readFileSync(postsFile));
  }
  const name = path.slice("/local/t/".length);
  if (path.startsWith("/local/t/") && picture.test(name) && existsSync(join(thumbs, name))) {
    return reply(res, 200, types[".jpg"], readFileSync(join(thumbs, name)));
  }
  const file = normalize(join(site, path));
  const ok = file.startsWith(site + sep) && existsSync(file) && statSync(file).isFile();
  if (!ok || path.startsWith("/local/")) return reply(res, 404, "text/plain", "Not found");
  reply(res, 200, types[extname(file)] || "application/octet-stream", readFileSync(file));
});

server.on("error", (error) => {
  console.log(`Couldn't start on port ${port}: ${error.message}. Try --port 5174.`);
  process.exit(1);
});
server.listen(port, "127.0.0.1", () => {
  const url = `http://localhost:${port}/app/index.html`;
  console.log(`Reciply is running at ${url}\nPress Ctrl+C to stop.`);
  if (noOpen) return;
  const [cmd, ...rest] = process.platform === "win32" ? ["cmd", "/c", "start", "", url]
    : [process.platform === "darwin" ? "open" : "xdg-open", url];
  spawn(cmd, rest, { detached: true, stdio: "ignore" }).unref();
});
