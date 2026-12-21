const form = document.querySelector('form')
const garage = document.querySelector('#garage')
const include = document.querySelector('#include')
// Carry the sample scope across pages. Standalone visits still compare both roofs.
include.defaultChecked = new URLSearchParams(location.search).get('garage') !== 'no'
const printButton = document.querySelector('#print')
const fields = [...form.querySelectorAll('input[type=number]')]
const [lengthField, span, pitch, garageLength, garageSpan, garagePitch] = fields
const write = (id, value) => { document.getElementById(id).textContent = value }
const squares = feet => (feet / 100).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})

// Project both gables at the same scale. Only the roof dimensions enter the estimate.
function sketch(length, width, rise) {
  const ridge = width / 2 * rise / 12
  const wall = Math.min(9, width * .45, length * .45)
  const point = (x, y, z) => [x + y, (y - x) * .4 - z * 1.25]
  const a = point(0, 0, 0), b = point(0, width, 0)
  const c = point(length, width, 0), d = point(length, 0, 0)
  const front = point(0, width / 2, ridge), back = point(length, width / 2, ridge)
  const base = [a, b, c].map(([x, y]) => [x, y + wall * 1.25])
  const top = Math.min(d[1], back[1])
  const height = base[1][1] - top
  return {
    width: length + width, top, height,
    draw(id, scale) {
      const svg = document.getElementById(id)
      const offsetX = (280 - (length + width) * scale) / 2
      const offsetY = (170 - height * scale) / 2 - top * scale
      const face = (name, ...points) => '<polygon class="' + name + '" points="' + points.join(' ') + '"/>'
      const courses = []
      for (let i = 1; i < 10; i++) {
        const y = width / 2 * (1 + i / 10)
        const z = ridge * (1 - i / 10)
        courses.push('M' + point(0, y, z) + 'L' + point(length, y, z))
      }
      svg.innerHTML = '<g transform="translate(' + offsetX + ' ' + offsetY + ') scale(' + scale + ')">' +
        face('wall', b, c, base[2], base[1]) + face('end', base[0], a, front, b, base[1]) +
        face('far', a, d, back, front) + face('near', front, back, c, b) +
        '<path d="' + courses.join('') + '"/></g>'
    }
  }
}

function render() {
  // The checkbox in the first legend stays available when its fieldset is disabled.
  garage.disabled = !include.checked
  const invalid = fields.find(input => !input.validity.valid && input.willValidate)
  const estimate = document.querySelector('.estimate')
  printButton.disabled = !!invalid
  estimate.classList.toggle('invalid', !!invalid)
  if (invalid) {
    const building = garage.contains(invalid) ? 'Garage' : 'House'
    const label = invalid.closest('label').firstChild.textContent.trim().toLowerCase()
    write('total', 'Check your dimensions')
    write('difference', '')
    write('area', building + ' ' + label + ' must be between ' + invalid.min + ' and ' + invalid.max + (label === 'pitch' ? ' inches per foot.' : ' feet.'))
    return
  }

  const house = [lengthField.valueAsNumber, span.valueAsNumber, pitch.valueAsNumber]
  const extra = [garageLength.valueAsNumber, garageSpan.valueAsNumber, garagePitch.valueAsNumber]
  const houseArea = gable(...house)
  const extraArea = include.checked ? gable(...extra) : 0
  const area = houseArea + extraArea
  write('total', squares(area))
  write('unit', area === 100 ? 'square' : 'squares')
  write('area', Math.round(area).toLocaleString('en-US') + ' sq ft of roof surface')
  write('house-size', 'House · ' + squares(houseArea))
  write('garage-size', include.checked ? 'Garage · ' + squares(extraArea) : 'Garage excluded')
  write('difference', include.checked
    ? 'Garage included · Adds ' + squares(extraArea) + (extraArea === 100 ? ' square' : ' squares')
    : 'House only · Garage excluded')

  const houseRoof = sketch(...house)
  const garageRoof = include.checked ? sketch(...extra) : null
  const scale = Math.min(260 / Math.max(houseRoof.width, garageRoof?.width ?? 0),
    148 / Math.max(houseRoof.height, garageRoof?.height ?? 0))
  houseRoof.draw('house-view', scale)
  if (garageRoof) garageRoof.draw('garage-view', scale)
}

form.oninput = render
form.querySelector('#restore').onclick = () => {
  form.reset()
  render()
}
form.onsubmit = event => event.preventDefault()
printButton.onclick = () => window.print()
window.addEventListener('pageshow', render)
render()
document.querySelector('.calculator').hidden = false
