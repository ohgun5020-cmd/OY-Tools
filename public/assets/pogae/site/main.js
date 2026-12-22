(() => {
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const params = new URLSearchParams(location.search);
const root = document.documentElement;
if (['pc','mo'].includes(params.get('preview'))) root.dataset.preview=params.get('preview');
// Read the rendered layout, including on a PC opening the mobile review link.
const isMobile = () => $('.single').getClientRects().length > 0;
const isCompact = () => $('.fold').getClientRects().length > 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let locale = params.get("ui")==="en" ? "en" : "ko";
let step=0, guide=0, shape=0, bg=0, flowTimer=0, onScreen=false;
let animated=!reduced.matches;
const copy = {
  ko: {
    skip:"본문 바로가기", menu:"메뉴", newsTitle:"출시 안내", stopNews:"공지 멈춤", startNews:"공지 재생",
    status:"Chrome 웹 스토어 심사 중", releaseDesc:"Google 심사를 통과하면 Chrome 웹 스토어에서 무료로 설치할 수 있어요. 지금은 아래 예시로 레이어 편집을 체험해 보세요.",
    navFlow:"변환 과정", navLab:"편집 체험", navGuide:"사용법",
    lineA:"웹에서 복사하고", highlight:"Figma", lineB:"에서 편집하세요",
    leadA:"웹페이지 전체나 필요한 부분만 레이어로 가져오세요.", leadB:"PC와 모바일을 한 번에 복사할 수 있어요.",
    flowCta:"변환 과정 보기", labCta:"직접 편집해 보기", steps:"변환 단계", play:"단계 자동 재생", pause:"자동 재생 멈춤",
    phases:["웹페이지 선택","요소 분리","레이어 구성","Figma에 붙여넣기"],
    mobilePhases:["웹페이지","요소 분리","레이어","붙여넣기"],
    desc:["페이지 전체를 복사하거나 필요한 영역만 선택해요.","글자와 이미지, 도형의 위치와 크기를 읽어요.","각 요소를 편집할 수 있는 레이어로 정리해요.","PC와 모바일 화면을 별도 프레임으로 붙여넣어요."],
    labA:"레이어 하나만", labB:"바꿔 보세요.",labDesc:"제목을 고치거나 배경색을 골라 보세요. 다른 요소는 그대로 남아요. 실제 복사 결과를 바탕으로 만든 편집 예시입니다.",
    title:"제목",art:"그래픽",bg:"배경색",reset:"초기화",colors:["분홍","하늘","노랑","연두","보라"],
    guideTitle:"웹에서 Figma까지.", zoom:"화면 확대", close:"닫기",
    guideSteps:[
      ["화면 선택","PC, Mobile, Both 중 하나를 고르세요. Both를 선택하면 PC와 모바일을 한 번에 가져옵니다.","화면"],
      ["영역 선택","페이지 전체는 Copy all을 누르세요. 특정 부분만 가져오려면 Select를 누른 뒤 원하는 영역을 클릭하세요.","영역"],
      ["크기 설정","기본 너비는 PC 1440px, 모바일 360px입니다. Settings에서 너비와 모바일 높이를 바꿀 수 있어요.","크기"],
      ["붙여넣기","Copied가 표시되면 Figma Design 캔버스에서 Windows는 Ctrl+V, Mac은 ⌘V를 누르세요.","붙여넣기"]
    ],
    faqTitle:"자주 묻는 질문", faq:[
      ["언제부터 무료로 쓸 수 있나요?","Pogae는 Chrome 웹 스토어 심사 중입니다. 승인되면 무료로 공개됩니다. Pogae 회원가입이나 별도 결제는 필요 없어요."],
      ["모바일 화면도 PC에서 복사할 수 있나요?","네. Chrome에서 Mobile이나 Both를 고르세요. 모바일 기기 모드에서는 임시 탭에서 설정한 화면 크기로 사이트를 불러옵니다. 방문한 사이트가 모바일 화면을 제공하는 방식에 따라 결과가 달라질 수 있어요."],
      ["웹페이지와 결과가 똑같나요?","지원되는 글자와 도형은 편집 가능한 레이어가 됩니다. 웹 폰트, 애니메이션, 접근이 제한된 이미지나 외부 프레임은 다르게 보이거나 빠질 수 있어요. 일부 아이콘과 효과는 이미지로 들어갑니다."],
      ["Chrome에 디버깅 안내가 뜨는 이유는 뭔가요?","모바일 화면의 너비, 픽셀 비율과 터치 설정을 적용하려면 Chrome 디버거가 필요해요. Pogae가 만든 임시 탭에만 연결하며 작업이 끝나면 연결을 해제합니다."],
      ["복사한 내용은 어디에 저장되나요?","Pogae는 기기에서 내용을 처리하고 클립보드에 결과를 씁니다. 개발자 서버로 캡처 결과를 보내지 않습니다. 모바일 페이지나 외부 이미지를 불러올 때는 해당 사이트에 요청이 갈 수 있어요. 복사할 권한이 있는 자료만 사용하세요."]
    ],privacy:"개인정보처리방침", support:"문의하기", top:"맨 위로", independent:"Pogae는 Figma, Inc.와 제휴 관계가 없는 독립 확장 프로그램입니다."
  },
  en: {
    skip:"Skip to content",menu:"Menu",newsTitle:"Release info",stopNews:"Pause news",startNews:"Play news",
    status:"In Chrome Web Store review",releaseDesc:"Pogae will be free on the Chrome Web Store once Google approves it. In the meantime, try editing the example layers on this page.",
    navFlow:"How it works",navLab:"Playground",navGuide:"Quick start",
    lineA:"Copy from the web.",highlight:"Edit",lineB:" in Figma",
    leadA:"Turn a page or just one section into editable layers.",leadB:" Get desktop and mobile layouts in one go.",
    flowCta:"See how it works",labCta:"Try editing",steps:"Conversion steps",play:"Play steps",pause:"Pause steps",
    phases:["Pick a page","Separate elements","Build layers","Paste in Figma"],
    mobilePhases:["Website","Elements","Layers","Paste"],
    desc:["Copy the page or pick a section.","Measure the text, images and shapes.","Organize the elements into editable layers.","Paste the desktop and mobile layouts as separate frames."],
    labA:"Change one layer",labB:"at a time.",labDesc:"Edit the title or pick a background color. The other layers stay put. Try it here with a sample based on a Pogae capture.",
    title:"Title",art:"Graphic",bg:"Background",reset:"Reset",colors:["Pink","Sky","Yellow","Lime","Lilac"],
    guideTitle:"From web to Figma.",zoom:"Enlarge screenshot",close:"Close",
    guideSteps:[
      ["Choose a layout","Select PC, Mobile or Both. Both captures the desktop and mobile layouts in a single operation.","Layout"],
      ["Pick a section","Use Copy all to capture the entire page. For a specific area, click Select and choose it on the page.","Area"],
      ["Set the size","The default widths are 1440 px for desktop and 360 px for mobile. Adjust them and the mobile height in Settings.","Size"],
      ["Paste into Figma","When you see Copied, paste into a Figma Design canvas with Ctrl+V on Windows or ⌘V on a Mac.","Paste"]
    ],
    faqTitle:"Questions",faq:[
      ["When can I get it for free?","Pogae is in Chrome Web Store review. It will be free once approved. You won't need a Pogae account or a subscription."],
      ["Can I capture mobile from desktop?","Yes. Choose Mobile or Both in Chrome. Device mode loads the page in a temporary tab using your chosen dimensions. The outcome depends on how the site serves mobile layouts."],
      ["Will everything look the same?","Supported text and shapes become editable layers. Web fonts, animations, restricted images and embedded frames may differ or be missing. Some icons and effects become images."],
      ["Why does Chrome display a debugger notice?","Pogae uses the Chrome debugger to set the mobile viewport, pixel ratio and touch behavior. It attaches only to the temporary tab it creates and disconnects when the task ends."],
      ["Where does my capture go?","Pogae processes the content on your device and writes the result to your clipboard. The developer does not receive your captures. Mobile pages and external images may contact their original sites. Only capture material you have permission to copy."]
    ],privacy:"Privacy policy",support:"Contact",top:"Back to top",independent:"Pogae is an independent extension and is not affiliated with Figma, Inc."
  }
};
const tr = k=>copy[locale][k];
const icon = name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const rect=(x,y,w,h,fill,stroke="none",r=0,b=1.5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+b+'"/>';
const text=(x,y,string,size,weight=600,color="#101122",space=-.5)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" letter-spacing="'+space+'">'+string+'</text>';
const g=(x,y,c,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+c+'</g>';
const colorSet=["#ffc5f5","#a4e4ff","#ffda8b","#dbfc94","#c5b9ff"];
const colorStep=["#ffaae6","#fff24f","#44ceff","#5dffb7"];
function form(i){
  if(i===0)return '<g transform="rotate(-29)">'+range(9,n=>'<ellipse cy="'+(46-n*11.5)+'" rx="84" ry="30" stroke="#b9aeff" stroke-width="2" fill="'+(n===8?'#edff70':'#3b24db')+'"/>')+'<ellipse cy="-46" rx="28" ry="10" fill="#3b24db"/></g>';
  if(i===1)return range(15,n=>'<ellipse cy="-39" rx="15" ry="43" fill="#ff5229" transform="rotate('+n*24+')"/>')+'<circle r="27" fill="#111329"/>';
  return range(12,n=>'<path d="M0 0Q-36-22 0-84 Q-7-34 15-23Z" fill="#2545c9" transform="rotate('+n*30+')"/>')+'<circle r="18" fill="#fff8e6"/>';
}
const graphic=i=>'<svg viewBox="-106 -90 212 180" aria-hidden="true">'+form(i)+'</svg>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const pointer='<path d="M0 0 30 19l-13 2-5 14Z" fill="#0c66ff" stroke="white" stroke-width="2" stroke-linejoin="round"/>';
const pageTop=rect(0,0,262,38,"#fffdf7","#0b0b0b")+text(13,25,"Index Studio",16,800)+rect(231,15,17,1.8,"black")+rect(231,21,17,1.8,"black");
const typeSoft=text(13,31,"EXHIBITION  /  01",7,650,"#181629",0)+text(12,73,"Soft",41,840,"#10112a",-2.6)+text(12,109,"Form",41,840,"#10112a",-2.6);
const pinkHero=rect(0,0,262,140,"#ffc5f5","#080808")+typeSoft+g(193,69,form(0),.64);
const tiles=range(3,n=>g(90*n,0,rect(0,0,82,96,["#ffda8b","#c4bbff","#a4e4ff"][n],"#090909")+g(41,40,form((n+1)%3),.38)+text(7,86,["Bloom","Orbit","Ripple"][n],11,730)));
const cover=pageTop+g(0,38,pinkHero)+g(0,186,tiles);
const select=(x,y,w,h,color="#0778fe")=>rect(x,y,w,h,"none",color,0,1.7)+[x,x+w].map(a=>[y,y+h].map(b=>rect(a-3,b-3,6,6,"white",color,0,1.25)).join("")).join("");
const tag=(x,y,val,w,color="#0a66ff")=>g(x,y,rect(0,0,w,20,color,"none",2)+text(6,14,val,11,650,"white",0));
function website(){
  return rect(-2,-29,266,316,"#0a0a0a","#090909",5)+rect(-2,-32,266,316,"white","#090909",5)
    +dot(12,-16,3.5,"#ff695e")+dot(23,-16,3.5,"#ffce3d")+dot(34,-16,3.5,"#40da87")
    +rect(53,-25,186,18,"#ededed","none",4)+text(64,-12,"index.studio",10,520,"#313131",0)
    +cover+'<g class="scanner">'+rect(-10,3,282,3,"#0968ff")+dot(-10,4,4,"#0968ff")+dot(272,4,4,"#0968ff")+'</g>';
}
function separated(){
  return '<g stroke-dasharray="4 4">'+rect(2,-22,255,312,"#ffffff90","#343434",0,1.2)+'</g>'
    +g(-3,-33,pageTop)+g(1,23,rect(0,0,259,141,"#ffc5f58f","#a889a7"))
    +'<g class="lift">'+g(-12,24,rect(0,0,128,141,"#fff9fc")+typeSoft+select(0,0,128,141)+tag(0,-20,"T  Text",48))+'</g>'
    +'<g class="drift">'+g(197,87,rect(-68,-65,136,133,"#ffc5f5")+formScaled(0,.65)+select(-68,-65,136,133,"#943be3")+tag(7,68,"◇ Vector",61,"#943be3"))+'</g>'
    +g(0,200,tiles)+select(0,200,262,96)+g(84,127,pointer);
}
const formScaled=(n,s)=>g(0,0,form(n),s);
function layers(){
  const entries=[["#","Desktop  /  1440",0],["≡","Navigation",1],["#","Hero",1],["T","Soft Form",2],["◇","Ripple",2],["□","Background",2],["#","Gallery",1],["◇","Bloom",2]];
  return rect(0,-31,256,325,"#111111","#090909",7)+text(16,-2,"Layers",15,680,"white")+
    text(193,-2,"Pogae",13,630,"#cdcdcd")+rect(0,12,256,1,"#424242")+
    entries.map(([symbol,label,level],i)=>g(9,24+i*33,
      rect(0,0,238,30,i===3?"#1355c7":"#242424","none",3)
      +text(11+level*14,21,symbol,16,520,i===3?"#fff":"#b7c8ff",0)
      +text(34+level*14,20,label,12.8,i===0?680:500,"#fafafa",-.1)
      +'<g transform="translate(214 15)"><path d="M-7 0Q0-9 7 0Q0 9-7 0Z" fill="none" stroke="#aaa"/><circle r="2" fill="#ddd"/></g>'
    )).join("")+'<g class="pointer">'+g(163,135,pointer)+'</g>';
}
function results(){
  const phone=rect(0,0,126,270,"#fffdf7","#080808",0,1.8)+text(7,16,"Index Studio",10,800)+rect(107,9,11,1,"black")+rect(107,12,11,1,"black")
    +rect(0,25,126,191,"#ffc5f5","#080808")+g(1,20,typeSoft,.72)+g(65,159,form(0),.55)+g(0,222,tiles,.48);
  return text(0,-17,"#  Desktop",12,660,"#23243a")+text(165,-17,"1440 px",12,500,"#23243a")
    +g(0,-7,cover,.82)+select(0,-7,215,232)+g(155,72,rect(0,-21,126,21,"#0757df")+text(5,-6,"#  Mobile   360 px",12,650,"#fff")+phone,.94)
    +'<g class="pointer">'+g(68,76,pointer+tag(16,26,"Pogae",44))+'</g>';
}
const visuals=[website(),separated(),layers(),results()];
const wire=(a,b)=>'<g class="wiring" fill="none" stroke="#1119" stroke-width="1.25">'+[5,38,122,177,250,288].map(y=>'<path d="M'+a+' '+(y+31)+'H'+b+'" />').join("")+'</g>';
function renderDiagram(){
  // Wide screens show the relationship between all four panels. The phone view shows one full-size panel per step.
  const panels=visuals.map((v,i)=>'<g class="sheet'+(step===i?' is-active':'')+'"><g transform="matrix(.982 -.208 0 1 '+[6,312,624,915][i]+' 103)">'+v+'</g></g>').join("");
  $('.pipeline').innerHTML='<svg class="drawing" viewBox="0 0 1190 427">'+wire(190,410)+wire(471,729)+wire(837,1044)+panels+'</svg>';
  renderMobileStep();
}
function renderMobileStep(){
  $('.single').innerHTML='<svg class="drawing" viewBox="0 0 340 329"><g class="mobile-layer"><g class="sheet is-active"><g transform="matrix(.86 -.119 0 .86 '+(step===3?51:57)+' 67)">'+visuals[step]+'</g></g></g></svg>';
}
function selectStep(n,manual=false){
  step=(n+4)%4;
  if(manual)animated=false;
  $$('.pipeline .sheet').forEach((el,i)=>el.classList.toggle("is-active",i===step));
  $$('.phase').forEach((el,i)=>el.setAttribute("aria-pressed",String(step===i)));
  $('.flow-copy').textContent=tr('desc')[step];
  renderMobileStep();
  startFlow();
}
function startFlow(){
  clearTimeout(flowTimer);
  const run=animated&&onScreen&&!document.hidden;
  $('#flow').classList.toggle("still",!run);
  $('.toggle').setAttribute("aria-label",tr(animated?'pause':'play'));
  $('.toggle').innerHTML=icon(animated?'pause':'play');
  if(run)flowTimer=setTimeout(()=>selectStep(step+1),4600);
}
new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;startFlow()},{threshold:.21}).observe($('#flow'));
document.addEventListener("visibilitychange",startFlow);
$('.toggle').onclick=()=>{animated=!animated;startFlow()};
let start;
$('.scene').addEventListener("touchstart",e=>{start=e.touches[0]}, {passive:true});
$('.scene').addEventListener("touchend",e=>{
  if(!isMobile()||!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)*1.3)selectStep(step+(dx<0?1:-1),true);
  start=null;
},{passive:true});
function stageButtons(){
  $('.flow-buttons').innerHTML=tr(isMobile()?'mobilePhases':'phases').map((item,i)=>'<button class="phase" style="--color:'+colorStep[i]+'" type="button"><b>0'+(i+1)+'</b><span>'+item+'</span></button>').join("");
  $$('.phase').forEach((el,i)=>el.onclick=()=>selectStep(i,true));
  selectStep(step);
}
function pickGraphic(n){
  shape=n;
  $('.canvas-title span:last-child').textContent='0'+(n+1)+' / 03';
  $('.poster-type small').textContent='EXHIBITION  /  0'+(n+1);
  $('.art').innerHTML=graphic(n);
  $$('.shapes button').forEach((el,i)=>el.setAttribute("aria-pressed",String(n===i)));
  $('.poster').dataset.active="art";
}
function pickColor(n){
  bg=n;
  $('.poster').style.backgroundColor=colorSet[n];
  $$('.swatches button').forEach((el,i)=>el.setAttribute("aria-pressed",String(n===i)));
  $('.poster').dataset.active="bg";
}
function changeTitle(){
  const val=$('#name').value.trim().replace(/\s+/g,' ')||'Soft Form';
  const words=val.split(" ");
  const size=s=>Array.from(s).reduce((sum,c)=>sum+(/[A-ZMW]/.test(c)?.76:/[ -~]/.test(c)?.55:1),0);
  let lines=[val];
  if(words.length>1){
    let middle=1, diff=Infinity;
    for(let k=1;k<words.length;k++){
      const d=Math.abs(size(words.slice(0,k).join(" "))-size(words.slice(k).join(" ")));
      if(d<diff){middle=k;diff=d}
    }
    lines=[words.slice(0,middle).join(" "),words.slice(middle).join(" ")];
  } else if(size(val)>5) {
    const chars=Array.from(val), middle=Math.ceil(chars.length/2);
    lines=[chars.slice(0,middle).join(""),chars.slice(middle).join("")];
  }
  $('#poster-title').textContent=lines.join("\n");
  $('#poster-title').style.fontSize=Math.min(14,37/Math.max(1,...lines.map(size)))+'cqw';
  $('.poster').dataset.active='title';
}
$('#name').oninput=changeTitle;
$('#name').onfocus=()=>$('.poster').dataset.active='title';
$('.poster-type').onclick=()=>{$('#name').focus();$('#name').select()};
$('.art').onclick=()=>pickGraphic((shape+1)%3);
$('.reset').onclick=()=>{$('#name').value="Soft Form";pickGraphic(0);pickColor(0);changeTitle()};
function labControls(){
  const active=$('.poster').dataset.active;
  $('.swatches').innerHTML=colorSet.map((c,i)=>'<button type="button" aria-label="'+tr("colors")[i]+'" style="background:'+c+'"></button>').join("");
  $('.shapes').innerHTML=['Ripple','Bloom','Orbit'].map((label,i)=>'<button type="button" aria-label="'+label+'">'+graphic(i)+'</button>').join("");
  $$('.shapes button').forEach((el,i)=>el.onclick=()=>pickGraphic(i));
  $$('.swatches button').forEach((el,i)=>el.onclick=()=>pickColor(i));
  pickColor(bg);pickGraphic(shape);$('.poster').dataset.active=active;
}
function selectGuide(i){
  guide=i;
  $$('.how').forEach((item,k)=>item.setAttribute('aria-pressed',String(i===k)));
  const shot=$('.shot img');
  shot.src='/assets/pogae/site/assets/'+locale+'-'+(i+1)+'.png';
  shot.alt=tr('guideSteps')[i][0];
  $('.guide-caption').textContent=tr('guideSteps')[i][1];
}
function buildGuide(){
  const compact=isCompact();
  $('.how-steps').innerHTML=tr('guideSteps').map(([title,body,short],i)=>'<button type="button" class="how"><b>0'+(i+1)+'</b><strong>'+(compact?short:title)+'</strong><p>'+body+'</p></button>').join("");
  $$('.how').forEach((el,i)=>el.onclick=()=>selectGuide(i));
  selectGuide(guide);
}
$('.guide-layout').insertAdjacentHTML('beforeend','<p class="guide-caption" aria-live="polite"></p>');
$('.shot').onclick=()=>{
  const src=$('.shot img'),dest=$('.viewer img');
  dest.src=src.src;dest.alt=src.alt;
  const viewer=$('.viewer');
  viewer.showModal();
  viewer.scrollTo(0,0);
};
function menu(open){
  $('.fold').setAttribute('aria-expanded',String(open));$('#links').classList.toggle('open',open);
}
$('.fold').onclick=()=>menu(!$('#links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.fold'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#links').classList.contains('open')){menu(false);$('.fold').focus()}});
$$('[data-release]').forEach(el=>el.onclick=()=>$('.announcement').showModal());
$('.announcement .cta').onclick=()=>$('.announcement').close();
$$('dialog').forEach(dialog=>dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
});
function updateTicker(){
  const paused=$('.news').classList.contains("paused");
  $('.news-switch').innerHTML=icon(paused?"play":"pause");
  $('.news-switch').setAttribute("aria-label",tr(paused?'startNews':'stopNews'));
}
$('.news-switch').onclick=()=>{$('.news').classList.toggle('paused');updateTicker()};
const storeUrl='https://chromewebstore.google.com/detail/jpcjecndbkoginanifidancoejcgkkan';
const published={
  ko:{
    title:"무료 설치", status:"Chrome에 무료로 추가",
    description:"컴퓨터에서 Chrome 웹 스토어를 열고 ‘Chrome에 추가’를 누르세요.",
    question:"Pogae는 무료인가요?", answer:"네. Chrome 웹 스토어에서 무료로 설치할 수 있어요. Pogae 회원가입이나 별도 결제는 필요 없어요."
  },
  en:{
    title:"Install free", status:"Add to Chrome for free",
    description:"Open the Chrome Web Store on your computer and select “Add to Chrome”.",
    question:"Is Pogae free?", answer:"Yes. Install it for free from the Chrome Web Store. You don't need a Pogae account or a subscription."
  }
};
let available=false, checking=false, releaseTimer;
function renderRelease(){
  const live=published[locale];
  const status=available?live.status:tr('status');
  const product='<strong class="wordmark">Pogae</strong>'+(available?'':' 0.1.29');
  $('.ticker').innerHTML=range(2,()=>'<span>'+range(7,()=>'<b>NEW</b><span>'+product+' &nbsp;·&nbsp; '+status+'</span>'+icon('up'))+'</span>');
  if(!available)return;
  $('.reel').setAttribute('aria-label',status);
  $('.mast .release span').textContent=live.title;
  $('.closing [data-release] span').textContent=status;
  $('.questions summary').textContent=live.question;
  $('.questions p').textContent=live.answer;
  // The release dialog may already be open when the store goes live.
  $('.announcement .release-version').hidden=true;
  $('#release-title').textContent=status;
  $('.announcement p').textContent=live.description;
  $('.announcement .cta span').textContent=live.title;
}
function enableInstall(){
  const storeLink={href:storeUrl,target:'_blank',rel:'noopener noreferrer'};
  for(const button of $$('button[data-release]')){
    const link=Object.assign(document.createElement('a'),storeLink);
    link.className=button.className;
    link.dataset.release='';
    const focused=document.activeElement===button;
    link.append(...button.childNodes);
    button.replaceWith(link);
    if(focused)link.focus({preventScroll:true});
  }
  Object.assign($('.announcement .cta'),storeLink);
  available=true;
  renderRelease();
}
async function syncRelease(){
  if(available||checking)return;
  clearTimeout(releaseTimer);
  checking=true;
  let seconds=60;
  try{
    const res=await fetch('/api/pogae/release',{
      credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)
    });
    if(res.ok){
      const result=await res.json();
      if(result.state==='available'&&result.url===storeUrl)enableInstall();
      seconds=Math.max(1,Math.min(300,Number(result.nextCheckSeconds)||60));
    }
  }catch{
    // Keep the release information usable while offline.
  }finally{
    checking=false;
    if(!available&&!document.hidden)releaseTimer=setTimeout(syncRelease,seconds*1000);
  }
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clearTimeout(releaseTimer);
  else syncRelease();
});
window.addEventListener('pageshow',e=>{if(e.persisted)syncRelease()});
function language(){
  document.documentElement.lang=locale;
  $$('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));
  $$('[data-label]').forEach(el=>el.setAttribute("aria-label",tr(el.dataset.label)));
  const ko=locale==='ko';
  $('.lang span').textContent=ko?'EN':'KO';
  $('.lang').setAttribute('aria-label',ko?'English':'한국어');
  $('.lang').lang=ko?'en':'ko';
  $('#links').setAttribute('aria-label',tr('menu'));
  $('.privacy').href='https://pigerplugin.com/assets/pogae/privacy.html#'+locale;
  $('.questions').innerHTML=tr('faq').map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join("");
  renderRelease();
  updateTicker();stageButtons();labControls();buildGuide();
}
$('.lang').onclick=()=>{locale=locale==='ko'?'en':'ko';language()};
let mobile=isMobile(), compact=isCompact();
new ResizeObserver(()=>{
  const nextMobile=isMobile(), nextCompact=isCompact();
  if(mobile!==nextMobile){mobile=nextMobile;stageButtons()}
  if(compact!==nextCompact){compact=nextCompact;menu(false);buildGuide()}
}).observe(root);
reduced.addEventListener('change',()=>{animated=!reduced.matches; startFlow()});
renderDiagram();language();changeTitle();syncRelease();
})();
