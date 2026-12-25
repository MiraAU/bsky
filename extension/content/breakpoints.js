/*
 * Runs in the page's own world, before Bluesky's code, to move the window
 * widths at which it collapses its sidebars. content.js then makes the full
 * sidebars fit by sliding the column into spare space.
 */
;(() => {
  /*
   * Widths include a scrollbar (17px). The labelled left menu matters most: it
   * stays for as long as it fits beside the column (232 + 601px). The right
   * sidebar shows when its tightest size (240px) fits as well.
   */
  const QUERIES = {
    '(max-width: 1300px)': '(max-width: 849px)',
    '(min-width: 1100px)': '(min-width: 1090px)',
    /* Bluesky's own fixed column offset, replaced by content.js. */
    '(min-width: 1100px) and (max-width: 1300px)': 'not all',
  }
  const matchMedia = window.matchMedia
  window.matchMedia = function (query) {
    return matchMedia.call(window, QUERIES[query] ?? query)
  }
})()
