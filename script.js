'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const menu=$('#menu'),nav=$('nav'),dialog=$('dialog'),pages=all('.page');
function setMenu(open){menu.setAttribute('aria-expanded',open);nav.classList.toggle('open',open)}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
const slides=all('.slide'),motion=matchMedia('(prefers-reduced-motion: reduce)'),pause=$('#pause');
let slide=0,paused=motion.matches,timer,hover=false;
$('#dots').innerHTML='<i></i>'.repeat(slides.length);
function show(index){
 slide=(index+slides.length)%slides.length;
 slides.forEach((el,i)=>{el.classList.toggle('active',i===slide);el.setAttribute('aria-hidden',i!==slide)});
 all('#dots i').forEach((el,i)=>el.classList.toggle('now',i===slide));
 $('#caption').textContent=slides[slide].dataset.label;
}
function schedule(){
 clearInterval(timer);
 pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');
 pause.querySelector('svg').innerHTML=paused?'<path d="M7 5v14l12-7z"/>':'<path d="M9 6v12M15 6v12"/>';
 if(!paused&&!document.hidden&&!$('#home').hidden&&!hover)timer=setInterval(()=>show(slide+1),8500);
}
function step(delta){paused=true;show(slide+delta);schedule()}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
pause.onclick=()=>{paused=!paused;hover=false;schedule()};
const ctrls=$('.cover .controls');
ctrls.onmouseenter=()=>{hover=true;schedule()};ctrls.onmouseleave=()=>{hover=false;schedule()};
ctrls.onfocusin=()=>clearInterval(timer);ctrls.onfocusout=()=>schedule();
motion.onchange=()=>{paused=motion.matches;schedule()};document.addEventListener('visibilitychange',schedule);show(0);
let start;
$('.cover').addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
$('.cover').addEventListener('touchend',e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))step(dx<0?1:-1);start=null},{passive:true});
function lattice(){
 const canvas=$('#lattice'),w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;
 const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;
 const ctx=canvas.getContext('2d');ctx.scale(d,d);let seed=1189;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const points=Array.from({length:65},()=>[rand()*w,rand()*h]);
 for(const [x,y] of points){
 let alpha=.24*Math.pow(Math.abs(x/w-.4)*1.55,1.5);
 for(const [a,b] of points){
 if(a<x&&Math.hypot(a-x,b-y)<132){ctx.strokeStyle='rgba(107,213,226,'+alpha*.55+')';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
 }
 ctx.fillStyle='rgba(118,226,230,'+alpha*1.8+')';ctx.beginPath();ctx.arc(x,y,1.2+rand()*2,0,Math.PI*2);ctx.fill()
 }
}
new ResizeObserver(lattice).observe($('.hero'));
const alias={writing:'publications',background:'experience','publication-lgto':'publications',main:'home'};
function route(){
 const hash=location.hash.slice(1);
 if(hash==='content'){$('main').focus();return}
 const page=pages.find(p=>p.id===(alias[hash]||hash))||$('#home');
 if(dialog.open)dialog.close();
 pages.forEach(s=>s.hidden=s!==page);
 const selected=['lgto','lnto','alloys','cryogenics','expertise'].includes(page.id)?'research':page.id;
 all('nav a').forEach(a=>{if(a.hash==='#'+selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=page.id==='home'?'Govind Unnikrishnan | Experimental Condensed Matter Physics':page.querySelector('h1').textContent+' | Govind Unnikrishnan';
 setMenu(false);schedule();if(hash)$('main').focus({preventScroll:true});window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&a.getAttribute('href').startsWith('#'))route()});
const items=all('#gallery figure');
all('[data-filter]').forEach(b=>b.onclick=()=>{
 all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===b));
 items.forEach(el=>el.hidden=b.dataset.filter!=='all'&&el.dataset.type!==b.dataset.filter);
 $('#count').textContent=items.filter(el=>!el.hidden).length+' photographs'
});
let album=[],current=0;
function view(i){
 current=(i+album.length)%album.length;const b=album[current],img=b.querySelector('img');
 $('.view img').src=img.src;$('.view img').alt=img.alt;
 $('.view').classList.toggle('rotate',b.classList.contains('turn'));
 $('#title').textContent=img.alt+'  ·  '+(current+1)+' / '+album.length;
}
all('.photo').forEach(b=>b.onclick=()=>{
 album=Array.from(b.closest('.grid,.pair').querySelectorAll('figure:not([hidden]) .photo'));
 view(album.indexOf(b));dialog.showModal()
});
$('.close').onclick=()=>dialog.close();$('#back').onclick=()=>view(current-1);$('#forward').onclick=()=>view(current+1);
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onkeydown=e=>{if(e.key==='ArrowRight')view(current+1);if(e.key==='ArrowLeft')view(current-1)};
