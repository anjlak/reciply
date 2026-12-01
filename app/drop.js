// Lets you drop saved_posts.html on the upload box. It reuses the normal file chooser.
(function () {
  const box = document.getElementById("drop");
  for (const type of ["dragover", "dragleave", "drop"]) {
    box.addEventListener(type, (event) => {
      event.preventDefault();
      box.classList.toggle("over", type === "dragover");
      if (type !== "drop" || !event.dataTransfer.files.length) return;
      const input = document.getElementById("file");
      input.files = event.dataTransfer.files;
      input.dispatchEvent(new Event("change"));
    });
  }
})();
