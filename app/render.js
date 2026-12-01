// Builds the grid of icon-box tiles with DOM calls only: captions are untrusted text.
(function (root) {
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function badge(hasRecipe) {
    return el("span", hasRecipe ? "badge ok" : "badge teaser",
      hasRecipe ? "Recipe in caption" : "Recipe on the post");
  }

  function hue(owner) {
    let sum = 0;
    for (const ch of owner || "?") sum += ch.charCodeAt(0);
    return "h" + (sum % 6);
  }

  function cover(post, big) {
    const box = el("span", `thumb ${hue(post.owner)}${big ? " big" : ""}`);
    box.append(el("span", "reel", "▶ Reel"));
    box.append(el("span", "food", RR.emoji(post.caption)));
    box.append(el("span", "cover-title", RR.title(post.caption)));
    box.append(el("span", "cover-by", "@" + (post.owner || "unknown")));
    return box;
  }

  function tile(result, terms) {
    const { post, hasRecipe } = result;
    const item = el("li", "tile");
    const label = `${RR.title(post.caption)} by ${post.owner || "unknown"}`;
    const open = el("button", "tile-open");
    open.type = "button";
    open.setAttribute("aria-label", `Open recipe: ${label}`);
    open.addEventListener("click", () => RR.openDetail(result, terms));
    const meta = el("span", "meta");
    meta.append(badge(hasRecipe), el("span", "by", "Tap for the recipe"));
    item.append(cover(post), meta, open);
    return item;
  }

  function renderResults(list, results, terms, append) {
    if (!append) list.replaceChildren();
    const fresh = results.map((result) => tile(result, terms));
    list.append(...fresh);
  }

  root.RR = Object.assign(root.RR || {}, { renderResults, el, badge, cover });
})(self);
