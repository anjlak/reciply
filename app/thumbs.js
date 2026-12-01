// Thumbnail pictures you add yourself. Shrunk and kept in this browser only (IndexedDB).
(function (root) {
  const STORE = "thumbs";
  const urls = new Map();

  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("reciply", 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function run(mode, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const out = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function shrink(file) {
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { resizeWidth: 360, resizeQuality: "medium" });
    } catch (error) {
      bitmap = await createImageBitmap(file);
    }
    const scale = Math.min(1, 360 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  }

  function drop(code) {
    if (urls.has(code)) URL.revokeObjectURL(urls.get(code));
    urls.delete(code);
  }

  // Safe to run twice at once: pictures already shown keep their address.
  async function refresh() {
    try {
      const out = await run("readonly", (s) => ({ keys: s.getAllKeys(), vals: s.getAll() }));
      const keys = out.keys.result;
      for (const code of [...urls.keys()]) if (!keys.includes(code)) drop(code);
      keys.forEach((code, i) => {
        if (!urls.has(code)) urls.set(code, URL.createObjectURL(out.vals.result[i]));
      });
    } catch (error) { /* storage blocked: tiles keep their plain covers */ }
    return urls.size;
  }

  async function addFiles(files, wantedCodes, onProgress) {
    const made = [];
    const fits = files.filter((f) => wantedCodes.has(root.RR.codeFromFile(f.name)));
    for (const file of fits) {
      const code = root.RR.codeFromFile(file.name);
      try { made.push([code, await shrink(file)]); } catch (error) { /* unreadable picture */ }
      if (onProgress) onProgress(made.length, fits.length);
    }
    const put = (s) => made.forEach(([code, blob]) => s.put(blob, code));
    if (made.length) await run("readwrite", put);
    made.forEach(([code]) => drop(code));
    await refresh();
    return made.length;
  }

  async function clear() {
    try { await run("readwrite", (s) => s.clear()); } catch (error) { /* nothing stored */ }
    await refresh();
  }

  root.RR = Object.assign(root.RR || {}, { thumbs: { addFiles, refresh, clear },
    thumbUrl: (code) => urls.get(code), thumbCount: () => urls.size });
})(self);
