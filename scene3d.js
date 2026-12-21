(() => {
"use strict";
if(!window.THREE)return;
const T=window.THREE,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const colors={mint:0x6ce5dc,blue:0x7899ff,violet:0xa78bfa,amber:0xffbd78};
const material=(color,metalness=.4,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness});
function sphere(g,r,color,x,y,z){const m=new T.Mesh(new T.SphereGeometry(r,28,20),material(color,.55,.25));m.position.set(x,y,z);g.add(m);return m}
function sceneFor(id,build,cameraZ=8,speed=.0015){
 const canvas=document.getElementById(id);if(!canvas)return;
 const host=canvas.parentElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,100);
 camera.position.z=cameraZ;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);
 scene.add(new T.AmbientLight(0xffffff,1.6));const light=new T.PointLight(colors.mint,35,30);light.position.set(4,5,7);scene.add(light);
 const group=new T.Group();scene.add(group);build(group);
 const resize=()=>{const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 new ResizeObserver(resize).observe(host);resize();
 let frame=0,active=true;
 function draw(){if(!active)return;if(!reduced){group.rotation.y+=speed;group.rotation.x=Math.sin(performance.now()*.00025)*.025}renderer.render(scene,camera);frame=requestAnimationFrame(draw)}
 document.addEventListener("visibilitychange",()=>{if(document.hidden){active=false;cancelAnimationFrame(frame)}else if(!active){active=true;draw()}});
 draw();
}
// Abstract, friendly avatar assembled from primitives: not based on a real person's appearance.
sceneFor("hero-scene",g=>{
 const torso=new T.Mesh(new T.CapsuleGeometry(.7,.9,7,16),material(0x24465b,.6,.28));torso.position.y=-.8;g.add(torso);
 sphere(g,.53,0xd7a487,0,.55,0);
 const hair=new T.Mesh(new T.SphereGeometry(.56,28,16,0,Math.PI*2,0,Math.PI*.58),material(0x202b3c,.15,.65));hair.position.set(0,.73,-.04);g.add(hair);
 const neck=new T.Mesh(new T.CylinderGeometry(.15,.18,.3,18),material(0xc58f72));neck.position.y=-.05;g.add(neck);
 for(const side of [-1,1]){const arm=new T.Mesh(new T.CapsuleGeometry(.16,.78,5,12),material(0x315b70));arm.position.set(side*.72,-.48,.04);arm.rotation.z=side*.42;g.add(arm);sphere(g,.15,0xd7a487,side*.95,-.93,.04)}
 const ring=new T.Mesh(new T.TorusGeometry(1.5,.012,8,110),new T.MeshBasicMaterial({color:colors.mint,transparent:true,opacity:.7}));ring.rotation.x=1.1;g.add(ring);
 const ring2=ring.clone();ring2.scale.set(1.2,.85,1);ring2.rotation.y=.7;g.add(ring2);
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2;sphere(g,.03,i%2?colors.blue:colors.mint,Math.cos(a)*2.05,Math.sin(a)*1.45,-.2)}
},7.6,.0018);
// Generic desk, monitor and seated character vignette.
sceneFor("desk-scene",g=>{
 const desk=new T.Mesh(new T.BoxGeometry(4.5,.16,1.5),material(0x39566a));desk.position.y=-.95;g.add(desk);
 for(const x of [-1.8,1.8]){const leg=new T.Mesh(new T.BoxGeometry(.12,1.1,.12),material(0x223b4d));leg.position.set(x,-1.5,0);g.add(leg)}
 const monitor=new T.Mesh(new T.BoxGeometry(1.8,1.1,.12),material(0x172b3b));monitor.position.set(0,.05,-.35);g.add(monitor);
 const screen=new T.Mesh(new T.PlaneGeometry(1.55,.86),new T.MeshBasicMaterial({color:0x153f50}));screen.position.set(0,.05,-.28);g.add(screen);
 for(let i=0;i<5;i++){const bar=new T.Mesh(new T.BoxGeometry(.7-i*.06,.035,.01),new T.MeshBasicMaterial({color:i%2?colors.blue:colors.mint}));bar.position.set(-.28,.34-i*.14,-.27);g.add(bar)}
 const keyboard=new T.Mesh(new T.BoxGeometry(1.25,.05,.35),material(0x526b7a));keyboard.position.set(0,-.82,.45);g.add(keyboard);
 const mug=new T.Mesh(new T.CylinderGeometry(.15,.13,.3,20),material(0xb18a6d));mug.position.set(1.5,-.68,.25);g.add(mug);
 const body=new T.Mesh(new T.CapsuleGeometry(.32,.65,6,12),material(0x315a70));body.position.set(-1.55,-.12,.08);body.rotation.z=-.15;g.add(body);
 sphere(g,.28,0xd7a487,-1.52,.72,.06);
 const hair=new T.Mesh(new T.SphereGeometry(.29,20,12,0,Math.PI*2,0,Math.PI*.6),material(0x202b3c));hair.position.set(-1.52,.83,.05);g.add(hair);
 const arm=new T.Mesh(new T.CapsuleGeometry(.1,.75,5,10),material(0x315a70));arm.position.set(-.85,-.3,.22);arm.rotation.z=-1.05;g.add(arm);
 for(let i=0;i<12;i++)sphere(g,.025,i%2?colors.blue:colors.mint,(i-6)*.4,1.3+(i%3)*.2,-.5);
},7.2,.0012);
// Floating spheres and orbital rings evoke the named technology stack without implying product logos.
sceneFor("tech-scene",g=>{
 const palette=[colors.mint,colors.blue,colors.violet,colors.amber,0x4b91a7];
 for(let i=0;i<26;i++){const a=i*2.399,r=.12+(i%4)*.045;sphere(g,r,palette[i%palette.length],Math.cos(a)*(1.05+(i%3)*.38),Math.sin(a)*(.5+(i%4)*.19),Math.sin(i*1.7)*.55)}
 const ring=new T.Mesh(new T.TorusGeometry(2.55,.012,6,130),new T.MeshBasicMaterial({color:colors.mint,transparent:true,opacity:.4}));ring.rotation.x=1.22;g.add(ring);
 const ring2=ring.clone();ring2.scale.set(.78,.78,.78);ring2.rotation.y=.8;g.add(ring2);
},7.4,.0016);
if(window.gsap&&window.ScrollTrigger&&!reduced){gsap.registerPlugin(ScrollTrigger);gsap.utils.toArray(".hero-copy,.section .kicker,.intro,.timeline article,.skill-grid article,.game,.contact").forEach(el=>gsap.fromTo(el,{y:24,opacity:0},{y:0,opacity:1,duration:.75,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 90%",once:true}}));gsap.to(".hero-art",{y:55,scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}})}
})();