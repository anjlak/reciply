// Wires the page: upload -> parse -> search -> render. Everything stays in the browser.
(function () {
  const $ = (id) => document.getElementById(id);
  let posts = [];
  const IDEAS = ["salmon", "chicken", "eggs", "pasta", "paneer", "chickpeas", "potato"];

  function say(id, text, isError) {
    const node = $(id);
    node.textContent = text;
    node.classList.toggle("error", Boolean(isError));
  }

  function load(list, label) {
    posts = list;
    $("search-area").hidden = false;
    $("results").replaceChildren();
    say("status", `Found ${list.length} saved posts${label}. What's in your fridge?`);
    say("count", "");
    $("q").focus();
  }

  function readFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const list = RR.parseSavedPosts(String(reader.result));
      if (!list.length) {
        const msg = "That doesn't look like saved_posts.html. Check the steps and try again.";
        say("status", msg, true);
        return;
      }
      load(list, "");
    };
    reader.onerror = () => say("status", "Couldn't read that file. Please try again.", true);
    reader.readAsText(file);
  }

  function runSearch(query) {
    const found = RR.search(posts, query);
    RR.renderResults($("results"), found);
    if (!found.terms.length) return say("count", "Type an ingredient, like salmon.", true);
    const n = found.results.length;
    const list = found.terms.join(", ");
    say("count", n ? `${n} saved ${n === 1 ? "recipe" : "recipes"} with ${list}`
      : `No saved posts mention ${list}. Try another ingredient.`);
  }

  $("file").addEventListener("change", (e) => readFile(e.target.files[0]));
  $("sample").addEventListener("click", () => load(RR.SAMPLE_POSTS, " (sample data)"));
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch($("q").value);
  });
  for (const word of IDEAS) {
    const chip = RR.el("button", "chip", word);
    chip.type = "button";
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
