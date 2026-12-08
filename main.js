import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas=document.querySelector('#scene');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x07111d); scene.fog=new THREE.FogExp2(0x07111d,.012);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,500);camera.position.set(0,12,28);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.target.set(0,1,0);controls.minDistance=14;controls.maxDistance=45;controls.maxPolarAngle=Math.PI*.48;controls.autoRotate=true;controls.autoRotateSpeed=.12;

scene.add(new THREE.HemisphereLight(0x7c91ad,0x18220f,1.15));
const moonLight=new THREE.DirectionalLight(0xb9cff8,2.8);moonLight.position.set(-15,25,10);moonLight.castShadow=true;moonLight.shadow.mapSize.set(2048,2048);scene.add(moonLight);
const riverFill=new THREE.HemisphereLight(0x91bad1,0x33411d,1.45);scene.add(riverFill);
const shoreLight=new THREE.PointLight(0xffc875,18,38);shoreLight.position.set(0,7,24);scene.add(shoreLight);

const mat=(c,rough=.75)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:.05});
// stars
const starsGeo=new THREE.BufferGeometry(), pos=[];
for(let i=0;i<900;i++)pos.push((Math.random()-.5)*180,18+Math.random()*35,(Math.random()-.5)*150);
starsGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scene.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0xfff3c4,size:.22,sizeAttenuation:true})));


// Moon
const moon=new THREE.Mesh(new THREE.SphereGeometry(2.8,48,32),new THREE.MeshBasicMaterial({color:0xfff0bd}));moon.position.set(-24,25,-36);scene.add(moon);const moonRay=new THREE.PointLight(0xc8dcff,2.5,70);moonRay.position.copy(moon.position);scene.add(moonRay);
const moonGlow=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffedc1,transparent:true,opacity:.28,depthWrite:false}));moonGlow.scale.set(8,8,1);moonGlow.position.copy(moon.position);scene.add(moonGlow);

// River and banks
const river=new THREE.Mesh(new THREE.PlaneGeometry(150,42,80,40),new THREE.MeshStandardMaterial({color:0x1a5268,roughness:.12,metalness:.35,transparent:true,opacity:.9}));river.rotation.x=-Math.PI/2;river.position.z=-2;river.receiveShadow=true;scene.add(river);
for(let i=-70;i<70;i+=1.5){const glint=new THREE.Mesh(new THREE.PlaneGeometry(.8+Math.random()*2,.018),new THREE.MeshBasicMaterial({color:0xd8eff2,transparent:true,opacity:.28}));glint.rotation.x=-Math.PI/2;glint.position.set(i,-.03,(Math.random()-.5)*38);scene.add(glint)}
function bank(z,color){const b=new THREE.Mesh(new THREE.BoxGeometry(150,1.35,24),mat(color));b.position.set(0,.28,z);b.receiveShadow=true;scene.add(b);const slope=new THREE.Mesh(new THREE.BoxGeometry(150,.4,5),mat(0x5a5034));slope.position.set(0,.05,z+(z>0?-10:10));slope.rotation.x=z>0?-.16:.16;slope.receiveShadow=true;scene.add(slope)}bank(26,0x26352a);bank(-30,0x26352a);

// Temple on back bank
function temple(){const g=new THREE.Group();g.position.set(-20,.95,-18);
 const base=mat(0xb29a72,.8);for(let i=0;i<3;i++){const block=new THREE.Mesh(new THREE.BoxGeometry(11-i*2,1,7-i),base);block.position.y=i*.9;block.castShadow=true;g.add(block)}
 const roofMat=mat(0x312617);for(let i=0;i<3;i++){const roof=new THREE.Mesh(new THREE.ConeGeometry(5-i*1.2,3.5-i*.5,4),roofMat);roof.position.set(0,4+i*.5,0);roof.rotation.y=Math.PI/4;roof.scale.z=.55;roof.castShadow=true;g.add(roof)}
 const spire=new THREE.Mesh(new THREE.ConeGeometry(.65,6,12),mat(0xd6b25a,.35));spire.position.y=9.2;g.add(spire);
 scene.add(g);}
