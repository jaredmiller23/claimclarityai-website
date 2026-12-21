// The short guide and both visits show the same ticket. Reconnecting changes
// visibility. Only acceptance changes the owner. No ticket means no call is due.
const offline = {sam: 'On phone only', maya: 'No visit yet', owner: 'Sam', offline: true}
const online = {sam: 'Call due', maya: 'Can see it', owner: 'Sam'}
const homeReminder = '1–3 PM'
function assignedTo(owner, phase = 'due') {
  const task = {due: 'Call due', calling: 'Calling…', missed: 'Try again'}[phase]
  return {
    sam: owner === 'Sam' ? task : 'Handed off',
    maya: owner === 'Maya' ? task : 'With Sam',
    owner, phase
  }
}

function showHandoff(host, state, time, pass = false) {
  const {sam, maya, owner, phase} = state
  const guide = host !== job
  let pair = host.querySelector('.callback-team')
  if (!pair) {
    pair = document.createElement('div')
    pair.className = 'callback-team'
    pair.innerHTML = `
      <div class="rep"><strong>Sam</strong><span></span></div>
      <div class="office"><strong>Maya</strong><span></span></div>
      <div class="ticket-track">
        <div class="ticket call-ticket"><strong>${icon('call')}<span></span></strong><small></small></div>
      </div>`
    host.prepend(pair)
  }
  pair.querySelector('.rep span').textContent = guide ? 'In the field' : sam
  pair.querySelector('.office span').textContent = guide ? 'In the office' : maya
  pair.classList.toggle('offline', !!state.offline)
  pair.classList.toggle('assigned', !!phase)
  pair.classList.toggle('passing', pass && owner === 'Maya')
  const track = pair.querySelector('.ticket-track')
  if (!owner) {
    track.remove()
    return
  }
  pair.dataset.owner = owner
  track.querySelector('span').textContent = owner + (phase === 'calling' ? ' calling' : ' to call')
  const today = phase === 'calling' || phase === 'missed'
  track.querySelector('small').textContent = (today ? 'Today' : 'Tomorrow') +
    (time === 'After lunch' ? ' after lunch' : ', ' + time)
}

