// Remembers the parsed posts in this browser only (localStorage), so you upload just once.
(function (root) {
  const KEY = "reciply.posts.v1";
  const unavailable = {
    getItem: () => null, removeItem: () => {},
    setItem: () => { throw new Error("storage unavailable"); },
  };

  function createStore(storage) {
    return {
      save(posts) {
        try {
          storage.setItem(KEY, JSON.stringify({ savedAt: new Date().toISOString(), posts }));
          return true;
        } catch (error) {
          return false;
        }
      },
      load() {
        try {
          const data = JSON.parse(storage.getItem(KEY) || "null");
          const posts = ((data && data.posts) || []).filter(
            (p) => p && typeof p.url === "string" && typeof p.caption === "string");
          return posts.length ? { savedAt: data.savedAt, posts } : null;
        } catch (error) {
          return null;
        }
      },
      clear() {
        try { storage.removeItem(KEY); } catch (error) { /* nothing stored */ }
      },
    };
  }

  const api = { createStore };
  if (typeof module !== "undefined") module.exports = api;
  else {
    let storage = unavailable;
    try { storage = root.localStorage || unavailable; } catch (error) { /* blocked */ }
    root.RR = Object.assign(root.RR || {}, { store: createStore(storage) });
  }
})(typeof self !== "undefined" ? self : globalThis);
