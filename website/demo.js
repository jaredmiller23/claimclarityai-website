const trades = {
  roofing: {
    pitch: 'Follow one roofing callback from the front porch to the office.',
    action: 'Try a callback', question: 'Who’s calling back?',
    name: 'Roofing', kind: 'Callback requested', time: '2:14 PM', icon: 'call',
    quote: '“Call me tomorrow after lunch.”', address: '42 Willow Lane',
    drawing: 'Two homes on Willow Lane. Number 42 has a detached garage. Number 40 has a single roof.',
    examples: [
      ['Sam saves the note', 'Before the next knock, Sam picks a reminder for 1–3 PM. The homeowner only asked for a call after lunch. The time is for the team.', offline],
      ['His phone reconnects', 'Maya sees the address, the homeowner’s words and the reminder. She can take the call or leave it with Sam.', online],
      ['Maya accepts the callback', 'Sam can cross it off his list. Maya still needs the homeowner’s OK before she can book the inspection.', assignedTo('Maya')]
    ]
  },
  hvac: {
    pitch: 'Two units, one bad motor. Help the office price the right part for tomorrow’s call.',
    action: 'Try a service call', question: 'Which unit needs work?',
    name: 'HVAC', kind: 'Service note', time: '10:28 AM', icon: 'hvac',
    quote: '“Upstairs unit needs a new motor.”', address: '18 Birch Road',
    drawing: 'An outdoor air conditioning unit with a fan grille and copper pipes.',
    examples: [
      ['Identify the unit', 'Two units serve this house. Keep the motor diagnosis with the upstairs system so the office prices the right part.', 'Upstairs system', '18 Birch Road · Installed in 2022'],
      ['Request a price', 'The technician promised a price tomorrow. Pass the diagnosis and unit details to the office together.', 'Blower motor · Unassigned', 'Upstairs · EL-24 · Price due tomorrow'],
      ['See who owns it', 'Eli takes the quote and the follow-up. The technician can check who’s calling without interrupting the office.', 'Eli to call with a price', 'Tomorrow · Upstairs · EL-24']
    ]
  },
  septic: {
    pitch: 'A caller needs a pump-out before three. Check the route and the room left on your truck.',
    action: 'Try the route', question: 'Can one more stop fit?',
    name: 'Septic', kind: 'Missed call', time: '9:14 AM', icon: 'call',
    quote: '“Can you pump my tank before three?”', address: '76 Cedar Drive',
    drawing: 'A route from Birch Road to Mill Road with a possible stop on Cedar Drive along the way.',
    examples: [
      ['Check the route', 'A caller needs a 1,000-gallon tank pumped before three. Check the space in the truck and the drive to your next appointment.', '76 Cedar Drive', '1,200 gallons of space on the truck'],
      ['Offer a time', 'Preview a reply with a 1 PM arrival. The new stop stays off your confirmed route until the caller agrees.', '1 PM arrival proposed', 'Mill Road stays at 2:30 PM'],
      ['Nora accepts the stop', 'The gate instructions travel with the stop. If Nora had declined, the original route would have stayed intact.', 'Cedar Drive · 1 PM confirmed', 'Use the back gate']
    ]
  }
}

const steps = all('.steps button')
let trade = 'roofing'

function continueCall(owner) {
  find('#demo-name').textContent = 'Roofing demo'
  dialog.addEventListener('close', () => showExample(0), {once: true})
  playKnock(undefined, owner)
}

function showExample(index, kept = false) {
  const example = trades[trade].examples[index]
  steps.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
  if (trade === 'roofing') {
    const next = find('#advance')
    const alternate = find('#alternate')
    const final = steps[2]
    final.querySelector('strong').textContent = kept ? 'Sam keeps the callback' : trades.roofing.examples[2][0]
    final.querySelector('.explain').textContent = kept
      ? 'Maya can check who’s calling without asking Sam. He’ll call tomorrow to see if the homeowner wants an inspection.'
      : trades.roofing.examples[2][1]
    const host = find('#portraits')
    const state = kept ? assignedTo('Sam') : example[2]
    const pass = host.querySelector('[data-owner="Sam"]') && index === 2 && !kept
    showHandoff(host, state, homeReminder, pass)
    find('#handoff-status').textContent = kept ? 'Sam kept the callback. Maya can see who’s calling.' : [
      'Sam’s offline. Only his phone has the note.',
      'Maya can see the note. Sam still owes the call.',
      'Maya accepted. She still needs to make the call.'
    ][index]
    next.textContent = ['Reconnect Sam’s phone', 'Accept as Maya', 'Simulate the call'][index]
    next.onclick = () => index === 2 ? continueCall(state.owner) : showExample(index + 1)
    alternate.hidden = index === 0
    alternate.textContent = index === 1 ? 'Keep it with Sam' : 'Try again'
    alternate.onclick = () => {
      if (index === 1) showExample(2, true)
      else showExample(0)
      next.focus({preventScroll: true})
    }
    return
  }
  find('.badge').innerHTML = icon(['pin', trades[trade].icon, 'check'][index])
  find('#caption').textContent = example[2]
  find('#caption-info').textContent = example[3]
}

