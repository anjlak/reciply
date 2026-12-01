// When Reciply is opened by reciply-local.mjs, your posts and thumbnails load by themselves.
// On the web the fetch below finds nothing and this does nothing.
(async function () {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let info;
  try {
    const reply = await fetch("../local/index.json");
    if (!reply.ok) return;
    info = await reply.json();
  } catch (error) { return; }

  if (!RR.store.load() && info.posts) {
    const html = await (await fetch("../local/posts.html")).text();
    const transfer = new DataTransfer();
    transfer.items.add(new File([html], "saved_posts.html", { type: "text/html" }));
    const input = document.getElementById("file");
    input.files = transfer.files;
    input.dispatchEvent(new Event("change"));
    for (let i = 0; i < 50 && !RR.getPosts().length; i++) await wait(200);
  }

  await RR.thumbs.refresh();
  const wanted = new Set(RR.getPosts().map((p) => RR.code(p.url)).filter(Boolean));
  const missing = info.pictures.filter((n) => wanted.has(RR.codeFromFile(n)) &&
    !RR.thumbUrl(RR.codeFromFile(n)));
  if (!missing.length) return;
  const files = await Promise.all(missing.map(async (name) => {
    const blob = await (await fetch("../local/t/" + encodeURIComponent(name))).blob();
    return new File([blob], name, { type: "image/jpeg" });
  }));
  const count = document.getElementById("count");
  const progress = (done, total) => {
    count.textContent = `Adding your thumbnails: ${done} of ${total}`;
  };
  await RR.thumbs.addFiles(files, wanted, progress);
  document.dispatchEvent(new Event("reciply:thumbs"));
})();
