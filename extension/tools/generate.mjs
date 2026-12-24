/**
 * Builds content/data.js from Bluesky's source (icon paths, English and
 * Japanese strings) and the Twitter icon paths in twitter-icons.json.
 * Run from anywhere: `node extension/tools/generate.mjs`
 */
import {readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '../..')
const tw = JSON.parse(readFileSync(join(here, 'twitter-icons.json'), 'utf8'))

/* ---------- icons ---------- */

/** [Bluesky export name, key in `paths` below]. The first match wins. */
const ICON_RULES = [
  [/^Home(Open)?_Filled/, 'homeFilled'],
  [/^Home(Open)?_Stroke2/, 'homeOutline'],
  [/^MagnifyingGlass_Filled/, 'searchActive'],
  [/^MagnifyingGlass_Stroke2/, 'search'],
  [/^Bell_Filled/, 'bellFilled'],
  [/^Bell_Stroke2/, 'bell'],
  [/^Message_Stroke2.*_Filled$/, 'messageFilled'],
  [/^Message_Stroke2/, 'message'],
  [/^UserCircle_Filled/, 'profileFilled'],
  [/^UserCircle_Stroke2/, 'profile'],
  [/^Bookmark_Filled/, 'bookmarkFilled'],
  [/^Bookmark(_Stroke2)?_/, 'bookmark'],
  [/^Heart2_Filled/, 'likeFilled'],
  [/^Heart2_Stroke2/, 'like'],
  [/^Reply_/, 'reply'],
  [/^Repost_/, 'retweet'],
  [/^ArrowShareRight_/, 'share'],
  [/^DotGrid3x1_/, 'dots'],
  [/^Image_Stroke2/, 'photo'],
  [/^GifSquare_/, 'gif'],
  [/^EmojiArc_/, 'emoji'],
  [/^EditBig_/, 'compose'],
  [/^SettingsGear2_Filled/, 'moreActive'],
  [/^SettingsGear2_Stroke2/, 'more'],
]

/** Keeps only the subpaths that form the silhouette of an outline icon. */
const subpaths = d => d.split(/(?<=z)/i)
const [home] = tw.home
const [bell] = tw.bell
const like = subpaths(tw.like[0])[1].replace(/^m4\.187 7\.69/, 'M20.884 13.19')
const profile = subpaths(tw.profile[0])
const message = subpaths(tw.message[0])[1].replace(/^zm2 0|^m2 0/, 'M22.7 11.7')

const join_ = key => ({d: tw[key].join('')})
const paths = {
  homeFilled: {d: home},
  homeOutline: {d: home, outline: 1.8},
  search: join_('search'),
  searchActive: {d: tw.search[0], bold: 1.1},
  bell: join_('bell'),
  bellFilled: {d: subpaths(bell)[0]},
  message: join_('message'),
  messageFilled: {d: message},
  profile: join_('profile'),
  profileFilled: {
    d: profile[1].replace(/^m\.486-5\.56/, 'M6.137 13.44') + profile[3],
  },
  bookmark: join_('bookmark'),
  bookmarkFilled: {d: subpaths(tw.bookmark[0])[0]},
  like: join_('like'),
  likeFilled: {d: like},
  reply: join_('reply'),
  retweet: join_('retweet'),
  share: join_('share'),
  dots: join_('dots'),
  photo: join_('photo'),
  gif: join_('gif'),
  emoji: join_('emoji'),
  compose: join_('compose'),
  more: join_('more'),
  moreActive: {d: tw.more[0], bold: 0.6},
  bird: join_('bird'),
}

/** Bluesky path data -> [key, index of the path within its icon] */
const icons = {}
const iconDir = join(root, 'src/components/icons')
for (const file of readdirSync(iconDir).filter(f => f.endsWith('.tsx'))) {
  const src = readFileSync(join(iconDir, file), 'utf8')
  for (const block of src.split(/^export const /m).slice(1)) {
    const name = block.match(/^\w+/)[0]
    const rule = ICON_RULES.find(([re]) => re.test(name))
    if (!rule) continue
    const found = [...block.matchAll(/'([Mm][-\d., a-zA-Z]{12,})'/g)]
    found.forEach((m, i) => (icons[m[1]] ??= [rule[1], i]))
  }
}
const logo = readFileSync(join(root, 'src/view/icons/Logo.tsx'), 'utf8')
icons[logo.match(/d="(M13\.873[^"]+)"/)[1]] = ['bird', 0]

