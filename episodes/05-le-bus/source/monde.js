import {T,V,clamp,lerp,ss,toon,flat,mesh,put,box,ball,cap,lathe,cyl,grp,textTex,panel,person,Limb} from './lib.js';
export const scene=new T.Scene();
const hemi=new T.HemisphereLight('#fff','#9a7a68',1.5);scene.add(hemi);
const sun=new T.DirectionalLight('#fff',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sun.shadow.bias=-.002;sun.shadow.normalBias=.07;const sc=sun.shadow.camera;sc.left=sc.bottom=-7;sc.right=sc.top=7;sc.near=1;sc.far=50;scene.add(sun,sun.target);
export const lampe=new T.PointLight('#ffd08a',0,9,1.4);scene.add(lampe);
const moods={matin:['#bfe0ea','#ffe3bd','#fff3df','#b58a70',1.55,'#ffe2b0',2.7],lundi:['#cfdfe6','#f3ead8','#f4f4f4','#a08a80',1.6,'#fff0d0',2.4],aube:['#3b4a7c','#e59a86','#aab4ff','#5a4a68',1.15,'#ffb890',1.1],pluie:['#7f93a5','#b8c2c6','#dfe8f2','#6d727c',1.45,'#dfe6ee',1.2],automne:['#ffd9a0','#ffeccb','#fff0da','#b07a55',1.5,'#ffd08a',2.8]};
export const env={mood:'matin'};
export function setMood(k,fx=0,fz=0){const m=moods[k];env.sky=[m[0],m[1]];hemi.color.set(m[2]);hemi.groundColor.set(m[3]);hemi.intensity=m[4];sun.color.set(m[5]);sun.intensity=m[6];env.mood=k;scene.fog=new T.Fog(m[1],16,62);
 sun.target.position.set(fx,1,fz);sun.position.set(fx-7,13,fz+10);feu.color.set(k==='automne'?'#e08a35':k==='pluie'?'#c08a4a':'#7fae5c');feu2.color.set(k==='automne'?'#f0ad45':k==='pluie'?'#a87440':'#96c06a');lampe.intensity=0;
 sol.color.set(k==='pluie'?'#59616d':'#7d7a80');trot.color.set(k==='pluie'?'#9a9da3':'#d9c8ae');flaques.visible=k==='pluie'}
const feu=new T.MeshToonMaterial({color:'#7fae5c',gradientMap:toon('#fff').gradientMap}),feu2=feu.clone(),sol=feu.clone(),trot=feu.clone();
// sol
const road=mesh(new T.PlaneGeometry(9,140),sol,0);put(road,1.8,0,-20,-Math.PI/2);scene.add(road);
for(let i=0;i<26;i++){const l=mesh(new T.PlaneGeometry(.14,1.7),flat('#efe6d2'),0);l.castShadow=false;scene.add(put(l,2.2,.012,20-i*3.4,-Math.PI/2))}
const side=mesh(new T.BoxGeometry(5,.3,140),trot,4);scene.add(put(side,-4.3,0,-20));const side2=mesh(new T.BoxGeometry(5,.3,140),trot,4);scene.add(put(side2,8.6,0,-20));
for(let i=0;i<46;i++){const l=mesh(new T.PlaneGeometry(5,.03),flat('#a8977f'),0);l.castShadow=false;scene.add(put(l,-4.3,.153,20-i*1.8,-Math.PI/2))}
export const flaques=new T.Group();[[-3,.156,-3,1],[-2.7,.156,2.6,.8],[-3.9,.156,-8,1.2],[1.4,.016,5,1.5],[-3.4,.156,-12,1]].forEach(q=>{const f=mesh(new T.CircleGeometry(.55*q[3],26),flat('#a9bccb'),0);f.castShadow=false;f.scale.y=.6;flaques.add(put(f,q[0],q[1],q[2],-Math.PI/2))});scene.add(flaques);
// immeubles
function immeuble(w,h,c,store,sign,z,sd=-1){const g=new T.Group();g.add(put(box(w,h,2,c,5,.05),0,h/2,-1));const nx=Math.max(2,Math.round(w/1.55)),ny=Math.floor((h-2.9)/1.7);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=(i-(nx-1)/2)*w/nx*.98,y=3.6+j*1.7;g.add(put(box(.86,1.16,.1,'#f6ead0',3,.03),x,y,.02),put(mesh(new T.PlaneGeometry(.66,.96),flat('#7fa9b4'),0),x,y,.08),put(box(.05,.96,.03,'#f6ead0',0),x,y,.09),put(box(1,.09,.2,'#efdcb8',3,.02),x,y-.63,.08))}
 g.add(put(box(w*.92,2.25,.14,store,4,.05),0,1.12,.03));g.add(put(mesh(new T.PlaneGeometry(w*.46,1.25),flat('#ffe2a0'),0),-w*.16,1.15,.11),put(box(.85,1.8,.1,'#7b4a33',3,.03),w*.28,.95,.09),put(mesh(new T.PlaneGeometry(.55,.8),flat('#bcd6d6'),0),w*.28,1.3,.15));
 if(sign){const q=sign[0]==='É'?.56:1;const tx=textTex(1024,160,(x,W,H)=>{x.fillStyle='#fff6df';x.fillRect(0,0,W,H);x.fillStyle='#3b2a26';x.font='700 104px Poppins';x.textAlign='center';x.textBaseline='middle';x.fillText(sign,W/2,H/2+8,W*.94)});g.add(put(box(w*.94*q,.56,.2,'#fff6df',4,.05),0,2.5,.1),put(panel(w*.9*q,.46,tx),0,2.5,.206))}
 g.add(put(box(w+.24,.26,2.3,'#6d4a45',4,.05),0,h+.05,-.9));put(g,sd<0?-5.5:9.4,.15,z,0,sd<0?Math.PI/2:-Math.PI/2);g.traverse(m=>{m.castShadow=false});scene.add(g);return g}
