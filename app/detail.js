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

  function player(embed) {
    const frame = document.createElement("iframe");
    frame.src = embed;
    frame.title = "Instagram video";
    frame.setAttribute("allow", "autoplay; encrypted-media; fullscreen");
    frame.setAttribute("allowfullscreen", "");
    frame.setAttribute("sandbox",
      "allow-scripts allow-same-origin allow-popups allow-presentation");
    return frame;
  }

  function media(post, embed) {
    const cover = RR.cover(post, true);
    const play = RR.el("button", "play-big");
    play.type = "button";
    play.setAttribute("aria-label", "Play video");
    play.append(RR.el("span", "tri", "▶"), RR.el("span", "", "Play video"));
    play.addEventListener("click", () => {
      if (!embed) return play.replaceWith(RR.el("p", "no-video",
        "Sample post: there is no real video. Upload your own export to play real reels."));
      $("d-media").replaceChildren(player(embed));
      $("d-note").textContent = "Video not showing? Use Watch on Instagram below.";
      $("d-note").hidden = false;
    });
    return [cover, play];
  }

  function show(result, terms) {
    const { post, hasRecipe } = result;
    const link = post.sample ? null : RR.safeUrl(post.url);
    const embed = post.sample ? null : RR.embedUrl(post.url);
    $("d-title").textContent = RR.title(post.caption);
    $("d-by").textContent = "@" + (post.owner || "unknown");
    $("d-badge").replaceChildren(RR.badge(hasRecipe));
    $("d-cap").replaceChildren(captionNode(post.caption, terms));
    $("d-media").replaceChildren(...media(post, embed));
    $("d-note").textContent = "Sample post: there is no real Instagram video.";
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