temple();

// Market stalls and NPC
function stall(x,z,awning){const g=new THREE.Group();g.position.set(x,.95,z);
 const posts=mat(0x5a3b25);[[ -2,-1],[2,-1],[-2,1],[2,1]].forEach(p=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,3,8),posts);m.position.set(p[0],1.5,p[1]);g.add(m)});
 const aw=new THREE.Mesh(new THREE.ConeGeometry(3.2,1.1,4),mat(awning));aw.position.y=3.2;aw.rotation.y=Math.PI/4;aw.scale.z=.6;g.add(aw);
 const counter=new THREE.Mesh(new THREE.BoxGeometry(4,.55,1.2),mat(0x755135));counter.position.set(0,.7,0);g.add(counter);
 const lamp=new THREE.PointLight(0xffa84d,2.2,8);lamp.position.set(0,2.7,0);g.add(lamp);scene.add(g);return g}
stall(-38,16,0xb35d43);stall(-31,18,0x668766);stall(-24,16,0xd0a55c);stall(25,16,0x7a9b82);

const npcWalkers=[],shorePersons=[];
function npc(x,z,shirt){const g=new THREE.Group();g.position.set(x,.95,z);g.userData={baseX:x,range:3+Math.random()*2,phase:Math.random()*6,speed:.08+Math.random()*.06};
 const skin=mat(0xb97a55);const clothing=mat(shirt);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,1.05,4,8),clothing);torso.position.y=1.55;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),skin);head.position.y=2.55;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8,0,Math.PI*2,0,Math.PI*.52),mat(0x20150f));hair.position.y=2.67;g.add(hair);
 [-.18,.18].forEach(s=>{const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.75,4,8),mat(0x20242a));leg.position.set(s,.55,0);g.add(leg)});
 [-.55,.55].forEach(s=>{const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.75,4,8),skin);arm.position.set(s,1.6,0);arm.rotation.z=s*.35;g.add(arm)});scene.add(g);npcWalkers.push(g);return g}
for(let i=0;i<8;i++)npc(-41+i*9,21+(i%2)*1.8,[0x315a66,0x8a4b42,0xd2b16a,0x4d6b52][i%4]);

// Floating lanterns
const lanterns=[];
function lantern(index=0){const g=new THREE.Group();const shell=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.15,20),new THREE.MeshStandardMaterial({color:0xe96f20,emissive:0xff8a24,emissiveIntensity:2.2,roughness:.35,transparent:true,opacity:.92}));g.add(shell);const rim1=new THREE.Mesh(new THREE.TorusGeometry(.56,.035,8,20),mat(0xf2c26d));rim1.rotation.x=Math.PI/2;rim1.position.y=.58;g.add(rim1);const rim2=rim1.clone();rim2.position.y=-.58;g.add(rim2);const light=new THREE.PointLight(0xff9b35,3.2,8);g.add(light);g.position.set(-22+index*15,10+Math.random()*4,-18+(Math.random()-.5)*25);scene.add(g);lanterns.push(g)}
lantern(0);lantern(1);lantern(2);lantern(3);

