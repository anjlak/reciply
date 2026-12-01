// The "Add thumbnails" box on the Import screen: how-to steps and a folder chooser.
(function (root) {
  const el = root.RR.el;
  const COMMAND = 'node reciply-thumbnails.mjs "C:\\path\\to\\saved_posts.html"';
  let status = null;

  function steps() {
    const how = el("details");
    how.append(el("summary", "", "How do I get the thumbnail pictures?"));
    const list = el("ol", "steps");
    const item = (...nodes) => { const li = el("li"); li.append(...nodes); list.append(li); };
    item("Install Node.js from nodejs.org (the LTS version).");
    const link = el("a", "", "Download the helper");
    link.href = "../tools/reciply-thumbnails.mjs";
    link.download = "reciply-thumbnails.mjs";
    item(link, " and save it somewhere handy.");
    item("Open a terminal in that folder and run: ", el("code", "", COMMAND));
    item("Wait. It saves one picture every few seconds to a folder called ",
      el("code", "", "reciply-thumbnails"), " in your home folder. You can stop it and run it",
      " again later.");
    item("Choose that folder below.");
    const shortcut = el("a", "", "reciply-local.mjs");
    shortcut.href = "../tools/reciply-local.mjs";
    shortcut.download = "reciply-local.mjs";
    const quick = el("p", "hint");
    quick.append("Shortcut: save ", shortcut, " in the same folder and run ",
      el("code", "", "node reciply-local.mjs"), ". It opens Reciply with your posts and pictures",
      " already loaded.");
    how.append(list, el("p", "hint", "The helper only fetches pictures for your own saved posts."),
      quick);
    return how;
  }

  function chooser(label, folder) {
    const wrap = el("label", "go alt", label);
    const input = el("input");
    input.type = "file";
    input.multiple = true;
    input.hidden = true;
    input.accept = "image/*";
    if (folder) input.webkitdirectory = true;
    input.addEventListener("change", () => add([...input.files]));
    wrap.append(input);
    return wrap;
  }

  async function add(files) {
    const wanted = new Set(root.RR.getPosts().map((p) => root.RR.code(p.url)).filter(Boolean));
    if (!wanted.size) {
      status.textContent = "Import your saved posts first, then add thumbnails.";
      return;
    }
    status.textContent = "Adding thumbnails...";
    const progress = (done, total) => {
      status.textContent = `Adding thumbnails: ${done} of ${total}`;
    };
    try {
      const n = await root.RR.thumbs.addFiles(files, wanted, progress);
      document.dispatchEvent(new Event("reciply:thumbs"));
      if (!n) status.textContent = "No pictures matched. Choose the folder the helper made.";
    } catch (error) {
      status.textContent = "Couldn't add thumbnails here. Try Chrome or Edge on a computer.";
    }
  }

  function show() {
    const n = root.RR.thumbCount();
    const posts = root.RR.getPosts();
    const matched = posts.filter((p) => root.RR.thumbUrl(root.RR.code(p.url))).length;
    status.textContent = !n ? "" : posts.length
      ? `${matched} of ${posts.length} saved posts have a thumbnail. Remembered on this device.`
      : `${n} thumbnails remembered on this device.`;
  }

  const box = el("div", "thumbs-box");
  status = el("p", "hint");
  status.setAttribute("role", "status");
  const intro = "Instagram's export has no pictures. Make them once with a small helper on " +
    "your computer, then add them here.";
  box.append(el("h3", "", "Add thumbnails (optional)"), el("p", "hint", intro), steps(),
    chooser("Choose thumbnail folder", true), " ", chooser("Choose pictures", false), status);
  document.querySelector("[data-panel=import]").append(box);
  document.addEventListener("reciply:thumbs", show);
  root.RR.thumbs.refresh().then(() => document.dispatchEvent(new Event("reciply:thumbs")));
})(self);
