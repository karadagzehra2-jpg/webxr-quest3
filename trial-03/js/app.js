import * as THREE from "three";
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x090b12);scene.fog=new THREE.FogExp2(0x090b12,.035);
const camera=new THREE.PerspectiveCamera(65,1,.1,100);camera.position.set(0,1.65,7);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.xr.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;$("viewport").appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc9d8ff,0x251b2b,1.7));const key=new THREE.PointLight(0xe6a78c,38,24);key.position.set(0,4,0);scene.add(key);
const floor=new THREE.Mesh(new THREE.CircleGeometry(12,96),new THREE.MeshStandardMaterial({color:0x171923,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-.04;scene.add(floor);
const group=new THREE.Group();scene.add(group);
const chambers=[{name:"01 / Origin Chamber",text:"Material origin becomes the first spatial condition: suspended botanical forms and porous surfaces."},{name:"02 / Perception Chamber",text:"Reported intensity and familiarity are translated into density, proximity and the softness of the spatial membrane."},{name:"03 / Signal Chamber",text:"An EEG-derived feature is represented as a changing spatial rhythm. It is a data mapping, not mind-reading."}];
const nodes=[];const mats=[];
function makeChamber(x,index){
 const g=new THREE.Group();g.position.x=x;group.add(g);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(2.35,2.55,.12,64),new THREE.MeshStandardMaterial({color:0x252431,metalness:.25,roughness:.65}));base.position.y=.04;g.add(base);
 const count=24;
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2;const h=2.1+(i%4)*.24;const geo=new THREE.ConeGeometry(.11,.55+(i%3)*.18,6);const mat=new THREE.MeshStandardMaterial({color:index===0?0x9c806f:index===1?0xb77e83:0x7897a7,emissive:index===0?0x39251d:index===1?0x421d35:0x162f46,emissiveIntensity:.35,roughness:.5});mats.push(mat);const m=new THREE.Mesh(geo,mat);m.position.set(Math.cos(a)*1.55,h*.45,Math.sin(a)*1.55);m.rotation.z=Math.cos(a)*.5;m.rotation.y=-a;g.add(m);}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.8,.035,8,90),new THREE.MeshStandardMaterial({color:0xd49b83,emissive:0x6b3028,emissiveIntensity:.6}));ring.rotation.x=Math.PI/2;ring.position.y=2.15;g.add(ring);
 const node=new THREE.Mesh(new THREE.IcosahedronGeometry(.28,2),new THREE.MeshStandardMaterial({color:0xffc6a5,emissive:0x9b4939,emissiveIntensity:1.5,roughness:.25}));node.position.set(0,1.4,0);node.userData.room=index;g.add(node);nodes.push(node);
 for(let j=0;j<3;j++){const arch=new THREE.Mesh(new THREE.TorusGeometry(2.1+j*.16,.018,6,80),new THREE.MeshBasicMaterial({color:index===2?0x83b5ca:0xc58e7a,transparent:true,opacity:.35}));arch.position.y=.65+j*.55;g.add(arch);}
}
makeChamber(-5,0);makeChamber(0,1);makeChamber(5,2);
const particles=new THREE.Group();scene.add(particles);for(let i=0;i<420;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%4)*.004,6,6),new THREE.MeshBasicMaterial({color:i%3===0?0xe7b398:0x8da8b4,transparent:true,opacity:.65}));m.position.set((Math.random()-.5)*15,Math.random()*4,(Math.random()-.5)*7);m.userData.phase=Math.random()*6.28;particles.add(m);}
let selected=0;function select(i){selected=i;$("roomTitle").textContent=chambers[i].name;$("roomText").textContent=chambers[i].text;camera.position.x=[-5,0,5][i];}
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();renderer.domElement.addEventListener("pointerdown",e=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(nodes);if(hit.length)select(hit[0].object.userData.room);});
function update(){const v=+$("volatility").value/100,int=+$("intensity").value/100,e=+$("eeg").value/100;$("vVal").textContent=Math.round(v*100)+"%";$("iVal").textContent=Math.round(int*100)+"%";$("eVal").textContent=Math.round(e*100)+"%";mats.forEach((m,i)=>{m.emissiveIntensity=.15+int*.9;m.roughness=.85-v*.55;});nodes.forEach((n,i)=>{n.scale.setScalar(.8+e*.9);n.material.emissiveIntensity=1+e*2.2;});particles.children.forEach((p,i)=>{p.position.y+=Math.sin(performance.now()*.0005+p.userData.phase)*.0009*(.3+v);});}
["volatility","intensity","eeg"].forEach(id=>$(id).addEventListener("input",update));
const keys={};addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let dragging=false,lastX=0;renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;});addEventListener("pointerup",()=>dragging=false);addEventListener("pointermove",e=>{if(dragging&&!renderer.xr.isPresenting)camera.rotation.y-=(e.clientX-lastX)*.003,lastX=e.clientX;});
$("vr").addEventListener("click",async()=>{try{if(!navigator.xr)throw Error("Open this HTTPS page in Quest Browser.");const s=await navigator.xr.requestSession("immersive-vr",{optionalFeatures:["local-floor","hand-tracking"]});await renderer.xr.setSession(s);}catch(e){alert(e.message);}});
renderer.setAnimationLoop((time)=>{const speed=.045;if(!renderer.xr.isPresenting){if(keys.w||keys.arrowup)camera.position.z-=speed;if(keys.s||keys.arrowdown)camera.position.z+=speed;if(keys.a||keys.arrowleft)camera.position.x-=speed;if(keys.d||keys.arrowright)camera.position.x+=speed;}update();particles.rotation.y+=.00035;renderer.render(scene,camera);});
function resize(){const w=$("viewport").clientWidth,h=$("viewport").clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}new ResizeObserver(resize).observe($("viewport"));resize();select(0);