// Krathong
function makeKrathong(name='',wish=''){const g=new THREE.Group();
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.35,.85,.28,32),mat(0x4e321a,.85));base.castShadow=true;base.receiveShadow=true;g.add(base);
 const bananaLeaf=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.18,.12,32),mat(0x668944,.8));bananaLeaf.position.y=.16;bananaLeaf.castShadow=true;g.add(bananaLeaf);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.24,.09,8,32),mat(0x86ad55));rim.rotation.x=Math.PI/2;rim.position.y=.24;g.add(rim);
 const flower=new THREE.Mesh(new THREE.SphereGeometry(.4,12,8),new THREE.MeshBasicMaterial({color:0xffd7a0}));flower.position.set(.35,.55,-.15);g.add(flower);
 const incense=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.95,10),mat(0x4f2c1d));incense.position.set(0,.72,0);incense.castShadow=true;g.add(incense);
 const flame=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:0xffb342}));flame.position.set(0,1.23,0);g.add(flame);const cLight=new THREE.PointLight(0xff9f32,4.5,7);cLight.position.set(0,1.2,0);g.add(cLight);
 if(name||wish){
  const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=90;const ctx=labelCanvas.getContext('2d');ctx.textAlign='center';ctx.fillStyle='rgba(255,248,223,.95)';ctx.shadowColor='#000';ctx.shadowBlur=7;ctx.font='bold 38px serif';ctx.fillText(name,256,42);ctx.font='22px serif';ctx.fillStyle='#efcf8b';ctx.fillText(wish,256,78);const tex=new THREE.CanvasTexture(labelCanvas);const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));label.scale.set(4.2,1.2,1);label.position.set(0,1.15,0);g.add(label);
 }
 g.position.set((Math.random()-.5)*70,-.05,Math.floor(Math.random()*5)*5-10);g.userData={speed:.006+Math.random()*.003,phase:Math.random()*6};scene.add(g);return g}
let shoreIndex=4;
const krathongs=[];krathongs.push(makeKrathong('จันทร์','ขอให้มีแสงสว่างเสมอ'));krathongs.push(makeKrathong('อารี','ส่งความสุขให้ครอบครัว'));krathongs.push(makeKrathong('วาริน','พบสิ่งดี ๆ ในทุกวัน'));[-24,-21.6,-19.2,-16.8].forEach((x,i)=>makeShorePerson(['จันทร์','อารี','วาริน','ผู้ลอย'][i],['ขอให้มีแสงสว่างเสมอ','ส่งความสุขให้ครอบครัว','พบสิ่งดี ๆ ในทุกวัน','ขอให้ทุกอย่างดี'][i],x,15.2));
shoreIndex=4;

// UI interaction
const form=document.querySelector('#wishForm');form.addEventListener('submit',e=>{e.preventDefault();const name=document.querySelector('#nameInput').value.trim();const wish=document.querySelector('#wishInput').value.trim();if(!name&&!wish){toast('กรอกชื่อหรือคำอธิษฐานก่อนลอยกระทง');return}const k=makeKrathong(name||'ผู้ลอยกระทง',wish||'ขอให้เป็นปีที่ดี');k.position.set(camera.position.x*.25,-.05,10);krathongs.push(k);{const row=Math.floor(shoreIndex/21),column=shoreIndex%21;makeShorePerson(name||'ผู้ลอยกระทง',wish||'ขอให้เป็นปีที่ดี',-24+column*2.4,15.2-row*3.0);shoreIndex++}toast(`ลอยกระทงของ ${name||'คุณ'} แล้ว`);form.reset()});
function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(el.timer);el.timer=setTimeout(()=>el.classList.remove('show'),2600)}

document.querySelector('#viewBtn').addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen());

// Ambient Thai-inspired music via Web Audio
let audioCtx,gain,playing=false;const soundBtn=document.querySelector('#soundBtn');
function startAudio(){audioCtx=new (window.AudioContext||window.webkitAudioContext)();gain=audioCtx.createGain();gain.gain.value=.045;gain.connect(audioCtx.destination);const notes=[220,246.94,261.63,293.66,329.63,293.66,261.63,246.94];let i=0;setInterval(()=>{if(!playing)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=notes[i++%notes.length];g.gain.setValueAtTime(0,audioCtx.currentTime);g.gain.linearRampToValueAtTime(.7,audioCtx.currentTime+.08);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+2.8);o.connect(g);g.connect(gain);o.start();o.stop(audioCtx.currentTime+3)},1500)}
soundBtn.addEventListener('click',()=>{if(!audioCtx)startAudio();playing=!playing;if(audioCtx.state==='suspended')audioCtx.resume();soundBtn.textContent=playing?'♪':'♫';toast(playing?'เปิดบรรเลงเพลงไทย':'ปิดเพลง')});

