const scene = window.scene = {brand:0}
const sections=[...document.querySelectorAll('main>section')]
const stages=[
 ['Знакомство','Начинаем с задачи. На сайте «Почерка» посетитель должен понять, чем мы занимаемся, и рассказать о своём проекте.'],
 ['Исследование','Подбираем шрифт и палитру. Для «Почерка» берём чернильный текст и кобальт, чтобы выделить главное действие.'],
 ['Концепция','Размечаем первый экран. Слева оставляем место для предложения и двух кнопок, справа — для ленты.'],
 ['Дизайн','Прорисовываем подпись, набираем заголовок и добавляем цвет. Теперь видно, что на странице главное.'],
 ['Разработка','Оживляем ленту и подключаем формы. Попробуйте потянуть ленту или открыть бриф прямо в макете.'],
 ['Тестирование','Сужаем экран до размера телефона. Проверяем, как помещаются текст и кнопки, переносим меню под большой палец.'],
 ['Запуск','Проверяем путь от первого экрана до заявки. После вашего согласования открываем сайт для посетителей.']
]
const rail=$('#rail'), model=$('#model'), sheet=$('#sheet'), art=$('#art'), steps=$('#steps')
const clamp=x=>Math.max(0,Math.min(1,x))
const stage=steps.querySelector('.stage')
const unit=()=> (steps.offsetHeight-stage.offsetHeight)/6.9
stages.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label',name)
 b.onclick=()=>scrollTo(0,steps.offsetTop+unit()*(i+.08))
 rail.append(b)
})
document.querySelectorAll('#switch button').forEach((button,i)=>button.onclick=()=>{
 scene.brand=i
 schedule()
 Array.from(button.parentNode.children).forEach((b,j)=>{
  b.setAttribute('aria-pressed',i===j)
  $('#offer').children[j].hidden=i!==j
 })
})
const canvasArt=art.querySelector('canvas'),card=$('#card'),signature=card.querySelector('svg')
const frameBox=$('#frameBox'),phase=$('#phase'),story=$('#story')
const lerp=(a,b,t)=>a+(b-a)*t
function smooth(x,a,b){
 const t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
}
function rect(x,y,width,height){return {x,y,width,height}}
function between(a,b,t){
 return rect(...['x','y','width','height'].map(k=>lerp(a[k],b[k],t)))
}
function layer(parent,html){
 const node=document.createElement('span')
 node.innerHTML=html
 parent.append(node)
 return node
}
const copy=stages.map(([title,body])=>[layer(phase,title),layer(story,body)])
// A single set of elements persists from the first brief to the live page.
const vertical=matchMedia('((max-width:780px) or (max-aspect-ratio:4/5)) and (min-height:541px)')
const hero=$('#home')
const originals=[...hero.querySelectorAll('h1,p,.actions button')]
sheet.innerHTML=`
 <div class="blueprint"></div><div class="browserBar"><i></i><i></i><i></i><b>Почерк</b></div>
 <div class="memo"><b>Бриф проекта</b>
 <div>Для кого <strong>Владельцы бизнеса</strong></div>
 <div>Задача <strong>Показать услуги</strong></div>
 <div>Действие <strong>Заполнить бриф</strong></div></div>
 <div class="typeSample">Аа</div>
 <div class="tints"><i></i><i></i><i></i></div>
 <div class="miniNav">О студии　 Услуги　 Этапы　 <b>Обсудить проект</b></div>
 <div class="plot"><svg viewBox="0 0 240 200" fill="none"><path pathLength="1" d="M1 133 C50 140 122 -9 170 30 S62 220 43 152 S141 61 239 136"/></svg></div>
 <div class="tip"><svg viewBox="0 0 24 26"><path d="M2 2L21 15L12 16L7 24Z"/></svg></div>`
