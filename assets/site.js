// CLINOSIS website: menu, plan period switch, the "subscribe" dialog (demo or WhatsApp), header shadow, reveal on scroll.
// No cookies, no tracking, nothing sent anywhere.
(() => {
  const W = window.CLINOSIS_WA || {}
  const wa = (text) => `https://wa.me/${W.phone}?text=${encodeURIComponent(text)}`

  // header shadow once the page moves
  const top = document.querySelector('.top')
  const onScroll = () => top && top.classList.toggle('scrolled', window.scrollY > 4)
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

  // monthly / yearly prices
  document.querySelectorAll('[data-period]').forEach((b) => b.addEventListener('click', () => {
    const y = b.dataset.period === 'y'
    document.querySelectorAll('[data-period]').forEach((o) => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)) })
    document.querySelectorAll('.plan-price [data-m]').forEach((el) => { el.textContent = y ? el.dataset.y : el.dataset.m })
  }))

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

  // gentle rise as sections come into view
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) } }), { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('.feat, .tile, .spec, .plan, .fact').forEach((el) => { el.classList.add('reveal'); io.observe(el) })
  }
})()
