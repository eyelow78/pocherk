(()=>{
const el=id=>document.getElementById(id),root=document.documentElement,skin=el('skin'),system=matchMedia('(prefers-color-scheme: dark)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const demo=el('demo'),scene=el('scene'),tools=el('tools'),choices=el('choices');
const web=root.dataset.page==='web';
try{skin.value=localStorage.appleTheme||'auto'}catch{}
function paint(){root.dataset.theme=skin.value==='auto'?(system.matches?'dark':'light'):skin.value}
paint();system.onchange=paint;
skin.onchange=()=>{paint();try{localStorage.appleTheme=skin.value}catch{}};
window.LiquidGlass?.apply(document.querySelector('nav'),{blur:2,distortion:7});
const sign='<svg viewBox="0 0 250 82" aria-label="Почерк"><use href="#sign"/></svg>';
let current=0,frame,played=false;
function stop(){cancelAnimationFrame(frame);played=true}
function movie(draw){
 draw(1);
 if(played||reduced.matches)return;
 const start=performance.now();
 function tick(now){const t=Math.min(1,(now-start)/1650);draw(t);if(t<1)frame=requestAnimationFrame(tick)}
 frame=requestAnimationFrame(tick)
}
function buttons(labels,fn,parent=tools,active=0){
 const list=labels.map((label,i)=>{
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',i===active);
  b.onclick=()=>{stop();list.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(i)};
  parent.append(b);return b
 })
}
function slider(text,fn,value=100){
 const label=document.createElement('label'),range=document.createElement('input');
 range.type='range';range.value=value;range.oninput=()=>{stop();fn(range.value/100)};
 label.append(text,range);tools.append(label);return range
}
const topics=web?['landing','structure','store','booking','redesign']:['3d','logo','identity','ui']
function show(index){
 if(location.hash!=='#demo'||index!==0)history.replaceState(null,'','#'+topics[index])
 document.body.dataset.topic=topics[index]
 Array.from(choices.children).forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 current=index;scene.replaceChildren();tools.replaceChildren();
 const card=(caption,heading,action,fn)=>{
  scene.innerHTML='<div class="ticket">'+caption+'<strong>'+heading+'</strong><button>'+action+'</button></div>';
  scene.querySelector('button').onclick=fn
 };
 if(web){
  if(index===0||index===4){
    scene.innerHTML='<div class="sample">'+sign+'<b>Сайты с вашим<br>почерком.</b><button>Обсудить ↗</button></div>';
    const draw=drawLoop(scene),sample=scene.lastChild;
    sample.lastChild.onclick=()=>{if(demo.classList.contains('large'))expand();document.querySelector('.mast button').click()};
    const compare=index===4;
    function render(t){
      sample.style.fontFamily=compare&&t<.5?'Georgia':'';
      sample.children[1].style.fontSize=compare?(5+t*3)+'cqw':'';
      Array.from(sample.children).forEach((item,i)=>{item.style.opacity=compare?1:Math.min(1,Math.max(0,t*5-i))});
      scene.firstChild.style.opacity=t;draw(t*.65,224,0,true)
    }
    const range=slider(compare?'До и после':'Сборка',render);
    movie(t=>{range.value=t*100;render(t)})
  }else if(index===1){
    const pages=['Главная','Услуга','Заявка'];
    const view=i=>card('Страница '+(i+1)+' из 3',['Керамика','Урок лепки','Вы выбрали урок'][i],['Уроки →','Оставить заявку','Вернуться'][i],()=>view((i+1)%3));
    view(0);tools.textContent='Пройдите путь от главной до заявки.'
  }else if(index===2){
    scene.innerHTML='<div class="sample"><b>Узел</b><span>Арт-объект</span><button>В корзину</button></div>';
    const draw=drawLoop(scene);let count=0;
    movie(t=>draw(t,224,0,true));
    buttons(['Кобальт','Коралл','Лайм'],i=>draw(1,[224,9,81][i],0,true));
    scene.querySelector('button').onclick=e=>e.target.textContent='В корзине · '+(++count)
  }else{
    let date='Сегодня',time='12:00';
    function update(){card('Урок лепки',date+' · '+time,'Выбрать время',()=>card('Пробная запись',date+' · '+time,'Изменить',update))}
    buttons(['Сегодня','Завтра'],i=>{date=i?'Завтра':'Сегодня';update()});
    buttons(['12:00','16:30'],i=>{time=i?'16:30':'12:00';update()});update()
  }
 }else if(index===0){
   const draw=drawLoop(scene);let angle=1,hue=224,light=0;
   movie(t=>draw(t));slider('Поворот',t=>draw(angle=t*6.28,hue,light),16);
   buttons(['Кобальт','Медь'],i=>draw(angle,hue=i?25:224,light));
   buttons(['День','Закат'],i=>draw(angle,hue,light=i?3:0))
 }else if(index===1){
   scene.innerHTML=sign;
   const svg=scene.firstChild;svg.style.width='70%';svg.style.color='var(--blue)';
   function sketch(t){svg.style.strokeDasharray='1';svg.style.strokeDashoffset=1-t}
   const range=slider('Эскиз → знак',sketch);
   movie(t=>{range.value=t*100;sketch(t)})
 }else if(index===2){
   scene.innerHTML='<div class="print">'+sign+'</div>';
   buttons(['Визитка','Пакет'],i=>scene.firstChild.classList.toggle('bag',i===1))
 }else{
   const home=()=>card('Мои занятия','Урок лепки','Подробнее',()=>card('Завтра · 16:30','Гончарный круг','Напомнить',()=>card('Пробный режим','Напоминание включено','На главную',home)));
   home();tools.textContent='Настройте напоминание в макете приложения.'
 }
}
buttons(web?['Лендинг','Структура','Магазин','Запись','Редизайн']:['3D-графика','Логотип','Фирменный стиль','UI/UX'],show,choices);
el('reset').onclick=()=>{stop();show(current)};
function expand(){
 const full=demo.classList.toggle('large');
 el('expand').textContent=full?'Свернуть':'На весь экран';el('expand').setAttribute('aria-expanded',full);
 document.querySelectorAll('.mast,.copy,.related,.scope').forEach(x=>x.inert=full);
}
el('expand').onclick=expand;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&demo.classList.contains('large'))expand()});
function followTopic(){
 const index=topics.indexOf(location.hash.slice(1))
 if(index>=0){show(index);demo.scrollIntoView({block:'center'})}
}
followTopic()
addEventListener('hashchange',followTopic)
new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return;
 observer.disconnect();
 if(!scene.children.length)show(0)
},{threshold:.1}).observe(scene)
})();

