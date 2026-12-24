(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const logo = document.querySelector('.logo, .mast > a')
  const svg = logo.querySelector('svg')
  const original = svg.querySelector('use')
  const path = document.getElementById('sign')
  // Separate the pen lifts so each stroke starts where the previous one finished.
  const strokes = path.getAttribute('d').match(/M[^M]+/g).map(d => {
    const stroke = path.cloneNode()
    stroke.removeAttribute('id')
    stroke.setAttribute('d', d)
    stroke.setAttribute('stroke-dasharray','1')
    stroke.setAttribute('stroke-dashoffset','1')
    stroke.style.color='var(--blue)'
    svg.append(stroke)
    return { stroke, length:stroke.getTotalLength() }
  })
  const total = strokes.reduce((sum,s)=>sum+s.length,0)
  let playing=[]
  function reset(){
    playing.forEach(a=>a.cancel())
    playing=[]
  }
  function write(){
    if(reduce.matches || document.documentElement.classList.contains('intro'))return
    reset()
    let delay=0
    const time=1040
    for(const {stroke,length} of strokes){
      const duration=time*length/total
      playing.push(stroke.animate([{strokeDashoffset:1},{strokeDashoffset:0}],
        {duration,delay,fill:'both',easing:'ease-out'}))
      delay+=duration
    }
    const guide=original.animate([{opacity:.15},{opacity:.15,offset:.8},{opacity:1}],time+250)
    playing.push(guide)
    guide.onfinish=()=>{if(playing.includes(guide))reset()}
  }
  logo.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')write()})
  logo.addEventListener('focus',()=>{if(logo.matches(':focus-visible'))write()})

  reduce.addEventListener('change',reset)
})()
