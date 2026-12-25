# Blue Bird: classic Twitter look for bsky.app

## Install (Chrome, Edge, Brave)

1. Open `chrome://extensions` and turn on "Developer mode".
2. Click "Load unpacked" and pick this folder.
3. Reload bsky.app.

## Install (Firefox 128+)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click "Load Temporary Add-on" and pick `manifest.json`.
3. If nothing changes, allow the extension to access bsky.app in
   `about:addons`, then reload the page.

A temporary add-on is removed when Firefox closes.

## Updating

`node extension/tools/generate.mjs` rebuilds `content/data.js` from the Bluesky
source after icons or strings change upstream.
