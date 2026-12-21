// Use only the phrases offered by the roofing page, never arbitrary link text.
function roofingNote(crew, topic) {
  const teams = {
    solo: 'I run my own jobs',
    office: 'We have field reps and office staff',
    crews: 'We run several crews'
  }
  const questions = {
    callback: 'how a callback gets from the door to the right person',
    storm: 'how to choose a street after a storm and log the right house',
    estimate: 'how to check which roofs belong in an estimate'
  }
  if (!Object.hasOwn(teams, crew) || !Object.hasOwn(questions, topic)) return ''
  return 'Hi JobClarity, I’d like a roofing walkthrough. ' + teams[crew] +
    '. Could you show me ' + questions[topic] + '?'
}