[[5,8.4,'#e2a878','#2f6b62','CAFÉ DU COIN',4],[4.4,6.7,'#d98c74','#40507a','FLEURS',-1],[5.2,8.4,'#eac794','#8a3f3f','LIBRAIRIE',-6],[4.6,6.7,'#a9bfa2','#5a4b78',null,-11.1],[6.2,5,'#f2c65f','#3e7f8c','ÉCOLE MATERNELLE',-17],[4.6,8.4,'#d98c74','#2f6b62',null,-22.8],[5,6.7,'#eac794','#40507a',null,-27.8],[5,8.4,'#e2a878','#8a3f3f',null,-33],[5,6.7,'#a9bfa2','#40507a',null,9.2],[5,8.4,'#d98c74','#5a4b78',null,14.4]].forEach(b=>immeuble(b[0],b[1],b[2],b[3],b[4],b[5]));
for(let i=0;i<9;i++)immeuble(5,[6.7,8.4,6.7,5][i%4],['#a9bfa2','#eac794','#d98c74','#e2a878'][i%4],['#40507a','#8a3f3f','#2f6b62'][i%3],null,14-i*5.4,1);
{const f=(w,h,c,st,xx,z,ry)=>{const g=immeuble(w,h,c,st,null,0);put(g,xx,.1,z,0,ry,0)};f(6,8.4,'#eac794','#2f6b62',-4,-39,0);f(6,10.1,'#d98c74','#40507a',2.2,-39,0);f(6,8.4,'#a9bfa2','#8a3f3f',8.4,-39,0);f(6,8.4,'#e2a878','#40507a',-4,21,Math.PI);f(6,8.4,'#a9bfa2','#5a4b78',2.2,21,Math.PI);f(6,8.4,'#d98c74','#2f6b62',8.4,21,Math.PI)}
function arbre(x,z,s=1){const g=grp(put(cyl(.11,1.7,'#7a5138',4),0,.85,0),...[[0,2.25,0,.72],[.42,1.95,.1,.5],[-.42,2,.05,.52],[.05,2.7,-.05,.5]].map((q,i)=>put(mesh(new T.IcosahedronGeometry(q[3],4),i%2?feu2:feu,5),q[0],q[1],q[2])));g.scale.setScalar(s);scene.add(put(g,x,.15,z))}
arbre(-4.7,-4,.95);arbre(-4.7,-13.6,1);arbre(-4.7,-20.6,1);arbre(-4.7,-30,1);arbre(-1.9,-26,.95);arbre(7.2,-2);arbre(7.2,-10,1.1);arbre(7.2,-19);
function lampadaire(z){const g=grp(put(cyl(.05,3,'#2f3a44',4),0,1.5,0),put(cyl(.13,.2,'#2f3a44',4),0,.1,0),put(ball(.17,'#ffe9ad',4),0,3.1,0),put(cyl(.2,.07,'#2f3a44',3),0,3.28,0));scene.add(put(g,-2.15,.15,z))}lampadaire(-20);lampadaire(8);
// arrêt
export const arret=new T.Group();const at=textTex(512,640,(x,W,H)=>{x.fillStyle='#d8433b';x.fillRect(0,0,W,H);x.fillStyle='#fff6df';x.font='800 270px Poppins';x.textAlign='center';x.fillText('14',W/2,290);x.font='700 88px Poppins';x.fillText('ARRÊT',W/2,420);x.fillText('LILAS',W/2,530)});
arret.add(put(cyl(.05,2.5,'#40464f',4),0,1.25,0),put(box(.66,.82,.09,'#d8433b',5,.05),0,2.35,0),put(panel(.6,.75,at),0,2.35,.05));const at2=panel(.6,.75,at);arret.add(put(at2,0,2.35,-.05,0,Math.PI,0));
const ht=textTex(640,860,(x,W,H)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,W,H);x.fillStyle='#d8433b';x.fillRect(0,0,W,180);x.fillStyle='#fff6df';x.font='800 104px Poppins';x.textAlign='center';x.fillText('BUS 14',W/2,128);x.fillStyle='#2b2230';x.font='800 190px Poppins';x.fillText('7 h 52',W/2,410);x.fillText('8 h 52',W/2,660);x.fillStyle='#8a7f78';x.font='600 58px Poppins';x.fillText('Prochain bus',W/2,500);x.fillText('Lignes Lilas – Centre',W/2,800)});
export const horaire=grp(box(.58,.78,.07,'#40464f',4,.04),put(panel(.52,.7,ht),0,0,.04));put(horaire,0,1.38,.06);arret.add(horaire);put(arret,-2.35,.15,2.75);scene.add(arret);
export const banc=grp(put(box(.5,.09,1.7,'#a8693f',4,.03),0,.45,0),put(box(.09,.45,1.7,'#a8693f',4,.03),-.24,.75,0),...[-.65,.65].map(z=>put(box(.4,.42,.09,'#40464f',3,.02),0,.22,z)));scene.add(put(banc,-3.7,.15,3.2));
// ---------- bus ----------
const RED='#d9483b',CREAM='#fbe8c4',FL=.42;
export const bus=new T.Group();scene.add(bus);const shell=[];const add=(m,...p)=>{bus.add(put(m,...p));shell.push(m);return m};
add(box(2.8,.16,8.1,'#5a4a4a',5,.04),0,.34,-1.5);
add(box(.12,1.0,6.3,RED,6,.04),-1.4,.8,-2.35);add(box(.12,1.0,.42,RED,6,.04),-1.4,.8,2.33);add(box(.12,1.0,8.0,RED,6,.04),1.4,.8,-1.5);
add(box(.14,.1,6.3,CREAM,3,.02),-1.41,1.3,-2.35);add(box(.14,.1,8,CREAM,3,.02),1.41,1.3,-1.5);
for(const z of[-5.45,-4.1,-2.75,-1.4,-.05,.84,2.42])add(box(.13,1.2,.13,CREAM,4,.03),-1.4,1.9,z);for(const z of[-5.45,-4.1,-2.75,-1.4,-.05,1.2,2.42])add(box(.13,1.2,.13,CREAM,4,.03),1.4,1.9,z);
const roof=add(box(2.94,.2,8.2,CREAM,6,.09),0,2.58,-1.5);add(box(2.9,.13,8.12,RED,5,.04),0,2.44,-1.5);{const pl=mesh(new T.PlaneGeometry(2.7,7.9),flat('#f3d9b0'),0);pl.castShadow=false;bus.add(put(pl,0,2.37,-1.5,Math.PI/2))}
add(box(2.8,1.0,.12,RED,6,.04),0,.8,-5.5);add(box(2.8,.1,.14,CREAM,3,.02),0,1.3,-5.5);
export const avant=new T.Group();avant.add(put(box(2.84,.86,.16,RED,6,.05),0,.72,2.52),put(box(2.86,.1,.18,CREAM,3,.02),0,1.17,2.53),put(box(2.6,.14,.2,'#4a4650',4,.05),0,.34,2.6));export const phares=[];for(const s of[-1,1]){const f=mesh(new T.SphereGeometry(.17,20,14),new T.MeshBasicMaterial({color:'#fff0b0'}),5);f.scale.z=.45;phares.push(f);avant.add(put(f,s*1.02,.74,2.62));avant.add(put(box(.1,1.2,.12,CREAM,4,.03),s*1.36,1.85,2.5))}
avant.add(put(box(1,.2,.08,'#4a4650',3,.03),0,.72,2.61));bus.add(avant);
const gt=textTex(900,150,(x,W,H)=>{x.fillStyle='#241d2b';x.fillRect(0,0,W,H);x.fillStyle='#ffc94a';x.font='800 106px Poppins';x.textAlign='center';x.fillText('14  CENTRE',W/2,114)});add(box(1.9,.36,.14,'#241d2b',5,.04),0,2.62,2.56);bus.add(put(panel(1.8,.3,gt,false),0,2.62,2.636));
export const roues=[];for(const[x,z]of[[-1.42,1.75-3.4],[1.42,1.5],[-1.42,-4.1],[1.42,-4.1]]){const w=grp(cyl(.42,.26,'#2b2529',5,.2),put(cyl(.21,.28,'#e9ddc6',4,.2),0,0,0),...[0,1,2].map(i=>put(box(.05,.3,.1,'#8f8478',0,.01),0,0,0,0,i*2.09,0)));w.rotation.z=Math.PI/2;const h=new T.Group();h.add(w);put(h,x,.42,z);bus.add(h);roues.push(h)}
export const porte=new T.Group();for(const s of[0,1]){const d=grp(box(.07,1.95,.56,RED,4,.03));const gl=mesh(new T.PlaneGeometry(.38,1.15),flat('#bfe0e2'),0);d.add(put(gl,-.04,.3,0,0,-Math.PI/2,0));d.userData.z=1.13+s*.6;porte.add(put(d,-1.4,1.4,d.userData.z))}bus.add(porte);
export const setPorte=o=>porte.children.forEach((d,i)=>{d.position.z=d.userData.z+(i?1:-1)*.5*o;d.position.x=-1.4-.07*o;d.scale.z=lerp(1,.35,o)});
add(box(.5,.1,1.15,'#8a7f78',3,.02),-1.32,.24,1.45);
// intérieur
const sol2=box(2.68,.04,7.9,'#8f9aa3',0,.01);bus.add(put(sol2,0,FL-.01,-1.5));
function siege(x,z,c='#3f6f9a'){bus.add(put(box(.78,.12,.6,c,4,.05),x,FL+.42,z),put(box(.78,.78,.13,c,4,.05),x,FL+.82,z-.34,-.08),put(box(.6,.36,.4,'#5a5560',0,.03),x,FL+.18,z))}
export const PL={colette:[-.62,-.35],cravate:[.62,-1.15],costaud:[-.6,-2.55],ado:[.62,-2.85]};for(const k in PL)siege(...PL[k]);siege(-.62,-4,'#3f6f9a');siege(.62,-4.2);export const siegeC=new T.Group();{const n=bus.children.length;siege(.6,1.15,'#6a3f3a');const l=bus.children.slice(n);l.forEach(m=>siegeC.add(m));bus.add(siegeC)}
for(const[x,z]of[[0,-4.9]])bus.add(put(cyl(.028,2,'#ffc94a',3),x,FL+1,z));
bus.add(put(box(2.6,.28,.4,'#4a4650',4,.06),0,1.06,2.24));
export const volant=new T.Group();volant.add(mesh(new T.TorusGeometry(.27,.032,12,36),toon('#2b2529'),4),ball(.07,'#4a4650',3),put(box(.5,.05,.03,'#4a4650',2,.01),0,0,0));put(volant,.6,FL+.98,1.98,-.75,0,0);bus.add(volant,put(cyl(.035,.5,'#4a4650',3),.6,1.2,2.1,.8));
export const levier=new T.Group();levier.add(put(cyl(.022,.5,'#cfc7bd',3),0,.25,0),put(ball(.062,'#d9483b',4),0,.53,0));put(levier,.1,.95,1.75);bus.add(levier);export const socle=put(box(.26,.55,.36,'#4a4650',4,.05),.1,.7,1.75);bus.add(socle);
export const plateau=new T.Group();plateau.add(box(.42,.06,.34,'#c9a26a',4,.03),put(box(.34,.02,.26,'#8a6a42',0,.01),0,.03,0));put(plateau,-.28,1.27,2.1);bus.add(plateau);
export const pieces=[0,1,2,3,4,5,6].map(i=>{const c=cyl(.034,.013,'#d98a4e',3,.2);plateau.add(c);return c});
const cl=textTex(300,130,(x,W,H)=>{x.fillStyle='#1b2420';x.fillRect(0,0,W,H);x.fillStyle='#8dffb0';x.font='800 96px Poppins';x.textAlign='center';x.fillText('7:52',W/2,100)});export const horloge=grp(box(.46,.22,.1,'#241d2b',4,.03),put(panel(.42,.18,cl,false),0,0,.054));put(horloge,-.35,2.28,2.35,0,Math.PI,0);bus.add(horloge);
export const retro=grp(box(.5,.2,.05,'#241d2b',4,.05),put(mesh(new T.PlaneGeometry(.43,.13),flat('#bfe0ea'),0),0,0,-.03,0,Math.PI,0));put(retro,.35,2.2,2.3,0,0,0);bus.add(retro);
bus.traverse(m=>{if(m.isMesh)m.userData.c=m.castShadow});
export const ombreBus=on=>{shell.forEach(m=>m.castShadow=on&&m.userData.c!==false)};
// ---------- personnages ----------
const S='#f6c9a4';
export const P={
 georges:person({s:1.05,ph:1,fat:1.12,skin:'#f2bf98',hair:'#d9d5d0',style:'couronne',mous:'#e9e5e0',brow:'#cfcac4',top:'#34508a',shirt:'#fff8ea',tie:'#d9483b',pants:'#2b3350',shoes:'#33241f',casq:'#34508a',buttons:null}),
 jeune:person({s:1.05,ph:2.3,fat:.9,skin:S,hair:'#c8652f',style:'court',top:'#34508a',shirt:'#fff8ea',tie:'#1c2540',pants:'#2b3350',shoes:'#1e1a1a',casq:'#34508a',casqTilt:.02,eye:'#2b4a3a'}),
 colette:person({s:.98,ph:.6,fat:1.1,skin:'#f4c8aa',hair:'#e6e1ea',style:'chignon',brow:'#b9b2c0',lunettes:'#a03a6a',top:'#8c4f9a',coat:1,buttons:'#ffd36b',pants:'#6a4a5a',shoes:'#5a2f4a'}),
 cravate:person({s:1.06,ph:3.1,fat:.92,skin:'#e8b48c',hair:'#2a2226',style:'plaque',top:'#59606e',shirt:'#ffffff',tie:'#d9483b',pants:'#444a57',shoes:'#1e1a1a'}),
 costaud:person({s:1.16,ph:1.9,fat:1.42,skin:'#c98a62',hair:'#3a2620',beard:1,top:'#e8a531',pants:'#3f5877',shoes:'#6a4028'}),
 ado:person({s:1,ph:2.7,fat:.88,skin:'#8d5a3c',hair:'#2a1a18',style:'long',top:'#3f9a86',pants:'#37405c',shoes:'#f2f2f2',cheek:'#c0604a'}),
 ines:person({s:.74,ph:.2,fat:1,skin:'#b9764c',hair:'#33201b',style:'couettes',top:'#ffc83d',coat:1,buttons:'#fff3d0',pants:'#3f6fae',shoes:'#fdfaf2',cheek:'#e0604a'}),
 frere:person({s:.52,ph:1.4,fat:1.12,skin:'#b9764c',hair:'#33201b',style:'court',bonnet:'#4fae78',top:'#e8604a',coat:1,pants:'#4a5a8a',shoes:'#6a4028',cheek:'#e0604a'}),
 maman:person({s:1,ph:2,fat:1,skin:'#ad6c45',hair:'#33201b',style:'long',top:'#5b9ec4',coat:1,buttons:'#fff',pants:'#e9edf2',shoes:'#ffffff',cheek:'#d0604a'})};
