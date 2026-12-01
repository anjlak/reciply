// Small helpers about a saved post: its Instagram link, embed address and a short title.
(function (root) {
  const LINK = /^https:\/\/(?:www\.)?instagram\.com\/(reels?|p|tv)\/([\w-]+)/;

  function parts(url) {
    const found = LINK.exec(url || "");
    if (!found) return null;
    return { kind: found[1] === "reels" ? "reel" : found[1], code: found[2] };
  }

  function safeUrl(url) {
    const p = parts(url);
    return p ? `https://www.instagram.com/${p.kind}/${p.code}/` : null;
  }

  function embedUrl(url) {
    const link = safeUrl(url);
    return link ? link + "embed/" : null;
  }

  function title(caption) {
    const lines = String(caption || "").split("\n").map((line) => line.trim());
    const first = lines.find(Boolean) || "Saved post";
    return first.length > 70 ? first.slice(0, 67) + "..." : first;
  }

  const FOODS = [
    [/salmon|fish|tuna|cod|prawn|shrimp/i, "\u{1F41F}"], [/chicken|turkey/i, "\u{1F357}"],
    [/beef|steak|lamb|mince|burger/i, "\u{1F969}"],
    [/ice cream|kulfi|gelato|sorbet/i, "\u{1F368}"],
    [/cake|cookie|bake|brownie|dessert|chocolate|laddu|tiramisu/i, "\u{1F370}"],
    [/egg|omelet/i, "\u{1F95A}"],
    [/pasta|noodle|spaghetti|ramen/i, "\u{1F35D}"], [/pizza/i, "\u{1F355}"],
    [/paneer|cheese/i, "\u{1F9C0}"], [/rice|biryani|sushi/i, "\u{1F35A}"],
    [/curry|dal|chickpea|lentil/i, "\u{1F35B}"], [/potato|fries/i, "\u{1F954}"],
    [/salad|spinach|veg|broccoli|avocado/i, "\u{1F957}"], [/soup|stew|rasam/i, "\u{1F372}"],
    [/tomato/i, "\u{1F345}"],
    [/bread|toast/i, "\u{1F35E}"],
  ];

  function emoji(caption) {
    const found = FOODS.find(([pattern]) => pattern.test(caption || ""));
    return found ? found[1] : "\u{1F37D}️";
  }

  function code(url) {
    const found = parts(url);
    return found ? found.code : null;
  }

  function codeFromFile(name) {
    const base = String(name || "").split(/[\\/]/).pop();
    const found = /^([\w-]+)\.(jpe?g|png|webp)$/i.exec(base);
    return found ? found[1] : null;
  }

  const api = { safeUrl, embedUrl, title, emoji, code, codeFromFile };
  if (typeof module !== "undefined") module.exports = api;
  else root.RR = Object.assign(root.RR || {}, api);
})(typeof self !== "undefined" ? self : globalThis);
