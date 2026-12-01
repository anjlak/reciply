// Ingredient search over saved post captions. Plain keyword matching, no AI.
(function (root) {
  const FILLER = (
    "i me my we you have has had got a an the in on at of to for and or with some any " +
    "is are was there it this that what whats which can could do did does make making cook " +
    "cooking using use left over fridge freezer pantry cupboard kitchen saved save recipe " +
    "recipes ive im need want find show please how tonight today dinner lunch about from " +
    "ingredient ingredients"
  ).split(" ");
  const WORD = /[\p{L}\p{N}]+/gu;

  function stem(word) {
    const w = word.toLowerCase();
    if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (w.length > 4 && w.endsWith("oes")) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
    return w;
  }

  function queryTerms(query) {
    const text = String(query).replace(/['’]/g, "");
    const words = (text.match(WORD) || []).map((w) => w.toLowerCase());
    const terms = words.filter((w) => !FILLER.includes(w)).map(stem);
    return [...new Set(terms)];
  }

  const CUES = new RegExp(
    "ingredient|tbsp|tsp|tablespoon|teaspoon|\\bcups?\\b|\\d\\s?(g|ml|oz)\\b|method|" +
      "instructions|directions|preheat|simmer|stir|bake at|minutes", "gi");
  const TEASER = /comment\s+["“‘']?\w+|link in bio|dm me|send you the link|google/i;

  function hasRecipe(caption) {
    const cues = (caption.match(CUES) || []).length;
    return cues >= 2 && !(TEASER.test(caption) && cues < 4);
  }

  const cats = typeof module !== "undefined" ? require("./categories.js") : root.RR;

  function expand(term) {
    const list = cats.groupFor(term) || [term];
    const singles = new Set(list.includes(term) ? [term] : []);
    const phrases = [];
    for (const word of list) {
      if (word.includes(" ")) phrases.push(word);
      else singles.add(stem(word));
    }
    return { singles, phrases };
  }

  function countMatches(group, words, lower) {
    let count = 0;
    for (const single of group.singles) if (words.has(single)) count += 1;
    for (const phrase of group.phrases) if (lower.includes(phrase)) count += 1;
    return count;
  }

  function search(posts, query) {
    const terms = queryTerms(query);
    if (!terms.length) return { terms, marks: [], results: [] };
    const groups = terms.map(expand);
    const marks = [...new Set(groups.flatMap((g) => [...g.singles, ...g.phrases.flatMap(
      (phrase) => phrase.split(" ").map(stem))]))];
    const results = [];
    for (const post of posts) {
      const words = new Set((post.caption.match(WORD) || []).map(stem));
      const lower = post.caption.toLowerCase();
      const counts = groups.map((g) => countMatches(g, words, lower));
      const hits = terms.filter((term, i) => counts[i] > 0);
      if (!hits.length) continue;
      const score = hits.length * 100 + counts.reduce((a, b) => a + b, 0);
      results.push({ post, hits, score, hasRecipe: hasRecipe(post.caption) });
    }
    results.sort((a, b) => b.score - a.score || b.hasRecipe - a.hasRecipe);
    return { terms, marks, results };
  }

  function recent(posts, count) {
    return posts.slice(0, count).map((post) => (
      { post, hits: [], score: 0, hasRecipe: hasRecipe(post.caption) }));
  }

  function highlight(text, terms) {
    const parts = text.match(/[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu) || [];
    return parts.map((part) => ({ text: part, hit: terms.includes(stem(part)) }));
  }

  const api = { search, queryTerms, hasRecipe, highlight, stem, recent };
  if (typeof module !== "undefined") module.exports = api;
  else root.RR = Object.assign(root.RR || {}, api);
})(typeof self !== "undefined" ? self : globalThis);