for(const k in P)scene.add(P[k].g);
// Inès : sac, lacets
{const g=P.ines,sac=new T.Group();sac.add(put(box(.42,.46,.22,'#2fa39a',5,.08),0,.22,-.3),put(box(.3,.2,.08,'#24857e',4,.04),0,.12,-.43),put(box(.4,.05,.24,'#24857e',4,.02),0,.56,-.46,1.0,0,0));g.feuilles=[-.09,.02,.12].map((x,i)=>{const f=mesh(new T.BoxGeometry(.18,.24,.012),toon(['#fffdf4','#ffe9a8','#dff0ff'][i]),3);sac.add(put(f,x,.5,-.3+i*.03,0,0,(i-1)*.2));return f});for(const s of[-1,1]){const st=new Limb('#24857e',.03,.03,3);st.set(V(s*.13,.43,-.2),V(s*.2,.52,.16),V(s*.18,.1,.2));sac.add(st.m)}g.body.add(sac);g.sac=sac;
 g.lac=g.legs.map(l=>{const lo=new T.Group(),no=new T.Group();const L=[new Limb('#ff5a5a',.014,.012,2),new Limb('#ff5a5a',.014,.012,2)];L.forEach(q=>lo.add(q.m));const by=.077,bz=.02;for(const s of[-1,1]){const b=mesh(new T.TorusGeometry(.036,.011,8,18),toon('#ff5a5a'),2);b.scale.set(1.25,.8,1);no.add(put(b,s*.043,by,bz,-Math.PI/2+.35,0,s*.35));const c=cap(.009,.055,'#ff5a5a',2);no.add(put(c,s*.03,by-.004,bz+.05,Math.PI/2-.3,0,s*.6))}no.add(put(ball(.018,'#ff5a5a',2),0,by+.004,bz));const cr=new T.Group();for(let i=0;i<3;i++)cr.add(put(cap(.008,.07,'#ff5a5a',0),0,.071-i*.012,.05+i*.026,0,0,Math.PI/2));const w=new T.Group();w.add(lo,no,cr);g.g.add(w);return{w,lo,no,L,l}});
 const a0=g.apply;g.noue=false;g.apply=tt=>{a0(tt);g.lac.forEach((q,i)=>{const f=g.p.feet[i];put(q.w,f.x,f.y,f.z+.045,g.p.fr[i],q.l.s*.12,0);q.lo.visible=!g.noue;q.no.visible=g.noue;const k=Math.sin(tt*13+i*2),r=g.p.run||0;q.L.forEach((l,j)=>{const s=j?1:-1;l.set(V(s*.01,.075,.02),V(s*.1,.1+r*.05,.03+k*.03*r),V(s*(.17+.02*k*r),-.045+r*.1*(1+k*s)*.6,.06-.06*r))})});g.feuilles.forEach((q,i)=>{q.position.y=.5+Math.abs(Math.sin(tt*11+i))*.05*(g.p.run||0);q.rotation.z=(i-1)*.2+Math.sin(tt*12+i*2)*.12*(g.p.run||0)})}}
