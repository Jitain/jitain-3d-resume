(() => {
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
$("#year").textContent=new Date().getFullYear();
const menu=$(".menu-toggle"),nav=$("#nav");menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open)});$$("a",nav).forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));
const progress=$("#progress"),update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+"%"};addEventListener("scroll",update,{passive:true});update();
const reveals=$$(".reveal");if("IntersectionObserver"in window&&!reduced){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("is-visible");io.unobserve(e.target)}}),{threshold:.12});reveals.forEach(e=>io.observe(e))}else reveals.forEach(e=>e.classList.add("is-visible"));

const hero=$("#hero-person");
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const stars=$(".hero-stars");
if(stars&&!reducedMotion){for(let i=0;i<44;i++){const p=document.createElement("i");p.className="particle";p.style.left=(Math.random()*100)+"%";p.style.top=(Math.random()*100)+"%";p.style.setProperty("--dur",(5+Math.random()*8)+"s");p.style.setProperty("--dx",(-24+Math.random()*48)+"px");p.style.setProperty("--dy",(-38+Math.random()*76)+"px");stars.appendChild(p)}}
if(hero&&!reducedMotion){
 const wrap=hero.querySelector(".hero-avatar-wrap"),head=hero.querySelector(".hero-head"),bubble=hero.querySelector(".hero-bubble"),title=document.querySelector(".hero-title");
 let tx=0,ty=0,x=0,y=0;
 const set=(cx,cy)=>{tx=Math.max(-1,Math.min(1,(cx/innerWidth-.5)*2));ty=Math.max(-1,Math.min(1,(cy/innerHeight-.5)*2))};
 addEventListener("pointermove",e=>set(e.clientX,e.clientY),{passive:true});
 addEventListener("touchmove",e=>{if(e.touches[0])set(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
 const tick=()=>{x+=(tx-x)*.14;y+=(ty-y)*.14;const bob=Math.sin(performance.now()*.0016)*3;
  hero.style.transform="translate3d(calc(-50% + "+(x*10)+"px),"+(y*6+bob)+"px,0)";
  if(wrap)wrap.style.transform="rotateY("+(x*16)+"deg) rotateX("+(-y*8)+"deg) translateX(calc(-17% + "+(x*14)+"px))";
  if(head)head.style.transform="rotate("+(x*5)+"deg) translate("+(x*6)+"px,"+(y*4)+"px)";
  if(bubble)bubble.style.transform="translateZ(70px) translate("+(x*16)+"px,"+(y*10-bob*.5)+"px) rotate("+(x*3)+"deg)";
  const pl=hero.querySelector(".pose-left"),pr=hero.querySelector(".pose-right"),pc=hero.querySelector(".pose-center");
  if(scrollY<60){if(pl)pl.style.opacity=x<-.12?1:0; if(pr)pr.style.opacity=x>.12?1:0; if(pc)pc.style.opacity=Math.abs(x)<=.12?1:0;}
  if(title)title.style.transform="translate("+(-x*22)+"px,"+(-y*12)+"px)";
  requestAnimationFrame(tick)};
 tick();
}
if(window.gsap&&window.ScrollTrigger&&!reducedMotion){
 gsap.registerPlugin(ScrollTrigger);
 gsap.utils.toArray("main section").forEach((section,i)=>{
  if(section.classList.contains("hero"))return;
  gsap.fromTo(section,{opacity:0,y:42,scale:.985},{opacity:1,y:0,scale:1,duration:.85,ease:"power3.out",scrollTrigger:{trigger:section,start:"top 86%",once:true}});
 });
 gsap.fromTo(".timeline-track span",{scaleY:0},{scaleY:1,ease:"none",scrollTrigger:{trigger:".timeline",start:"top 75%",end:"bottom 65%",scrub:true}});
 gsap.fromTo(".timeline-item",{opacity:0,x:35},{opacity:1,x:0,stagger:.18,duration:.7,ease:"power2.out",scrollTrigger:{trigger:".timeline",start:"top 78%",once:true}});
 gsap.fromTo(".desk-visual img",{y:34,rotate:-2,scale:.96},{y:-24,rotate:1.5,scale:1.02,ease:"none",scrollTrigger:{trigger:".what-section",start:"top bottom",end:"bottom top",scrub:true}});
 gsap.to(".hero-person img",{scale:.84,y:70,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
}
const canvas=$("#snake-canvas"),ctx=canvas.getContext("2d"),cols=20,rows=13,cell=16;let snake,food,dir,queued=[],score,timer,running=false;const overlay=$("#snake-overlay"),scoreNode=$("#snake-score");
function foodAt(){do{food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)}}while(snake.some(p=>p.x===food.x&&p.y===food.y))}
function draw(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#09111a";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="rgba(111,145,177,.08)";for(let x=0;x<=cols;x++){ctx.beginPath();ctx.moveTo(x*cell,0);ctx.lineTo(x*cell,rows*cell);ctx.stroke()}for(let y=0;y<=rows;y++){ctx.beginPath();ctx.moveTo(0,y*cell);ctx.lineTo(cols*cell,y*cell);ctx.stroke()}ctx.fillStyle="#ffbd78";ctx.beginPath();ctx.arc(food.x*cell+8,food.y*cell+8,5,0,Math.PI*2);ctx.fill();snake.forEach((p,i)=>{ctx.fillStyle=i?"#3d9e9b":"#8af0df";ctx.beginPath();ctx.roundRect(p.x*cell+1,p.y*cell+1,14,14,4);ctx.fill()})}
function reset(){clearInterval(timer);running=false;score=0;snake=[{x:8,y:6},{x:7,y:6},{x:6,y:6}];dir={x:1,y:0};queued=[];scoreNode.textContent="0";foodAt();draw();overlay.classList.remove("hidden");overlay.querySelector("b").textContent="Ready?";overlay.querySelector("small").textContent="Use arrow keys or WASD.";$("#snake-start").textContent="Start game"}
function end(){clearInterval(timer);running=false;overlay.classList.remove("hidden");$("#snake-start").focus({preventScroll:true});overlay.querySelector("b").textContent="Game over";overlay.querySelector("small").textContent="Final score: "+score;$("#snake-start").textContent="Play again"}
function tick(){if(queued.length)dir=queued.shift();const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.x>=cols||head.y<0||head.y>=rows||snake.some(p=>p.x===head.x&&p.y===head.y)){end();return}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score++;scoreNode.textContent=score;foodAt()}else snake.pop();draw()}
function start(){if(running){canvas.focus({preventScroll:true});return}overlay.classList.add("hidden");running=true;timer=setInterval(tick,125);canvas.focus({preventScroll:true})}
function direction(name){const d={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}}[name];if(!d)return;const last=queued[queued.length-1]||dir;if(!(d.x===-last.x&&d.y===-last.y)&&!(d.x===last.x&&d.y===last.y)&&queued.length<3)queued.push(d)}
$("#snake-start").addEventListener("click",start);$("#snake-reset").addEventListener("click",()=>{reset();$("#snake-start").focus({preventScroll:true})});$$(".dpad button").forEach(b=>b.addEventListener("click",()=>{direction(b.dataset.dir);canvas.focus({preventScroll:true})}));canvas.addEventListener("pointerdown",()=>canvas.focus({preventScroll:true}));addEventListener("keydown",e=>{const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))return;const map={arrowup:"up",arrowdown:"down",arrowleft:"left",arrowright:"right",w:"up",s:"down",a:"left",d:"right"};const name=map[e.key.toLowerCase()];if(name&&(running||document.activeElement===canvas)){e.preventDefault();if(!running)start();direction(name)}else if((e.key===" "||e.key==="Enter")&&document.activeElement===canvas){e.preventDefault();if(!e.repeat)start()}});reset();
const symbols=["✦","◈","⬡","✧","⌘","◎"],grid=$("#memory-grid");let cards=[],first=null,lock=false,moves=0,pairs=0;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function memoryReset(){cards=shuffle([...symbols,...symbols]);first=null;lock=false;moves=0;pairs=0;$("#memory-moves").textContent="0";$("#memory-pairs").textContent="0 / 6";$("#memory-message").textContent="Flip two cards to find a pair.";grid.innerHTML="";cards.forEach((s,i)=>{const b=document.createElement("button");b.className="memory-card-button";b.type="button";b.textContent="?";b.setAttribute("aria-label","Hidden card "+(i+1));b.addEventListener("click",()=>flip(b,s));grid.appendChild(b)})}
function flip(b,s){if(lock||b.classList.contains("flipped")||b.classList.contains("matched"))return;b.classList.add("flipped");b.textContent=s;b.setAttribute("aria-label","Card "+s);if(!first){first={b,s};return}moves++;$("#memory-moves").textContent=moves;if(first.s===s){first.b.classList.add("matched");b.classList.add("matched");first=null;pairs++;$("#memory-pairs").textContent=pairs+" / 6";if(pairs===6)$("#memory-message").textContent="All pairs matched — nice work!"}else{const prev=first.b;first=null;lock=true;$("#memory-message").textContent="Not a match — try again.";setTimeout(()=>{prev.classList.remove("flipped");b.classList.remove("flipped");prev.textContent="?";b.textContent="?";lock=false},750)}}
$("#memory-reset").addEventListener("click",memoryReset);memoryReset();
let state="idle",startAt=0,timeout=null,best=null;const stage=$("#reaction-stage");
function reactionReset(){clearTimeout(timeout);state="idle";stage.dataset.state=state;$("#reaction-message").textContent="Click to begin";$("#reaction-sub").textContent="Your reflexes, on the clock.";$("#reaction-time").textContent="—"}
stage.addEventListener("click",()=>{if(state==="idle"){state="waiting";stage.dataset.state=state;$("#reaction-message").textContent="Wait for green…";$("#reaction-sub").textContent="Don't click too early.";timeout=setTimeout(()=>{state="go";startAt=performance.now();stage.dataset.state=state;$("#reaction-message").textContent="CLICK!";$("#reaction-sub").textContent="Now!";},1000+Math.random()*2600)}else if(state==="waiting"){clearTimeout(timeout);state="early";stage.dataset.state=state;$("#reaction-message").textContent="Too soon!";$("#reaction-sub").textContent="Click to try again."}else if(state==="go"){const ms=Math.round(performance.now()-startAt);state="done";stage.dataset.state="idle";$("#reaction-message").textContent=ms+" ms";$("#reaction-sub").textContent="Click to play again.";$("#reaction-time").textContent=ms+" ms";if(best===null||ms<best){best=ms;$("#reaction-best").textContent=ms+" ms"}}else reactionReset()});$("#reaction-reset").addEventListener("click",reactionReset);
if(window.gsap&&window.ScrollTrigger&&!reduced){gsap.registerPlugin(ScrollTrigger);gsap.utils.toArray(".kicker,.intro,.timeline article,.skill-grid article,.game,.contact").forEach(el=>gsap.fromTo(el,{y:22,opacity:0},{y:0,opacity:1,duration:.7,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 90%",once:true}}))}
})();
(()=>{const fig=document.querySelector(".desk-visual");if(!fig)return;const wrap=fig.querySelector(".desk-wrap"),dc=fig.querySelector(".desk-center"),dd=fig.querySelector(".desk-down"),dr=fig.querySelector(".desk-right");
let tx=0,ty=0,x=0,y=0;fig.addEventListener("pointermove",e=>{const r=fig.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2},{passive:true});
fig.addEventListener("pointerleave",()=>{tx=0;ty=0});
const tick=()=>{x+=(tx-x)*.06;y+=(ty-y)*.06;const r=fig.getBoundingClientRect(),p=Math.max(-1,Math.min(1,(innerHeight/2-(r.top+r.height/2))/(innerHeight/2)));
 if(wrap)wrap.style.transform="rotateY("+(x*14+p*8)+"deg) rotateX("+(-y*7+p*4)+"deg) translateY("+(p*-14)+"px)";
 if(dr)dr.style.opacity=x>.35?1:0; if(dd)dd.style.opacity=(x<=.35&&y>.35)?1:0; if(dc)dc.style.opacity=(x<=.35&&y<=.35)?1:0;
 requestAnimationFrame(tick)};tick();})();

if(window.gsap&&window.ScrollTrigger&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const vid=document.querySelector("#hero-video");
 const tl=gsap.timeline({scrollTrigger:{trigger:".hero",start:"top top",end:"+=160%",scrub:.6,pin:true,anticipatePin:1,
  onUpdate:self=>{if(vid&&vid.duration)vid.currentTime=self.progress*vid.duration;}}});
 tl.to(".hero-title,.hero-kicker,.hero-bottom,.scroll-cue,.hero-bubble",{opacity:0,y:-40,duration:.18},0)
   .to(".hero-person",{opacity:0,scale:1.06,duration:.22},.06)
   .fromTo(".hero-video",{opacity:0,scale:.58,xPercent:-50,yPercent:-46},{opacity:1,scale:1,xPercent:-50,yPercent:-50,duration:.3,ease:"power2.out"},.02)
   .to(".video-caption",{opacity:1,y:-16,duration:.2},.38)
   .to({},{duration:.42})
   .to(".hero-video,.video-caption",{opacity:0,duration:.12},.86)
   .fromTo(".hero-after",{opacity:0,y:36,visibility:"hidden"},{opacity:1,y:0,visibility:"visible",duration:.16,ease:"power2.out",onStart:()=>{const a=document.querySelector(".hero-after");if(a){a.style.pointerEvents="auto";a.removeAttribute("aria-hidden")}},onReverseComplete:()=>{const a=document.querySelector(".hero-after");if(a){a.style.pointerEvents="none";a.setAttribute("aria-hidden","true")}}},.92)
   .to({},{duration:.18});
}
