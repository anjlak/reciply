// Wires the page: upload -> parse -> search -> tiles. Your file stays in the browser.
(function () {
  const $ = (id) => document.getElementById(id);
  const PAGE = 12;
  const IDEAS = [["\u{1F41F}", "salmon"], ["\u{1F357}", "chicken"], ["\u{1F95A}", "eggs"],
    ["\u{1F35D}", "pasta"], ["\u{1F9C0}", "paneer"], ["\u{1FAD8}", "chickpeas"],
    ["\u{1F954}", "potato"]];
  let posts = [];
  let found = { terms: [], results: [] };
  let shown = 0;

  function say(id, text, isError) {
    $(id).textContent = text;
    $(id).classList.toggle("error", Boolean(isError));
  }

  function load(list, label) {
    posts = list;
    $("search-area").hidden = false;
    $("results").replaceChildren();
    $("more").hidden = true;
    say("status", `Found ${list.length} saved posts${label}. What's in your fridge?`);
    say("count", "");
    $("q").focus();
  }

  function readFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const list = RR.parseSavedPosts(String(reader.result));
      if (list.length) return load(list, "");
      const msg = "That doesn't look like saved_posts.html. Check the steps and try again.";
      say("status", msg, true);
    };
    reader.onerror = () => say("status", "Couldn't read that file. Please try again.", true);
    reader.readAsText(file);
  }

  function showMore(append) {
    const next = found.results.slice(shown, shown + PAGE);
    RR.renderResults($("results"), next, found.terms, append);
    shown += next.length;
    $("more").hidden = shown >= found.results.length;
  }

  function runSearch(query) {
    found = RR.search(posts, query);
    shown = 0;
    showMore(false);
    if (!found.terms.length) return say("count", "Type an ingredient, like salmon.", true);
    const n = found.results.length;
    const list = found.terms.join(", ");
    say("count", n ? `${n} saved ${n === 1 ? "recipe" : "recipes"} with ${list}`
      : `No saved posts mention ${list}. Try another ingredient.`);
  }

  $("file").addEventListener("change", (e) => readFile(e.target.files[0]));
  $("sample").addEventListener("click", () => load(RR.SAMPLE_POSTS, " (sample data)"));
  $("more").addEventListener("click", () => showMore(true));
  $("form").addEventListener("submit", (e) => { e.preventDefault(); runSearch($("q").value); });
  for (const [icon, word] of IDEAS) {
    const chip = RR.el("button", "chip");
    chip.type = "button";
    chip.append(RR.el("span", "ico", icon), document.createTextNode(word));
    chip.addEventListener("click", () => { $("q").value = word; runSearch(word); });
    $("ideas").append(chip);
  }
  const drop = $("drop");
  for (const type of ["dragover", "dragleave", "drop"]) {
    drop.addEventListener(type, (e) => {
      e.preventDefault();
      drop.classList.toggle("over", type === "dragover");
      if (type === "drop") readFile(e.dataTransfer.files[0]);
    });
  }
})();
