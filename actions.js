(() => {
  const staticSite=location.hostname.endsWith('.github.io');
  const services = {web:'Сайт', brand:'Дизайн и брендинг'};
  const questions = [
    ['sector','В какой сфере вы работаете?', ['Услуги','Торговля','Образование','Кафе и рестораны','Другая сфера']],
    ['type','Какой сайт нужен?', ['Лендинг','Многостраничный','Магазин','Редизайн'],'web'],
    ['identity','Что нужно разработать?', ['Логотип','Фирменный стиль','Интерфейс','3D-графика'],'brand'],
    ['style','Что вам ближе?', ['Минимализм','Редакционный стиль','Эксперимент']],
    ['motion','Как оживим страницу?', ['Лёгкие переходы','Анимация при прокрутке','Объёмные сцены'],'web'],
    ['features','Какие функции добавить?', ['Форма заявки','Онлайн-запись','Оплата','Каталог','Личный кабинет'],'web'],
    ['pages','Сколько будет страниц?', ['Одна','2–5','6–10','Больше 10'],'web'],
    ['date','Когда хотите запустить проект?', ['По готовности','В течение месяца','Как можно скорее']]
  ];
  const dialog = document.createElement('dialog');
  dialog.id='request';
  dialog.setAttribute('aria-labelledby','request-title');
  dialog.innerHTML='<button type="button" class="dismiss" aria-label="Закрыть">×</button><form></form>';
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  let returnToBrief=false, kind, source, service, selected=['web'], answers={}, data={}, files=[], saved, sending=false;
  const entry = location.pathname+(['#home','#about','#steps','#services','#contacts','#demo','#landing','#structure','#store','#booking','#redesign','#3d','#logo','#identity','#ui'].includes(location.hash)?location.hash:'');
  let landing = entry;
  try {
    if (!sessionStorage.pocherkEntry) sessionStorage.pocherkEntry=entry;
    landing=sessionStorage.pocherkEntry;
  } catch {}
  const button=(label,fn,active,cls='')=>{
    const el=document.createElement('button');
    el.type='button'; el.textContent=label; el.onclick=fn; el.className=cls;
    if(active!==undefined) el.setAttribute('aria-pressed',active);
    return el;
  };
  function block(tag, value='', cls=''){
    const el=document.createElement(tag);
    el.className=cls; el.textContent=value; form.append(el); return el;
  }
  const ribbon=createFormLoop(dialog);
  function page(title,caption){
    form.replaceChildren(ribbon.node);
    ribbon.advance();
    block('div', caption,'eyebrow');
    const h=block('h2',title); h.id='request-title'; h.tabIndex=-1;
    h.focus({preventScroll:true}); dialog.scrollTop=0;
    form.onsubmit=e=>e.preventDefault();
  }
  function row(...items){const el=block('div','','line'); el.append(...items);return el}
  function primary(label,fn){return button(label,fn,undefined,'primary')}
  function field(key,title,required=false,type='text',limit=1000){
    const label=block('label',title);
    const el=document.createElement(type==='area'?'textarea':'input');
    if(type!=='area') el.type=type;
    el.name=key; el.maxLength=limit; el.required=required;
    el.value=data[key]||'';
    el.oninput=()=>{data[key]=el.value; el.setCustomValidity('')};
    label.append(el); return el;
  }
  const active=()=>questions.filter(q=>!q[3]||selected.includes(q[3]));
  function collectBrief(){
    const choices={};
    for(const [key,title,options] of active()){
      const ids=key==='features'?answers[key]??[0]:[answers[key]??0];
      choices[title]=ids.map(i=>options[i]).join(', ')||'Без дополнений';
    }
    return {choices};
  }
  function questionsPage(index=0){
    const list=active();
    if(index>=list.length){saved=collectBrief();result();return}
    const [key,title,options]=list[index];
    page(title,'Бриф проекта  /  '+(index+1)+' из '+list.length);
    const question=form.querySelector('h2')
    block('p','Что вам нужно? Можно выбрать обе услуги.')
    row(...Object.entries(services).map(([s,label])=>button(label,()=>{
      selected=selected.includes(s)?(selected.length===1?[s]:selected.filter(v=>v!==s)):[...selected,s];
      saved=null; questionsPage(Math.max(0,active().findIndex(q=>q[0]===key)));
    },selected.includes(s)))).classList.add('services');
    form.append(question)
    const multi=key==='features';
    answers[key]??=multi?[0]:0;
    if(multi) block('p','Можно выбрать несколько вариантов.');
    const optionsRow=row(); optionsRow.classList.add('choices');
    function refresh(){
      [...optionsRow.children].forEach((el,i)=>el.setAttribute('aria-pressed',multi?answers[key].includes(i):answers[key]===i));
      ribbon.nudge(.33);
    }
    options.forEach((label,i)=>{
      const el=button(label,()=>{
        saved=null;
        if(!multi) answers[key]=i;
        else if(answers[key].includes(i)) answers[key]=answers[key].filter(n=>n!==i);
        else answers[key].push(i);
        refresh();
      });
      if(key==='style'){const sample=document.createElement('b');sample.textContent='Аа'; el.prepend(sample)}
      optionsRow.append(el);
    });
    refresh();
    const controls=row();
    if(index) controls.append(button('Назад',()=>questionsPage(index-1)));
    controls.append(primary(index===list.length-1?'Посмотреть бриф':'Далее',()=>questionsPage(index+1)));
  }
  function review(){
    const more=block('details');more.open=true;
    const heading=document.createElement('summary');heading.textContent='Ваши ответы';more.append(heading);
    for(const [key,value] of Object.entries(saved.choices)){
      const p=document.createElement('p');p.textContent=key+' '+value;more.append(p);
    }
    more.append(button('Изменить ответы',()=>questionsPage()));
  }
  function result(){
    page('Ваш бриф', selected.map(key=>services[key]).join(' · '));
    review();
    row(button('Назад',()=>questionsPage(active().length-1)),primary(staticSite?'Подготовить файл':'Оставить заявку',()=>contacts(returnToBrief)));
  }
  function start(){
    page('Обсудить проект','Выберите формат');
    row(primary('Быстрая заявка',()=>contacts(false)),button('Рассказать о проекте',brief));
  }
  function brief(){
    page('Расскажите о проекте','Подробный бриф  /  1 из 2');
    field('company','Название компании',true);
    field('goal','Чем вы занимаетесь и какую задачу хотите решить?',true,'area');
    field('links','Ссылки на примеры (необязательно)');
    field('deadline','Желаемые сроки (необязательно)');
    if(staticSite){
      block('p','Бриф можно скачать на устройство. Отправка в студию пока недоступна.');
      row(button('Назад',start),primary('Далее',()=>{if(form.reportValidity())contacts(true)}));
      return;
    }
    const input=field('uploads','Материалы · до 3 файлов, всего до 6 МБ','', 'file');
    input.accept='.jpg,.jpeg,.png,.webp,.pdf,.docx'; input.multiple=true;
    const hint=block('p',files.map(f=>f.name).join(', ')||'JPG, PNG, WebP, PDF, DOCX');
    input.oninput=()=>{
      files=Array.from(input.files);
      hint.textContent=files.map(f=>f.name).join(', ');
      input.setCustomValidity('');
    };
    row(button('Назад',start),primary('Далее',()=>{
      if(files.length>3||files.reduce((sum,f)=>sum+f.size,0)>6291456)
        input.setCustomValidity('Выберите до трёх файлов общим объёмом до 6 МБ.');
      if(form.reportValidity())contacts(true);
    }));
  }
  function readFile(file){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve({name:file.name,data:reader.result});
      reader.onerror=()=>reject(new Error('Не удалось прочитать файл.'));
      reader.readAsDataURL(file);
    });
  }
  async function contacts(long){
    returnToBrief=long;
    const concept=kind==='concept';
    page(concept?'Бесплатная концепция':'Как с вами связаться?',concept?'Заявка на отбор':long?'Подробный бриф  /  2 из 2':'Заявка на проект');
    if(concept){
      const hint=block('p','Расскажите о бизнесе. Концепцию готовим после отбора заявок.');
      if(!staticSite) fetch('/api/availability').then(r=>r.json()).then(a=>{
        if(!a.available){hint.textContent='Сейчас приём заявок на концепцию закрыт.'; send.disabled=true}
        else if(Number.isInteger(a.remaining))hint.textContent+=' Доступно мест — '+a.remaining+'.';
      }).catch(()=>{});
      field('business','Чем вы занимаетесь и какой сайт вам нужен?',true,'area');
    }
    if(saved&&!concept)review();
    field('name','Ваше имя',true,'text',120);
    const channels=['Telegram','Телефон','Электронная почта'];
    data.channel??=channels[0];
    const picker=row(...channels.map(ch=>button(ch,()=>{data.channel=ch;update()},data.channel===ch)));
    const contact=field('contact','Контакт',true,'text',256);
    function update(){
      const i=channels.indexOf(data.channel);
      [...picker.children].forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
      contact.type=['text','tel','email'][i];
      contact.placeholder=['@username','+7 900 000 00 00','name@example.org'][i];
      contact.pattern=['@?[A-Za-z0-9_]{3,}','[+0-9 \\(\\)\\-]{7,24}','.+'][i];
      contact.value=data[data.channel]||'';
      contact.oninput=()=>{data[data.channel]=contact.value;contact.setCustomValidity('')};
    }
    update();
    if(!concept)field('comment','Комментарий (необязательно)','', 'area');
    if(staticSite){
      block('p','Скачайте заполненный бриф на устройство. Данные не отправляются в студию.');
      const save=primary('Скачать бриф',null);
      save.type='submit';
      const controls=row();
      if(!concept)controls.append(button('Назад',long?brief:kind==='brief'?result:start));
      controls.append(save);
      form.onsubmit=e=>{
        e.preventDefault();
        const lines=['Почерк — '+(concept?'Бесплатная концепция':'Бриф проекта'),
          saved&&!concept?selected.map(k=>services[k]).join(', '):services[service],
          ...(saved&&!concept?Object.entries(saved.choices).map(([k,v])=>k+' '+v):[]),
          ...(long?[data.company,data.goal,data.links,data.deadline]:[]),
          concept?data.business:data.comment,data.name,data.channel+' — '+contact.value];
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([lines.filter(Boolean).join('\n')],{type:'text/plain;charset=utf-8'}));
        link.download='pocherk-brief.txt';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      };
      return;
    }
    block('p','Локальная проверка. Используйте только вымышленные данные. Заявка сохранится на этом компьютере.');
    const error=block('div','','error'); error.setAttribute('role','alert');
    const send=primary('Сохранить заявку',null);send.type='submit';
    const controls=row();
    if(!concept)controls.append(button('Назад',long?brief:kind==='brief'?result:start));
    controls.append(send);
    form.onsubmit=async e=>{
      e.preventDefault();
      if(sending)return;
      for(const el of form.querySelectorAll('[required]')){
        if(!el.value.trim()){el.setCustomValidity('Заполните поле.');el.reportValidity();return}
      }
      sending=true; dialog.inert=true; send.textContent='Сохраняем…'; error.textContent='';
      try{
        const details=concept?data.business:[...(long?[data.company,data.goal,data.links,data.deadline]:[]),data.comment].filter(Boolean).join('\n');
        const payload={kind:kind==='brief'?'discuss':kind,source,name:data.name.trim(),contact:contact.value.trim(),channel:data.channel,details,
          service:saved&&!concept?selected.join('+'):service,attachments:long?await Promise.all(files.map(readFile)):[]};
        if(saved&&!concept) payload.estimate=saved;
        const response=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
        const res=await response.json();
        if(!response.ok||!res.id){error.textContent=res.error||'Проверьте данные и попробуйте ещё раз.'; return}
        page('Заявка № '+res.id,res.duplicate?'Заявка уже сохранена':'Сохранено на компьютере');
        block('p','Тестовый режим. Сообщений и звонков не будет.');
        const sign=block('div'); sign.innerHTML='<svg viewBox="0 0 250 82" aria-hidden="true"><use href="#sign"/></svg>';
        row(primary('Готово',()=>dialog.close()));
        data={}; files=[]; answers={}; saved=null;
      }catch{error.textContent='Не удалось подтвердить сохранение. Проверьте соединение и попробуйте ещё раз.'}
      finally{dialog.inert=false;sending=false;send.textContent='Сохранить заявку'}
    };
  }
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(sending)e.preventDefault()};
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-action]');
    if(!action||!['brief','concept','discuss'].includes(action.dataset.action))return;
    e.preventDefault();
    returnToBrief=false;kind=action.dataset.action;service=action.dataset.service||'';
    source=[landing,document.body.dataset.topic||'',entry+'#'+(action.closest('[id]')?.id||'menu'),action.textContent.trim()].filter(Boolean).join(' → ').slice(0,1024);
    dialog.showModal();
    if(kind==='brief'){
      if(service in services)selected=[service];
      saved=null;questionsPage();
    }else if(kind==='concept')contacts(false);
    else start();
  });
})();


