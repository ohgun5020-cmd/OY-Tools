'use strict';
(() => {
  const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
  const ui=JSON.parse($('#localcopy').textContent), mobile=matchMedia('(max-width:700px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const hero=$('#heroVideo'), viewer=$('#viewer'), player=$('#viewBody'), toggle=$('.reel-toggle'),clips=$$('.clip');
  const cards=$$('.piece'),filters=$$('.filters button'),work=$('#works');
  const navToggle=$('#menuToggle'),menu=$('#mobile-menu'), locale=$('#locale'), languages=$('#languages');
  const media=['social','holiday','lg-birthday','lg-vx','homeplus','cinebeam','work-5',null];
  const clipsSeen=new Set(),sound=$('#sound'),audioButtons=$$('#sound button'),timers=$$('.chapter');
  const modes=['ko','en','es'];
  let stopped=reduced.matches,onView=true,current=-2,lang=ui.code,orientation=null;
  function showNav(open){
    navToggle.setAttribute('aria-expanded',String(open));menu.hidden=!open;
    navToggle.querySelector('span').textContent=open?ui.close:ui.menu;
    if(open)showLanguages(false)
  }
  function showLanguages(open){
    locale.setAttribute('aria-expanded',String(open));languages.hidden=!open;
    if(open)showNav(false)
  }
  locale.addEventListener('click',()=>showLanguages(languages.hidden));
  navToggle.addEventListener('click',()=>showNav(menu.hidden));
  document.addEventListener('click',e=>{
    if(!menu.hidden&&!navToggle.contains(e.target))showNav(false);
    if(!languages.hidden&&!locale.contains(e.target))showLanguages(false)
  });
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&!menu.hidden){showNav(false);navToggle.focus()}
    if(ev.key==='Escape'&&!languages.hidden){showLanguages(false);locale.focus()}
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.mast'))showNav(false);
    if(!e.target.closest('.language'))showLanguages(false)
  });
  $('.language').addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();showLanguages(true);
    const el=$$('.language-choice'),idx=el.indexOf(document.activeElement);
    el[idx===-1?(e.key==='ArrowDown'?0:2):(idx+(e.key==='ArrowDown'?1:2))%3].focus()
  });
  function source(v){return [...v.querySelectorAll('source')].find(s=>!s.media||matchMedia(s.media).matches)?.src}
  function decorate(){
    const off=stopped||hero.paused;
    toggle.classList.toggle('paused',off);
    toggle.setAttribute('aria-label',off?ui.play:ui.pause);
  }
  const motion=v=>{v.muted=true;v.play().catch(()=>{if(v===hero)decorate()})};
  function sync(){
    const ok=!document.hidden&&!viewer.open;
    if(ok&&onView&&!stopped)motion(hero);else hero.pause();
    clips.forEach(c=>{if(ok&&clipsSeen.has(c)&&!reduced.matches&&!stopped)motion(c);else c.pause()});
    decorate()
  }
  hero.addEventListener('playing',decorate);hero.addEventListener('pause',decorate);
  const floating=()=>{let t=hero.currentTime;
    hero.closest('.reel').classList.toggle('type-on-video',(t>=1.12&&t<2.62)||(t>=5.42&&t<7.14)||t>=12.23)
  };
  hero.addEventListener('timeupdate',floating);
  function layout(){
    showNav(false);showLanguages(false);
    [hero,...clips].forEach((v,idx)=>{
      const suffix=mobile.matches?'-vertical':'';
      v.poster='/assets/makeit/assets/'+['cover','social','robotics'][idx]+suffix+'.webp';
      if(v.currentSrc&&source(v)!==v.currentSrc)v.load()
    });sync()
  }
  layout();mobile.addEventListener('change',layout);
  reduced.addEventListener('change',()=>{stopped=reduced.matches;sync()});
  toggle.onclick=()=>{stopped=!hero.paused;sync()};
  const observer=new IntersectionObserver(entries=>{for(const ent of entries){let visible=ent.isIntersecting&&ent.intersectionRatio>.08;if(ent.target===hero)onView=visible;else if(visible)clipsSeen.add(ent.target);else clipsSeen.delete(ent.target)}sync()},{threshold:[0,.09,.5]});
  [hero,...clips].forEach(v=>observer.observe(v));
  document.addEventListener('visibilitychange',sync);
  function filter(b){
    const f=b.dataset.filter;filters.forEach(q=>q.setAttribute('aria-pressed',String(b===q)));
    let count=0;cards.forEach(card=>{card.hidden=f!=='All'&&card.dataset.cat!==f;if(!card.hidden)count++});
    work.classList.toggle('filtered',f!=='All');work.classList.toggle('single',count===1);work.classList.toggle('pair',count===2);
    $('#workStatus').textContent=b.textContent+' · '+count+' '+ui.altUi[9]
  }
  filters.forEach(button=>button.onclick=()=>filter(button));
  function clean(){
    const tag=player.querySelector('video');if(tag){tag.pause();tag.removeAttribute('src');tag.load()}
    player.replaceChildren();player.scrollTop=0
  }
  const seek=(v,t)=>{if(v.readyState)v.currentTime=t;else v.addEventListener('loadedmetadata',()=>{if(v.isConnected)v.currentTime=t},{once:true})};
  function markTime(v){
    const t=v.currentTime;let active=timers[0];
    for(const button of timers)if(+button.dataset.time<=t+.03)active=button;
    if(active.getAttribute('aria-current')!=='step'){
      timers.forEach(ch=>ch.removeAttribute('aria-current'));active.setAttribute('aria-current','step');
      const sc=active.parentElement;
      if(sc.scrollWidth>sc.clientWidth)sc.scrollLeft=active.offsetLeft-(sc.clientWidth-active.offsetWidth)/2
    }
  }
  function draw(i,at=0,play=true,muted=false){
    clean();current=i;
    const reel=i===-1,clip=i<2,portrait=reel&&orientation?orientation==='portrait':mobile.matches;
    const title=reel?ui.film:cards[i].querySelector('.work-name').textContent;
    $('#viewTitle').textContent=title;
    const group=cards.filter(c=>!c.hidden),pos=group.indexOf(cards[i]);
    $('.view-bottom').classList.toggle('reel-mode',reel);
    $('#viewCount').textContent=reel?'':String(pos+1).padStart(2,'0')+'  /  '+String(group.length).padStart(2,'0');
    $('#next').hidden=$('#prev').hidden=reel||group.length<2;
    sound.hidden=!reel;audioButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    if(clip){
      const v=document.createElement('video');v.controls=true;v.playsInline=true;v.loop=!reel;
      v.setAttribute('aria-label',title);v.muted=!reel||muted;
      v.src=reel?'/assets/makeit/media/film-'+lang+'-'+(portrait?'portrait':'landscape')+'.mp4':'/assets/makeit/media/'+media[i]+(portrait?'_mo':'')+'.mp4';
      v.poster='/assets/makeit/assets/'+(reel?'cover':i?'robotics':'social')+(portrait?'-vertical':'')+'.webp';
      v.addEventListener('error',()=>{if(!v.isConnected||!v.getAttribute('src'))return;
        const a=document.createElement('a');a.href=v.src;a.textContent=ui.altUi[10];a.className='retry';player.replaceChildren(a)
      });
      if(reel){v.lang=lang==='es'?'es-419':lang;v.addEventListener('timeupdate',()=>markTime(v));markTime(v)}
      player.append(v);if(at>0)seek(v,at);
      if(play)v.play().catch((reason)=>{
        if(!reel||!v.isConnected||reason.name!=='NotAllowedError')return;
        const start=document.createElement('button');
        start.type='button';start.className='film-start';
        start.setAttribute('aria-label',ui.pref);
        start.append($('.open-reel .icon').cloneNode(true));
        v.addEventListener('playing',()=>start.remove(),{once:true});
        start.onclick=()=>v.play().catch(()=>{start.remove();v.focus()});
        player.append(start)
      })
    }else if(i===7){
      const plate=cards[i].querySelector('.art').cloneNode(true);
      plate.removeAttribute('aria-hidden');plate.classList.add('feature-type');plate.setAttribute('role','img');plate.setAttribute('aria-label',title);player.append(plate)
    }else{
      const el=new Image();el.alt=title;el.src='/assets/makeit/assets/'+media[i]+(i===6?'.jpg':'.webp');
      if(i===2)el.classList.add('tall');player.append(el)
    }
  }
  function open(i){
    if(!viewer.open){viewer.showModal();sync()}
    draw(i)
  }
  function playMovie(){orientation=null;lang=ui.code;open(-1)}
  $('.open-reel').onclick=$('.play-label').onclick=playMovie;
  timers.forEach(b=>b.onclick=()=>{const v=player.querySelector('video');if(v){seek(v,+b.dataset.time);v.play().catch(()=>{})}});
  audioButtons.forEach(b=>b.onclick=()=>{
    if(!modes.includes(b.dataset.lang)||lang===b.dataset.lang)return;
    const v=player.querySelector('video');lang=b.dataset.lang;
    draw(-1,v?.currentTime||0,v?!v.paused:true,v?.muted||false)
  });
  cards.forEach((card,i)=>card.querySelector('button').onclick=()=>open(i));
  function move(by){
    if(current<0)return;
    const group=cards.filter(c=>!c.hidden).map(c=>Number(c.dataset.index)),n=group.length;if(n<2)return;
    draw(group[(group.indexOf(current)+by+n)%n])
  }
  $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
  viewer.addEventListener('keydown',ev=>{if(ev.target.tagName==='VIDEO')return;
    if(ev.key==='ArrowRight')move(1);if(ev.key==='ArrowLeft')move(-1)
  });
  $('#close').onclick=()=>viewer.close();
  viewer.addEventListener('close',()=>{
    clean();current=-2;sync();
    if(/^#(?:film(?:-portrait|-landscape)?|project-0[1-8])$/.test(location.hash))history.replaceState(null,'',location.href.split('#')[0])
  });
  const details=$$('.svc-list details');
  details.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)details.filter(q=>q!==d).forEach(q=>q.open=false)}));
  function deepLink(){
    const match=location.hash.match(/^#film(?:-(portrait|landscape))?$/);
    if(match){orientation=match[1]||null;lang=ui.code;open(-1)}
    else {
      if(viewer.open)viewer.close();
      const project=location.hash.match(/^#project-0([1-8])$/);
      const category=['#portfolio-all','#portfolio-campaign','#portfolio-uiux','#portfolio-content'].indexOf(location.hash);
      const task=location.hash.match(/^#service-0([1-4])$/);
      if(project){filter(filters[0]);const i=+project[1]-1;cards[i].scrollIntoView({block:'center',behavior:'instant'});open(i)}
      else if(category>=0){filter(filters[category]);$('#portfolio').scrollIntoView({behavior:'instant'})}
      else if(task){const d=details[+task[1]-1];d.open=true;d.scrollIntoView({block:'center',behavior:'instant'})}
    }
  }
  window.addEventListener('hashchange',deepLink);deepLink();
})();
