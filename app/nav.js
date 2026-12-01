// Draws the small outline icons in the bottom tab bar and switches between app screens.
(function (root) {
  const PATHS = {
    home: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    import: "M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3",
    find: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
    docs: "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4zM8 17h10",
  };
  const NS = "http://www.w3.org/2000/svg";

  for (const item of document.querySelectorAll("nav [data-icon]")) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", PATHS[item.dataset.icon] || "");
    svg.append(path);
    item.prepend(svg);
  }

  function showScreen(name) {
    for (const panel of document.querySelectorAll("[data-panel]")) {
      panel.hidden = panel.dataset.panel !== name;
    }
    for (const tab of document.querySelectorAll("nav [data-screen]")) {
      if (tab.dataset.screen === name) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
    window.scrollTo(0, 0);
  }

  for (const control of document.querySelectorAll("[data-screen]")) {
    control.addEventListener("click", () => showScreen(control.dataset.screen));
  }
  root.RR = Object.assign(root.RR || {}, { showScreen });
})(self);