/* ---------- wording ---------- */

const cased = (from, to) =>
  from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to

const REWRITE = {
  en: s =>
    s
      .replace(
        /\brepost(s|ed|ing|ers?)?\b/gi,
        (m, end = '') => cased(m, 'retweet') + end.toLowerCase(),
      )
      .replace(
        /\bpost(s|ed|ing|ers?)?\b/gi,
        (_, end = '') => 'Tweet' + end.toLowerCase(),
      ),
  ja: s =>
    s
      .replace(/リポスト/g, 'リツイート')
      .replace(/投稿者/g, 'ツイート主')
      .replace(/ポスト|投稿/g, 'ツイート'),
}

/** Strings whose Twitter equivalent is not a plain word swap. */
const OVERRIDES = {
  en: {
    'New post': 'Tweet',
    'New Post': 'Tweet',
    'What’s up?': 'What’s happening?',
    "What's up?": 'What’s happening?',
  },
  ja: {新しい投稿: 'ツイートする', '最近どう？': 'いまどうしてる？'},
}

function readPo(locale) {
  const po = readFileSync(
    join(root, `src/locale/locales/${locale}/messages.po`),
    'utf8',
  )
  return po.split(/\n\n+/).flatMap(entry => {
    const get = key => {
      const m = entry.match(new RegExp(`^${key} (".*"(?:\\n".*")*)`, 'm'))
      return m
        ? m[1]
            .split('\n')
            .map(line => JSON.parse(line))
            .join('')
        : ''
    }
    const id = get('msgid')
    return id ? [{id, str: get('msgstr') || id}] : []
  })
}

/** Index of the brace closing the one at `open`. */
function closing(s, open) {
  let depth = 0
  for (let i = open; i < s.length; i++) {
    if (s[i] === '{') depth++
    else if (s[i] === '}' && --depth === 0) return i
  }
  return s.length - 1
}

/**
 * Expands ICU plural/select blocks into one string per branch. Placeholders
 * become \u0000.
 */
function expand(msg) {
  const open = msg.indexOf('{')
  if (open === -1) return [msg.replace(/#(?![\w])/g, '\u0000')]
  const end = closing(msg, open)
  const inner = msg.slice(open + 1, end)
  const before = msg.slice(0, open).replace(/#/g, '\u0000')
  const rest = expand(msg.slice(end + 1))
  let middle = ['\u0000']
  if (/^\s*\w+\s*,\s*(plural|select|selectordinal)\s*,/.test(inner)) {
    middle = []
    for (let i = inner.indexOf('{'); i !== -1; ) {
      const stop = closing(inner, i)
      middle.push(...expand(inner.slice(i + 1, stop)))
      i = inner.indexOf('{', stop + 1)
    }
  }
  return middle.flatMap(m => rest.map(r => before + m + r))
}

/** Text nodes a message can render as: the whole, and the parts around tags. */
function fragments(msg) {
  return expand(msg).flatMap(s => [
    s.replace(/<\/?\d+\/?>/g, ''),
    ...s.split(/<\/?\d+\/?>/),
  ])
}

const dict = {}
const patterns = {}
const english = new Map(readPo('en').map(e => [e.id, e.id]))
for (const locale of ['en', 'ja']) {
  const rewrite = REWRITE[locale]
  for (const {id, str} of readPo(locale)) {
    if (!english.has(id) || !/post/i.test(id)) continue
    for (const raw of fragments(str)) {
      const from = raw.trim()
      const to = rewrite(from)
      if (from === to) continue
      if (!from.includes('\u0000')) dict[from] = to
      else if (from.replace(/[\u0000\s\p{P}]/gu, '').length >= 3)
        patterns[from] = to
    }
  }
  Object.assign(dict, OVERRIDES[locale])
}

writeFileSync(
  join(here, '../content/data.js'),
  '// Generated by tools/generate.mjs. Do not edit.\n' +
    `globalThis.BLUE_BIRD_DATA = ${JSON.stringify({
      paths,
      icons,
      dict,
      patterns: Object.entries(patterns),
    })}\n`,
)
console.log(
  Object.keys(icons).length,
  'icon paths,',
  Object.keys(dict).length,
  'strings,',
  Object.keys(patterns).length,
  'patterns',
)
