# Songbird Skin for Bluesky

A browser extension that gives bsky.app a classic short-message look: rearranged
left navigation with a More menu, new icons and colors in light, dim and dark,
and Tweet/Retweet wording. The name, bird, icons and default colors are its own;
it is not affiliated with or a replica of any other service.

## Install

- Chrome, Edge, Brave: open `chrome://extensions`, turn on Developer mode,
  choose "Load unpacked" and pick this `extension` folder.
- Firefox 140+: open `about:debugging#/runtime/this-firefox`, choose "Load
  Temporary Add-on" and pick `manifest.json`. It lasts until Firefox closes; a
  permanent install needs the add-on signed at addons.mozilla.org. Firefox may
  also ask you to allow access to bsky.app from the Extensions button.

## Settings

Open the extension's options to set the accent color, the name in the tab title,
turn the wording change off, or load your own SVG icons.

## Limits

- Desktop web layout only, and only on bsky.app.
- Wording changes apply to the English interface. Text people write is left alone.
- It relies on Bluesky's markup, so an app update can break parts of it. After an
  update, regenerate the data from the repository root (needs `pnpm install`):
  `node extension/scripts/generate.mjs`
