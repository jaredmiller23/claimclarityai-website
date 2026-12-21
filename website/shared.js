// All examples run in memory. The controls change only this page.
const find = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`

const nav = find('#nav')
const menu = find('.toggle')
const dropdown = find('#trades')
const dialog = find('dialog')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu')
  nav.classList.toggle('open', open)
  if (dropdown && !open) dropdown.open = false
}

menu.onclick = () => {
  toggleMenu(!nav.classList.contains('open'))
  if (nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll: true})
}
document.addEventListener('click', event => {
  if (dropdown && !dropdown.contains(event.target)) dropdown.open = false
  if (nav.classList.contains('open') && !event.composedPath().includes(menu) && !nav.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (dropdown?.open) {
    dropdown.open = false
    dropdown.querySelector('summary').focus()
  } else if (nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
all('nav a').forEach(link => link.onclick = () => toggleMenu(false))

// Each decision replaces the previous controls. Closing or replaying clears the sample.
const job = find('#job')
const facts = rows => `<dl>${rows.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl>`
const note = text => `<blockquote>${text}</blockquote>`
// Like facts(), only render the site's fixed sample data. Never use form input here.
const ticket = (symbol, title, detail) => `<div class="ticket job-ticket">${icon(symbol)}
  <div><strong>${title}</strong><small>${detail}</small></div></div>`

function screen(role, title, content, actions) {
  job.innerHTML = `<p class="role">${role}</p><h2 id="demo-title" tabindex="-1">${title}</h2>
    ${content}<div class="choices"></div>`
  for (const [label, action, style = 'dark'] of actions) {
    const button = document.createElement('button')
    button.className = 'pill ' + style
    button.textContent = label
    button.onclick = () => {
      if (button.isConnected) action()
    }
    job.querySelector('.choices').append(button)
  }
  if (!dialog.open) dialog.showModal()
  find('#demo-title').focus({preventScroll: true})
  dialog.scrollTop = 0
}

function offerWalkthrough(href = find('#plan').href) {
  const link = document.createElement('a')
  link.className = 'visit-link'
  link.href = href
  link.innerHTML = 'Plan my walkthrough' + icon('arrow')
  link.onclick = () => dialog.close()
  job.append(link)
}

find('.dismiss').onclick = () => dialog.close()
dialog.addEventListener('close', () => {
  if (!dialog.open) job.replaceChildren()
})