// accessoires
export const X={};
{const tk=textTex(256,140,(x,W,H)=>{x.fillStyle='#ffe9a8';x.fillRect(0,0,W,H);x.strokeStyle='#d8433b';x.lineWidth=10;x.strokeRect(10,10,W-20,H-20);x.fillStyle='#d8433b';x.font='800 64px Poppins';x.textAlign='center';x.fillText('TICKET',W/2,92)});X.ticket=grp(box(.2,.11,.012,'#ffe9a8',4,.004),put(panel(.19,.1,tk,false),0,0,.0075),put(panel(.19,.1,tk,false),0,0,-.0075,0,Math.PI,0));P.colette.g.add(X.ticket);
 X.montre=grp(mesh(new T.TorusGeometry(.068,.016,8,20),toon('#6a2f4a'),3),put(cyl(.05,.022,'#ffd36b',3,.2),0,.072,0),put(cyl(.038,.026,'#fffdf4',0,.2),0,.074,0),put(box(.005,.004,.028,'#222',0,.001),0,.09,-.012),put(box(.02,.004,.005,'#222',0,.001),.009,.09,0));P.colette.g.add(X.montre);
 X.sacM=grp(box(.34,.24,.14,'#c0526a',4,.05),put(mesh(new T.TorusGeometry(.1,.014,8,20,Math.PI),toon('#7a2f42'),3),0,.12,0));P.colette.g.add(X.sacM);
 X.bourse=grp(ball(.09,'#8a5a3a',4),put(mesh(new T.TorusGeometry(.055,.014,8,18),toon('#ffd36b'),3),0,.075,0,Math.PI/2));P.cravate.g.add(X.bourse);
 X.canne=grp(put(cyl(.022,.82,'#8a5a3a',4),0,-.41,0),put(mesh(new T.TorusGeometry(.06,.022,8,18,Math.PI),toon('#8a5a3a'),4),0,0,.06,0,Math.PI/2,0));P.georges.g.add(X.canne);
 X.balai=grp(put(cyl(.02,1.3,'#c99a5a',4),0,0,0),put(box(.34,.2,.09,'#e8c25a',4,.03),0,-.72,0));P.maman.g.add(X.balai);
 X.casquette=null}