// Resize and animate
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();river.material.roughness=.16+Math.sin(t*.5)*.03;
 lanterns.forEach((l,i)=>{l.position.y=10+Math.sin(t*.18+i*.9)*1.8;l.position.x+=Math.sin(t*.12+i)*.004;l.rotation.y=t*.15+i;if(l.position.x>38)l.position.x=-38;if(l.position.x<-38)l.position.x=38});
 krathongs.forEach(k=>{k.position.x-=k.userData.speed*.9;k.position.y=Math.sin(t*1.4+k.userData.phase)*.035;k.rotation.z=Math.sin(t*.7+k.userData.phase)*.035;if(k.position.x<-42){k.position.x=42;k.position.z=(Math.random()-.5)*28}});
 npcWalkers.forEach(n=>{const u=n.userData;n.position.x=u.baseX+Math.sin(t*u.speed+u.phase)*u.range;n.rotation.y=Math.sin(t*u.speed+u.phase)>0?-Math.PI/2:Math.PI/2});
 for(let i=0;i<krathongs.length;i++){for(let j=i+1;j<krathongs.length;j++){const a=krathongs[i],b=krathongs[j];if(a&&b){const dx=a.position.x-b.position.x,dz=a.position.z-b.position.z;const d=Math.sqrt(dx*dx+dz*dz);if(d<3.2){const push=((b.position.z-a.position.z)||1)/Math.max(d,.1)*1.1;b.position.z+=push;a.position.z-=push}}}}
 controls.update();renderer.render(scene,camera)}animate();
setTimeout(()=>{const loading=document.querySelector('#loading');loading.style.opacity='0';setTimeout(()=>loading.remove(),1000)},700);

// create shore person for each krathong
function makeShorePerson(name,wish,x=0,z=15.2){const g=new THREE.Group();g.position.set(x,.95,z);shorePersons.push(g);
 const skin=mat(0xb67a54),shirt=mat(name?0xc88a54:0x4c7b72);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.75,4,8),shirt);torso.position.y=1.15;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),skin);head.position.y=2.05;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.27,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0x21160f));hair.position.y=2.16;g.add(hair);
 [-.14,.14].forEach(s=>{const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.55,4,8),mat(0x24303a));leg.position.set(s,.38,0);g.add(leg)});
 [-.42,.42].forEach(s=>{const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.55,4,8),skin);arm.position.set(s,1.15,0);arm.rotation.z=s*.28;g.add(arm)});
 const canvasText=document.createElement('canvas');canvasText.width=512;canvasText.height=150;const ctx=canvasText.getContext('2d');ctx.textAlign='center';ctx.fillStyle='white';ctx.shadowColor='#000';ctx.shadowBlur=8;ctx.font='bold 42px serif';ctx.fillText(name,256,52);ctx.font='24px serif';ctx.fillStyle='#f3d79b';ctx.fillText(wish,256,98);const tex=new THREE.CanvasTexture(canvasText);const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));label.scale.set(4.2,1.25,1);label.position.set(0,3.15,0);g.add(label);
 scene.add(g);return g}

// add market lamps
function marketLamp(x,z){const g=new THREE.Group();g.position.set(x,.95,z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,4.8,12),mat(0x26313a));pole.position.y=2.4;g.add(pole);const lantern=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),new THREE.MeshStandardMaterial({color:0xffc36a,emissive:0xff9a36,emissiveIntensity:2.8}));lantern.position.y=4.95;g.add(lantern);const light=new THREE.PointLight(0xffa84d,4.5,10);light.position.y=4.95;g.add(light);scene.add(g)}
[-34,-26,-18,20,28,36].forEach((x,i)=>marketLamp(x,i%2?18:15));
