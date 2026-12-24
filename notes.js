(() => {
  // Pen paths in local coordinates. Each M lifts the nib for the next stroke.
  const letters = {
    М:[25,'M-2 19 Q2 23 5 12 L9 0 Q10 -2 10 5 L13 18 Q16 9 23 0 Q25 -2 24 4 C21 25 23 22 28 16'],
    о:[12,'M10 11 C6 5 -3 19 4 20 C10 21 13 7 8 10 Q6 14 13 13'],
    ж:[24,'M0 12 Q6 5 10 15 Q6 20 1 20 M10 15 L14 9 L10 20 M12 15 Q18 14 22 9 M13 15 Q18 24 25 15'],
    н:[13,'M0 15 L5 9 L2 20 M4 15 L12 13 M13 9 Q5 27 16 15'],
    п:[14,'M0 15 L5 9 L2 20 C9 7 16 5 11 16 Q9 24 16 15'],
    к:[13,'M0 15 L5 9 L2 20 M4 15 Q9 13 12 9 M5 15 Q10 24 15 15'],
    р:[13,'M0 15 L6 9 L-1 29 M4 15 C15 1 16 18 7 19 Q11 21 15 15'],
    у:[13,'M0 15 Q6 6 4 11 C-1 25 7 20 13 9 C10 19 7 34 1 29 Q-3 26 15 15'],
    т:[21,'M0 15 L5 9 L2 20 Q15 0 10 16 L9 20 Q22 1 18 16 Q17 24 23 15 M6 5 Q13 4 21 5'],
    и:[14,'M0 15 Q7 5 4 12 C-1 25 7 21 13 9 Q7 26 16 15'],
    ь:[12,'M0 15 L6 9 Q-2 24 8 19 C16 14 10 11 4 15'],
    Д:[22,'M1 20 Q8 18 13 2 M6 5 Q12 -1 22 1 L16 19 M-2 24 L0 19 Q11 17 21 19 L19 24'],
    е:[11,'M0 16 C12 14 11 5 5 10 C-3 19 5 25 13 15'],
    а:[13,'M12 10 C8 6 -4 18 3 20 Q7 21 12 10 Q7 26 15 15'],
    л:[13,'M-1 16 Q1 26 9 9 Q11 26 16 15'],
    Н:[22,'M1 6 Q11 -5 8 3 L2 20 M2 13 Q12 9 21 10 M22 0 Q10 30 24 15'],
    в:[12,'M2 15 C20 0 10 -6 5 6 Q-3 24 8 19 C16 12 9 10 3 15 Q7 22 14 15'],
    ы:[18,'M0 15 L5 9 Q-2 23 8 19 C15 15 9 11 4 15 M10 17 L17 9 Q10 26 20 15'],
    б:[12,'M12 11 C5 7 -3 20 5 20 C11 20 15 9 8 10 L3 13 Q5 4 12 4 L17 1'],
    ч:[13,'M0 15 L5 9 Q1 20 12 13 M14 9 Q6 26 16 15'],
    м:[18,'M-1 16 Q2 24 7 9 L9 19 L17 9 Q12 26 20 15'],
    '?':[13,'M1 5 C4 -4 19 -1 11 8 Q4 12 5 15 M4 20 L4.4 20'],
    ' ':[9,'']
  }

  // Sample once. Tight bends take more time than straight sweeps.
  function timing(path) {
    const length=path.getTotalLength()
    const count=Math.max(2,Math.ceil(length/3))
    const times=[0]
    let last=path.getPointAtLength(0), angle
    for(let i=1;i<=count;i++){
      const point=path.getPointAtLength(length*i/count)
      const next=Math.atan2(point.y-last.y,point.x-last.x)
      const bend=i===1?0:1-Math.cos(next-angle)
      const lift=i===1 || i===count ? .28 : 0
      times.push(times[i-1]+length/count*(1+lift+.65*bend))
      angle=next
      last=point
    }
    return {
      duration:times[count],
      fraction(t){
        if(t<=0)return 0
        if(t>=times[count])return 1
        const i=times.findIndex(time=>time>=t)
        return (i-1+(t-times[i-1])/(times[i]-times[i-1]))/count
      }
    }
  }

  function pen(parent, name, text, flourish) {
    let x=0
    const paths=[]
    function add(d, transform='') {
      for(const line of d.match(/M[^M]+/g)||[])
        paths.push('<path transform="'+transform+'" pathLength="1" d="'+line+'"/>')
    }
    for (const char of text) {
      const [width,d]=letters[char==='ё'?'е':char]
      add(d,'translate('+x+' 0)')
      if(char==='ё') add('M5 5l.6 -.7 M10 5l.6 -.7','translate('+x+' 0)')
      x+=width+(char===" "?4:1.1)
    }
    add(flourish,'translate('+x+' 0)')
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('class','pen-note '+name)
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('viewBox','-5 -4 '+(x+10)+' 36')
    svg.innerHTML=paths.join('')
    parent.append(svg)
    let total=0, previous=-1
    const strokes=Array.from(svg.children,path=>{
      const {duration,fraction}=timing(path)
      // A short pause while the nib moves to the next stroke.
      const start=total+(total?3.2:0)
      total=start+duration
      return {path,start,end:total,fraction}
    })
    return value=>{
      const next=Math.max(0,Math.min(1,value))*total
      if(next===previous)return
      for(const {path,start,end,fraction} of strokes){
        if(previous>=0 && (Math.max(previous,next)<start || Math.min(previous,next)>end))continue
        const progress=fraction(next-start)
        // Round caps on zero-length dashes otherwise leave blue pinpoints.
        path.style.visibility=progress>0?'visible':'hidden'
        path.style.strokeDashoffset=1-progress
      }
      previous=next
    }
  }

  const arrow='M-47 29 Q-9 23 -14 43 C-17 58 -39 48 -24 39 Q5 22 17 65 M3 54 L17 65 L21 47'
  const hero=pen(document.body,'pen-hero','Можно покрутить',arrow)
  const detail=pen(document.body,'pen-detail','Детали',arrow)
  const choice=pen(document.body,'pen-choice','На выбор','M-12 28 Q-56 24 -101 32 L-74 31')
  const contact=pen(document.querySelector('#contacts button'),'pen-contact','Начнём?','M-102 29 Q-48 23 0 27 Q-24 27 -54 31')
  const ticks=Array.from(document.querySelectorAll('#rail button'),b=>pen(b,'pen-check','','M-6 13 L-2 20 Q4 9 12 4'))
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  const pages=Array.from(document.querySelectorAll('main>section'))
  const steps=pages[3],stage=steps.querySelector('.stage')
  const introDuration=1950
  let start=performance.now()+100
  function update(){
    const y=scrollY, h=pages[1].offsetTop
    const progress=(y-steps.offsetTop)*6.9/(steps.offsetHeight-stage.offsetHeight)
    const end=(document.documentElement.scrollHeight-innerHeight-y)/innerHeight
    const first=Math.max(0,(performance.now()-start)/introDuration)
    const draw=(fn,t)=>fn(reduce.matches?Number(t>.5):t)
    draw(hero,Math.min(first,(.4-y/h)/.28))
    draw(detail,Math.min((y/h-.52)/.4,(1.42-y/h)/.32))
    draw(choice,Math.min((y/h-1.52)/.4,(2.42-y/h)/.32))
    draw(contact,1-end*2.3)
    // The final tick lands just before the preview expands over the rail.
    ticks.forEach((fn,i)=>draw(fn,i===ticks.length-1 ? (progress-i+.05)/.23 : (progress-i-.52)/.43))
  }
  function introFrame(){
    if (document.documentElement.classList.contains('intro')) start=performance.now()
    if (scrollY<pages[1].offsetTop*.4) update()
    if (performance.now()<start+introDuration && !reduce.matches) requestAnimationFrame(introFrame)
  }
  update()
  introFrame()
  addEventListener('scroll',update,{passive:true})
  addEventListener('resize',update)
  reduce.addEventListener('change',update)
})()
