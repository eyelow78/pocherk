;(()=>{
 const add=(name,content='')=>{
  const node=document.createElement('div')
  node.className='p-'+name
  node.setAttribute('aria-hidden','true')
  node.innerHTML=content
  document.body.append(node)
  return node
 }
 add('grid')
 const margin=add('guides')
 const ink=add('progress','<svg viewBox="0 0 8 900" preserveAspectRatio="none" fill="none"><path pathLength="1" d="M4 0 Q3 105 4.5 184 T4 358 T4.6 522 T3.5 702 T4 900"/></svg><i></i>')
 margin.append(ink)
 const page=document.documentElement
 function trace(){
  const extent=page.scrollHeight-page.clientHeight
  const progress=extent>0?Math.max(0,Math.min(1,scrollY/extent)):0
  ink.style.setProperty('--written',progress)
 }
 addEventListener('scroll',trace,{passive:true})
 addEventListener('resize',trace)
 new ResizeObserver(trace).observe(document.body)
 trace()
 if(!document.getElementById('home'))return
 const index=add('index')
 const inks=add('inks','<svg viewBox="0 0 108 35">'+[0,36,72].map(x=>'<path transform="translate('+x+' 0)" d="M1 22L12 7L3 30L20 4L7 30L24 5L13 30L27 6L17 29L29 7L23 28L32 13"/>').join('')+'</svg>')
 const pages=[...document.querySelectorAll('main>section')]
 pages.forEach(section=>{
  const word=section.querySelector('article em')
  if(!word||section.id==='services')return
  word.insertAdjacentHTML('beforeend','<svg class="p-mark" aria-hidden="true" viewBox="0 0 360 26" preserveAspectRatio="none"><path pathLength="1" d="M1 20Q187 -5 350 8 Q362 10 333 11 Q210 12 111 21"/></svg>')
 })
 let last=-1
 function update(){
  const i=Math.max(0,pages.findLastIndex(s=>s.offsetTop<=scrollY+innerHeight*.5))
  if(last!==i){
   last=i
   index.textContent='Лист 0'+(i+1)+' / 05'
   pages.forEach((s,j)=>s.classList.toggle('p-show',i===j))
  }
  const visible=Math.abs(scrollY-pages[i].offsetTop)<innerHeight*.24
  inks.hidden=!visible||i>=3
 }
 update()
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',update)
})()