const parts=originals.map((source,i)=>{
 const node=source.cloneNode(true)
 node.classList.add('assembled')
 const ghost=document.createElement('div')
 ghost.className='ghost part'+i
 sheet.append(ghost,node)
 return {node,ghost,source}
})
const memo=sheet.querySelector('.memo'),tints=sheet.querySelector('.tints')
const miniNav=sheet.querySelector('.miniNav'),modelMark=model.querySelector('svg')
const typeSample=sheet.querySelector('.typeSample'),tip=sheet.querySelector('.tip')
const plot=sheet.querySelector('.plot'),grid=sheet.querySelector('.blueprint')
let metrics
function measureHome(){
 const start=hero.getBoundingClientRect()
 const pinned=getComputedStyle(hero.querySelector('article')).position==='fixed'
 metrics=parts.map(({source,node})=>{
  const b=source.getBoundingClientRect(),css=getComputedStyle(source)
  for(const prop of ['font','padding','lineHeight','letterSpacing','textAlign','borderRadius'])node.style[prop]=css[prop]
  node.style.width=b.width+'px'
  node.style.height=b.height+'px'
  return rect(b.x-start.x,pinned?b.y:b.y-start.y,b.width,b.height)
 })
}
measureHome()
addEventListener('resize',measureHome)
function assemble(t,phone,zoom,w,h){
 const ramp=(a,b)=>smooth(t,a,b)
 const fade=1-zoom
 const ink=ramp(1.66,2.79)
 modelMark.style.strokeDashoffset=1-ink
 modelMark.style.opacity=fade
 modelMark.style.width=lerp(18,32,phone)+'%'
 modelMark.style.top=lerp(13,5,phone)+'%'
 memo.style.opacity=1-ramp(.28,.72)
 memo.style.transform='translateX('+(-123*ramp(.12,.79))+'%)'
 const research=ramp(.22,.67)*(1-ramp(1,1.44))
 typeSample.style.opacity=research
 typeSample.style.transform='translateX('+lerp(490,0,ramp(.12,.79))+'%)'
 tints.style.opacity=ramp(.33,.74)*(1-ramp(1.12,1.62))
 tints.style.transform='translateX('+lerp(206,0,ramp(.12,.79))+'%)'
 grid.style.opacity=ramp(1.04,1.91)*(1-ramp(2.05,3.25))
 plot.style.opacity=ramp(1.33,2)*(1-ramp(3.14,3.8))
 plot.style.setProperty('--path',1-ramp(1.96,2.93))
 miniNav.style.opacity=ramp(2.2,3.35)*(1-smooth(zoom,0,.32))*smooth(Math.abs(phone-.5),.22,.5)
 miniNav.style.top=lerp(13,89,smooth(phone,.28,.72))+'%'
 miniNav.style.left=lerp(36,8,phone)+'%'
 miniNav.style.width=lerp(58,84,phone)+'%'
 miniNav.style.fontSize=lerp(2,2.8,phone)+'cqw'
 const desktop=[[.065,.295,.47],[.065,.57,.39],[.065,.777,.29],[.38,.777,.13]]
 const mobile=[[.09,.15,.82],[.12,.28,.76],[.11,.405,.5],[.64,.405,.25]]
 parts.forEach(({node,ghost},i)=>{
  const dest=metrics[i]
  const [x,y,width]=desktop[i].map((v,k)=>{
   const a=k===1?h:w,b=k===1?h:h*.56
   return lerp(v*a,mobile[i][k]*b,phone)
  })
  const scale=lerp(width/dest.width,1,zoom)
  const stack=vertical.matches&&i===3?Math.sin(zoom*Math.PI)*dest.height*.45:0
  const dx=lerp(x,dest.x,zoom),dy=lerp(y,dest.y,zoom)+stack
  const outline=ramp(1.03+i*.13,1.65+i*.12)
  const paint=ramp(2.02+i*.155,2.51+i*.16)
  const tap=i===2?1-.065*Math.sin(Math.PI*ramp(3.82,4.12)):1
  if(i===2){
   // Follow the painted button even when the hero copy wraps.
   const reach=ramp(3.2,3.86)
   tip.style.left=lerp(w*.7,dx+dest.width*scale*tap*.78,reach)+'px'
   tip.style.top=lerp(h*.35,dy+dest.height*scale*tap*.62,reach)+'px'
  }
  const transform='translate3d('+dx+'px,'+dy+'px,0) scale('+(scale*tap)+')'
  node.style.transform=transform
  node.style.opacity=clamp(paint*3)
  node.style.clipPath=paint===1?'none':'inset(0 '+(100-100*paint)+'% 0 0)'
  ghost.style.transform=transform+' scaleX('+outline+')'
  ghost.style.width=dest.width+'px'
  ghost.style.height=dest.height+'px'
  ghost.style.opacity=outline*(1-paint)
 })
 const live=t>=3.76
 frameBox.setAttribute('aria-hidden',!live)
 model.inert=!live
 tip.style.opacity=ramp(3.18,3.52)*(1-ramp(3.93,4.27))


}
function reveal(node,delta){
 node.classList.toggle('current',delta===0)
 node.style.setProperty('--direction',Math.sign(delta))
 node.setAttribute('aria-hidden',delta!==0)
}

