const api = globalThis.browser ?? globalThis.chrome
const form = document.querySelector('form')
const status = document.querySelector('[role=status]')
const names = Object.keys(globalThis.SONGBIRD_ICONS)
let customIcons = {}

const showIcons = () => {
  document.getElementById('loaded').textContent =
    'Loaded: ' + (Object.keys(customIcons).join(', ') || 'none')
}

document.getElementById('names').textContent = names.join(', ')

api.storage.local
  .get({accent: '#2b90d9', siteName: 'Songbird', words: true, customIcons: {}})
  .then(s => {
    form.accent.value = s.accent
    form.siteName.value = s.siteName
    form.words.checked = s.words
    customIcons = s.customIcons
    showIcons()
  })

document.getElementById('files').addEventListener('change', async e => {
  const skipped = []
  for (const file of e.target.files) {
    const name = file.name.replace(/\.svg$/i, '')
    const doc = new DOMParser().parseFromString(
      await file.text(),
      'image/svg+xml',
    )
    const viewBox = doc.documentElement.getAttribute('viewBox')
    /* Only path data is kept, so nothing executable is ever stored */
    const d = [...doc.querySelectorAll('path')]
      .map(p => p.getAttribute('d'))
      .join(' ')
    if (names.includes(name) && viewBox && d) customIcons[name] = {viewBox, d}
    else skipped.push(file.name)
  }
  showIcons()
  status.textContent = skipped.length
    ? `Skipped: ${skipped.join(', ')}`
    : 'Press Save'
})

document.getElementById('clear').addEventListener('click', () => {
  customIcons = {}
  showIcons()
  status.textContent = 'Press Save'
})

form.addEventListener('submit', async e => {
  e.preventDefault()
  await api.storage.local.set({
    accent: form.accent.value,
    siteName: form.siteName.value,
    words: form.words.checked,
    customIcons,
  })
  status.textContent = 'Saved. Reload Bluesky to apply.'
})
