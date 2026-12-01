# Reciply

Search your saved Instagram recipes by ingredient. Upload `saved_posts.html` from your Instagram
data export and ask "I have salmon in the fridge". Files are read in the browser only.

Live: https://anjlak.github.io/reciply/

Run the tests with `npm test -w recipe-ripper` from the repo root.

## Thumbnails

Instagram's data export has no pictures, so Reciply shows plain covers until you add them.
`scripts/reciply-thumbnails.mjs` (published as `tools/reciply-thumbnails.mjs`) saves a picture for
each saved post into a folder on your computer, slowly, and can be stopped and run again. Choose
that folder on the Import screen. The pictures are shrunk and kept in your browser only.

To skip the upload steps, run `node reciply-local.mjs` (published as `tools/reciply-local.mjs`).
It serves the app on this computer only and opens it with your posts and pictures loaded.
