'use strict';
(() => {
  const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
  const ui=JSON.parse($('#localcopy').textContent), mobile=matchMedia('(max-width:700px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const hero=$('#heroVideo'), viewer=$('#viewer'), player=$('#viewBody'), toggle=$('.reel-toggle'),clips=$$('.clip');
  const cards=$$('.piece'),filters=$$('.filters button'),work=$('#works');
  const navToggle=$('#menuToggle'),menu=$('#mobile-menu'), locale=$('#locale'), languages=$('#languages');
  const media=['social','holiday','lg-birthday','lg-vx','homeplus','cinebeam','monthly',null];
  const clipsSeen=new Set(),sound=$('#sound'),audioButtons=$$('#sound button'),timers=$$('.chapter');
  const modes=['ko','en','es'];
  const previewToggle=$('.preview-toggle'),saveData=!!navigator.connection?.saveData;
  let previewsStopped=reduced.matches||saveData;
  const revision='?v=m02';
  const clipIndices=new Set([0,1,3,4,5,6]);
  function updateToggle(){
    const label=previewsStopped?previewToggle.dataset.play:previewToggle.dataset.pause;
    previewToggle.setAttribute('aria-label',label);previewToggle.title=label;
    previewToggle.classList.toggle('paused',previewsStopped);
    work.classList.toggle('motion-off',previewsStopped)
  }
  previewToggle.onclick=()=>{previewsStopped=!previewsStopped;sync()};
  let stopped=reduced.matches||saveData,onView=true,current=-2,lang=ui.code,orientation=null;
  // A single motion layer for entrances and changes of state. The DOM always
  // holds the final layout, including during reduced motion and rapid reversals.
  const ease='cubic-bezier(.19,.78,.24,1)';
  const activeMotions=new Map();
  const canMove=()=>!reduced.matches&&typeof Element.prototype.animate==='function';
  function stopMotion(el){
    activeMotions.get(el)?.cancel();
    activeMotions.delete(el);
  }
  function animate(el,keyframes,duration,delay=0,easing=ease){
    stopMotion(el);
    if(!canMove())return;
    const a=el.animate(keyframes,{duration,delay,easing,fill:'backwards'});
    activeMotions.set(el,a);
    a.onfinish=a.oncancel=()=>{if(activeMotions.get(el)===a)activeMotions.delete(el)};
  }
  reduced.addEventListener('change',()=>{
    if(reduced.matches)for(const el of activeMotions.keys())stopMotion(el);
  });
  function rise(el,y,delay=0,duration=640,opacity=0){
    animate(el,[{opacity,transform:'translateY('+y+'px)'},{opacity:1,transform:'none'}],duration,delay);
  }
  function presentNav(panel,open){
    if(panel.hidden===!open)return;
    if(open)panel.classList.remove('navigating');
    panel.inert=!open;
    panel.hidden=!open;
    if(!open){stopMotion(panel);return}
    rise(panel,-8,0,340);
    panel.querySelectorAll('a').forEach((a,i)=>rise(a,9,40+i*32,390));
  }
  // Only animate the first entrance. No scroll interception or hidden content
  // while the page is offscreen, loading or being linked to directly.
  const revealPlan=new Map();
  const revealOnce=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(!e.isIntersecting)continue;
      const el=e.target,plan=revealPlan.get(el);
      revealOnce.unobserve(el);
      revealPlan.delete(el);
      if(!plan||!canMove()||el.contains(document.activeElement))continue;
      const [y,lag,duration,kind]=plan;
      if(kind==='cover'){
        const radius=getComputedStyle(el).borderTopLeftRadius;
        animate(el,[{clipPath:'inset(0 0 12% 0 round '+radius+')',opacity:.58,transform:'translateY('+y+'px)'},
                    {clipPath:'inset(0 0 0 0 round '+radius+')',opacity:1,transform:'none'}],duration,lag);
      }else if(kind==='word'){
        animate(el,[{opacity:.3,transform:'translateY(9%)',clipPath:'inset(0 0 18%)'},
                    {opacity:1,transform:'none',clipPath:'inset(0 0 0)'}],duration,lag);
      }else rise(el,y,lag,duration,.12);
    }
  },{threshold:0});
  function introduce(selector,y,lag=0,duration=640,kind='',stagger=0){
    $$(selector).forEach((el,i)=>{
      if(el.hidden)return;
      revealPlan.set(el,[y,lag+i*stagger,duration,kind]);
      revealOnce.observe(el);
    });
  }
  function introduceSections(){
    if(!canMove())return;
    introduce('.wordmark',0,0,800,'word');
    introduce('.reel',16,55,740);
    introduce('.about h2,.vision-lead h3',20,0,760);
    introduce('.about p,.vision-lead p',13,72,650);
    introduce('.about .roundlink',8,122,520);
    introduce('.work-bar,.svc-head,.contact-title',13);
    introduce('.piece .art',18,0,720,'cover');
    introduce('.work-caption',9,45,510);
    introduce('.svc-list summary .sname',10,12,580,'',32);
    introduce('.ai-title,.ai-item',12,0,670);
    introduce('.email,.info',12,25,690);
    introduce('.end-word',0,0,810,'word');
  }
  function showNav(open){
    navToggle.setAttribute('aria-expanded',String(open));presentNav(menu,open);
    navToggle.querySelector('span').textContent=open?ui.close:ui.menu;
    if(open)showLanguages(false)
  }
  function showLanguages(open){
    locale.setAttribute('aria-expanded',String(open));presentNav(languages,open);
    if(open)showNav(false)
  }
  locale.addEventListener('click',()=>{
    showLanguages(languages.hidden);
    if(!languages.hidden&&document.activeElement!==locale)locale.focus({preventScroll:true});
  });
  navToggle.addEventListener('click',()=>showNav(menu.hidden));
  document.addEventListener('click',e=>{
    if(!menu.hidden&&!navToggle.contains(e.target)){
      menu.classList.toggle('navigating',Boolean(e.target.closest('#mobile-menu a')));
      showNav(false);
    }
    if(!languages.hidden&&!locale.contains(e.target))showLanguages(false)
  });
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&!menu.hidden){showNav(false);navToggle.focus({preventScroll:true})}
    if(ev.key==='Escape'&&!languages.hidden){showLanguages(false);locale.focus({preventScroll:true})}
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.mast'))showNav(false);
    if(!e.target.closest('.language'))showLanguages(false)
  });
  $('.language').addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();showLanguages(true);
    const el=$$('.language-choice'),idx=el.indexOf(document.activeElement);
    const option=el[idx===-1?(e.key==='ArrowDown'?0:2):(idx+(e.key==='ArrowDown'?1:2))%3];
    // Keep the page at the current section while navigating the sticky language menu.
    option.focus({preventScroll:true});
    const item=option.getBoundingClientRect(),panel=languages.getBoundingClientRect();
    if(item.top<panel.top)languages.scrollTop+=item.top-panel.top;
    else if(item.bottom>panel.bottom)languages.scrollTop+=item.bottom-panel.bottom;
  });
  function source(v){return [...v.querySelectorAll('source')].find(s=>!s.media||matchMedia(s.media).matches)?.src}
  function decorate(){
    const off=stopped||hero.paused;
    toggle.classList.toggle('paused',off);
    toggle.setAttribute('aria-label',off?ui.play:ui.pause);
  }
  const motion=v=>{v.muted=true;v.play().catch(()=>{if(v===hero)decorate()})};
  function sync(){
    const ok=!document.hidden&&!document.querySelector('dialog[open]');
    if(ok&&onView&&!stopped)motion(hero);else hero.pause();
    clips.forEach(c=>{if(ok&&clipsSeen.has(c)&&!previewsStopped&&!c.closest('.piece').hidden)motion(c);else c.pause()});
    updateToggle();
    decorate()
  }
  hero.addEventListener('playing',decorate);hero.addEventListener('pause',decorate);