const pathBox=(a,b,way,t)=>{
 const mid=between(a,b,t)
 return between(mid,way,Math.sin(Math.PI*t)**2)
}
// Mobile chapters share one stage. Reserve the space between the copy and the dock.
const chapters=sections.slice(0,3).map(section=>section.querySelector('article'))
const stepCopy=$('.stage article')
const dock=document.querySelector('nav')
function chapterPose(enabled,arrive){
 const gap=sections[1].offsetTop
 let lower=0
 chapters.forEach((article,i)=>{
  const delta=(scrollY-sections[i].offsetTop)/gap
  const distance=Math.abs(delta)
  const shown=!enabled||Math.round(scrollY/gap)===i
  article.classList.toggle('chapter-away',!shown)
  if(enabled&&distance<1){
   const bottom=article.offsetTop+article.offsetHeight
   lower=Math.max(lower,bottom*(1-smooth(distance,.56,1)))
  }
 })
 // The browser keeps the incoming stage still even during an inertial fling.
 stage.classList.toggle('waiting',enabled&&scrollY<steps.offsetTop)
 frameBox.style.opacity=enabled?smooth(arrive,.55,1):1
 frameBox.style.visibility=enabled&&arrive<.55?'hidden':'visible'
 return lower
}
vertical.addEventListener('change',schedule)
new ResizeObserver(schedule).observe(dock)
chapters.forEach(a=>new ResizeObserver(schedule).observe(a))
let selected=-1,active=-1,previousBuild
let pending=0
function schedule(){
 if(!pending)pending=requestAnimationFrame(update)
}
function update(){
 pending=0
 const section=Math.max(0,sections.findLastIndex(s=>s.offsetTop<=scrollY+innerHeight*.5))
 if(active!==section){
  active=section
  $('#links').style.setProperty('--index',section)
  Array.from($('#links').children).forEach((a,i)=>i===section?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 // Keep the animation on the exact scroll position, including direction changes.
 const p=(scrollY-steps.offsetTop)/unit()
 const stop=Math.floor(p)
 const position=clamp((stop+smooth(p-stop,.04,1))/6)*6
 const index=Math.round(position)
 const cursor=reduced.matches?index:position
 if(index!==selected){
  copy.forEach((pair,i)=>pair.forEach(n=>reveal(n,i-index)))

  selected=index
  $('#number').textContent=index+1
  Array.from(rail.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 }


 rail.style.setProperty('--done',cursor/6*100+'%')
 const phone=clamp(1-Math.abs(cursor-5))

 const portrait=vertical.matches
 const mobile=portrait&&!reduced.matches
 const arrive=smooth(scrollY,sections[2].offsetTop,steps.offsetTop)
 const lower=chapterPose(mobile,arrive)
 const box=frameBox.getBoundingClientRect()
 const height=box.height
 const width=lerp(box.width,height*.56,phone)
 const left=box.x+(box.width-width)/2
 const zoom=reduced.matches?0:smooth(p,6.19,6.87)
 const stageRect=stage.getBoundingClientRect()
 // Avoid relaying out the miniature on scroll outside its own scene.
 const build=[cursor,zoom,box.width,box.height,innerWidth,innerHeight].join(',')
 if(previousBuild!==build){
  previousBuild=build
  const expanded=between(rect(left,box.y,width,height),stageRect,zoom)
  sheet.querySelector('.browserBar').style.opacity=(1-phone)*(1-zoom)
  model.style.setProperty('--zoom',zoom)
  Object.assign(model.style,{
   width:expanded.width+'px',height:expanded.height+'px',
   left:(expanded.x-box.x)+'px',top:(expanded.y-box.y)+'px',
   borderRadius:lerp(22,0,zoom)+'px',borderColor:"rgba(132,156,214,"+(.32*(1-zoom))+")"
  })
  assemble(cursor,phone,zoom,box.width,height)
 }
 const showSteps=mobile&&arrive<.5?0:1
 stepCopy.classList.toggle('chapter-away',!showSteps)
 stepCopy.style.opacity=showSteps*(1-smooth(zoom,0,.37))
 stepCopy.inert=zoom>.45||showSteps<.2
 const base=art.getBoundingClientRect()
 const line=rail.getBoundingClientRect()

 const contact=clamp(1-$('#contacts').getBoundingClientRect().top/stage.offsetHeight)
 if(contact<.98||reduced.matches)resetCard()
 const sign=signature.getBoundingClientRect()
 const open=smooth(cursor,3,3.89)
 const join=smooth(contact,.04,.92)
 scene.split=smooth(scrollY,0,$('#about').offsetTop)
 scene.form=smooth(scrollY,$('#about').offsetTop,$('#services').offsetTop)*(1-smooth(arrive,.82,1))
 scene.rail=arrive*(1-open)
 scene.home=open
 scene.signing=join
 const end=smooth(contact,.76,.9)
 scene.hidden=end>=1
 signature.style.opacity=smooth(contact,.74,.84)
 const seam=rect(line.x+12,line.y+line.height/2-43,line.width-24,86)
 const size=height*(lerp(.68,.36,phone)-.18*Math.sin(Math.PI*phone))
 const preview=rect(left+width-size-height*.018,box.y+height*lerp(.615,.68,phone)-size/2,size,size)
 preview.x=lerp(preview.x,left+width/2-size/2,smooth(phone,.72,1))
 const full=rect(base.x,base.y+stageRect.y,base.width,base.height)
 // Route the travelling strand around the copy instead of through it.

 // Keep the globe round even on a wide, shallow mobile canvas.
 const extent=Math.min(base.width,base.height*1.18)
 const globeBox=rect(base.x+(base.width-extent)*.44+(portrait?.06*base.width:0),base.y+(base.height-extent)/2,extent,extent)
 const serviceBox=between(base,globeBox,scene.form)
 let target=between(serviceBox,seam,arrive)
 scene.turn=0
 if(portrait){
  const floor=Math.min(innerHeight,dock.getBoundingClientRect().top)-12
  const current=chapters[Math.max(0,Math.min(active,2))]
  const top=mobile?lower+22:current.offsetTop+current.offsetHeight+12
  const free=Math.max(92,floor-top)
  const center=lerp((top+floor)/2,floor*.72,arrive)

 
  const height=Math.min(free*1.03,innerWidth*.92)
  const width=lerp(Math.min(innerWidth*1.085,height*1.52),Math.min(innerWidth,height),scene.form)
  const x=(innerWidth-width)/2+width*scene.form*.06
  const floatingBox=rect(x,center-height/2,width,height)
  target=between(floatingBox,seam,arrive)
  target.y+=Math.sin(arrive*Math.PI)*Math.min(70,free*.26)

  // The model expands into the same mobile composition seen on first visit.
  const firstTop=chapters[0].offsetTop+chapters[0].offsetHeight+22
  const fullHeight=Math.min(Math.max(92,floor-firstTop)*1.03,innerWidth*.92)
  full.width=Math.min(innerWidth*1.085,fullHeight*1.52)
  full.height=fullHeight
  full.x=(innerWidth-full.width)/2
  full.y=stageRect.y+(firstTop+floor-fullHeight)/2
 }else{
  target.y+=Math.sin(Math.PI*arrive)*innerHeight*.19
 }
 const corner=portrait?rect(box.right-68,box.top-44,86,62):rect(left+width*.49,box.bottom-16,82,58)
 target=pathBox(target,preview,corner,open)
 target=between(target,full,zoom)
 target=between(target,sign,smooth(contact,.05,.73))
 const sx=target.width/base.width,sy=target.height/base.height
 canvasArt.style.transform='translate3d('+(target.x-base.x)+'px,'+(target.y-base.y)+'px,0) scale('+sx+','+sy+')'
 const staticPage=portrait&&reduced.matches&&scrollY<steps.offsetTop
 const betweenPages=staticPage&&Math.abs(scrollY/sections[1].offsetTop-Math.round(scrollY/sections[1].offsetTop))>.1
 canvasArt.style.opacity=betweenPages?0:1-end
 canvasArt.style.pointerEvents=betweenPages||arrive>.05&&(open<.98||contact>.01)?'none':'auto'
 window.sceneFallback?.()
 art.classList.toggle('in-model',arrive>.01)
 $('.logo').style.opacity=scrollY>40&&active>0?'0':'1'
 $('.logo').style.pointerEvents=scrollY>40&&active>0?'none':'auto'
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
reduced.addEventListener('change',schedule)
update()
function tilt(x,y){
 if(reduced.matches||!scene.hidden)return
 card.style.transform='perspective(1000px) rotateY('+x+'deg) rotateX('+y+'deg)'
 card.style.setProperty('--mx',50+x*5+'%')
 card.style.setProperty('--my',50-y*5+'%')
}
card.onpointermove=e=>{
 const r=card.getBoundingClientRect()
 tilt(14*((e.clientX-r.left)/r.width-.5),14*(.5-(e.clientY-r.top)/r.height))
}
function resetCard(){
 for(const key of ['transform','--mx','--my'])card.style.removeProperty(key)
}
card.onpointerleave=resetCard
addEventListener('deviceorientation',e=>tilt(e.gamma*.12,(35-e.beta)*.07))