function selectTrade(key) {
  trade = key
  const {name, kind, time, quote, address, drawing, examples, icon: symbol, pitch, action, question} = trades[key]
  all('[data-trade]').forEach(button => button.setAttribute('aria-pressed', button.dataset.trade === key))
  find('.scene').src = `assets/${key}.webp`
  find('.pitch p').textContent = 'Field service software for contractors. ' + pitch
  find('.pitch button span').textContent = action
  find('.jump span').textContent = key === 'roofing' ? 'Pass the ticket' : 'How it works'
  find('.jump').hash = key === 'roofing' ? 'callback' : 'how'
  find('#how-title').textContent = question
  find('.how').classList.toggle('callback', key === 'roofing')
  find('.note-icon').innerHTML = icon(symbol)
  find('#note-kind').textContent = kind
  find('#time').textContent = time
  find('#quote').textContent = quote
  find('#address').textContent = address
  find('#drawing').src = `assets/${key}.svg`
  find('#drawing').alt = drawing
  find('#example').textContent = `Try the ${key === 'hvac' ? name : key} demo`
  find('#plan').href = 'walkthrough.html?trade=' + key
  steps.forEach((button, i) => {
    button.querySelector('strong').textContent = examples[i][0]
    button.querySelector('.explain').textContent = examples[i][1]
  })
  find('.lots').classList.toggle('plain-art', key !== 'roofing')
  showExample(0)
}

all('[data-trade]').forEach(button => button.onclick = () => {
  selectTrade(button.dataset.trade)
  if (nav.contains(button)) {
    toggleMenu(false)
    find('.selector [aria-pressed=true]').focus({preventScroll: true})
  }
})
steps.forEach((button, index) => button.onclick = () => {
  if (button.getAttribute('aria-pressed') !== 'true') showExample(index)
})
selectTrade(trade)

function finish(title, content) {
  screen('Job summary', title, content, [
    ['Done', () => dialog.close(), 'dark'],
    ['Try again', start, 'plain']
  ])
  offerWalkthrough()
}

function chooseUnit(missed = false) {
  screen('Service visit · 18 Birch Road', 'Which unit needs work?',
    note('“Upstairs unit needs a new blower motor. I promised a call tomorrow with a price.”') +
    (missed ? '<p class="correction">That’s the downstairs unit. Its service history hasn’t changed. Check the note again.</p>' : ''),
    [['Downstairs · Installed 2018', () => chooseUnit(true), 'outline'],
     ['Upstairs · Installed 2022', unitReview, 'outline']])
}

function unitReview() {
  screen('Technician · 18 Birch Road', 'Upstairs system',
    ticket('hvac', 'Blower motor · EL-24', 'Call tomorrow with a price') +
    '<p>Pass the diagnosis and model to the office for pricing. The repair stays open.</p>',
    [['Request a price', quoteRequest], ['Change unit', start, 'plain']])
}

function quoteRequest() {
  screen('Office view · 18 Birch Road', 'A motor to price',
    note('“Upstairs unit needs a new blower motor. I promised a call tomorrow with a price.”') +
    ticket('hvac', 'Blower motor · Unassigned', 'Upstairs · EL-24 · Price due tomorrow'),
    [['Take the quote as Eli', () => finish('Eli owns the quote.',
      ticket('call', 'Eli to call with a price', 'Tomorrow · Upstairs · EL-24') +
      facts([['Property', '18 Birch Road'], ['Repair', 'Open']]) +
      '<p>The technician can see Eli’s name. The downstairs history is unchanged. No quote has gone to the customer.</p>')],
     ['Send back for correction', start, 'plain']])
}

function route() {
  screen('Driver · Missed call', 'Can you fit in one more stop?',
    note('“Can you pump my 1,000-gallon tank before three? 76 Cedar Drive. Use the back gate.”') +
    ticket('pin', '76 Cedar Drive · Possible stop', '1–1:45 PM · 1,000 gallons') +
    facts([['12:40 PM', 'Leave Birch Road'], ['2:10 PM', 'Arrive for 2:30 at Mill Road']]) +
    '<p>You have 1,200 gallons of space. That leaves 200 gallons and 20 minutes to spare.</p>',
    [['Preview a 1 PM offer', offer], ['Keep the original route', () => routeUnchanged(false), 'outline']])
}

function offer() {
  screen('Driver · Proposed stop', 'Waiting for a yes',
    ticket('pin', '76 Cedar Drive · 1 PM proposed', 'Draft for Nora · Still off the route') +
    note('“Hi Nora, I can be there at 1 PM today. I’ll use the back gate. Does that work?”') +
    '<p>Your two confirmed stops haven’t changed. Try either response.</p>',
    [['Simulate a yes', () => finish('Cedar Drive is confirmed.',
      ticket('check', '76 Cedar Drive · 1 PM confirmed', 'Use the back gate') +
      facts([['12:40 PM', 'Leave Birch Road'], ['1 PM', '76 Cedar Drive'], ['2:30 PM', 'Mill Road']]) +
      '<p>Three stops on the route. The visit is booked in the demo. Pumping and billing are still pending.</p>')],
     ['Simulate a no', () => routeUnchanged(true), 'outline'], ['Back', start, 'plain']])
}

function routeUnchanged(declined) {
  finish('Your route is unchanged.',
    ticket('pin', 'Cedar Drive stays off the route', declined ? 'Nora declined the offer.' : 'No time was offered.') +
    facts([['12:40 PM', 'Leave Birch Road'], ['2:30 PM', 'Mill Road']]) +
    '<p>No service or charge was recorded.</p>')
}

function start() {
  find('.restart').onclick = start
  find('#demo-name').textContent = trades[trade].name + ' demo'
  const openJob = {roofing: () => playKnock(), hvac: chooseUnit, septic: route}
  openJob[trade]()
}

all('[data-demo]').forEach(button => button.onclick = () => {
  if (button.dataset.demo) selectTrade(button.dataset.demo)
  start()
})