function playKnock(area, caller) {
  const {street, number, flipped = false} = area ?? {street: 'Willow Lane', number: 42}
  const neighbor = number - 2
  const address = number + ' ' + street
  const request = '“Call me tomorrow after lunch.”'
  const art = (area ? '../' : '') + 'assets/roofing.svg'
  const defaultTime = area ? 'After lunch' : homeReminder
  const backToMap = () => dialog.close()

  function conclusion(title, content, next = [], replay = false) {
    screen('Job summary', title, content, [
      ...next,
      [area ? 'Back to storm map' : 'Done', backToMap, next.length ? 'outline' : 'dark'],
      ...(replay ? [] : [['Try again', chooseHouse, 'plain']])
    ])
    offerWalkthrough(area ? '#walkthrough' : undefined)
  }

  function chooseHouse() {
    function correct(message) {
      const status = find('.map-hint')
      status.classList.add('correction')
      status.textContent = message + ' Nothing saved.'
    }
    function wrongHouse() {
      correct(neighbor + ' has one roof. Try the other house.')
    }
    screen('At the door · Offline', 'Which house did you visit?',
      (area ? ticket('pin', street, area.hail ? area.hail + ' in radar estimate for both homes' : 'No radar reading in this window') : '') +
      '<p>You just left the house with the detached garage. The homeowner asked for a call tomorrow after lunch.</p>' +
      `<div class="lots ${flipped ? 'flipped' : ''}">
       <img class="illustration" src="${art}" alt="Number ${number} has a detached garage. Number ${neighbor} has a single roof.">
       <span>${neighbor}</span><span>${number}</span><span>${street}</span>
       </div><p class="map-hint" role="status">Tap the main roof or choose an address below.</p>`,
      [[neighbor + ' ' + street, wrongHouse, 'outline'], [address, reviewKnock, 'outline'],
       ...(area ? [['Change street', backToMap, 'plain']] : [])])

    // Only the main roofs and printed numbers are targets in the 600 × 300 drawing.
    find('.illustration').onclick = event => {
      const bounds = event.currentTarget.getBoundingClientRect()
      const u = (event.clientX - bounds.left) * 600 / bounds.width
      const x = flipped ? 600 - u : u
      const y = (event.clientY - bounds.top) * 300 / bounds.height
      const inside = (left, top, right, bottom) => x > left && x < right && y > top && y < bottom
      if (inside(86, 60, 222, 143) || inside(134, 160, 174, 194)) wrongHouse()
      else if (inside(323, 53, 447, 144) || inside(365, 160, 405, 194)) reviewKnock()
      else correct('Tap the main roof or an address.')
    }
  }

  function reviewKnock(reminder = defaultTime) {
    screen('At the door · Offline', address, note(request) +
      (area ? '<details open class="suggestion"><summary>ARIA suggestion · Sample</summary><p>Call tomorrow after lunch to ask about a roof inspection. The homeowner hasn’t agreed to a visit yet.</p></details>' : '') +
      '<label for="window">Your reminder for tomorrow</label><select id="window"><option>After lunch</option><option>1–3 PM</option><option>3–5 PM</option></select>' +
      '<p class="small">Only your team sees this time.</p>',
      [['Save callback on phone', () => onPhone(find('#window').value)],
       ['What if they decline?', () => refusal(find('#window').value), 'outline'], ['Change house', chooseHouse, 'plain']])
    find('#window').value = reminder
  }

  function refusal(reminder) {
    screen('At the door · Offline', 'The homeowner changes their mind.',
      note('“Actually, no thanks. Please don’t call.”') +
      `<p>Record the visit at ${address} without opening a lead or scheduling a call.</p>`,
      [['Save visit only', () => onPhone(null)], ['Back', () => reviewKnock(reminder), 'plain']])
  }

  function onPhone(time) {
    screen('At the door · Offline', 'Saved on this phone',
      facts([['Property', address], ['Visit', time ? 'Callback requested' : 'Declined · No follow-up']]) +
      '<p>The office can’t see this visit yet. Nothing has gone to the homeowner.</p>',
      [['Simulate reconnect', () => time ? office(time) : declined()],
       ['Correct the visit', () => reviewKnock(time ?? defaultTime), 'plain']])
    showHandoff(job, time ? offline : {sam: 'No callback', maya: 'No visit yet', offline: true}, time)
  }

  function declined() {
    conclusion('Visit logged. No follow-up.',
      facts([['Property', address], ['Office record', '1 visit · Declined'], ['New leads', '0'], ['Callbacks', '0']]) +
      '<p>Nobody has contacted the homeowner.</p>')
    showHandoff(job, {sam: 'No callback', maya: 'Visit only'})
  }

  function office(time) {
    screen('Back online · Office view', 'Who’s making the call?', note(request) +
      facts([['Property', address], ['Owner', 'Sam · Field']]) +
      '<p>Sam still owns the call until someone in the office accepts it.</p>',
      [['Take it as Maya', () => assigned('Maya', 'Office', time)],
       ['Keep it with the rep', () => assigned('Sam', 'Field', time), 'outline']])
    showHandoff(job, online, time)
  }

  function assigned(name, role, time) {
    conclusion(name + ' owns the callback.',
      facts([[address, '1 visit · 1 callback'], ['Owner', name + ' · ' + role]]) +
      '<p>Both sides see the assignment. The homeowner is expecting a call after lunch. No call or message has gone out.</p>',
      [['Simulate the call', () => call(name, time)]])
    showHandoff(job, assignedTo(name), time, name === 'Maya')
  }

  function call(name, time) {
    screen('Next afternoon · Simulated call', 'Does the homeowner agree?',
      `<p>${name} calls about ${address}. Try either outcome.</p>` +
      note('“We have an opening Friday at 10 AM for the inspection. Would that work for you?”'),
      [['Yes, Friday works', () => outcome(true)],
       ['No answer', () => outcome(false), 'outline']])
    showHandoff(job, assignedTo(name, 'calling'), time)

    function outcome(answered) {
      const replay = [['Replay the call', () => call(name, time)]]
      if (answered) {
        conclusion('Inspection confirmed.',
          facts([['Property', address], ['Callback', name + ' reached the homeowner'], ['Next visit', 'Friday at 10 AM']]) +
          '<p>The homeowner agreed to the inspection. The original knock stays on the job. Damage still needs to be checked.</p>', replay, true)
        showHandoff(job, {sam: 'Friday at 10 AM', maya: 'Friday at 10 AM'})
      } else {
        conclusion('The call is still open.',
          facts([['Property', address], ['Owner', name], ['Inspection', 'Not booked']]) +
          '<p>No one picked up. The homeowner hasn’t agreed to an inspection. The team can see who needs to try again.</p>', replay, true)
        showHandoff(job, assignedTo(name, 'missed'), time)
      }
    }
  }

  find('.restart').onclick = chooseHouse
  if (caller) call(caller, defaultTime)
  else chooseHouse()
}