function layout(){
    showNav(false);showLanguages(false);
    [hero,...clips].forEach((v,idx)=>{
      const suffix=mobile.matches?'-vertical':'';
      const p=idx<3?(['cover','social','robotics'][idx]+suffix+'.webp'):(mobile.matches&&v.dataset.mobilePoster||v.dataset.poster);
      if(p)v.poster='/assets/makeit/assets/'+p+(idx===0?'?v=studio1':idx===2||v.dataset.mobilePoster?'':revision);
      if(v.currentSrc&&source(v)!==v.currentSrc)v.load()
    });sync()
  }
  layout();mobile.addEventListener('change',layout);
  reduced.addEventListener('change',()=>{stopped=previewsStopped=reduced.matches||saveData;sync()});
  toggle.onclick=()=>{stopped=!hero.paused;sync()};
  const observer=new IntersectionObserver(entries=>{for(const ent of entries){let visible=ent.isIntersecting&&ent.intersectionRatio>.08;if(ent.target===hero)onView=visible;else if(visible)clipsSeen.add(ent.target);else clipsSeen.delete(ent.target)}sync()},{threshold:[0,.09,.5]});
  [hero,...clips].forEach(v=>observer.observe(v));
  document.addEventListener('visibilitychange',sync);
  function filter(b,interactive=false){
    const f=b.dataset.filter;
    if(interactive&&b.getAttribute('aria-pressed')==='true')return;
    const moving=interactive&&canMove();
    const prior=new Map(),before=work.getBoundingClientRect();
    for(const card of cards){
      if(moving&&!card.hidden)prior.set(card,card.getBoundingClientRect());
      stopMotion(card);
      for(const el of card.querySelectorAll('.art,.work-caption')){
        revealOnce.unobserve(el);revealPlan.delete(el);stopMotion(el);
      }
    }
    stopMotion(work);
    filters.forEach(q=>q.setAttribute('aria-pressed',String(b===q)));
    let count=0;
    cards.forEach(card=>{card.hidden=f!=='All'&&card.dataset.cat!==f;if(!card.hidden)count++});
    work.classList.toggle('filtered',f!=='All');work.classList.toggle('single',count===1);work.classList.toggle('pair',count===2);
    sync();
    $('#workStatus').textContent=b.textContent+' · '+count+' '+ui.altUi[9];
    if(!moving)return;
    const after=work.getBoundingClientRect();
    // Reserve the visible part of the old grid while the next section settles.
    const limit=Math.max(innerHeight-after.top,0)+120;
    if(Math.min(before.height,after.height)<limit){
      animate(work,[{height:Math.min(before.height,limit)+'px',overflow:'clip'},
                    {height:Math.min(after.height,limit)+'px',overflow:'clip'}],460,0,'cubic-bezier(.31,.06,.2,1)');
    }
    let order=0;
    for(const card of cards){
      if(card.hidden)continue;
      const old=prior.get(card),now=card.getBoundingClientRect();
      if(now.top>innerHeight+120||now.bottom<0)continue;
      const dx=old?old.left-now.left:0,dy=old?old.top-now.top:0;
      // Preserve nearby positions without stretching images or flying in from
      // distant grid rows on a narrow screen.
      if(old&&Math.abs(dx)<now.width*1.15&&Math.abs(dy)<now.height*1.15&&Math.abs(old.width-now.width)<2){
        if(Math.abs(dx)+Math.abs(dy)>1)
          animate(card,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],520);
      }else rise(card,16,Math.min(order++,4)*42,520,.05);
    }
  }
  filters.forEach(button=>button.onclick=()=>filter(button,true));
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
    const previous=current;
    clean();current=i;
    const reel=i===-1,clip=reel||clipIndices.has(i),portrait=reel&&orientation?orientation==='portrait':mobile.matches;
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
      const film='film-'+lang+'-'+(portrait?'portrait':'landscape')+'.mp4';
      const product=!reel&&cards[i].querySelector('.clip.product');
      const sourceName=reel?film:media[i]+(portrait&&i<2?'_mo':'')+'.mp4';
      const still=reel?'cover':i===0?'social':i===1?'robotics':'';
      const posterName=still?still+(portrait?'-vertical':'')+'.webp':i===5?'cinebeam.webp':'work-5.jpg';
      v.src=product?source(product):'/assets/makeit/media/'+sourceName+(i===1?'':revision);
      v.poster=product?product.poster:'/assets/makeit/assets/'+posterName+(reel?'?v=studio1':i===1?'':revision);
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
      const el=new Image();el.alt=title;el.src='/assets/makeit/assets/'+media[i]+'.webp'+revision;
      if(i===2)el.classList.add('tall');player.append(el)
    }
    if(previous!==i){
      const incoming=player.firstElementChild;
      const dx=previous>=0&&i>=0?(i>previous?18:-18):0;
      if(incoming)animate(incoming,[
        {opacity:0,transform:'translate('+dx+'px,'+(dx?0:10)+'px) scale(.988)'},
        {opacity:1,transform:'none'}
      ],430);
      rise($('#viewTitle'),6,15,330);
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
    const last=player.firstElementChild;
    player.querySelector('video')?.pause();
    current=-2;sync();
    // Let the native dialog finish fading before discarding its last frame.
    if(canMove())setTimeout(()=>{if(!viewer.open&&player.firstElementChild===last)clean()},250);
    else clean();
    if(/^#(?:film(?:-portrait|-landscape)?|project-0[1-8])$/.test(location.hash))history.replaceState(null,'',location.href.split('#')[0])
  });
  const details=$$('.svc-list details');
  const photos=$$('.service-images img');
  let artTicket=0;
  const prepareImage=i=>{
    const img=photos[i];
    if(!img)return;
    if(!img.complete)img.loading='eager';
    return img;
  };
  async function changeImage(i) {
    const ticket=++artTicket, next=prepareImage(i);
    if(!next||next.classList.contains('is-shown'))return;
    try{await next.decode()}catch{if(!next.naturalWidth)return}
    if(ticket!==artTicket||!details[i].open)return;
    for(const img of photos) {
      img.classList.toggle('was-shown',img.classList.contains('is-shown'));
      img.classList.toggle('is-shown',img===next);
    }
  }
  details.forEach((d,i)=>{
    const target=d.querySelector('summary');
    for(const type of ['focus','pointerenter','pointerdown']){
      target.addEventListener(type,()=>prepareImage(i),{once:true,passive:true});
    }
    d.addEventListener('toggle',()=>{
      if(!d.open)return;
      for(const other of details)if(other!==d)other.open=false;
      changeImage(i);
    });
  });
  // If closing a previous row would carry the chosen heading off screen,
  // follow that row's real animated height. All ordinary scrolling stays native.
  let pinnedFrame=0;
  function releaseHeading(){
    cancelAnimationFrame(pinnedFrame);
    pinnedFrame=0;
  }
  for(const event of ['wheel','touchstart','pointerdown','keydown','resize']){
    window.addEventListener(event,releaseHeading,{passive:true});
  }
  details.forEach((item,index)=>{
    const heading=item.querySelector('summary');
    heading.addEventListener('click',()=>{
      releaseHeading();
      if(!index||item.open)return;
      const y=heading.getBoundingClientRect().top;
      const loss=details.slice(0,index).reduce((sum,d)=>sum+d.getBoundingClientRect().height-
        d.querySelector('summary').getBoundingClientRect().height-1,0);
      const limit=$('.mast').getBoundingClientRect().bottom+12;
      if(y-loss>=limit||loss<1)return;
      const end=performance.now()+(reduced.matches?0:590);
      const follow=now=>{
        if(!item.open)return;
        const diff=heading.getBoundingClientRect().top-Math.max(limit,y);
        if(Math.abs(diff)>.5)window.scrollBy({top:diff,behavior:'instant'});
        if(now<end)pinnedFrame=requestAnimationFrame(follow);
      };
      pinnedFrame=requestAnimationFrame(follow);
    });
  });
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
  // One uninterrupted row, with the second copy hidden from assistive tech.
  function startGallery(){
    const strip=$('.filmstrip'),track=strip.querySelector('.strip-track'),row=track.firstElementChild;
    const toggle=strip.querySelector('button'),duration=26500;
    if(!track.animate)return;
    const copy=row.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    copy.querySelectorAll('img').forEach(img=>img.alt='');
    track.append(copy);
    strip.classList.add('running');
    toggle.hidden=false;
    const loop=track.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-100%,0,0)'}],
      {duration,iterations:Infinity,easing:'linear'});
    loop.pause();
    let onScreen=false,paused=reduced.matches||saveData,grip=null,raf=0,loaded=false;
    const wrap=time=>((time%duration)+duration)%duration;
    const canRun=()=>onScreen&&loaded&&!document.hidden&&!document.querySelector('dialog[open]');
    function syncGallery(){
      const label=paused?toggle.dataset.play:toggle.dataset.pause;
      toggle.classList.toggle('paused',paused);
      toggle.setAttribute('aria-label',label);
      toggle.title=label;
      if(!canRun()){
        cancelAnimationFrame(raf);raf=0;
        if(grip)strip.classList.remove('grabbing');
        grip=null;
      }
      if(canRun()&&!paused&&!grip&&!raf)loop.play();
      else loop.pause();
    }
    // Decode the original five frames once near the viewport, before travel.
    const preload=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      preload.disconnect();
      const images=[...track.querySelectorAll('img')];
      images.forEach(img=>img.loading='eager');
      Promise.allSettled(images.map(img=>img.decode())).then(()=>{loaded=true;syncGallery()});
    },{rootMargin:'480px 0px'});
    preload.observe(strip);
    new IntersectionObserver(([entry])=>{
      onScreen=entry.isIntersecting;
      syncGallery();
    }).observe(strip);
    for(const popup of $$('dialog'))new MutationObserver(syncGallery).observe(popup,{attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',syncGallery);
    reduced.addEventListener('change',()=>{
      cancelAnimationFrame(raf);raf=0;paused=reduced.matches||saveData;syncGallery();
    });
    toggle.addEventListener('click',()=>{
      cancelAnimationFrame(raf);raf=0;paused=!paused;syncGallery();
    });
    function coast(amount,ms){
      cancelAnimationFrame(raf);raf=0;
      loop.pause();
      const start=performance.now(),from=loop.currentTime;
      if(reduced.matches){loop.currentTime=wrap(from+amount);syncGallery();return}
      function tick(now){
        const t=Math.min(1,(now-start)/ms);
        // Match the ongoing speed at handoff instead of snapping back to frame one.
        const cruising=paused?0:ms*t*t;
        loop.currentTime=wrap(from+amount*(1-(1-t)**3)+cruising*.5);
        if(t<1)raf=requestAnimationFrame(tick);
        else{raf=0;syncGallery()}
      }
      raf=requestAnimationFrame(tick);
    }
    toggle.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();coast((e.key==='ArrowLeft'?-1:1)*duration/row.childElementCount,490);
    });
    track.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||!canRun())return;
      cancelAnimationFrame(raf);raf=0;
      grip={id:e.pointerId,x:e.clientX,time:performance.now(),speed:0};
      track.setPointerCapture(e.pointerId);
      strip.classList.add('grabbing');
      syncGallery();
    });
    track.addEventListener('pointermove',e=>{
      if(!grip||e.pointerId!==grip.id)return;
      const now=performance.now(),dt=Math.max(6,now-grip.time);
      const dx=(grip.x-e.clientX)*duration/track.getBoundingClientRect().width;
      grip.speed=grip.speed*.40+dx/dt*.60;
      grip.x=e.clientX;grip.time=now;
      loop.currentTime=wrap(loop.currentTime+dx);
    });
    function release(e){
      if(!grip||e.pointerId!==grip.id)return;
      strip.classList.remove('grabbing');
      const v=e.type==='pointerup'&&performance.now()-grip.time<115?grip.speed:0;
      grip=null;
      if(!reduced.matches&&Math.abs(v)>.16)coast(Math.max(-duration*.13,Math.min(duration*.13,v*123)),370);
      else syncGallery();
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])track.addEventListener(type,release);
    syncGallery();
  }
  startGallery();
  // The app screens follow scroll position directly, with a short damped catch-up.
  // A pointer adds parallax, never a requirement to see the interaction.
  function setupTablet(){
    const panel=$('.ai-dark');
    const clamp=n=>Math.min(1,Math.max(0,n));
    const ramp=n=>clamp(n)**2*(3-2*clamp(n));
    let visible=false,frame=0,time=0,p=0,aim=0,x=0,y=0,tx=0,ty=0;
    function draw(now){
      const dt=time?Math.min(66,now-time):16;
      time=now;
      frame=0;
      const gain=1-Math.exp(-dt/102);
      p+=(aim-p)*gain;
      x+=(tx-x)*gain;
      y+=(ty-y)*gain;
      const amount=ramp((p-.04)/.68)*(1-ramp((p-.72)/.43));
      const rise=ramp((p-.25)/.38)*(1-ramp((p-.64)/.35));
      panel.style.setProperty('--progress',p.toFixed(4));
      panel.style.setProperty('--spread',amount.toFixed(4));
      panel.style.setProperty('--lift',(rise*(.92+.08*x)).toFixed(4));
      panel.style.setProperty('--rx',x.toFixed(4));
      panel.style.setProperty('--ry',y.toFixed(4));
      if(Math.max(Math.abs(aim-p),Math.abs(tx-x),Math.abs(ty-y))>.0008)schedule();
    }
    function schedule(){
      if(!frame&&visible&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(draw);
    }
    function update(){
      if(!visible||reduced.matches)return;
      const box=panel.getBoundingClientRect();
      const progress=(innerHeight-box.top)/(innerHeight+box.height);
      aim=.64*ramp((progress-.06)/.52)+.36*ramp((progress-.69)/.31);
      schedule();
    }
    panel.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduced.matches)return;
      const b=panel.getBoundingClientRect();
      tx=clamp((e.clientX-b.left)/b.width)*2-1;
      ty=clamp((e.clientY-b.top)/b.height)*2-1;
      schedule();
    });
    panel.addEventListener('pointerleave',()=>{tx=ty=0;schedule()});
    const reset=()=>{
      if(!visible||reduced.matches||document.hidden){
        cancelAnimationFrame(frame);frame=time=0;tx=ty=0;
        if(reduced.matches){
          for(const name of ['progress','spread','lift','rx','ry'])panel.style.removeProperty('--'+name);
          aim=p=.54;x=y=0;
        }
      }else update();
    };
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset()}).observe(panel);
    reduced.addEventListener('change',reset);
    document.addEventListener('visibilitychange',reset);
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
  }
  setupTablet();
  // Create the draft only in response to a validated form submission.
  function setupInquiry(){
    const box=$('#mi-popup');
    if(!box||typeof box.showModal!=='function')return;
    const text=JSON.parse($('#mi-text').textContent),form=$('#mi-inquiry');
    const client=$('#mi-client'),reply=$('#mi-reply'),letter=$('#mi-letter');
    const copyStatus=$('#mi-copy-status'),status=$('#mi-status'),manual=$('#mi-manual');
    const destination=$('.mi-copy span').textContent,draft=$('#mi-draft');
    const fields=[[client,text.clientError],[reply,text.replyError],[letter,text.letterError]];
    let trigger,timeout,closing,within=false;
    function resetStatus(){
      clearTimeout(timeout);
      status.textContent=copyStatus.textContent=manual.value='';manual.hidden=true;
    }
    function show(from){
      if(box.open)return;
      if(viewer.open)viewer.close();
      trigger=from.closest('#mobile-menu')?navToggle:from;
      showNav(false);showLanguages(false);
      box.classList.remove('mi-leaving');
      box.showModal();box.scrollTop=0;sync();
    }
    function dismiss(){
      if(box.classList.contains('mi-leaving'))return;
      if(!canMove()){box.close();return}
      box.classList.add('mi-leaving');
      closing=setTimeout(()=>box.close(),210);
    }
    for(const link of $$('a[aria-controls="mi-popup"]')){
      link.addEventListener('click',ev=>{
        if(ev.ctrlKey||ev.altKey||ev.shiftKey||ev.metaKey)return;
        ev.preventDefault();show(link);
      });
    }
    function deepContact(){
      if(location.hash==='#contact-form'){
        $('#contact').scrollIntoView({behavior:'instant',block:'end'});
        show($('.email'));
      }else if(box.open)box.close();
    }
    $('.mi-dismiss').addEventListener('click',dismiss);
    box.addEventListener('cancel',ev=>{ev.preventDefault();dismiss()});
    function outside(e){
      const r=box.getBoundingClientRect();
      return e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
    }
    box.addEventListener('pointerdown',e=>{within=!outside(e)});
    box.addEventListener('click',e=>{if(!within&&outside(e))dismiss()});
    box.addEventListener('close',()=>{
      clearTimeout(closing);box.classList.remove('mi-leaving');resetStatus();
      if(location.hash==='#contact-form')history.replaceState(history.state,'',location.href.split('#')[0]+'#contact');
      if(!viewer.open)trigger?.focus({preventScroll:true});
      sync();
    });
    function validate([field,error]){
      const valid=!!field.value.trim()&&field.validity.valid;
      $('#'+field.id+'-error').textContent=valid?'':error;
      if(valid)field.removeAttribute('aria-invalid');
      else field.setAttribute('aria-invalid','true');
      return valid;
    }
    fields.forEach(pair=>pair[0].addEventListener('input',()=>{
      resetStatus();
      if(pair[0].hasAttribute('aria-invalid'))validate(pair);
      $('#mi-length').textContent=letter.value.length.toLocaleString('en-US');
    }));
    function body(){
      return [letter.value.trim().replace(/\r?\n/g,'\r\n'),'',client.value.trim(),reply.value.trim()].join('\r\n').trim();
    }
    async function copy(value,where){
      resetStatus();
      try{
        await navigator.clipboard.writeText(value);
        if(!box.open)return;
        where.textContent=text.copied;
        timeout=setTimeout(resetStatus,2500);
      }catch{
        if(!box.open)return;
        status.textContent=text.fallback;
        manual.value=value;manual.hidden=false;manual.focus();manual.select();
      }
    }
    $('.mi-copy').addEventListener('click',()=>copy(destination,copyStatus));
    $('.mi-copy-body').addEventListener('click',()=>{
      const content=body();
      if(content)copy(content,status);
      else{validate(fields[2]);letter.focus()}
    });
    form.addEventListener('submit',e=>{
      e.preventDefault();resetStatus();
      const bad=fields.filter(pair=>!validate(pair));
      if(bad.length){bad[0][0].focus();return}
      const subject='['+text.subject+'] '+client.value.trim().replace(/[\r\n]/g,' ');
      // Convert only unpaired surrogates to replacement characters before URI encoding.
      const encode=t=>encodeURIComponent(new TextDecoder().decode(new TextEncoder().encode(t)));
      draft.href='mailto:'+destination+'?subject='+encode(subject)+'&body='+encode(body());
      try{draft.click()}finally{draft.removeAttribute('href')}
      status.textContent=text.retry;
    });
    window.addEventListener('hashchange',deepContact);
    deepContact();
  }
  setupInquiry();
  introduceSections();
  window.addEventListener('hashchange',deepLink);deepLink();
})();

