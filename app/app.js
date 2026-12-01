// Wires the page: upload -> parse -> search -> tiles. Your file stays in the browser.
(function () {
  const $ = (id) => document.getElementById(id);
  let posts = [];
  let timer = 0;

  function say(id, text, isError) {
    $(id).textContent = text;
    $(id).classList.toggle("error", Boolean(isError));
  }

  function clearResults() {
    $("results").replaceChildren();
    say("count", "");
    RR.setActiveChip("");
  }

  function load(list, label, welcome) {
    posts = list;
    $("find-empty").hidden = true;
    $("find-body").hidden = false;
    $("q").value = ""; $("clear").hidden = true;
    clearResults();
    say("status", welcome ? `Welcome back. ${list.length} saved posts loaded from this device.`
      : `Found ${list.length} saved posts${label}.`);
    say("count", `${list.length} saved posts${label} ready. Pick a type or type an ingredient.`);
    RR.showScreen("find");
    if (window.matchMedia("(min-width: 800px)").matches) $("q").focus();
  }

  function readFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const list = RR.parseSavedPosts(String(reader.result));
      if (list.length) {
        const saved = RR.store.save(list);
        load(list, "");
        return RR.refreshRemembered(!saved);
      }
      const msg = "That doesn't look like saved_posts.html. Check the steps and try again.";
      say("status", msg, true);
    };
    reader.onerror = () => say("status", "Couldn't read that file. Please try again.", true);
    reader.readAsText(file);
  }

  function runSearch(query) {
    $("clear").hidden = !query;
    const found = RR.search(posts, query);
    RR.renderResults($("results"), found.results, found.marks, false);
    RR.setActiveChip(query.trim().toLowerCase());
    if (!query.trim()) return clearResults();
    if (!found.terms.length) return say("count", "Type an ingredient or a dish.", true);
    const n = found.results.length;
    const what = query.trim().toLowerCase();
    say("count", n ? `${n} saved ${n === 1 ? "recipe" : "recipes"} for ${what}`
      : `No saved posts match ${what}. Try another word.`);
  }

  function pick(word) {
    $("q").value = word;
    runSearch(word);
    $("count").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  $("file").addEventListener("change", (e) => readFile(e.target.files[0]));
  $("sample").addEventListener("click", () => load(RR.SAMPLE_POSTS, " (sample data)"));
  $("form").addEventListener("submit", (e) => { e.preventDefault(); runSearch($("q").value); });
  $("q").addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => runSearch($("q").value), 250);
  });
  $("clear").addEventListener("click", () => {
    $("q").value = "";
    runSearch("");
    $("q").focus();
  });
  RR.onForget(() => {
    posts = [];
    clearResults();
    $("find-empty").hidden = false;
    $("find-body").hidden = true;
    say("status", "Removed from this device.");
    RR.showScreen("import");
  });
  RR.buildChips($("types"), RR.TYPES, pick);
  RR.buildChips($("ideas"), RR.INGREDIENTS, pick);
  const kept = RR.store.load();
  if (kept) load(kept.posts, "", true);
  RR.refreshRemembered(false);
  const drop = $("drop");
  for (const type of ["dragover", "dragleave", "drop"]) {
    drop.addEventListener(type, (e) => {
      e.preventDefault();
      drop.classList.toggle("over", type === "dragover");
      if (type === "drop") readFile(e.dataTransfer.files[0]);
    });
  }
})();
