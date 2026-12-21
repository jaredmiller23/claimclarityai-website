// Fictional, cumulative maximum hail sizes in inches. One row per grid row,
// one column per grid column. Smoothing is visual only. A street always reads its cell.
const samples = [
  [0, 0, 0, 0, 0, .5, 1, 1.25],
  [0, 0, .5, .75, 1, 1.5, 1.75, 1],
  [0, .5, 1.25, 1.75, 2, 1.25, .75, .5],
  [.75, 1.25, 1.75, 1.5, 1, 1.25, 1, .5],
  [1.25, 1.5, 1, .75, .5, 1, .5, 0],
  [1, .75, .5, 0, 0, .5, 0, 0]
]
const streets = {
  willow: {street: 'Willow Lane', number: 42, col: 3, row: 2},
  cedar: {street: 'Cedar Drive', number: 16, col: 5, row: 4, flipped: true}
}
const frame = find('#frame')
const playback = find('#playback')
const map = find('.map')
let timer

function reading(row, col) {
  const peak = samples[row][col]
  // The example storm builds west to east over four sample windows.
  if (!peak || col > frame.valueAsNumber * 2 + 2) return 0
  return Math.min(peak, Math.max(.5, 1.5 + frame.valueAsNumber - col / 2))
}

function renderStorm() {
  const end = ['4:15', '4:30', '4:45', '5:00'][frame.valueAsNumber]
  find('#time-window').textContent = '4:00–' + end + ' PM'
  frame.setAttribute('aria-valuetext', '4 PM to ' + end + ' PM')
  find('#hail').innerHTML = samples.map((cells, row) => cells.map((_, col) => {
    const inches = reading(row, col)
    if (!inches) return ''
    const band = inches >= 1.5 ? 'high' : inches >= 1 ? 'mid' : 'low'
    return `<rect class="${band}" x="${col * 100}" y="${row * 100}" width="100" height="100"/>`
  }).join('')).join('')
  for (const [key, {row, col}] of Object.entries(streets)) {
    const size = reading(row, col)
    find(`.street-list [data-street="${key}"] span`).textContent = size ? size.toFixed(2) + ' in' : 'No reading'
  }
}

function stopStorm() {
  clearInterval(timer)
  timer = null
  playback.setAttribute('aria-label', 'Play storm')
  playback.innerHTML = icon('play')
}

function layer(view) {
  map.dataset.view = view
  all('[data-layer]').forEach(button => button.setAttribute('aria-pressed', button.dataset.layer === view))
}

all('[data-layer]').forEach(button => button.onclick = () => {
  if (button.dataset.layer === 'off') stopStorm()
  layer(button.dataset.layer)
})
playback.onclick = () => {
  if (timer) return stopStorm()
  if (map.dataset.view === 'off') layer('swath')
  if (frame.value === frame.max) frame.value = frame.min
  renderStorm()
  playback.setAttribute('aria-label', 'Pause storm')
  playback.innerHTML = icon('pause')
  timer = setInterval(() => {
    frame.stepUp()
    renderStorm()
    if (frame.value === frame.max) stopStorm()
  }, 1100)
}
frame.oninput = () => { stopStorm(); renderStorm() }
all('[data-street]').forEach(button => {
  const area = streets[button.dataset.street]
  if (map.contains(button)) {
    button.style.left = (area.col + .5) * 100 / samples[0].length + '%'
    button.style.top = (area.row + .5) * 100 / samples.length + '%'
  }
  button.onclick = () => {
    stopStorm()
    const inches = reading(area.row, area.col)
    playKnock({...area, hail: inches ? inches.toFixed(2) : null})
  }
})
renderStorm()

function scope(includeGarage) {
  const garage = gable(20, 20, 4)
  const feet = gable(48, 30, 6) + (includeGarage ? garage : 0)
  all('[data-garage]').forEach(button => button.setAttribute('aria-pressed', (button.dataset.garage === 'yes') === includeGarage))
  find('#garage').classList.toggle('included', includeGarage)
  find('#square-feet').textContent = Math.round(feet).toLocaleString('en-US') + ' sq ft'
  find('#scope-status').textContent = includeGarage ? 'Garage included · Adds ' + Math.round(garage) + ' sq ft' : 'House only · Garage excluded'
  find('#open-calculator').href = 'roofing-squares-calculator.html?garage=' + (includeGarage ? 'yes' : 'no')
}
all('[data-garage]').forEach(button => button.onclick = () => scope(button.dataset.garage === 'yes'))
scope(false)

// Only the two preset choices travel in the fragment. The note stays editable on the next page.
const draft = find('#draft')
const copyStatus = find('#copy-status')
const initialStatus = copyStatus.textContent
function prepareRequest() {
  const crew = find('#crew').value
  const topic = find('#topic').value
  draft.value = roofingNote(crew, topic)
  find('#use-note').hash = new URLSearchParams({crew, topic})
  copyStatus.textContent = initialStatus
  find('#draft-status').textContent = 'Draft only'
}
find('#crew').onchange = prepareRequest
find('#topic').onchange = prepareRequest
find('#copy-request').onclick = async () => {
  const message = draft.value
  try {
    await navigator.clipboard.writeText(message)
    if (message !== draft.value) return
    find('#draft-status').textContent = 'Copied'
    copyStatus.textContent = 'Copied. Nothing was sent.'
  } catch {
    if (message !== draft.value) return
    find('#draft-status').textContent = 'Draft only'
    draft.focus()
    draft.select()
    copyStatus.textContent = 'Your browser couldn’t copy automatically. Use Copy on the selected text. Nothing was sent.'
  }
}
prepareRequest()