;(function visionMaterials(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,sqrt,abs,min,max,PI}=Math;
  const clamp=x=>min(1,max(0,x));
  const strip=document.querySelector('.pillars');
  if(!strip)return;
  const compact=matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)');
  const marks=[];
  const lead=200,showFor=980,fade=180;
  let current=-1,next=0,visible=false,queued=0,finish=0;
  const eligible=()=>compact.matches&&!reduced.matches&&!document.hidden&&!document.querySelector('dialog[open]');
  function resetSequence(){
    clearTimeout(queued);clearTimeout(finish);
    queued=finish=0;
    if(current>=0)marks[current].leave();
    current=-1;next=0;
  }
  function autoPlay(){
    if(!eligible()||!visible||current>=0||queued||next>=marks.length)return;
    // If a fast swipe already moved the active row above the viewport,
    // continue with the next visible row instead of waiting offscreen.
    while(next>0&&next<marks.length&&!marks[next].inView&&
      marks[next].icon.getBoundingClientRect().bottom<=0)next++;
    if(next>=marks.length)return;
    const mark=marks[next];
    // Wait for the actual mark, not just the start of the section. A reader
    // can pause between rows without missing the second half of the sequence.
    if(!mark.inView)return;
    queued=setTimeout(()=>{
      queued=0;
      if(!eligible()||!visible)return;
      if(!mark.inView){autoPlay();return}
      current=next++;
      mark.startAuto();
      finish=setTimeout(()=>{
        mark.leave();
        current=-1;
        finish=0;
        autoPlay();
      },showFor);
    },next===0?lead:fade);
  }
  function stopAll(){
    resetSequence();
    marks.forEach(mark=>mark.leave());
  }
  function manualPlay(index){
    stopAll();
    next=marks.length;
    marks[index].tap();
  }
  const cycle=[4,3.2,3.6,4.8];
  // Grain in object space follows the cut faces instead of sparkling in screen space.
  function mineral(a,b,scale){
    let z=Math.imul(Math.floor(a*scale),374761393)^Math.imul(Math.floor(b*scale),668265263);
    z=Math.imul(z^(z>>>13),1274126177);
    return ((z^(z>>>16))>>>0)/4294967296;
  }
  document.querySelectorAll('.pillars article').forEach((card,id)=>{
    const icon=card.querySelector('img');
    if(!icon||id>=cycle.length)return;
    const canvas=document.createElement('canvas');
    const size=288,unit=size/160;
    canvas.width=canvas.height=size;
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    icon.after(canvas);
    const pixels=ctx.createImageData(size,size),data=pixels.data;
    let x=0,y=0,u=0,v=0,start,frame,timer,active=false,last=-100,rate=1;
    // Rounded face normals and a rotating reflection field, in local coordinates.
    function piece(cx,cy,r,angle,tilt,light,core=false){
      const cs=cos(angle),sn=sin(angle),stretch=cos(tilt);
      const X=size/2+unit*cx,Y=size/2+unit*cy,R=r*unit;
      const reach=R+2,bevel=id===2 ? .32 : .69;
      const key=sin(light),fill=cos(light),phase=light*2;
      const right=min(size,X+reach),bottom=min(size,Y+reach);
      for(let j=max(0,Math.floor(Y-reach));j<bottom;j++){
        for(let i=max(0,Math.floor(X-reach));i<right;i++){
          const dx=(i-X)/R,dy=(j-Y)/R;
          const a=dx*cs+dy*sn,b=(dy*cs-dx*sn)/stretch;
          const radius=sqrt(a*a+b*b);
          if(radius>=1)continue;
          let d=1-radius,tone;
          if(id===0){
            // Four notched blocks around a concave keystone.
            const side=(abs(a)-b)*.707107;
            if(core)d=1-(abs(a)**.7+abs(b)**.7)**(1/.7);
            else d=min(d,side);
            if(d<=0)continue;
            const edge=max(0,1-d/.16);
            let nx=a,ny=b;
            if(!core&&d===side){nx=-Math.sign(a)*.707107;ny=.707107}
            const incidence=(nx*cs-ny*sn)*(.5-u*.32+.13*key)+(ny*cs+nx*sn)*(.67-v*.25);
            const grain=(mineral(a,b,35)-.5)*71+(mineral(a,b,15)-.5)*41+(mineral(a,b,6)-.5)*32;
            tone=121+grain-36*radius-25*edge-incidence*(54+58*edge);
            if(mineral(a,b,27)>.945)tone*=.42;
          }else if(id===1){
            // A refracted horizon and caustic sweep across the curved glass.
            const q=dy+(.28+.18*key)*dx-.16*v+.21*radius*radius+.14*fill;
            tone=197+49*q-128*radius**5-98*clamp((.18-abs(q+.04))*9);
            tone+=146*clamp((.17-abs(radius-.73))*11)*clamp((q-.14)*7);
            const hx=dx+.34-u*.19-.15*key,hy=dy+.51-v*.15;
            tone+=152*clamp((.26-sqrt(hx*hx+hy*hy))*14)-69*clamp((radius-.89)*16);
          }else{
            const blend=clamp(.5+(d+b)*2.5);
            d+=(-b-d)*blend-.2*blend*(1-blend);
            if(d<=0)continue;
            const slope=.34+max(0,1-d/bevel)*.65;
            const nx=a/(radius||1)*(1-blend)*slope*.76+a*.23;
            const ny=(b/(radius||1)*(1-blend)+blend)*slope*.76+(b+.4)*.38;
            const nz=sqrt(max(.001,1-nx*nx-ny*ny));
            if(id===2){
              const rx=2*nz*(nx*cs-ny*sn),ry=2*nz*(ny*cs+nx*sn),rz=2*nz*nz-1;
              const line=ry+.27*rx+.16*sin(4*rx+light)+(.18*v+.15*key+tilt*.3)*rz;
              const strip=abs(rx+.38*rz-.28*u+.15*fill);
              const ramp=z=>clamp(.5+z/.12);
              tone=22+90*abs(line)+95*max(0,rz);
              tone+=ramp(-line-.12)*(139+104*line);
              tone-=ramp(line+.12)*ramp(.24-line)*(80+27*rz);
              tone+=ramp(line-.24)*(102-123*line);
              tone+=ramp(.115-strip)*ramp(.36-ry)*166+ramp(-.68-rz)*95;
              tone+=ramp(.12-abs(line-.28))*46;
            }else{
              const p=sin(22*a+8*b*b+2*u),q=sin(26*a+11*b*key+phase);
              tone=18+191*(.5+.5*p*q)+36*nz;
            }
          }
          const k=(j*size+i)*4;
          data[k]=data[k+1]=data[k+2]=tone;
          data[k+3]=max(data[k+3],min(255,d*R*255));
        }
      }
    }
    function render(t){
      const phase=2*PI*t/cycle[id],light=phase+u;
      const burst=sin(PI*min(1,t/.9))**2;
      const turn=1-(1-min(1,t/1.1))**3;
      data.fill(0);
      if(id===0){
        const rotation=turn*PI/2+.22*u+.065*sin(phase);
        for(let i=0;i<4;i++){
          const a=i*PI/2+rotation,r=29.4+10*burst;
          piece(r*sin(a),-r*cos(a),20.8,a+.48*burst,.32*sin(phase+i*PI),light);
        }
        piece(0,0,16.5-4*burst,rotation+PI/4,0,light,true);
      }else if(id===1){
        for(let i=0;i<8;i++){
          const a=i*PI/4+phase/8+.28*u,w=(1+cos(a-2*phase))/2;
          const r=40+9*burst-4*w;
          piece(r*sin(a),-r*cos(a),10+1.8*w,0,0,light);
        }
        piece(0,0,12.8-1.6*burst,0,0,0,light);
      }else if(id===2){
        const f=min(1,(t%cycle[id])/1.28),a=PI*f*f*(3-2*f)+.14*u;
        for(const k of [-1,1]){
          const r=k*(38+5*burst);
          piece(-r*sin(a),r*cos(a),38,a+(k<0?PI:0),.23*sin(phase)+.15*v,light);
        }
      }else{
        for(let i=0;i<4;i++){
          const a=i*PI/2+phase/4+.23*u,r=19+8*burst+2*sin(phase*2);
          piece(r*sin(a),-r*cos(a),30,a-.78+.26*sin(phase*2)+.72*burst,.44+.36*cos(phase)+.14*v,light);
        }
      }
      ctx.putImageData(pixels,0,0);
    }
    function draw(now){
      if(!active)return;
      if(reduced.matches){u=v=0;render(1.55);return}
      frame=requestAnimationFrame(draw);
      if(now-last<15)return;
      const weight=1-Math.exp(-min(60,now-last)/120);
      last=now;
      u+=(x-u)*weight;
      v+=(y-v)*weight;
      render((now-start)*rate/1000);
    }
    function move(e){
      const rect=card.getBoundingClientRect();
      x=2*(e.clientX-rect.left)/rect.width-1;
      y=2*(e.clientY-rect.top)/rect.height-1;
    }
    function play(speed=1){
      clearTimeout(timer);
      if(active)return;
      rate=speed;
      active=true;
      start=performance.now();
      last=start-16;
      draw(start);
      card.classList.add('lit');
    }
    function leave(){
      clearTimeout(timer);
      active=false;
      cancelAnimationFrame(frame);
      card.classList.remove('lit');
    }
    const index=marks.length;
    marks.push({
      icon,leave,inView:false,
      startAuto(){x=y=u=v=0;play(1.5)},
      tap(){play();timer=setTimeout(leave,1400)}
    });
    // Swiping over a card must not count as a tap or abort the sequence.
    card.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch')return;
      if(compact.matches){stopAll();next=marks.length}
      move(e);play();
    });
    card.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e)});
    card.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()});
    card.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')leave()});
    card.addEventListener('pointerup',e=>{
      if(e.pointerType!=='touch'||!e.isPrimary)return;
      move(e);manualPlay(index);
    });
    reduced.addEventListener('change',()=>{
      cancelAnimationFrame(frame);
      if(active){last=-100;draw(performance.now())}
    });
  });
  if(!marks.length)return;
  const visibility=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.target===strip){
        visible=e.isIntersecting;
        if(!visible)stopAll();
      }else{
        const mark=marks.find(m=>m.icon===e.target);
        mark.inView=e.isIntersecting&&e.intersectionRatio>=.88;
      }
    }
    autoPlay();
  },{threshold:[0,.88]});
  visibility.observe(strip);
  marks.forEach(mark=>visibility.observe(mark.icon));
  const refresh=()=>{stopAll();autoPlay()};
  compact.addEventListener('change',refresh);
  reduced.addEventListener('change',()=>{if(compact.matches)refresh()});
  function suspend(){
    const resumeAt=current>=0?current:next;
    stopAll();
    next=resumeAt;
  }
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():autoPlay());
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',autoPlay);
  window.addEventListener('pageshow',autoPlay);
  for(const modal of document.querySelectorAll('dialog'))
  if(modal)new MutationObserver(()=>modal.open?suspend():autoPlay()).observe(modal,{attributes:true,attributeFilter:['open']});
})();