// oignon
export const oignon=(()=>{const g=new T.Group();const b=lathe([[.001,-.5],[.3,-.47],[.56,-.2],[.58,.08],[.4,.36],[.17,.52],[.09,.68],[.001,.72]],'#f0a03c');g.add(b);for(let i=0;i<7;i++){const a=(i-3)*.42;const l=new Limb('#d97f2a',.006,.006,0);l.set(V(Math.sin(a)*.18,.5,Math.cos(a)*.18),V(Math.sin(a)*.74,.1,Math.cos(a)*.74),V(Math.sin(a)*.33,-.45,Math.cos(a)*.33));if(Math.abs(i-3)>1)g.add(l.m)}
 const tige=new T.Group();for(const[x,h,r]of[[-.09,.34,.28],[.09,.36,-.26],[0,.5,0]]){const f=mesh(new T.ConeGeometry(.075,h,14),toon('#6cc04a'),5);tige.add(put(f,x,h/2,0,0,0,r))}tige.position.y=.62;g.add(tige);
 const eyes=[-1,1].map(s=>{const e=new T.Group();const w=ball(.15,'#fff',5);w.material=flat('#fffdf6');w.scale.set(1,1.12,.5);const p=new T.Group();const i=ball(.09,'#222',0);i.material=flat('#24140f');i.scale.set(1,1.1,.32);const h=ball(.03,'#fff',0);h.material=flat('#fff');h.position.set(.03,.04,.026);p.add(i,h);p.position.z=.062;e.add(w,p);const br=cap(.024,.13,'#8a4a1c',2);g.add(put(br,s*.2,.3,.5,-.3,s*.3,Math.PI/2-s*.2));g.add(put(e,s*.19,.06,.51,0,s*.28,0));return{e,p,br,s}});
 for(const s of[-1,1]){const c=ball(.07,'#f0604a',0);c.material=new T.MeshBasicMaterial({color:'#f0604a',transparent:true,opacity:.6});c.scale.z=.25;g.add(put(c,s*.35,-.12,.44,0,s*.6,0))}
 const m=ball(.085,'#5b1717',4);m.material=flat('#5b1717');m.scale.z=.3;g.add(put(m,0,-.2,.55));const lg=ball(.05,'#e8696a',0);lg.material=flat('#e8696a');lg.scale.z=.3;m.add(put(lg,0,-.035,.05));
 const sr=new T.Mesh(new T.TorusGeometry(.1,.014,8,20,2.1),flat('#3a1512'));sr.rotation.z=-Math.PI/2-1.05;g.add(sr);put(sr,0,-.13,.575,0,0,-Math.PI/2-1.05);
 const arms=[-1,1].map(s=>{const l=new Limb('#f0a03c',.055,.05,5),h=ball(.09,'#f0a03c');g.add(l.m,h);return{l,h,s}});const ft=[-1,1].map(s=>{const f=ball(.13,'#c9702a');f.scale.set(1,.55,1.3);g.add(put(f,s*.2,-.52,.12));return f});
 const larmes=[-1,1].map(s=>{const l=mesh(new T.SphereGeometry(.045,14,10),flat('#8fd6ff'),3);l.scale.set(.8,1.2,.6);g.add(l);return{l,s}});
 // casquette de chauffeur
 const c=new T.Group();const d=lathe([[.001,.2],[.24,.185],[.31,.1],[.29,-.02],[.27,-.03]],'#34508a');d.material=toon('#34508a',{side:2});const bd=mesh(new T.TorusGeometry(.285,.028,8,30),toon('#1c2540'),4);bd.rotation.x=Math.PI/2;const vs=ball(.17,'#151a2c');vs.scale.set(1.15,.12,.75);c.add(d,bd,put(vs,0,-.03,.29,.28,0,0),put(ball(.04,'#f6c945',4),0,.05,.3));g.add(put(c,.15,.6,.05,-.05,0,-.22));tige.position.set(-.06,.6,-.02);
 scene.add(g);return{g,eyes,m,sr,arms,larmes,tige}})();
