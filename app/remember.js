// The note on the Import screen that says what is remembered, with a Forget button.
(function (root) {
  let text = null;
  let button = null;
  let note = null;
  let onForget = () => {};

  function build() {
    note = root.RR.el("p", "hint remembered");
    text = root.RR.el("span", "");
    button = root.RR.el("button", "link-btn", "Forget my data");
    button.type = "button";
    button.addEventListener("click", () => {
      root.RR.store.clear();
      root.RR.thumbs.clear().then(() => document.dispatchEvent(new Event("reciply:thumbs")));
      onForget();
      refresh(false);
    });
    note.append(text, " ", button);
    document.getElementById("status").after(note);
  }

  function refresh(failed) {
    if (!note) build();
    const kept = root.RR.store.load();
    note.hidden = !kept && !failed;
    button.hidden = !kept;
    if (kept) {
      const when = new Date(kept.savedAt).toLocaleDateString("en-GB",
        { day: "numeric", month: "short", year: "numeric" });
      text.textContent = `Remembered on this device only: ${kept.posts.length} posts, ` +
        `added ${when}. Upload a new file to replace them.`;
    } else if (failed) {
      text.textContent = "Couldn't remember your posts here (storage is full or blocked). " +
        "You'll need to upload again next time.";
    }
  }

  root.RR = Object.assign(root.RR || {}, {
    refreshRemembered: refresh,
    onForget: (callback) => { onForget = callback; },
  });
})(self);