// The lens is stationary. Only changes in the bar's size require a new optical map.
;(() => {
  const glass=document.querySelector('.nav-glass');
  if(!glass||!window.ResizeObserver||!window.SVGFEDisplacementMapElement||
     !CSS.supports('backdrop-filter','url("#mi-nav-lens")'))return;
  // Some engines parse URL filters but omit the backdrop. Leave their native blur intact.
  if(!window.chrome&&!navigator.userAgentData?.brands?.some(entry=>entry.brand==='Chromium'))return;
  const quiet=matchMedia('(prefers-reduced-transparency:reduce), (prefers-contrast:more), (forced-colors:active)');
  const bitmap=glass.querySelector('feImage'),bend=glass.querySelector('feDisplacementMap');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx||!bitmap||!bend)return;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  let prev='',timer;
  function paint(){
    if(quiet.matches){glass.classList.remove('lens-ready');prev='';return}
    const {width,height}=glass.getBoundingClientRect(),w=Math.round(width),h=Math.round(height);
    if(!h||!w||prev===w+'x'+h)return;
    const r=h/2,lip=Math.min(21,h*.24),index=1.47,depth=lip*1.08;
    // A capsule is two semicircles and a flat span. Rasterize each end only once.
    const cols=canvas.width=Math.min(w,2048),rows=canvas.height=h;
    const line=ctx.createImageData(cols,rows),rgba=line.data;
    const pixels=new Uint32Array(rgba.buffer);
    for(let j=0;j<rows;j++){
      const dy=j+.5-r;
      for(let i=0;i<cols;i++){
        const dx=Math.max(0,r-(Math.min(i,cols-1-i)+.5)*w/cols)*(i<cols/2?-1:1);
        const len=Math.hypot(dx,dy)||.0001,t=(r-len)/lip;
        const sin=clamp(1-t);
        // Snell's law at the rounded outer surface. Blue mixes the crisp rim and satin center.
        const offset=sin?Math.tan(Math.asin(sin)-Math.asin(sin/index))*.45:0;
        const p=4*(j*cols+i);
        rgba[p]=255*(.5-offset*dx/len);
        rgba[p+1]=255*(.5-offset*dy/len);
        rgba[p+2]=255*(1-smooth((t-.18)/.86));
        rgba[p+3]=255;
        if(!dx){
          const end=cols-i;
          pixels.fill(pixels[p/4],p/4+1,j*cols+end);
          i=end-1;
        }
      }
    }
    ctx.putImageData(line,0,0);
    bend.setAttribute('scale',(depth/.45).toFixed(2));
    // Resolve SVG image coordinates in CSS pixels, even when the defs SVG is 0 × 0.
    bitmap.setAttribute('width',w);
    bitmap.setAttribute('height',h);
    bitmap.setAttribute('href',canvas.toDataURL());
    glass.classList.add('lens-ready');
    prev=w+'x'+h;
  }
  function update(){
    clearTimeout(timer);
    if(!prev||quiet.matches)paint();
    else timer=setTimeout(paint,105);
  }
  new ResizeObserver(update).observe(glass);
  quiet.addEventListener('change',update);
})();

// Switch on the first positive scroll offset, including touch and keyboard scrolling.
;(() => {
  const home=document.querySelector('.rail .tagline');
  if(!home)return;
  let current;
  function updateWordmark(){
    const scrolled=window.scrollY>0;
    if(current===scrolled)return;
    current=scrolled;
    home.classList.toggle('is-scrolled',scrolled);
  }
  function restoreWordmark(){
    home.classList.remove('is-ready');
    updateWordmark();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      updateWordmark();
      home.classList.add('is-ready');
    }));
  }
  window.addEventListener('scroll',updateWordmark,{passive:true});
  window.addEventListener('pageshow',restoreWordmark);
  restoreWordmark();
})();
