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
    const src = RR.thumbUrl(RR.code(post.url));
    const box = el("span", `thumb ${hue(post.owner)}${big ? " big" : ""}${src ? " photo" : ""}`);
    if (src) {
      const img = el("img");
      img.src = src;
      img.alt = "";
      box.append(img);
    }
    box.append(el("span", "reel", "▶ Reel"));
    if (!src) box.append(el("span", "food", RR.emoji(post.caption)));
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
    meta.append(el("strong", "name", RR.title(post.caption)),
      el("span", "by", "@" + (post.owner || "unknown")), badge(hasRecipe));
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
