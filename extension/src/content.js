;(() => {
  const data = globalThis.SONGBIRD_DATA
  const drawings = globalThis.SONGBIRD_ICONS
  const api = globalThis.browser ?? globalThis.chrome

  const DEFAULTS = {
    accent: '#2b90d9',
    siteName: 'Songbird',
    words: true,
    customIcons: {},
  }
  let settings = {...DEFAULTS}

  /* ---------- colours ---------- */

  const NEUTRAL_STEPS = [
    0, 25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 975, 1000,
  ]
  const NEUTRALS = {
    light:
      '#fefefe #f6f8f9 #edf1f3 #e7ecee #c9d3d9 #aab8c1 #84949f #59707d #4c606c #3b4b55 #2a363e #1a2329 #121a1f #0d1317 #010101',
    dark: '#010101 #121517 #191d20 #2c3134 #3a4045 #535a60 #676e74 #727981 #8d979f #a7b0b7 #c6ccd1 #d9dde1 #e4e8ea #eef1f2 #fefefe',
    dim: '#17222c #1c2833 #222f3b #35444f #44535f #596976 #6d7d8a #83929e #93a2ae #abb8c2 #c3cdd5 #d9e0e6 #e5eaee #eff3f5 #fefefe',
  }

  const toRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

  /** Maps "r,g,b" of every Bluesky palette entry to ours, for one theme */
  function buildColorMap(theme) {
    const palette = data.palettes[theme]
    const neutrals = NEUTRALS[theme].split(' ').map(toRgb)
    const accent = toRgb(settings.accent)
    const white = [255, 255, 255]
    const base = neutrals[0]
    const ink = neutrals[NEUTRALS[theme].split(' ').length - 1]
    const map = new Map()
    const add = (hex, rgb) => map.set(toRgb(hex).join(','), rgb.join(','))

    NEUTRAL_STEPS.forEach((step, i) =>
      add(palette[`contrast_${step}`], neutrals[i]),
    )
    for (const [name, value] of Object.entries(palette)) {
      const step = Number(name.match(/^primary_(\d+)$/)?.[1])
      if (!step) continue
      const rgb =
        step <= 500
          ? mix(
              accent,
              theme === 'light' ? white : base,
              ((500 - step) / 500) * 0.95,
            )
          : mix(
              accent,
              theme === 'light' ? [0, 0, 0] : ink,
              ((step - 500) / 500) * 0.7,
            )
      add(value, rgb)
    }
    /* The default avatar hardcodes its own blue */
    add('#0070ff', accent)
    add(palette.like, toRgb('#f0246e'))
    add(palette.pink, toRgb('#f0246e'))
    /* Plain white and black are text colours on buttons; leave them alone */
    map.delete('255,255,255')
    map.delete('0,0,0')
    return map
  }

  let theme = 'light'
  let colors = buildColorMap(theme)

  const HEX = /#([0-9a-f]{6})\b/gi
  const RGB = /rgb(a?)\(\s*(\d+),\s*(\d+),\s*(\d+)/g

  function recolor(value) {
    return value
      .replace(RGB, (match, alpha, r, g, b) => {
        const next = colors.get(`${r},${g},${b}`)
        return next ? `rgb${alpha}(${next}` : match
      })
      .replace(HEX, match => {
        const next = colors.get(toRgb(match).join(','))
        return next ? `rgb(${next})` : match
      })
  }

  /* Originals are kept so a theme or accent change can be re-derived */
  const ruleOriginals = new WeakMap()
  const valueOriginals = new WeakMap()

  function recolorDeclaration(style, originals) {
    for (const [property, original, priority] of originals) {
      const next = recolor(original)
      if (style.getPropertyValue(property) !== next) {
        style.setProperty(property, next, priority)
      }
    }
  }

  const isColorful = value => /rgb|#[0-9a-f]{6}/i.test(value)

  function recolorRules(rules) {
    for (const rule of rules) {
      if (rule.cssRules?.length) recolorRules(rule.cssRules)
      if (!rule.style) continue
      let originals = ruleOriginals.get(rule)
      if (!originals) {
        originals = Array.from(rule.style)
          .map(p => [
            p,
            rule.style.getPropertyValue(p),
            rule.style.getPropertyPriority(p),
          ])
          .filter(([, value]) => isColorful(value))
        ruleOriginals.set(rule, originals)
      }
      recolorDeclaration(rule.style, originals)
    }
  }

  const sheetSizes = new WeakMap()
  function recolorSheets(force) {
    for (const sheet of document.styleSheets) {
      let rules
      try {
        rules = sheet.cssRules
      } catch {
        continue // cross-origin
      }
      if (!force && sheetSizes.get(sheet) === rules.length) continue
      sheetSizes.set(sheet, rules.length)
      recolorRules(rules)
    }
  }

  const COLOR_ATTRIBUTES = ['style', 'fill', 'stroke', 'stop-color']
  function recolorElement(el) {
    if (el.parentElement?.closest('.ProseMirror')) return
    for (const name of COLOR_ATTRIBUTES) {
      const current = el.getAttribute(name)
      if (current === null) continue
      let saved = valueOriginals.get(el)
      if (!saved) valueOriginals.set(el, (saved = {}))
      const original =
        saved[name]?.written === current ? saved[name].original : current
      if (!isColorful(original)) continue
      const written = recolor(original)
      if (written !== current) el.setAttribute(name, written)
      /* The browser may normalise what we wrote, so read it back */
      saved[name] = {original, written: el.getAttribute(name)}
    }
  }

  /* ---------- icons ---------- */

  /** Writes only real changes, so our own observer settles */
  const setAttr = (el, name, value) => {
    if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value)
  }

  function swapIcon(path) {
    const d = path.getAttribute('d')
    const drawn = path.dataset.sbDrawn === d
    const name = drawn ? path.dataset.sbIcon : data.icons[d]
    const svg = path.ownerSVGElement
    if (!name || !svg) return
    const drawing = drawings[name]
    const custom = settings.customIcons[name]
    const color =
      [path.getAttribute('fill'), path.getAttribute('stroke')].find(
        v => v && v !== 'none',
      ) ?? 'currentColor'
    const nextD = custom?.d ?? drawing.d
    const outline = !custom && !drawing.solid
    path.dataset.sbIcon = name
    path.dataset.sbDrawn = nextD
    setAttr(svg, 'viewBox', custom?.viewBox ?? '0 0 24 24')
    setAttr(path, 'd', nextD)
    setAttr(path, 'fill', outline ? 'none' : color)
    setAttr(path, 'stroke', outline ? color : 'none')
    setAttr(path, 'stroke-width', outline ? (drawing.width ?? 1.9) : 0)
    setAttr(path, 'stroke-linecap', 'round')
    setAttr(path, 'stroke-linejoin', 'round')
  }

  /* ---------- wording ---------- */

  const exact = new Set(data.exact)
  const escape = s => s.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')
  const patterns = data.patterns.map(
    p => new RegExp(`^${p.split('{}').map(escape).join('(.*?)')}$`),
  )
  const overrides = new Map([
    ['New post', 'Tweet'],
    ["What's up?", 'What’s new?'],
  ])

  const matchCase = (from, to) =>
    from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to
  const WORDS = {
    post: 'tweet',
    posts: 'tweets',
    posted: 'tweeted',
    posting: 'tweeting',
    repost: 'retweet',
    reposts: 'retweets',
    reposted: 'retweeted',
    reposting: 'retweeting',
    poster: 'tweeter',
    posters: 'tweeters',
    skeet: 'tweet',
    skeets: 'tweets',
  }
  const swapWords = s =>
    s.replace(/\b(re)?post(s|ed|ing|er|ers)?\b|\bskeets?\b/gi, word =>
      matchCase(word, WORDS[word.toLowerCase()] ?? word),
    )

  function translate(value) {
    const text = value.replace(/\s+/g, ' ').trim()
    if (!text) return value
    let next = overrides.get(text)
    if (!next && exact.has(text)) next = swapWords(text)
    if (!next) {
      for (const pattern of patterns) {
        const match = pattern.exec(text)
        if (!match) continue
        /* Rewrite only the fixed wording, never the names filled into it */
        let rest = text
        next = ''
        for (const filled of match.slice(1)) {
          const at = rest.indexOf(filled)
          next += swapWords(rest.slice(0, at)) + filled
          rest = rest.slice(at + filled.length)
        }
        next += swapWords(rest)
        break
      }
    }
    if (!next || next === text) return value
    return value.match(/^\s*/)[0] + next + value.match(/\s*$/)[0]
  }

  /* Anything people wrote themselves */
  const USER_CONTENT = [
    '[data-testid="postText"]',
    '[data-testid="profileHeaderDisplayName"]',
    '[data-testid="profileHeaderDescription"]',
    '[data-word-wrap]',
    '[contenteditable="true"]',
    '.ProseMirror',
    'textarea',
  ].join(',')

  function translateText(node) {
    const parent = node.parentElement
    if (!settings.words || !parent || parent.closest(USER_CONTENT)) return
    if (parent.closest('script,style')) return
    const next = translate(node.nodeValue)
    if (next !== node.nodeValue) node.nodeValue = next
  }

  function translateAttributes(el) {
    /* The editor reverts outside edits to its own nodes, which would loop */
    if (!settings.words) return
    if (el.parentElement?.closest('.ProseMirror')) return
    for (const name of ['aria-label', 'placeholder', 'title']) {
      const value = el.getAttribute(name)
      if (!value) continue
      const next = translate(value)
      if (next !== value) el.setAttribute(name, next)
    }
  }

  function updateTitle() {
    const next = document.title.replace(
      /\s+[—-]\s+Bluesky$|^Bluesky$/,
      match =>
        match === 'Bluesky' ? settings.siteName : ` / ${settings.siteName}`,
    )
    if (next !== document.title) document.title = next
  }

  let favicon
  function updateFavicon() {
    if (!document.head) return
    const d = settings.customIcons.logo?.d ?? drawings.logo.d
    const box = settings.customIcons.logo?.viewBox ?? '0 0 24 24'
    const href =
      'data:image/svg+xml,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><path fill="${settings.accent}" d="${d}"/></svg>`,
      )
    for (const link of document.querySelectorAll(
      'link[rel~="icon"], link[rel="mask-icon"]',
    )) {
      if (link !== favicon) link.remove()
    }
    favicon ??= Object.assign(document.createElement('link'), {
      rel: 'icon',
      type: 'image/svg+xml',
    })
    if (favicon.href !== href) favicon.href = href
    if (!favicon.isConnected) document.head.append(favicon)
  }

  /* ---------- layout hooks ---------- */

  const SVG_NS = 'http://www.w3.org/2000/svg'
  function drawIcon(name, size) {
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('width', size)
    svg.setAttribute('height', size)
    svg.setAttribute('aria-hidden', 'true')
    const path = document.createElementNS(SVG_NS, 'path')
    /* A marker so swapIcon treats it like any other glyph */
    path.setAttribute('d', 'M0 0')
    path.setAttribute('fill', 'currentColor')
    path.dataset.sbIcon = name
    path.dataset.sbDrawn = 'M0 0'
    svg.append(path)
    swapIcon(path)
    return svg
  }

  const MORE = ['/feeds', '/lists', '/saved', '/settings']

  function decorateNav() {
    const nav = document.querySelector('[role="navigation"]')
    const home = nav?.querySelector(':scope > a[href="/"]')
    if (!home) return
    if (!nav.classList.contains('sb-nav')) nav.classList.add('sb-nav')
    nav.classList.toggle('sb-minimal', nav.getBoundingClientRect().width < 150)

    if (!nav.querySelector(':scope > .sb-logo')) {
      const logo = document.createElement('button')
      logo.className = 'sb-logo'
      logo.setAttribute('aria-label', settings.siteName)
      logo.append(drawIcon('logo', 32))
      logo.addEventListener('click', () =>
        nav.querySelector(':scope > a[href="/"]')?.click(),
      )
      nav.prepend(logo)
    }
    if (!nav.querySelector(':scope > .sb-more')) {
      const more = document.createElement('button')
      more.className = 'sb-more'
      more.setAttribute('aria-expanded', 'false')
      const label = document.createElement('span')
      label.textContent = 'More'
      more.append(drawIcon('more', 26), label)
      const menu = document.createElement('div')
      menu.className = 'sb-menu'
      menu.hidden = true
      const setOpen = open => {
        menu.hidden = !open
        more.setAttribute('aria-expanded', String(open))
      }
      more.addEventListener('click', () => {
        menu.replaceChildren(
          ...MORE.map(href => nav.querySelector(`:scope > a[href="${href}"]`))
            .filter(Boolean)
            .map(link => {
              const item = document.createElement('button')
              item.textContent = link.getAttribute('aria-label')
              item.addEventListener('click', () => {
                setOpen(false)
                link.click()
              })
              return item
            }),
        )
        setOpen(menu.hidden)
      })
      document.addEventListener('click', e => {
        if (!more.contains(e.target) && !menu.contains(e.target)) setOpen(false)
      })
      const compose = nav.querySelector(':scope > div:last-child')
      nav.insertBefore(more, compose)
      nav.insertBefore(menu, compose)
    }
  }

  function decorateSidebar() {
    const search = document.querySelector(
      'input[role="combobox"], input[aria-label="Search"]',
    )
    let column = search
    while (
      column &&
      column !== document.body &&
      getComputedStyle(column).position !== 'fixed'
    ) {
      column = column.parentElement
    }
    if (
      !column ||
      column === document.body ||
      column.getAttribute('role') === 'navigation'
    )
      return
    if (!column.classList.contains('sb-sidebar'))
      column.classList.add('sb-sidebar')
    const more = column.querySelector('a[href="/feeds"]')
    /* The pinned-feeds list duplicates the tabs above the timeline */
    let block = more
    while (block && block.parentElement !== column) block = block.parentElement
    if (block && !block.classList.contains('sb-hidden'))
      block.classList.add('sb-hidden')
    for (const child of column.children) {
      const isCard = child.querySelector(
        'a[href*="/search"], a[href*="/topic"]',
      )
      child.classList.toggle(
        'sb-card',
        Boolean(isCard) && !child.contains(search),
      )
    }
  }

  /* ---------- wiring ---------- */

  function visit(root) {
    if (root.nodeType === Node.TEXT_NODE) return translateText(root)
    if (root.nodeType !== Node.ELEMENT_NODE) return
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    )
    for (let node = root; node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        translateText(node)
        continue
      }
      if (node.localName === 'path') swapIcon(node)
      recolorElement(node)
      translateAttributes(node)
    }
  }

  let scheduled = false
  function decorateSoon() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      decorateNav()
      decorateSidebar()
      updateTitle()
      updateFavicon()
    })
  }

  function refresh() {
    const root = document.documentElement
    theme = root.className.match(/theme--(light|dark|dim)/)?.[1] ?? 'light'
    colors = buildColorMap(theme)
    root.classList.toggle('sb-words', settings.words)
    root.style.setProperty('--sb-accent', settings.accent)
    root.style.setProperty(
      '--sb-border',
      `rgb(${toRgb(NEUTRALS[theme].split(' ')[3])})`,
    )
    root.style.setProperty('--sb-hover', 'rgba(127,140,150,.13)')
    recolorSheets(true)
    visit(root)
    decorateSoon()
  }

  new MutationObserver(records => {
    let themeChanged = false
    for (const record of records) {
      const {target, type} = record
      if (target === document.documentElement && type === 'attributes') {
        const now =
          target.className.match(/theme--(light|dark|dim)/)?.[1] ?? 'light'
        themeChanged ||= now !== theme
      } else if (type === 'childList') {
        record.addedNodes.forEach(visit)
      } else if (type === 'characterData') {
        translateText(target)
      } else {
        if (target.localName === 'path') swapIcon(target)
        recolorElement(target)
        translateAttributes(target)
      }
    }
    recolorSheets(false)
    if (themeChanged) refresh()
    decorateSoon()
  }).observe(document, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      'class',
      'd',
      'aria-label',
      'placeholder',
      'title',
      ...COLOR_ATTRIBUTES,
    ],
  })

  /* Stylesheet rules can arrive without any DOM change */
  addEventListener('load', () => recolorSheets(true))
  addEventListener('resize', decorateSoon)

  refresh()
  api?.storage?.local.get(DEFAULTS).then(stored => {
    settings = {...DEFAULTS, ...stored}
    refresh()
  })
})()
