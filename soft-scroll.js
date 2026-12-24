// Match the 800 ms pulse and wheel settings of the Softscroll example.
// Each detent has its own timeline; native scrollY still drives the ribbon.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const queue = []
  const duration = 800
  const limit = () => Math.max(0, document.scrollingElement.scrollHeight - innerHeight)
  let frame = 0, lastY = 0, position = 0, lastInput = 0

  function pulse(t) {
    const x = 4*t
    return x < 1 ? x + Math.expm1(-x) : 1 - (1-Math.exp(-1))*Math.exp(1-x)
  }
  const full = pulse(1)
  function stop() {
    cancelAnimationFrame(frame)
    frame = lastInput = queue.length = 0
  }
  function blocked() {
    return reduce.matches || document.hidden || document.querySelector('dialog[open],#demo.large')
  }
  function tick(now) {
    if (blocked() || Math.abs(scrollY-lastY)>1) return stop()
    for (const step of queue) {
      const t = Math.min(1, Math.max(0, (now-step.start)/duration))
      const progress = pulse(t)/full
      position += step.distance*(progress-step.done)
      step.done = progress
    }
    while (queue[0]?.done === 1) queue.shift()
    position = Math.min(limit(), Math.max(0, position))
    window.scrollTo({top:position, behavior:'instant'})
    lastY = scrollY
    frame = queue.length ? requestAnimationFrame(tick) : 0
  }
  function enqueue(distance) {
    const now = performance.now()
    if (!frame || Math.abs(scrollY-lastY)>1 || queue[0].distance*distance<0) {
      stop()
      position = lastY = scrollY
    }
    const gap = now-lastInput
    const boost = lastInput && gap<30 ? Math.min(2, .5+25/gap) : 1
    lastInput = now
    queue.push({start:now, distance:distance*boost, done:0})
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function native(e) {
    if (!e.cancelable || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || blocked()) return true
    for (let el=e.target; el && el!==document.body && el.matches; el=el.parentElement) {
      if (el.matches('textarea,select,input,[contenteditable]') ||
          (el.scrollHeight>el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY))) return true
    }
    return false
  }
  window.addEventListener('wheel', e=>{
    if (native(e) || e.shiftKey || !e.deltaY || Math.abs(e.deltaX)>=Math.abs(e.deltaY)) return stop()
    // Chromium reports physical wheel notches in 120ths, independent of OS line height.
    const delta = -e.wheelDeltaY || e.deltaY * [1,40,innerHeight][e.deltaMode]
    // Leave small, high-resolution trackpad gestures to the OS.
    const size = Math.abs(delta)
    if (size<50 || (size<120 && size!==100) || (size>120 && size%120 && size%100)) return stop()
    e.preventDefault()
    enqueue(delta*75/120)
  }, {passive:false})
  window.addEventListener('keydown', e=>{
    if (native(e) || (e.shiftKey && e.key!==' ') || e.target.closest?.('button,summary,[role=button]')) return stop()
    const page = innerHeight*.9
    const distance = {ArrowUp:-50, ArrowDown:50, PageUp:-page, PageDown:page,
      ' ':e.shiftKey?-page:page, Home:-scrollY, End:limit()-scrollY}[e.key]
    if (typeof distance!=='number') return stop()
    e.preventDefault()
    if (e.key==='Home' || e.key==='End') stop()
    if (distance) enqueue(distance)
  })
  for (const event of ['pointerdown','touchstart','hashchange','resize','pagehide','blur'])
    window.addEventListener(event,stop,{capture:true,passive:true})
  reduce.addEventListener('change',stop)
})()
