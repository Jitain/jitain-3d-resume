(() => {
"use strict";
const T=window.THREE;if(!T)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas=document.getElementById("tech-scene");if(!canvas)return;
const host=canvas.parentElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100);camera.position.set(0,0,12);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0x000000,0);
scene.add(new T.AmbientLight(0xffffff,3.1));
const hemi=new T.HemisphereLight(0xe8fbff,0x31405f,2.0);scene.add(hemi);
const key=new T.DirectionalLight(0xffffff,3.2);key.position.set(4,6,9);scene.add(key);
const rim=new T.PointLight(0x70fff1,95,38);rim.position.set(-4,3,5);scene.add(rim);
const fill=new T.PointLight(0x7899ff,85,40);fill.position.set(5,-4,5);scene.add(fill);
const topLight=new T.PointLight(0xffffff,65,32);topLight.position.set(0,7,3);scene.add(topLight);
const root=new T.Group();scene.add(root);const spheres=[],raycaster=new T.Raycaster(),pointer=new T.Vector2(9,9);let targetX=0,targetY=0,down=false,prevX=0,prevY=0,hovered=null;
const palette=[0x45bfc0,0x5e83dc,0x9679db,0xc08c68,0x4e9a9b,0x3f8fd2,0xd25f5f,0x6db56d,0xd2a53f,0x8a6dd2,0x4fb286,0xd2793f,0x5f7fd2,0xb25fd2,0x7fb23f];
const labels=["Java 17","Spring Boot","Kafka","Azure","Kubernetes","Docker","Redis","REST APIs","CI/CD","SQL"];
const positions=[[-6.1,1.8,0],[-3.05,1.8,-.15],[0,1.8,-.3],[3.05,1.8,-.15],[6.1,1.8,0],[-5.65,-1.8,-.15],[-2.6,-1.8,-.3],[.45,-1.8,-.15],[3.5,-1.8,-.3],[6.55,-1.8,-.15]];
function labelTexture(text){
 const c=document.createElement("canvas");c.width=512;c.height=192;const x=c.getContext("2d");
 x.clearRect(0,0,512,160);x.fillStyle="rgba(3,10,18,.94)";x.beginPath();x.roundRect(40,42,432,76,22);x.fill();x.strokeStyle="rgba(108,229,220,.9)";x.lineWidth=3;x.stroke();x.fillStyle="#ffffff";x.font="800 42px Manrope,Arial,sans-serif";x.textAlign="center";x.textBaseline="middle";x.shadowColor="#70fff1";x.shadowBlur=10;x.fillText(text,256,80,400);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
labels.forEach((label,i)=>{
 const group=new T.Group();group.position.set(...positions[i]);root.add(group);
 const radii=[0.58,0.62,0.68,0.68,0.58,0.58,0.55,0.62,0.58,0.58];const radius=radii[i],mat=new T.MeshPhysicalMaterial({color:palette[i],metalness:.22,roughness:.24,clearcoat:1,clearcoatRoughness:.08,emissive:palette[i],emissiveIntensity:.72});
 const ball=new T.Mesh(new T.SphereGeometry(radius,48,36),mat);group.add(ball);
 const depthCue=.88+((positions[i][2]+.3)/.3)*.12;const sprite=new T.Sprite(new T.SpriteMaterial({map:labelTexture(label),transparent:true,depthTest:false,opacity:.78+depthCue*.22}));sprite.scale.set(1.72*depthCue,.48*depthCue,1);sprite.position.z=radius+.08;group.add(sprite);
 const halo=new T.Mesh(new T.TorusGeometry(radius*1.17,.012,8,100),new T.MeshBasicMaterial({color:palette[i],transparent:true,opacity:.95}));halo.rotation.x=1.12;group.add(halo);
 const orbit=new T.Mesh(new T.TorusGeometry(radius*1.32,.006,6,100),new T.MeshBasicMaterial({color:0xb8d5ff,transparent:true,opacity:.48}));orbit.rotation.set(.7,i*.7,.35);group.add(orbit);
 spheres.push({group,ball,halo,mat,base:positions[i],phase:i*1.2});
});
const glowMaterial=new T.SpriteMaterial({map:(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),grad=g.createRadialGradient(64,64,2,64,64,62);grad.addColorStop(0,"rgba(115,255,245,.36)");grad.addColorStop(.35,"rgba(85,170,255,.16)");grad.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=grad;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
spheres.forEach((s,i)=>{const glow=new T.Sprite(glowMaterial.clone());glow.scale.set(3.6,3.6,1);glow.position.z=-.45;s.group.add(glow)});
const stars=new T.BufferGeometry(),arr=[];for(let i=0;i<130;i++){arr.push((Math.random()-.5)*13,(Math.random()-.5)*5.8,-2-Math.random()*2)}
stars.setAttribute("position",new T.Float32BufferAttribute(arr,3));scene.add(new T.Points(stars,new T.PointsMaterial({color:0x82c8ce,size:.025,transparent:true,opacity:.55})));
function pointerMove(e){const rect=canvas.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;targetY=pointer.x*.22;targetX=-pointer.y*.12}
canvas.addEventListener("pointermove",pointerMove);canvas.addEventListener("pointerleave",()=>{pointer.set(9,9);targetX=targetY=0;down=false});
canvas.addEventListener("pointerdown",e=>{down=true;prevX=e.clientX;prevY=e.clientY;canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener("pointerup",()=>down=false);
canvas.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();camZ=Math.min(18,Math.max(7,camZ+e.deltaY*.01))},{passive:false});
let pinchD=0;canvas.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(pinchD)camZ=Math.min(18,Math.max(7,camZ-(d-pinchD)*.03));pinchD=d}},{passive:true});
canvas.addEventListener("touchend",()=>pinchD=0);
let camZ=12;function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camZ=w<600?15:12;camera.updateProjectionMatrix()}
if("ResizeObserver"in window)new ResizeObserver(resize).observe(host);else addEventListener("resize",resize);resize();
let raf=0,active=true;
function animate(time){camera.position.z+=(camZ-camera.position.z)*.08;
 if(!active)return;const t=time*.001;
 if(!reduced){root.rotation.y+=(targetY-root.rotation.y)*.045;root.rotation.x+=(targetX-root.rotation.x)*.045;root.position.y=Math.sin(t*.55)*.08;
 spheres.forEach((s,i)=>{s.group.position.y=s.base[1]+Math.sin(t*.8+s.phase)*.22;s.group.rotation.x=Math.sin(t*.65+s.phase)*.08;s.halo.rotation.z+=.003});
 raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(spheres.map(s=>s.ball));const next=hits.length?spheres.find(s=>s.ball===hits[0].object):null;if(hovered!==next){if(hovered){hovered.mat.emissiveIntensity=.72;hovered.group.scale.setScalar(1)}hovered=next;if(hovered){hovered.mat.emissiveIntensity=1.45;hovered.group.scale.setScalar(1.35)}}
 }renderer.render(scene,camera);raf=requestAnimationFrame(animate)
}
document.addEventListener("visibilitychange",()=>{if(document.hidden){active=false;cancelAnimationFrame(raf)}else if(!active){active=true;raf=requestAnimationFrame(animate)}});
if(window.gsap&&window.ScrollTrigger&&!reduced){gsap.registerPlugin(ScrollTrigger);gsap.fromTo(".tech-stage",{opacity:0,y:55,scale:.96},{opacity:1,y:0,scale:1,duration:1,ease:"power3.out",scrollTrigger:{trigger:".tech-stage",start:"top 88%",once:true}})}
raf=requestAnimationFrame(animate);
})();