const find = id => document.getElementById(id)
const form = document.querySelector('form')
const fields = find('fields')
const trade = find('trade')
const email = find('email')
const issue = find('issue')
const reference = find('reference')
const examples = {
  roofing: 'We lose track of who promised to call after a door knock.',
  hvac: 'Which unit needs the part? We often have to call the tech back.',
  septic: 'We call every driver to find room for one more pump-out.',
  other: 'We spend the morning chasing updates from the field.'
}

// Netlify injects form-name when it registers the form. Local and preview copies stay read-only.
const live = location.origin === 'https://claimclarityai.com'
const registered = form.elements.namedItem('form-name')?.value === 'jobclarity-walkthrough'
const canSend = live && registered
const requested = new URLSearchParams(location.search).get('trade')
if (Object.hasOwn(examples, requested)) trade.value = requested
const choices = new URLSearchParams(location.hash.slice(1))
const note = trade.value === 'roofing' ? roofingNote(choices.get('crew'), choices.get('topic')) : ''
issue.value = note

function showTrade() {
  const key = trade.value || 'roofing'
  find('scene').src = 'assets/' + (key === 'other' ? 'office' : key) + '.webp'
  issue.placeholder = trade.value ? examples[key] : 'Where does a job get stuck?'
  find('draft-label').textContent = trade.value ? trade.selectedOptions[0].textContent + ' walkthrough' : 'Walkthrough request'
  if (trade.value !== 'roofing' && note && issue.value === note) issue.value = ''
}
trade.addEventListener('change', showTrade)
email.addEventListener('input', () => email.setCustomValidity(''))

function pending(sending) {
  fields.disabled = sending || !canSend
  form.setAttribute('aria-busy', String(sending))
  find('send-label').textContent = sending ? 'Sending…' : 'Send my request'
}

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (!canSend || fields.disabled || form.hidden || form.elements.namedItem('bot-field').value) return
  if (/@example\.(com|net|org)$/i.test(email.value)) {
    email.setCustomValidity('Use an email where our team can reach you.')
    email.reportValidity()
    return
  }
  // Preserve a reference on retries so the team can recognize a repeated request.
  if (!reference.value) reference.value = 'JC-' + crypto.randomUUID().slice(0, 8).toUpperCase()
  const body = new URLSearchParams(new FormData(form))
  body.set('name', find('person').value.trim())
  body.set('message', issue.value.trim())
  find('error').textContent = ''
  pending(true)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch('/', {
      method: 'POST', body, signal: controller.signal, mode: 'same-origin',
      credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    if (!response.ok) throw new Error('Request not confirmed')
  } catch {
    pending(false)
    find('error').textContent = 'We couldn’t confirm your request. Your details are still here. Check your connection and try again.'
    return
  } finally {
    clearTimeout(timeout)
  }

  find('receipt-trade').textContent = find('draft-label').textContent
  find('receipt-id').textContent = 'Reference ' + reference.value
  form.hidden = true
  form.reset()
  reference.value = ''
  form.removeAttribute('aria-busy')
  find('receipt').hidden = false
  find('result').focus()
})

showTrade()
if (canSend) {
  find('availability').hidden = true
} else {
  find('availability').textContent = live
    ? 'Walkthrough requests are temporarily unavailable. Please try again later.'
    : 'Preview only. This copy can’t send requests.'
}
pending(false)
form.hidden = false
