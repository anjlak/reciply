// Builds result cards with DOM calls only (never innerHTML): captions are untrusted text.
(function (root) {
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const safeUrl = (url) => (/^https:\/\/(www\.)?instagram\.com\//.test(url) ? url : null);

  function captionNode(caption, terms) {
    const box = el("p", "caption");
    for (const part of RR.highlight(caption, terms)) {
      box.append(part.hit ? el("mark", "", part.text) : document.createTextNode(part.text));
    }
    return box;
  }

  function card(result, terms) {
    const { post, hasRecipe } = result;
    const article = el("article", "post");
    const head = el("header", "post-head");
    head.append(el("span", "avatar", (post.owner || "?")[0].toUpperCase()));
    const who = el("div", "who");
    who.append(el("strong", "", post.owner || "unknown"), el("small", "", post.savedAt));
    head.append(who);
    head.append(el("span", hasRecipe ? "badge ok" : "badge teaser",
      hasRecipe ? "Recipe in caption" : "Full recipe not in caption"));
    article.append(head, captionNode(post.caption, terms));
    const href = safeUrl(post.url);
    if (!hasRecipe && !post.sample) {
      article.append(el("p", "hint", "The cook kept the recipe on the post. Open it to see more."));
    }
    if (post.sample) {
      article.append(el("p", "hint", "Sample post: there is no real Instagram link to open."));
    } else if (href) {
      const link = el("a", "open", "Open the original post");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      article.append(link);
    }
    return article;
  }

  function renderResults(container, found) {
    container.replaceChildren();
    for (const result of found.results) container.append(card(result, found.terms));
  }

  const api = { renderResults, el };
  root.RR = Object.assign(root.RR || {}, api);
})(self);
