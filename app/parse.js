// Reads an Instagram "saved_posts.html" export into a list of posts.
// Works in the browser (global RR) and in Node (module.exports) for tests.
(function (root) {
  const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

  function decode(text) {
    return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, name) => {
      if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? match;
      const hex = name[1].toLowerCase() === "x";
      const code = parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    });
  }

  function clean(html) {
    return decode(html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")).trim();
  }

  function cell(block, label) {
    const found = block.match(new RegExp(label + "</td><td[^>]*>([\\s\\S]*?)</td>"));
    return found ? clean(found[1]) : "";
  }

  function parseSavedPosts(html) {
    const blocks = String(html).split(/<td colspan="2" class="_a6_q">URL/).slice(1);
    const posts = [];
    for (const block of blocks) {
      const link = block.match(/href="(https?:\/\/[^"]+)"/);
      if (!link) continue;
      const date = block.match(/class="[^"]*_a6-o">([^<]*)</);
      posts.push({
        url: decode(link[1]),
        caption: cell(block, "Caption"),
        owner: cell(block, "Username"),
        name: cell(block, "Name"),
        savedAt: date ? date[1].trim() : "",
      });
    }
    return posts;
  }

  const api = { parseSavedPosts, decode };
  if (typeof module !== "undefined") module.exports = api;
  else root.RR = Object.assign(root.RR || {}, api);
})(typeof self !== "undefined" ? self : globalThis);
