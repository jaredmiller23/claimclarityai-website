// No internet, credentials, or real form submissions. Playwright supplies every response.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { chromium, webkit } = require('playwright-core')

const root = resolve(__dirname, '../website')
const site = 'https://claimclarityai.com'
const formURL = site + '/walkthrough'
const formName = 'jobclarity-walkthrough'

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' · walkthrough intake', async t => {
    const browser = await engine.launch(engine === chromium ? {channel: 'chromium'} : {})
    t.after(() => browser.close())
    // WebKit's offline mode rejects navigation before the route handler can fulfill it.
    // A closed local proxy blocks outbound traffic even if a request ever skips interception.
    const context = await browser.newContext({ proxy: {server:'http://127.0.0.1:1'}, serviceWorkers: 'block', reducedMotion: 'reduce', hasTouch: true })
    const page = await context.newPage()
    page.setDefaultTimeout(4500)
    const errors = [], posts = []
    let register = true
    let respond = route => route.fulfill({status: 503})
    page.on('pageerror', e => errors.push(e.message))
    await context.route('**/*', async route => {
      const request = route.request()
      const url = new URL(request.url())
      if (request.method() === 'POST') {
        posts.push(request)
        return respond(route)
      }
      if (![site, 'https://preview.test'].includes(url.origin) || request.method() !== 'GET') {
        errors.push(request.url())
        return route.abort()
      }
      let path = url.pathname === '/walkthrough' ? '/walkthrough.html' : url.pathname
      if (path.endsWith('/')) path += 'index.html'
      if (path === '/favicon.ico') return route.fulfill({status:204})
      if (path === '/walkthrough.html') {
        let html = readFileSync(resolve(root, 'walkthrough.html'), 'utf8')
        assert.ok(html.includes('data-netlify="true"'))
        assert.ok(html.includes('netlify-honeypot="bot-field"'))
        assert.ok(html.includes('name="' + formName + '"'))
        if (register) html = html.replace('data-netlify="true"', '').replace(/<form [^>]+>/, '$&<input type="hidden" name="form-name" value="' + formName + '">')
        return route.fulfill({body:html, contentType:'text/html; charset=utf-8'})
      }
      return route.fulfill({path:resolve(root, '.' + path)})
    })
    const get = selector => page.locator(selector)
    const submit = get('button[type=submit]')
    const screen = async width => {
      await page.setViewportSize({width, height:844})
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    }
    const capture = async name => {
      if (process.env.PROOF_DIR) await page.screenshot({path:resolve(process.env.PROOF_DIR, engine.name() + '-' + name + '.png'), fullPage:true})
    }
    await t.test('previews and unregistered builds cannot send', async () => {
      await page.goto('https://preview.test/walkthrough?trade=hvac')
      assert.ok(await submit.isDisabled())
      assert.match(await get('#availability').innerText(), /Preview only/)
      register = false
      await page.goto(formURL)
      assert.ok(await submit.isDisabled())
      assert.match(await get('#availability').innerText(), /unavailable/)
      register = true
      assert.equal(posts.length, 0)
      assert.equal(await get('#person').isDisabled(), true)
    })
    await t.test('all trades, narrow screens and unrecognized links', async () => {
      for (const trade of ['roofing', 'hvac', 'septic', 'other', 'constructor']) {
        await page.goto(formURL + '?trade=' + trade + '#crew=__proto__&topic=unknown')
        assert.equal(await get('#trade').inputValue(), trade === 'constructor' ? '' : trade)
        assert.equal(await get('#issue').inputValue(), '')
        assert.ok(await submit.isEnabled())
        assert.ok(await get('#scene').evaluate(img => img.naturalWidth > 0))
        for (const w of [320, 390, 768, 834, 1280]) {
          await screen(w)
          assert.ok((await get('#trade').boundingBox()).height >= 44)
        }
      }
      assert.equal(posts.length, 0)
    })
    await t.test('finish a fictional route and open the matching request without sending', async () => {
      await screen(390)
      await page.goto(site + '/')
      await get('.selector [data-trade=septic]').click()
      await get('.pitch button').click()
      await page.getByRole('button', {name: 'Keep the original route'}).click()
      await get('dialog .visit-link').click()
      await page.waitForURL(/walkthrough.*trade=septic/)
      assert.equal(await get('#trade').inputValue(), 'septic')
      assert.equal(await get('#issue').inputValue(), '')
      assert.equal(posts.length, 0)
    })
    await t.test('bring a preset from the roofing demo and edit it before sending', async () => {
      await screen(390)
      await page.goto(site + '/roofing/#walkthrough')
      for (const selector of ['#crew', '#topic']) assert.ok((await get(selector).boundingBox()).height >= 44)
      await get('#crew').selectOption('solo')
      await get('#topic').selectOption('estimate')
      const note = await get('#draft').inputValue()
      await capture('roofing')
      await get('#use-note').tap()
      await page.waitForURL(/walkthrough.*trade=roofing#crew=solo&topic=estimate/)
      assert.equal(await get('#issue').inputValue(), note)
      assert.match(note, /my own jobs.*which roofs/)
      await get('#trade').selectOption('septic')
      assert.equal(await get('#issue').inputValue(), '')
      await get('#issue').fill('My own question')
      await get('#trade').selectOption('hvac')
      assert.equal(await get('#issue').inputValue(), 'My own question')
      assert.equal(posts.length, 0)
    })
    await t.test('no empty names, test addresses, incomplete emails, bots, or automatic posts', async () => {
      await page.goto(formURL + '?trade=roofing')
      await screen(390)
      await capture('phone')
      await screen(1280)
      await capture('desktop')
      await get('#person').fill('   ')
      await get('#email').fill('crew@contractor.test')
      await submit.tap()
      await get('#person').fill('  Fictional Crew  ')
      for (const email of ['incomplete', 'name@host', 'jordan@example.com']) {
        await get('#email').fill(email)
        await submit.tap()
        assert.equal(await get('#email').evaluate(e => e.checkValidity()), false)
      }
      await get('#email').fill('crew+roof@contractor.test')
      await get('[name=bot-field]').evaluate(e => {e.value = 'ignore'})
      await submit.tap()
      await get('[name=bot-field]').evaluate(e => {e.value = ''})
      assert.equal(posts.length, 0)
    })
    await t.test('failure keeps edits, retry shares a reference, double tap only sends once', async () => {
      await screen(390)
      const before = page.url()
      const note = 'Which A/C part? + estimate & café'
      await get('#issue').fill(note)
      await submit.tap()
      await get('#error:not(:empty)').waitFor()
      assert.ok(await get('#receipt').isHidden())
      assert.equal(await get('#issue').inputValue(), note)
      assert.equal(await get('#email').inputValue(), 'crew+roof@contractor.test')
      assert.equal(posts.length, 1)
      await capture('failure')
      let finish
      respond = route => new Promise(resolve => { finish = async () => {await route.fulfill({status:200, body:'OK'}); resolve()} })
      const posted = page.waitForRequest(request => request.method() === 'POST')
      await submit.tap()
      await posted
      assert.ok(await submit.isDisabled())
      await get('form').evaluate(form => form.requestSubmit())
      await finish()
      await get('#receipt').waitFor()
      assert.equal(posts.length, 2)
      assert.equal(posts[0].postData(), posts[1].postData())
      const req = posts[1]
      assert.equal(req.url(), site + '/')
      assert.equal(req.headers().referer, undefined)
      assert.match(req.headers()['content-type'], /^application\/x-www-form-urlencoded/)
      const data = new URLSearchParams(req.postData())
      assert.match(data.get('reference'), /^JC-[0-9A-F]{8}$/)
      assert.deepEqual(Object.fromEntries(data), {
        'form-name':formName, subject:'JobClarity walkthrough request · %{submissionId}',
        reference:data.get('reference'), 'bot-field':'', name:'Fictional Crew', email:'crew+roof@contractor.test',
        trade:'roofing', message:note
      })
      assert.ok((await get('#receipt-id').innerText()).includes(data.get('reference')))
      assert.match(await get('#receipt').innerText(), /No appointment/)
      assert.equal(await page.evaluate(() => document.activeElement.id), 'result')
      assert.equal(await get('#email').inputValue(), '')
      assert.equal(page.url(), before)
      assert.equal(await page.evaluate(() => sessionStorage.length + localStorage.length), 0)
      await get('form').evaluate(form => form.requestSubmit())
      assert.equal(posts.length, 2)
      await capture('receipt')
    })
    await t.test('network loss leaves the form editable and keyboard retry can succeed', async () => {
      const count = posts.length
      respond = route => route.abort('failed')
      await page.goto(formURL)
      await get('#person').fill('Sample Contractor')
      await get('#email').fill('office@contractor.test')
      await get('#trade').selectOption('other')
      await submit.press('Enter')
      await get('#error:not(:empty)').waitFor()
      assert.ok(await get('#receipt').isHidden())
      assert.ok(await submit.isEnabled())
      assert.equal(await get('#trade').inputValue(), 'other')
      respond = route => route.fulfill({status: 200, body:'OK'})
      await submit.press('Enter')
      await get('#receipt').waitFor()
      assert.equal(posts.length, count + 2)
      assert.equal(posts.at(-1).postData(), posts.at(-2).postData())
    })
    assert.deepEqual(errors, [])
  })
}
