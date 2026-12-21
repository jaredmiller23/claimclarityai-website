// A single fictional request. No transport, browser storage or outbound reply.
const find = id => document.getElementById(id)
const form = document.querySelector('form')
const trade = find('trade')
const issue = find('issue')
let usingExample = false
const examples = {
  roofing: ['We lose track of who promised to call after a door knock.', 'a roofing job'],
  hvac: ['We have to call the tech back to find out which unit needs the part.', 'an HVAC service call'],
  septic: ['We call every driver to find room for one more pump-out.', 'a septic route'],
  other: ['We spend the morning chasing updates from the field.', 'a job']
}
function showTrade() {
  const key = trade.value || 'roofing'
  const photo = 'assets/' + (key === 'other' ? 'office' : key) + '.webp'
  if (find('scene').getAttribute('src') !== photo) find('scene').src = photo
  issue.placeholder = trade.value ? examples[key][0] : 'Where does a job get stuck?'
  find('draft-label').textContent = trade.value ? trade.selectedOptions[0].textContent + ' draft' : 'Sample draft'
  if (usingExample) issue.value = trade.value ? examples[key][0] : ''
}
trade.onchange = showTrade
issue.oninput = () => { usingExample = false }

find('sample').onclick = () => {
  if (!trade.value) trade.value = 'roofing'
  usingExample = true
  showTrade()
  find('person').value = 'Jordan Ellis'
  find('email').value = 'jordan@example.com'
  issue.focus()
}

function assignReply(taken) {
  const ticket = find('next')
  ticket.classList.toggle('claimed', taken)
  ticket.querySelector('strong').textContent = taken ? 'Maya owns it' : 'Unassigned'
  ticket.querySelector('small').textContent = taken ? 'Review the reply' : 'Needs a reply'
  find('take').hidden = taken
}

function clearSample() {
  form.reset()
  usingExample = false
  find('receipt').hidden = true
  document.querySelector('details').open = false
  for (const id of ['first', 'contact', 'address', 'note', 'reply', 'error']) find(id).textContent = ''
  assignReply(false)
  form.hidden = false
}

function start() {
  clearSample()
  const requested = new URLSearchParams(location.search).get('trade')
  if (Object.hasOwn(examples, requested)) trade.value = requested
  showTrade()
}

form.onsubmit = event => {
  event.preventDefault()
  if (form.hidden) return
  if (find('unavailable').checked) {
    find('unavailable').checked = false
    find('error').textContent = 'The sample inbox is unavailable. Your details are still here. Try again with the same button.'
    return
  }

  find('error').textContent = ''
  const name = find('person').value.trim()
  const first = name.split(/\s+/)[0]
  const detail = issue.value.trim()
  const job = examples[trade.value][1]
  find('first').textContent = first
  find('contact').textContent = name + ' · ' + trade.selectedOptions[0].textContent
  find('address').textContent = find('email').value
  find('note').textContent = detail || 'No frustration specified.'
  find('reply').textContent = 'Hi ' + first + ', thanks for reaching out. ' +
    (detail ? 'Could you walk me through the last time that happened on ' + job + '?'
           : 'What part of ' + job + ' should we look at together?')
  form.hidden = true
  find('receipt').hidden = false
  find('result').focus()
}
find('take').onclick = () => {
  assignReply(true)
  find('clear').focus({preventScroll: true})
}
find('clear').onclick = () => {
  start()
  find('person').focus()
}
window.addEventListener('pagehide', clearSample)
window.addEventListener('pageshow', event => { if (event.persisted) start() })
start()
