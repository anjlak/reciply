// The recipe view: video player, caption recipe and the Instagram link for one saved post.
(function (root) {
  const $ = (id) => document.getElementById(id);

  function captionNode(caption, terms) {
    const box = RR.el("div", "caption");
    for (const part of RR.highlight(caption, terms)) {
      box.append(part.hit ? RR.el("mark", "", part.text) : document.createTextNode(part.text));
    }
    return box;
  }

  function show(result, terms) {
    const { post, hasRecipe } = result;
    const link = post.sample ? null : RR.safeUrl(post.url);
    $("d-title").textContent = RR.title(post.caption);
    $("d-by").textContent = "@" + (post.owner || "unknown");
    $("d-badge").replaceChildren(RR.badge(hasRecipe));
    $("d-cap").replaceChildren(captionNode(post.caption, terms));
    $("d-media").replaceChildren(RR.cover(post, true));
    $("d-note").hidden = !post.sample;
    const where = $("d-link");
    where.replaceChildren();
    if (link) {
      const anchor = RR.el("a", "recipe-url", link);
      anchor.href = link;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      where.append(RR.el("span", "", "Recipe link: "), anchor);
    }
    $("d-open").hidden = !link;
    if (link) $("d-open").href = link;
    $("detail").showModal();
  }

  function init() {
    const dialog = $("detail");
    const close = () => dialog.close();
    $("d-close").addEventListener("click", close);
    dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
    dialog.addEventListener("close", () => $("d-media").replaceChildren());
  }

  init();
  root.RR = Object.assign(root.RR || {}, { openDetail: show });
})(self);
