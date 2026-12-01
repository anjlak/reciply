// One-tap shortcuts under the search box: types of dish and single ingredients.
(function (root) {
  const TYPES = [["\u{1F370}", "desserts"], ["\u{1F373}", "breakfast"], ["\u{1F35B}", "curries"],
    ["\u{1F372}", "soups"], ["\u{1F957}", "salads"], ["\u{1F35D}", "pasta"],
    ["\u{1F36A}", "snacks"], ["\u{1F379}", "drinks"], ["\u{1F41F}", "seafood"],
    ["\u{1F356}", "meat"]];
  const INGREDIENTS = [["\u{1F41F}", "salmon"], ["\u{1F357}", "chicken"], ["\u{1F95A}", "eggs"],
    ["\u{1F9C0}", "paneer"], ["\u{1FAD8}", "chickpeas"], ["\u{1F954}", "potato"],
    ["\u{1F345}", "tomato"], ["\u{1F36B}", "chocolate"]];

  function build(container, list, onPick) {
    for (const [icon, word] of list) {
      const chip = root.RR.el("button", "chip");
      chip.type = "button";
      chip.dataset.word = word;
      chip.setAttribute("aria-pressed", "false");
      chip.append(root.RR.el("span", "ico", icon), document.createTextNode(word));
      chip.addEventListener("click", () => onPick(word));
      container.append(chip);
    }
  }

  function setActive(word) {
    for (const chip of document.querySelectorAll(".chip")) {
      chip.setAttribute("aria-pressed", String(chip.dataset.word === word));
    }
  }

  root.RR = Object.assign(root.RR || {}, { buildChips: build, setActiveChip: setActive,
    TYPES, INGREDIENTS });
})(self);
