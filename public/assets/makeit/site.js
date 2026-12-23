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

;(function chromeVision(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,sqrt,abs,min,max,PI}=Math;
 document.querySelectorAll('.pillars article').forEach((card,id)=>{
   const canvas=document.createElement('canvas');
   const size=288,unit=size/160;
   canvas.width=canvas.height=size;
   canvas.setAttribute('aria-hidden','true');
   const ctx=canvas.getContext('2d');
   if(!ctx)return;
   card.querySelector('img').after(canvas);
   const pixels=ctx.createImageData(size,size),data=pixels.data;
   let x=0,y=0,u=0,v=0,start,frame,timer,active=false,last=-100;
   const tint=[[.32,.49,1],[.77,1,.23],[1,.65,.33],[.65,.45,1]][id];
   // Orthographic rounded solids. Blend the circular and cut-edge normals
   // before reflecting the studio walls and softboxes into the surface.
   function piece(cx,cy,r,angle,cut,tilt,light){
     const cs=cos(angle),sn=sin(angle),stretch=cos(tilt);
     const X=size/2+unit*cx,Y=size/2+unit*cy,R=r*unit;
     const reach=R+2, bevel=[.54,1,.32,.69][id];
     for(let j=max(0,Math.floor(Y-reach));j<min(size,Y+reach);j++){
       for(let i=max(0,Math.floor(X-reach));i<min(size,X+reach);i++){
         const dx=(i-X)/R,dy=(j-Y)/R;
         const a=dx*cs+dy*sn,b=(dy*cs-dx*sn)/stretch;
         const radius=sqrt(a*a+b*b);
         let d=1-radius,nx=a/(radius||1),ny=b/(radius||1);
         if(cut){
           const plane=-b, blend=max(0,min(1,.5+(d-plane)*2.5));
           d+=(plane-d)*blend-.2*blend*(1-blend);
           nx*=1-blend;ny=ny*(1-blend)+blend;
         }
         if(d<=0)continue;
         const h=max(0,1-d/bevel),slope=cut?.34+h*.65:1;
         if(cut){nx=nx*slope*.76+a*.23;ny=ny*slope*.76+(b+.4)*.38}
         else{nx=a;ny=b}
         const nz=sqrt(max(.001,1-nx*nx-ny*ny));
         const rx=2*nz*(nx*cs-ny*sn),ry=2*nz*(ny*cs+nx*sn),rz=2*nz*nz-1;
         const line=ry+.27*rx+.16*sin(4*rx+light)+(.18*v+.15*sin(light)+tilt*.3)*rz;
         const strip=abs(rx+.38*rz-.28*u+.15*cos(light));
         const soft=id===2?.12:.055;
         const ramp=z=>min(1,max(0,.5+z/soft));
         let L=22+90*abs(line)+95*max(0,rz);
         L+=ramp(-line-.12)*(139+104*line);
         L-=ramp(line+.12)*ramp(.24-line)*(80+27*rz);
         L+=ramp(line-.24)*(102-123*line);
         L+=ramp(.115-strip)*ramp(.36-ry)*166;
         L+=ramp(-.68-rz)*95;
         const rim=ramp(.12-abs(line-.28))*(id===3?139:103);
         const k=(j*size+i)*4;
         data[k]=L*.97+rim*tint[0];data[k+1]=L+rim*tint[1];data[k+2]=L*1.04+3+rim*tint[2];
         data[k+3]=max(data[k+3],min(255,d*R*255));
       }
     }
   }
   function draw(now){
     if(!active)return;
     const still=reduced.matches;
     if(!still)frame=requestAnimationFrame(draw);
     if(now-last<16&&!still)return;
     last=now;
     const t=still?1.55:(now-start)/1000;
     u=still?0:u+(x-u)*.12;v=still?0:v+(y-v)*.12;
     const burst=sin(PI*min(1,t/.85))**2,turn=1-(1-min(1,t/1.1))**4;
     const light=t*1.25+u;
     data.fill(0);
     if(id===0){
       for(let i=0;i<4;i++){
         const a=i*PI/2+turn*PI/2+.22*u+.08*sin(t*2),r=29+10*burst;
         piece(r*sin(a),-r*cos(a),22,a+.62*burst,0,.38*sin(2*t+i*PI),light);
       }
       piece(0,0,11-4*burst,0,0,0,light);
     }else if(id===1){
       for(let i=0;i<8;i++){
         const a=i*PI/4+turn*PI/2+.28*u,w=(1+cos(a-2.9*t))/2;
         const r=40+9*burst-5*w;
         piece(r*sin(a),-r*cos(a),10+2*w,0,0,0,light);
       }
       piece(0,0,13,0,0,0,light);
     }else if(id===2){
       const f=min(1,(t%3.6)/1.28),a=PI*f*f*(3-2*f)+.14*u;
       for(const k of [-1,1]){
         const r=k*(38+5*burst);
         piece(-r*sin(a),r*cos(a),38,a+(k<0?PI:0),1,.23*sin(t*2)+.15*v,light);
       }
     }else{
       for(let i=0;i<4;i++){
         const a=i*PI/2+turn*PI/2+t*.32+.23*u,r=19+10*burst+2*sin(t*2);
         piece(r*sin(a),-r*cos(a),30,a-.78+.26*sin(t*2)+burst,1,.44+.36*cos(t*2)+.14*v,light);
       }
     }
     ctx.putImageData(pixels,0,0);
   }
   function move(e){
     const rect=card.getBoundingClientRect();
     x=2*(e.clientX-rect.left)/rect.width-1;y=2*(e.clientY-rect.top)/rect.height-1;
   }
   function enter(e){
     move(e);clearTimeout(timer);
     if(active)return;
     active=true;last=-100;start=performance.now();draw(start);card.classList.add('lit');
   }
   function leave(){
     active=false;cancelAnimationFrame(frame);card.classList.remove('lit');
   }
   card.addEventListener('pointerenter',enter);
   card.addEventListener('pointermove',move);
   card.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')timer=setTimeout(leave,1400);else leave()});
   card.addEventListener('pointercancel',leave);
   window.addEventListener('blur',leave);
 });
})();
