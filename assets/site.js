// CLINOSIS website: menu, the "subscribe" dialog (demo or WhatsApp), header shadow, reveal on scroll.
// No cookies, no tracking, nothing sent anywhere.
(() => {
  const W = window.CLINOSIS_WA || {}
  const wa = (text) => `https://wa.me/${W.phone}?text=${encodeURIComponent(text)}`

  // header: solid white at the top of the page, glass after the first 140 px (owner, 15 Dec 2026)
  const top = document.querySelector('.top')
  const onScroll = () => {
    if (!top) return
    top.classList.toggle('scrolled', window.scrollY > 4)
    top.style.setProperty('--solid', Math.max(0, 1 - window.scrollY / 140).toFixed(3))
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // menu on tablets and phones: the same button closes it, so does a click outside, a link or Esc
  const menuBtn = document.querySelector('[data-menu]')
  const nav = document.getElementById('nav')
  const setMenu = (open) => {
    if (!menuBtn || !nav) return
    nav.classList.toggle('open', open)
    menuBtn.setAttribute('aria-expanded', String(open))
  }
  menuBtn && menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!nav.classList.contains('open')) })
  nav && nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false) })
  document.addEventListener('click', (e) => { if (nav && nav.classList.contains('open') && !nav.contains(e.target)) setMenu(false) })


  // subscribe dialog: two ways to start, both open WhatsApp with a ready message
  const dlg = document.getElementById('dlg')
  let last = null
  const openDlg = (plan, from) => {
    if (!dlg) return
    last = from
    const line = dlg.querySelector('[data-plan-line]')
    line.hidden = !plan
    line.textContent = plan ? W.plan.replace('@@', plan) : ''
    dlg.querySelector('[data-wa=demo]').href = wa(plan ? W.demo.replace('@@', plan) : W.demo0)
    dlg.querySelector('[data-wa=chat]').href = wa(plan ? W.chat.replace('@@', plan) : W.chat0)
    dlg.hidden = false
    document.body.style.overflow = 'hidden'
    dlg.querySelector('.dlg-opt').focus()
  }
  const closeDlg = () => {
    if (!dlg || dlg.hidden) return
    dlg.hidden = true
    document.body.style.overflow = ''
    last && last.focus()
  }
  document.querySelectorAll('[data-subscribe]').forEach((b) => b.addEventListener('click', () => openDlg(b.dataset.subscribe || '', b)))
  dlg && dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]') || e.target.closest('.dlg-opt')) closeDlg() })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (dlg && !dlg.hidden) closeDlg()
    else setMenu(false)
  })
  // keep the keyboard inside the dialog
  dlg && dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return
    const f = [...dlg.querySelectorAll('a, button')]
    const i = f.indexOf(document.activeElement)
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() }
  })

  // pricing: two tabs (Clinics / Medical Centers) and one calculator that moves both plan cards
  const tabs = [...document.querySelectorAll('.ptabs [role=tab]')]
  const showTab = (tab, focus) => {
    tabs.forEach((b) => {
      const on = b === tab
      b.setAttribute('aria-selected', String(on))
      b.tabIndex = on ? 0 : -1
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on
    })
    if (focus) tab.focus()
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => showTab(b))
    b.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); showTab(tabs[1 - i], true) } })
  })
  const toCenters = document.querySelector('[data-to-centers]')
  toCenters && toCenters.addEventListener('click', () => { showTab(tabs[1], true); document.querySelector('.ptabs').scrollIntoView({ block: 'start' }) })

  const calc = document.querySelector('[data-calc]')
  if (calc) {
    const box = { s: calc.querySelector('#calc-s'), d: calc.querySelector('#calc-d') }
    const note = calc.querySelector('.calc-note')
    const cards = [...document.querySelectorAll('[data-plan]')]
    const sums = [...calc.querySelectorAll('[data-sum]')]
    const v = { s: 1, d: 1 }
    const num = (n) => n.toLocaleString('en-US')
    const price = (c) => v.s * c.dataset.spec + (v.d - v.s) * c.dataset.extra
    const draw = () => {
      for (const k of ['s', 'd']) {
        box[k].value = v[k]
        const low = k === 's' ? 1 : v.s
        calc.querySelector(`[data-step=${k}][data-by="-1"]`).disabled = v[k] <= low
        calc.querySelector(`[data-step=${k}][data-by="1"]`).disabled = v[k] >= +box[k].dataset.max
      }
      const prices = cards.map(price)
      cards.forEach((c, i) => {
        c.querySelector('[data-price]').textContent = num(prices[i])
        sums[i].textContent = num(prices[i])
        c.querySelector('[data-plan-wa]').href = wa(c.dataset.msg.replace('{s}', v.s).replace('{d}', v.d).replace('{p}', num(prices[i])))
        const diff = c.querySelector('[data-diff]')
        if (diff) diff.textContent = diff.dataset.diff.replace('{n}', num(prices[i] - prices[0]))
      })
      calc.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === `${v.s},${v.d}`)))
    }
    // doctors never go under the number of specialties; the note lights when that rule moved a number
    const set = (s, d) => {
      const fit = (n, k) => Math.min(Math.max(Math.round(n) || 1, 1), +box[k].dataset.max)
      v.s = fit(s, 's')
      const want = fit(d, 'd')
      v.d = Math.max(want, v.s)
      note.classList.toggle('on', v.d !== want)
      draw()
    }
    // Arabic and Persian digits are read too
    const read = (x) => parseInt(x.value.replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, (c) => c.charCodeAt(0) - 0x6F0).replace(/\D/g, ''), 10)
    calc.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const by = +b.dataset.by
      b.dataset.step === 's' ? set(v.s + by, v.d) : set(v.s, v.d + by)
    }))
    calc.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => set(...b.dataset.preset.split(',').map(Number))))
    for (const k of ['s', 'd']) {
      box[k].addEventListener('focus', () => box[k].select())
      box[k].addEventListener('change', () => { const n = read(box[k]); k === 's' ? set(n, v.d) : set(v.s, n) })
      box[k].addEventListener('keydown', (e) => {
        const by = { ArrowUp: 1, ArrowDown: -1 }[e.key]
        if (by) { e.preventDefault(); k === 's' ? set(v.s + by, v.d) : set(v.s, v.d + by) }
      })
    }
    draw() // a page the browser restored starts from the same numbers as its boxes
  }

  // gentle rise as sections come into view
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) } }), { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('.feat, .tile, .spec, .plan, .fact').forEach((el) => { el.classList.add('reveal'); io.observe(el) })
  }
})()
