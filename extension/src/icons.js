/* Original artwork drawn for this extension, on a 24x24 grid */
globalThis.SONGBIRD_ICONS = (() => {
  const line = d => ({d})
  const solid = d => ({d, solid: true})
  const circle = (x, y, r) =>
    `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
  const house = 'M3 10.5 12 3l9 7.500V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z'
  const bell = 'M4 17c2-2 2-4 2-7a6 6 0 0 1 12 0c0 3 0 5 2 7z'
  const chat =
    'M12 3.500c5 0 9 3.600 9 8s-4 8-9 8q-1.700 0-3.200-.5L3.500 21l1.600-4.500Q3 14.400 3 11.500c0-4.400 4-8 9-8z'
  const heart =
    'M12 20C6 16 3 12.500 3 8.800a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.700-3 7.200-9 11.200z'
  const mark = 'M6 3h12v18l-6-4.500L6 21z'
  return {
    home: line(house + 'M9.500 21v-5a2.500 2.500 0 0 1 5 0v5'),
    homeFilled: solid(house + 'M9.500 21h5v-5a2.500 2.500 0 0 0-5 0z'),
    search: line(circle(10.5, 10.5, 7) + 'M15.500 15.500 21 21'),
    searchFilled: {d: circle(10.5, 10.5, 7) + 'M15.500 15.500 21 21', width: 3},
    bell: line(bell + 'M9.500 20a2.500 2 0 0 0 5 0'),
    bellFilled: solid(bell + 'M9 19h6a3 3 0 0 1-6 0z'),
    chat: line(chat),
    chatFilled: solid(chat),
    person: line(
      circle(12, 8, 4.5) +
        'M3.500 21c1-4.500 4.500-6 8.500-6s7.500 1.500 8.500 6',
    ),
    personFilled: solid(
      circle(12, 8, 5) + 'M3 22c.5-5.500 4.500-8 9-8s8.500 2.500 9 8z',
    ),
    compose: line('M20 4C12 5 7 10 5 19M20 4c0 7-4 11-12 11M3 22l2-3'),
    reply: line(chat),
    retweet: line(
      'M5 14V9a3 3 0 0 1 3-3h11m-3-3 3 3-3 3M19 10v5a3 3 0 0 1-3 3H5m3 3-3-3 3-3',
    ),
    heart: line(heart),
    heartFilled: solid(heart),
    bookmark: line(mark),
    bookmarkFilled: solid(mark),
    share: line('M12 15V3M7 8l5-5 5 5M4 14v6h16v-6'),
    more: line(circle(12, 12, 9.5) + 'M7.500 12h.1M12 12h.1M16.500 12h.1'),
    /* A round songbird facing left */
    logo: solid(
      'M2 9l4.500-1.800C7.500 4.800 9.500 3.500 12 3.500c3.500 0 6 2.600 6 6v1l4.500 5.500-5.500-.8C15.500 18 13 19.500 10.500 19.500c-4 0-6.500-3-6.500-7v-2zM9.500 7.300a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zM9 19h1.800v2.500H9zm4-.5h1.800v3H13z',
    ),
  }
})()
