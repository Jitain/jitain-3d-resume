(() => {
"use strict";
const T=window.THREE;if(!T)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas=document.getElementById("tech-scene");if(!canvas)return;
const host=canvas.parentElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100);camera.position.set(0,0,12);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0x000000,0);
scene.add(new T.AmbientLight(0xffffff,1.65));const key=new T.PointLight(0x6ce5dc,65,35);key.position.set(4,5,8);scene.add(key);const fill=new T.PointLight(0x7899ff,45,30);fill.position.set(-5,-3,4);scene.add(fill);
const root=new T.Group();scene.add(root);const spheres=[],raycaster=new T.Raycaster(),pointer=new T.Vector2(9,9);let targetX=0,targetY=0,down=false,prevX=0,prevY=0,hovered=null;
const palette=[0x45bfc0,0x5e83dc,0x9679db,0xc08c68,0x4e9a9b];
const labels=["JAVA 17","SPRING","KAFKA","AZURE","K8S"];
const positions=[[-3.5,.8,0],[-1.75,-.85,.4],[0,1.15,-.3],[1.85,-.65,.25],[3.55,.8,-.15]];
function labelTexture(text){
 const c=document.createElement("canvas");c.width=512;c.height=192;const x=c.getContext("2d");
 x.clearRect(0,0,512,192);x.fillStyle="#f5fbff";x.font="700 68px Manrope,Arial,sans-serif";x.textAlign="center";x.textBaseline="middle";x.shadowColor="#9ffbf0";x.shadowBlur=16;x.fillText(text,256,96);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
labels.forEach((label,i)=>{
 const group=new T.Group();group.position.set(...positions[i]);root.add(group);
 const radius=i===0?.91:.82,mat=new T.MeshPhysicalMaterial({color:palette[i],metalness:.48,roughness:.2,clearcoat:1,clearcoatRoughness:.12,emissive:palette[i],emissiveIntensity:.08});
 const ball=new T.Mesh(new T.SphereGeometry(radius,48,36),mat);group.add(ball);
 const sprite=new T.Sprite(new T.SpriteMaterial({map:labelTexture(label),transparent:true,depthTest:false}));sprite.scale.set(1.48,.56,1);sprite.position.z=radius*.88;group.add(sprite);
 const halo=new T.Mesh(new T.TorusGeometry(radius*1.17,.012,8,100),new T.MeshBasicMaterial({color:palette[i],transparent:true,opacity:.58}));halo.rotation.x=1.12;group.add(halo);
 const orbit=new T.Mesh(new T.TorusGeometry(radius*1.32,.006,6,100),new T.MeshBasicMaterial({color:0xb8d5ff,transparent:true,opacity:.22}));orbit.rotation.set(.7,i*.7,.35);group.add(orbit);
 spheres.push({group,ball,halo,mat,base:positions[i],phase:i*1.2});
});
const stars=new T.BufferGeometry(),arr=[];for(let i=0;i<130;i++){arr.push((Math.random()-.5)*13,(Math.random()-.5)*5.8,-2-Math.random()*2)}
stars.setAttribute("position",new T.Float32BufferAttribute(arr,3));scene.add(new T.Points(stars,new T.PointsMaterial({color:0x82c8ce,size:.025,transparent:true,opacity:.55})));
function pointerMove(e){const rect=canvas.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;targetY=pointer.x*.22;targetX=-pointer.y*.12}
canvas.addEventListener("pointermove",pointerMove);canvas.addEventListener("pointerleave",()=>{pointer.set(9,9);targetX=targetY=0;down=false});
canvas.addEventListener("pointerdown",e=>{down=true;prevX=e.clientX;prevY=e.clientY;canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener("pointerup",()=>down=false);
function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w<600?14:12;camera.updateProjectionMatrix()}
if("ResizeObserver"in window)new ResizeObserver(resize).observe(host);else addEventListener("resize",resize);resize();
let raf=0,active=true;
function animate(time){
 if(!active)return;const t=time*.001;
 if(!reduced){root.rotation.y+=(targetY-root.rotation.y)*.045;root.rotation.x+=(targetX-root.rotation.x)*.045;root.position.y=Math.sin(t*.55)*.08;
 spheres.forEach((s,i)=>{s.group.position.y=s.base[1]+Math.sin(t*.8+s.phase)*.22;s.group.rotation.y+=.004;s.group.rotation.x=Math.sin(t*.65+s.phase)*.08;s.halo.rotation.z+=.003});
 raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(spheres.map(s=>s.ball));const next=hits.length?spheres.find(s=>s.ball===hits[0].object):null;if(hovered!==next){if(hovered){hovered.mat.emissiveIntensity=.08;hovered.group.scale.setScalar(1)}hovered=next;if(hovered){hovered.mat.emissiveIntensity=.5;hovered.group.scale.setScalar(1.12)}}
 }renderer.render(scene,camera);raf=requestAnimationFrame(animate)
}
document.addEventListener("visibilitychange",()=>{if(document.hidden){active=false;cancelAnimationFrame(raf)}else if(!active){active=true;raf=requestAnimationFrame(animate)}});
if(window.gsap&&window.ScrollTrigger&&!reduced){gsap.registerPlugin(ScrollTrigger);gsap.fromTo(".tech-stage",{opacity:0,y:55,scale:.96},{opacity:1,y:0,scale:1,duration:1,ease:"power3.out",scrollTrigger:{trigger:".tech-stage",start:"top 88%",once:true}})}
raf=requestAnimationFrame(animate);
})();