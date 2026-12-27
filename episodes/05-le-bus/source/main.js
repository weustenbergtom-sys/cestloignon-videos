import {T,V,clamp,lerp,ss} from './lib.js';
import {scene,setMood,env,bus,porte,setPorte,ombreBus,volant,levier,plateau,pieces,horloge,retro,horaire,arret,PL,P,X,oignon,roues,phares,lampe,avant,siegeC,banc,socle} from './monde.js';
import D from './data.json';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.setClearColor(0,0);
const cv=document.getElementById('c'),x=cv.getContext('2d');const cam=new T.PerspectiveCamera(40,W/H,.05,90);
let shake=0;
const C=(a,b,u=0,a2=a,b2=b,f=40,f2=f)=>{const e=u;cam.position.set(...a.map((v,i)=>lerp(v,a2[i],e)));cam.up.set(0,1,0);cam.lookAt(...b.map((v,i)=>lerp(v,b2[i],e)));cam.fov=lerp(f,f2,e);cam.updateProjectionMatrix()};
const FL=.42,p=k=>P[k].p,show=k=>{p(k).vis=true;return p(k)};
function sit(k,by=0){P[k].sit();const q=show(k);const s=PL[k]||[.6,1.12];q.x=s[0];q.z=s[1];q.y=FL+by;return q}
function driver(k,by=0){const q=sit(k,by);q.x=.6;q.z=1.12;q.hands=[V(-.2,.95,.6),V(.2,.95,.6)];q.elbow=[V(-.42,.62,.2),V(.42,.62,.2)];return q}
const ros=(m='flat')=>{for(const k of['colette','cravate','costaud','ado']){const q=sit(k);q.mouth=m}};
function stand(k,X0,z,ry,y=.15){const q=show(k);q.x=X0;q.z=z;q.ry=ry;q.y=y;return q}
function slap(q,d,t0){const a=ss(t0-.3,t0-.1,d)*(1-ss(t0-.06,t0,d));const s=ss(t0-.3,t0-.1,d)*(1-ss(t0+.12,t0+.35,d));q.hands[0]=V(-.2,.95+.42*a,.6-.12*a);q.elbow[0]=V(-.46,.66+.25*a,.15);const k=d>t0?Math.exp(-(d-t0)*7)*Math.cos((d-t0)*45):0;shake=k*.035;q.hx+=k*.06;volant.rotation.z=k*.12;return s}
const runner=(t,z0,v,X0=-2.9,k=1)=>{const q=show('ines');q.x=X0;q.y=.15;q.z=z0;P.ines.run(t*13.5,k);q.mouth='open';q.amp=0;q.brow=[.7,-.4];return q};
const tie=()=>{P.ines.noue=true};
const S=[
// 0 accroche : Georges tape sur le volant
(t,u,d)=>{ros();setPorte(1);const q=driver('georges');q.brow=[0,.6];q.mouth='flat';slap(q,d,.42);if(d>1.1){q.look=[.0,.1]}if(d>.42&&d<1.0){q.mouth='open';q.blink=.35}for(const k of['colette','cravate','costaud'])p(k).brow=[0,.5];phares.forEach(f=>f.material.color.set(d>.42&&(d*9|0)%2&&d<1.1?'#6a6048':'#fff0b0'));C([.35,1.75,5.1],[.35,1.55,1],u,[.45,1.75,4.5],[.45,1.58,1],38)},
// 1 deux minutes : bus de trois quarts
(t,u,d)=>{ros();setPorte(1);const q=driver('georges');q.brow=[.4,0];ombreBus(true);shake=Math.sin(t*40)*.008;C([-5.0,1.9,9.2],[-.3,1.55,0],u,[-4.6,1.8,8.4],[-.3,1.55,0],42)},
// 2 même arrêt
(t,u,d)=>{ros();setPorte(1);driver('georges');ombreBus(true);C([-3.5,1.5,7.2],[-1.9,1.85,1.5],u,[-3.3,1.8,6.5],[-2,1.95,1.5],42)},
// 3 Georges tapait
(t,u,d)=>{ros();const q=driver('georges');q.brow=[-.1,.5];q.mouth='flat';slap(q,d,1.35);if(d>1.35)q.mouth='frown';C([-.35,1.75,3.6],[.55,1.62,1.1],u,[-.2,1.75,3.4],[.55,1.64,1.1],40)},
// 4 « ce vieux moteur » + regard au rétro
(t,u,d)=>{ros();const q=driver('georges');q.brow=[.7,-.5];q.hx=-.05;if(d>1.55){q.look=[-.9,.75];q.hy=-.12;q.mouth='smile';q.brow=[1,-.3]}else q.hz=.09;C([.35,1.8,3.1],[.6,1.72,1.1],u,[.4,1.8,2.85],[.6,1.74,1.1],38)},
// 5 ça râlait
(t,u,d)=>{ros('frown');for(const[k,i]of[['colette',0],['cravate',1],['costaud',2],['ado',3]]){const q=p(k);q.brow=[-.2,.9];q.hz=Math.sin(t*3.2+i*1.7)*.09;q.hy=Math.sin(t*2.3+i)*.2;q.mouth=Math.sin(t*9+i*2)>0?'open':'frown'}p('costaud').hands=[V(.12,.72,.33),V(-.12,.66,.33)];C([-.06,2.22,3.75],[-.05,1.38,-1.2],u,[0,2.2,3.5],[0,1.38,-1.2],44)},
// 6 Colette, montre
(t,u,d)=>{ros('frown');const q=p('colette');q.hands[1]=V(.04,.8,.44);q.elbow[1]=V(.42,.62,.2);q.hands[0]=V(.0,.62,.36);q.look=[.1,-.9];q.hx=.17;q.brow=[.1,.7];X.montre.visible=true;q.hz=Math.sin(d*6)*.03;C([-.35,1.8,2.1],[-.6,1.4,-.35],u,[-.4,1.8,1.9],[-.6,1.36,-.35],42)},
// 7 cravate soupire
(t,u,d)=>{ros('flat');const q=p('cravate');const a=ss(.9,1.5,d)*(1-ss(1.55,2.3,d));q.bob=a*.05;q.lean=-a*.1;q.hx=-.18*a+.14*ss(1.6,2.3,d);q.mouth=d>1.5&&d<2.4?'o':'frown';q.look=[.2,ss(.8,1.4,d)];q.blink=d>1.7?.55:0;q.brow=[.2,-.5];C([.3,1.8,1.35],[.62,1.58,-1.15],u,[.35,1.8,1.15],[.62,1.58,-1.15],42)},
// 8 Inès arrive en courant
(t,u,d,L)=>{ombreBus(true);ros();setPorte(1);driver('georges');const z=lerp(-19,-3.4,u);const q=runner(t,z);q.hx=-.12;if(u<.46)C([-3.5,1.15,z+4.4],[-2.9,.85,z],0,undefined,undefined,42);else C([-3.7,1.55,z-3.0],[-2.0,1.15,z+4.5],0,undefined,undefined,46)},
// 9 Inès neuf ans, gros plan
(t,u,d)=>{const z=lerp(-8,-3,u);const q=runner(t,z);q.hx=-.14;q.look=[.1,.2];C([-2.6,1.12,z+2.05],[-2.88,.98,z],0,undefined,undefined,38)},
// 10 cartable, lacets
(t,u,d)=>{const z=lerp(-9,-2,u);runner(t,z);if(d<1.15)C([-3.7,1.45,z-2.1],[-2.9,.75,z],0,undefined,undefined,40);else C([-3.5,.55,z+1.9],[-2.9,.22,z],0,undefined,undefined,34)},
// 11 « Ouf ! »
(t,u,d)=>{setPorte(1);const q=stand('ines',-1.18,1.45,1.35,.32);q.brow=[1,-.4];q.bob=Math.abs(Math.sin(d*7))*.02;q.mouth='grin';q.hands=d>1.9?[V(-.42,.95+.05*Math.sin(d*14),.16),V(.42,.95+.05*Math.sin(d*14),.16)]:[V(-.36,.42,.1),V(.2,.62,.27)];q.hx=-.18;q.look=[.25,.4];const g=driver('georges');g.hy=-.5;C([.35,1.5,1.85],[-1.18,1.0,1.42],u,[.2,1.48,1.8],[-1.18,1.04,1.42],42)},
// 12 petit frère
(t,u,d)=>{const f=stand('frere',-3.2,-17.0,.75),q=stand('ines',-3.05,-16.2,2.35);const w=Math.sin(d*11)*.1;if(d<1.5){q.lean=.28;q.hands=[V(-.12,.62,.62),V(.2,.62,.6)];q.hx=.1;f.hands=[V(-.34,.8,.35),V(.34,.8,.35)]}else{q.ry=lerp(2.35,1.0,ss(1.5,2,d));f.ry=1.0;f.hands[1]=V(.42+w,1.15,.12);f.elbow[1]=V(.46,.7,0);q.hands[0]=V(-.42+w,1.0,.12);q.elbow[0]=V(-.46,.62,0)}f.mouth='grin';q.mouth='grin';C([1.9,1.5,-16.7],[-3.2,1.3,-16.95],u,[1.5,1.45,-16.7],[-3.2,1.2,-16.9],46)},
// 13 maman au travail à l'aube
(t,u,d)=>{const q=stand('maman',-3.0,-6.6,.25);const s=Math.sin(d*4.6);q.hands=[V(.1+s*.14,.6,.42),V(.28+s*.04,.9,.32)];q.lean=.1;q.roll=s*.04;q.look=[0,-.4];q.mouth=d>1.3?'smile':'flat';if(d>1.2){q.look=[-.6,.3];q.hy=-.25}q.balai=[s,1];lampe.position.set(-2.2,3.1,-6);lampe.intensity=4;C([-1.9,1.55,-2.6],[-3.0,1.2,-6.6],u,[-2.1,1.5,-3],[-3.0,1.2,-6.6],42)},
// 14 horaire
(t,u,d)=>{const q=stand('ines',-2.95,2.25,1.1);q.vis=false;C([-2.25,1.72,5.0],[-2.35,1.42,2.8],u,[-2.3,1.58,4.35],[-2.35,1.3,2.8],42)},
// 15 un lundi
(t,u,d)=>{ros('flat');const q=driver('jeune');q.mouth='flat';q.brow=[.1,.35];for(const k of['colette','cravate','costaud']){p(k).look=[k==='cravate'?-.1:.5,.2];p(k).brow=[.8,0]}const k=ss(1.7,2.1,d);C([.75,1.75,4.7],[.3,1.6,1],ss(0,4.6,d),[.5,1.76,3.6],[.58,1.66,1],38)},
// 16 très à l'heure
(t,u,d)=>{ros('flat');const q=driver('jeune');q.brow=[0,.5];q.mouth='flat';if(d>.85){q.look=[-.9,.7];q.hy=-.35;q.hx=-.1}if(d<.95)C([.55,1.74,3.0],[.6,1.7,1.1],u,[.55,1.74,2.9],[.6,1.68,1.1],36);else C([-.1,1.98,.95],[-.35,2.24,2.35],ss(.95,2.2,d),[-.14,2.0,1.15],[-.35,2.25,2.35],42)},
// 17 personne à l'arrêt
(t,u,d)=>{ombreBus(true);ros();setPorte(1);driver('jeune');C([-4.9,2.0,8.6],[-2.2,1.3,1.5],u,[-4.7,1.9,8.1],[-2.2,1.3,1.5],42)},
// 18 main sur le levier
(t,u,d)=>{ros();const q=driver('jeune');const a=ss(.35,1.0,d);const w=V(.12,1.5,1.72);const l=V((w.x-.6)/1.05,(w.y-FL)/1.05,(w.z-1.12)/1.05);q.hands[0]=V(-.2,.95,.6).lerp(l,a);q.hands[0].y+=Math.sin(a*Math.PI)*.12;q.elbow[0]=V(-.5,.75,.2);q.mouth='flat';q.look=[-.5,-.8];q.hy=-.2;q.brow=[0,.4];levier.rotation.x=ss(1.6,2.3,d)*.2;C([-.55,1.95,3.3],[.3,1.5,1.5],u,[-.35,1.85,2.95],[.25,1.5,1.6],38)},
// 19 Colette se lève
(t,u,d)=>{ros('flat');driver('jeune').vis=false;const a=ss(.45,1.15,d),q=p('colette');q.hip=lerp(.5,.4,a);q.x=lerp(-.62,-.38,a);q.z=lerp(-.35,.12,a);if(a>.5){q.sit=false;q.feet=[V(-.12,.06,.03),V(.12,.06,.03)]}q.bob=a<1?Math.sin(a*Math.PI)*.06:0;q.brow=[.3,.7];q.mouth='flat';if(d>1.3)q.hands[0]=V(-.5,1.15,.3),q.elbow[0]=V(-.52,.7,.1);X.sacM.visible=true;for(const k of['cravate','costaud','ado']){p(k).look=[k==='costaud'?.1:-.5,.2]}C([.1,1.95,3.2],[-.28,1.5,0],u,[.05,1.9,2.9],[-.32,1.52,0],42)},
// 20 « Attendez ! »
(t,u,d)=>{ros('flat');const q=stand('colette',-.38,.12,.15,FL);q.brow=[1,-.6];X.sacM.visible=true;q.hands[0]=V(-.3,.62+.03*Math.sin(d*22),.36);q.hands[1]=V(.2,.84+.02*Math.sin(d*9),.34);q.elbow[1]=V(.44,.6,.1);if(d<.9){q.hands[0]=V(-.5,1.12,.34);q.elbow[0]=V(-.52,.7,.1)}else{q.look=[-.5,-.8];q.hx=.1}X.ticket.visible=d>.95;C([-.1,1.92,2.45],[-.36,1.55,.12],u,[-.12,1.92,2.3],[-.36,1.55,.12],42)},
// 21 dans la main
(t,u,d)=>{ros('flat');const q=stand('colette',-.38,.12,.15,FL);q.hands[1]=V(.16,.86,.42);q.elbow[1]=V(.46,.6,.1);X.sacM.visible=true;X.ticket.visible=true;q.look=[d>.9?.7:-.5,d>.9?-.6:.6];q.mouth=d>.9?'smile':'o';q.brow=[1,-.3];C([.0,1.75,2.3],[-.3,1.38,.3],u,[-.05,1.7,2.0],[-.28,1.3,.3],38)},
// 22 cravate veut payer
(t,u,d)=>{ros('flat');const j=driver('jeune');j.hy=-.55;j.look=[-.7,.2];j.brow=[.9,0];p('cravate').vis=false;const q=stand('cravate',-.42,1.05,.35,FL);q.hands[1]=V(.12,.72,.42);q.hands[0]=V(-.1,.78+.03*Math.sin(d*6),.4);X.bourse.visible=true;q.look=[.4,-.1];q.mouth='grin';q.brow=[.8,0];C([.05,1.9,4.3],[.07,1.6,1.1],u,[.05,1.88,4.1],[.07,1.6,1.1],47)},
// 23 en pièces de un centime
(t,u,d)=>{ros('flat');const j=driver('jeune');j.hy=-.55;j.look=[-.8,-.6];j.brow=[1,0];p('cravate').vis=false;const q=stand('cravate',-.42,1.05,.35,FL);X.bourse.visible=true;q.hands=[V(-.1,.98,.62),V(.16,.72,.42)];q.elbow[0]=V(-.45,.75,.2);q.look=[.1,-.6];q.hx=.1;q.mouth='smile';pc(t);C([-.1,2.05,3.6],[-.2,1.5,1.4],u,[-.12,2.0,3.35],[-.22,1.48,1.4],38)},
// 24 Une. Par. Une.
(t,u,d)=>{p('cravate');const q=stand('cravate',-.4,1.38,.12,FL);const j=driver('jeune');j.vis=false;pl24=true;q.look=[0,-.85];q.hx=.16;q.mouth='smile';q.brow=[.7,0];let k=D.coins.filter(c=>t>c).length;const n=D.coins[Math.min(k,2)];const f=t<D.coins[2]+.3?.06*Math.abs(Math.sin((t-n)*5)):0;q.hands=[V(-.02,.84+f,.62),V(.3,.62,.3)];q.elbow[0]=V(-.42,.72,.3);X.bourse.visible=false;pc(t);C([-.3,2.05,4.0],[-.32,1.5,1.9],u,[-.3,2.0,3.75],[-.32,1.5,1.9],38)},
// 25 grand costaud se lève
(t,u,d)=>{ros('flat');const a=ss(.5,1.1,d),q=p('costaud');q.hip=lerp(.5,.4,a);q.x=lerp(-.6,-.18,a);q.z=lerp(-2.55,-1.95,a);if(a>.5){q.sit=false;q.feet=[V(-.15,.06,.03),V(.15,.06,.03)]}q.brow=[.6,-.2];q.mouth=d>1.5?'open':'flat';if(d>1.4){q.hands=[V(-.3,1.02,.3),V(.3,1.02,.3)];q.elbow=[V(-.5,.65,.1),V(.5,.65,.1)]}p('colette').hy=-.4;p('cravate').look=[-.7,.1];C([.1,2.0,1.7],[-.15,1.6,-2],u,[.05,2.0,1.35],[-.17,1.62,-2],40)},
// 26 « Mon chat ! »
(t,u,d)=>{ros('flat');const q=stand('costaud',-.18,-1.95,0,FL);p('colette').vis=false;q.brow=[1,-.9];const s=Math.sin(d*5);q.hy=s*.45;q.look=[s,-.5];q.hands=[V(-.42,1.05,.3),V(.42,1.05,.3)];q.elbow=[V(-.55,.7,.1),V(.55,.7,.1)];C([0,2.0,.75],[-.17,1.68,-2],u,[0,2.0,.55],[-.17,1.7,-2],40)},
// 27 pas de chat
(t,u,d)=>{ros('flat');const q=stand('costaud',-.18,-1.95,0,FL);p('colette').vis=false;q.mouth=d>.95?'smile':'flat';q.brow=[.2,0];q.look=[d>.6&&d<1.2?.9:0,0];q.hands=[V(-.2,.62,.42),V(.2,.62,.42)];C([-.1,1.95,.5],[-.18,1.76,-2],u,[-.12,1.95,.2],[-.18,1.78,-2],36)},
// 28 n'y comprenait rien
(t,u,d)=>{ros('smile');for(const k of['colette','cravate','costaud'])p(k).look=[0,.9];const q=driver('jeune');q.hz=.2*ss(.2,.7,d);q.brow=[.6,.0];q.mouth='o';q.look=[Math.sin(d*4)*.7,.3];q.hands[1]=V(.3,1.32+.02*Math.sin(d*18),.2);q.elbow[1]=V(.5,.8,.25);C([.3,1.78,3.4],[.55,1.66,1.1],u,[.35,1.78,3.2],[.55,1.68,1.1],38)},
// 29 rétroviseur
(t,u,d)=>{ros();if(d<1.25){const q=driver('jeune');q.look=[-.7,.95];q.hx=-.14;q.brow=[1,-.2];q.mouth='o';C([.4,1.75,2.7],[.58,1.72,1.1],u,[.45,1.75,2.4],[.58,1.72,1.1],38)}else{mir=true;const z=lerp(-15,-9.5,u);const q=runner(t,z,1,-2.6);q.hx=-.14;C([-1.9,1.75,1.5],[-2.55,1.0,-14],ss(1.25,3.4,d),[-1.9,1.75,.5],[-2.6,1.0,-12],22,20)}},
// 30 courait de toutes ses forces
(t,u,d)=>{ombreBus(true);const z=lerp(-15,-6,u);const q=runner(t*1.12,z,1,-3);q.hx=-.16;q.brow=[.6,-.8];q.blink=.12;if(d<1.6)C([.5,1.05,z+1.3],[-3,.82,z+.1],0,undefined,undefined,38);else C([-2.7,.95,z+2.5],[-3,.92,z],0,undefined,undefined,40)},
// 31 tout le bus la regardait (vu de dehors)
(t,u,d)=>{ombreBus(true);setPorte(1);const Z={colette:-.42,cravate:-1.0,ado:-1.78,costaud:-2.4};for(const k in Z){const q=stand(k,k==='cravate'||k==='ado'?-.7:-.98,Z[k],-Math.PI/2-.35,FL);q.hands=[V(-.24,.98,.36),V(.24,.98,.36)];q.look=[.5,-.2];q.mouth='o';q.brow=[1,-.6]}C([-5.1,1.75,-1.2],[-1.2,1.62,-1.35],u,[-4.7,1.75,-1.3],[-1.2,1.62,-1.4],50)},
// 32 retenait son souffle
(t,u,d)=>{ros('flat');for(const[k,i]of[['colette',0],['cravate',1],['costaud',2],['ado',3]]){const q=p(k);q.mouth='o';q.brow=[1.2,-.5];q.look=[-.7,.1];q.hy=-.25;q.bob=.03*ss(0,.8,d)}p('colette').hands=[V(-.1,.82,.34),V(.1,.82,.34)];p('costaud').hands=[V(-.17,1.12,.36),V(.17,1.12,.36)];C([-.06,2.2,3.75],[-.05,1.42,-1.2],u,[-.06,2.15,3.4],[-.05,1.42,-1.2],43)},
// 33 « Ouf ! »
(t,u,d)=>{setPorte(1);const q=stand('ines',-1.18,1.45,1.35,lerp(.16,.32,ss(0,.3,d)));q.brow=[1,-.6];q.bob=Math.abs(Math.sin(d*8))*.025;q.mouth='grin';q.hands=[V(-.2,.55,.3),V(.2,.62,.27)];q.hx=-.18;q.look=[.25,.4];C([.35,1.5,1.85],[-1.18,1.02,1.42],u,[.15,1.46,1.78],[-1.18,1.06,1.42],41)},
// 34 silence
(t,u,d)=>{ros('flat');for(const[k,i]of[['colette',.6],['cravate',-.7],['costaud',.5],['ado',-.6]]){const q=p(k);q.look=[d>1.1?i:0,.1];q.brow=[.9,-.2];q.mouth=d>1.7?'smile':'flat'}const j=driver('jeune');j.look=[-.6,.1];j.hy=-.15;j.mouth='flat';j.brow=[.9,0];C([.2,1.95,4.7],[.15,1.6,.5],u,[.25,1.92,4.45],[.2,1.6,.5],38)},
// 35 le jeune tape sur le volant
(t,u,d,L)=>{ros('smile');const q=driver('jeune');const s0=1.75;if(d<s0+.4)slap(q,d,s0);const e=ss(.5,1.3,d);q.mouth=d>.7?'smile':'flat';q.brow=[.6,-.1];if(d>3.2){q.look=[-.75,-.1];q.hy=-.3}if(d>4.4){q.blink=0;q.mouth='grin'}C([.25,1.8,3.5],[.55,1.66,1.1],u,[.4,1.8,2.8],[.58,1.7,1.1],38)},
// 36 jamais eu de panne : le bus roule
(t,u,d)=>{ombreBus(true);setPorte(0);const z=lerp(-9,4,u);bz=z;ros('smile');driver('jeune');for(const k of['colette','cravate','costaud','ado','jeune'])p(k).z+=z;p('jeune').mouth='smile';roues.forEach(r=>r.children[0].rotation.x=z/.42);shake=Math.sin(t*17)*.006;C([-4.6,1.5,10.5],[-.3,1.5,z+1],0,undefined,undefined,42)},
// 37 tout le monde le savait
(t,u,d)=>{ros('smile');for(const[k,i]of[['colette',0],['cravate',.18],['costaud',.36],['ado',.5]]){const q=p(k);q.mouth='grin';q.brow=[.7,0];q.look=[(k==='cravate'||k==='ado')?-.7:.7,0];q.hx=.16*Math.sin(clamp((d-i)/.7)*Math.PI*2)}C([-.06,2.2,4.1],[-.05,1.42,-1.2],u,[-.06,2.15,3.7],[-.05,1.42,-1.2],43)},
// 38 sauf Inès
(t,u,d)=>{ros('smile');const c=p('colette');c.vis=false;P.ines.sit();const q=show('ines');q.x=-.62;q.z=-.3;q.y=FL+.12;q.feet=[V(-.12,-.02+.08*Math.sin(t*6),.5),V(.12,-.02-.08*Math.sin(t*6),.5)];q.mouth='grin';q.brow=[.9,0];q.look=[-.8,.4];q.hy=-.35;q.hz=Math.sin(t*4)*.07;p('cravate').look=[-.8,0];p('costaud').look=[.2,-.4];p('costaud').mouth='grin';C([.1,1.6,1.9],[-.52,1.35,-.4],u,[.05,1.58,1.7],[-.54,1.35,-.4],42)},
// 39 les mois
(t,u,d)=>{ombreBus(true);const z=lerp(-14,-2,u);bz=z;ros('smile');driver('jeune');for(const k of['colette','cravate','costaud','ado','jeune'])p(k).z+=z;roues.forEach(r=>r.children[0].rotation.x=z/.42);feuilles=1;C([-4.4,2.4,8],[-2.1,1.8,-4],u,[-4.4,2.6,8.4],[-2.1,1.85,-4],44)},
// 40 retraite
(t,u,d)=>{const q=stand('georges',-3.45,3.2,1.15);P.georges.sit();q.sit=true;q.y=.15;q.hip=.5;P.georges.cap.visible=false;q.mouth='smile';q.look=[.2,.3];q.hands=[V(-.06,.66,.44),V(.06,.7,.44)];q.brow=[.3,-.3];can=[0,.68,.46];feuilles=1;C([-1.2,1.6,5.8],[-3.3,1.15,3.2],u,[-1.4,1.55,5.5],[-3.3,1.2,3.2],40)},
// 41 pluie
(t,u,d)=>{const z=lerp(-15.5,-14.1,u);geo(t,z);C([-1.95,1.5,z+4.6],[-3.0,1.15,z],0,undefined,undefined,40)},
// 42 trop lentement
(t,u,d)=>{const z=lerp(-13.8,-12.9,clamp(d/3));const q=geo(t,z,clamp(1-(d-2.3)/.8));q.mouth='frown';q.brow=[.4,-1];q.look=[0,d>2.6?-.8:.1];q.hx=d>2.6?.16*ss(2.6,3.1,d):0;C([-2.6,1.62,z+2.5],[-3,1.45,z],0,undefined,undefined,38)},
// 43 au bout de la rue, le bus
(t,u,d)=>{ombreBus(true);ros('smile');driver('jeune');setPorte(1);nuitBus();const q=geo(t,-10.6+u*.5,1,-3.12);C([-2.9,2.0,-14.4],[-1.95,1.05,-2],u,[-2.75,1.95,-13.6],[-1.75,1.15,-2],38,34)},
// 44 portes ouvertes
(t,u,d)=>{ombreBus(true);ros('smile');const j=driver('jeune');j.hy=-.6;setPorte(1);nuitBus();tie();lac(d+3);C([-5.1,1.7,5.0],[-1.8,1.0,1.1],u,[-5.0,1.65,4.7],[-1.8,.98,1.2],43)},
// 45 Inès refaisait ses lacets
(t,u,d)=>{ombreBus(true);ros('smile');const j=driver('jeune');j.hy=-.6;j.mouth='smile';setPorte(1);nuitBus();const q=lac(d);C([-5.0,1.3,4.4],[-2.1,.9,1.3],u,[-4.8,1.25,3.9],[-2.2,.8,1.4],42)},
// 46 très lentement
(t,u,d)=>{ombreBus(true);setPorte(1);nuitBus();const q=lac(d*.5);q.look=[d>.6?-.9:0,d>.6?.5:-.6];C([-4.9,1.2,2.9],[-2.45,.52,1.5],u,[-4.6,1.15,2.8],[-2.45,.52,1.5],34)},
// 47 « Désolée... »
(t,u,d)=>{ombreBus(true);setPorte(1);nuitBus();const q=lac(d*.4);q.ry=-1.75;q.hx=-.3;q.look=[0,.5];q.mouth='grin';q.brow=[.9,-.5];q.hands=[V(-.12,.36,.4),V(.12,.36,.4)];const g=geo(t,1.0,0,-3.75);g.ry=1.35;g.vis=d<0;C([-4.7,1.55,1.75],[-2.4,.62,1.5],u,[-4.4,1.5,1.7],[-2.4,.64,1.5],36)},
// 48 parfaitement noués
(t,u,d)=>{ombreBus(true);setPorte(1);nuitBus();const q=stand('ines',-2.3,1.5,-1.9);tie();q.hands=[V(-.3,.45,.1),V(.3,.45,.1)];q.feet=[V(-.14,.06,.3),V(.14,.06,.27)];C([-3.75,.85,1.2],[-2.55,.2,1.44],ss(0,2.6,d),[-3.4,.72,1.27],[-2.55,.17,1.44],32)},
// 49 Georges comprend
(t,u,d)=>{const g=geo(t,1.6,0,-3.7);g.ry=1.35;P.georges.p.look=[.1,d<1.2?-.7:.1];g.brow=[.9,-.9];g.mouth=d>1.1?'smile':'o';larme=ss(1.3,2.6,d);C([-1.35,1.6,2.35],[-3.7,1.38,1.62],u,[-1.6,1.6,2.25],[-3.7,1.4,1.62],38)},
// 50 quelqu'un qui nous attend
(t,u,d)=>{ombreBus(true);setPorte(1);nuitBus();const Z={colette:-.42,cravate:-1.0,ado:-1.85,costaud:-2.5};for(const k in Z){const q=stand(k,k==='cravate'||k==='ado'?-.72:-.98,Z[k],-Math.PI/2+.45,FL);q.mouth='grin';q.brow=[.7,-.2];const w=Math.sin(t*9+Z[k])*.1;q.hands[0]=V(-.34+w,1.14,.3);q.elbow[0]=V(-.45,.7,.1)}const j=driver('jeune');j.hy=-.7;j.mouth='grin';const g=stand('georges',-3.15,1.0,.25);P.georges.cap.visible=false;g.mouth='smile';g.brow=[.6,-.4];g.look=[.35,-.6];g.hx=.06;g.hy=.25;can=[-.4,.62,.18];g.hands[0]=V(-.4,.64,.18);const q=stand('ines',-2.45,1.1,-.35);tie();q.mouth='grin';q.brow=[.9,-.2];q.hx=-.2;q.hy=-.3;q.look=[-.4,.5];g.hands[1]=V(.36,.56,.16);q.hands[0]=V(-.31,.66,.1);q.elbow[0]=V(-.36,.55,0);C([-4.3,1.7,5.6],[-2.6,1.3,.5],ss(0,4.8,d),[-4.7,2.1,7.2],[-2.3,1.45,.3],42)},
// 51 oignon
(t,u,d)=>{const o=oignon;o.g.visible=true;const a=D.env[Math.floor(t*24)]||0;const talk=a>.1;const e=ss(0,.45,d);o.g.position.set(.6,1.83+(-1.2)*(1-e)+Math.abs(Math.sin(t*6))*.03*(talk?1:.3)+(e<1?Math.sin(e*Math.PI)*.2:0),1.35);o.g.scale.setScalar(.5);o.g.rotation.set(0,Math.sin(t*1.7)*.1,Math.sin(t*3.1)*.05);o.m.visible=talk;o.sr.visible=!talk;o.m.scale.set(1.15-.2*a,.3+.9*a,.3);const bl=(t%2.7)<.14?.08:1;o.eyes.forEach(q=>{q.e.scale.y=bl;q.p.position.x=Math.sin(t*1.1)*.02;q.br.position.y=.3+(talk?.03:0)});const w=t>D.tG+1.5?Math.sin(t*13)*.12:0,up=ss(D.tG+1.2,D.tG+1.6,t);o.arms.forEach(q=>{const s=q.s;const h=s>0?V(lerp(.7,.82,up)+w,lerp(-.22,.5,up),.25):V(-.68,-.2+.04*Math.sin(t*5),.28);q.l.set(V(s*.5,-.05,.1),V(s*.78,-.18,.12),h);q.h.position.copy(h)});o.larmes.forEach(q=>{const k=((t-D.tO)*.55+(q.s>0?.5:0))%1;q.l.visible=t>D.tO+.4;q.l.position.set(q.s*(.24+.03*k),lerp(-.06,-.34,k),.55-.02*k)});ros('smile');setPorte(1);C([.3,1.85,4.4],[.55,1.72,1.2],ss(0,1.5,d),[.4,1.82,3.6],[.58,1.72,1.2],38)}
];
let pl24=false,mir=false,feuilles=0,bz=0,can=null,larme=0,balai=null;
function pc(t){const b=t>D.coins[0]-1.2;pieces.forEach((c,i)=>{const px=[-.1,.05,-.02,.1,0,-.06,.07][i],pz=[.03,-.05,.07,.05,.0,-.06,-.01][i];const T0=[-9,-8,D.coins[0]-.9,D.coins[0]-.35,D.coins[0]+.08,D.coins[1]+.08,D.coins[2]+.08][i];const k=clamp((t-T0+.22)/.22);c.visible=t>T0-.22;c.position.set(px,.045+.013*(i%2)+(1-k*k)*.32,pz);c.rotation.set((1-k)*5,0,(1-k)*3)})}
function geo(t,z,k=1,X0=-3){const q=stand('georges',X0,z,0);P.georges.cap.visible=false;const s=Math.sin(t*3.4);q.lean=.13;q.feet=[V(-.12,.06+Math.max(0,Math.cos(t*3.4))*.05*k,s*.13*k),V(.12,.06+Math.max(0,-Math.cos(t*3.4))*.05*k,-s*.13*k)];q.bob=Math.abs(s)*.012*k;q.roll=s*.03*k;q.hands[1]=V(.38,.64,.24+s*.08*k);q.elbow[1]=V(.42,.6,-.05);can=[.38,.62,.25+s*.08*k];q.brow=[.4,-.8];q.mouth='flat';q.hx=-.06;return q}
function lac(d){const q=stand('ines',-2.3,1.5,-1.35);tie();q.hip=.24;q.lean=.5;q.hx=-.05;q.feet=[V(-.14,.06,.3),V(.14,.06,-.12)];const s=Math.sin(d*2.2);q.hands=[V(-.2-.05*s,.24+.05*Math.abs(s),.42),V(-.02+.05*s,.24+.05*Math.abs(s),.44)];q.elbow=[V(-.4,.4,.22),V(.3,.4,.25)];q.look=[-.2,-.7];q.mouth='smile';q.kneel=true;return q}
function nuitBus(){lampe.position.set(-.3,2.1,.9);lampe.intensity=9}
const mood=i=>i===13?'aube':i<15?'matin':i<39?'lundi':i<41?'automne':i<51?'pluie':'matin';
let curMood='';
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function sky(w=W,h=H){const g=x.createLinearGradient(0,0,0,h*.62);g.addColorStop(0,env.sky[0]);g.addColorStop(1,env.sky[1]);x.fillStyle=g;x.fillRect(0,0,w,h)}
function draw(){R.render(scene,cam)}
window.renderAt=(t)=>{
 let i=0;while(i+1<D.shots.length&&t>=D.shots[i+1]-1e-4)i++;const a=D.shots[i],b=D.shots[i+1]||D.end,d=t-a,u=clamp(d/(b-a));
 for(const k in P){P[k].reset();P[k].p.vis=false}P.ines.noue=false;P.georges.cap.visible=true;for(const k in X)if(X[k])X[k].visible=false;oignon.g.visible=false;pieces.forEach((c,j)=>c.visible=false);
 mir=false;feuilles=0;bz=0;can=null;larme=0;shake=0;volant.rotation.z=0;levier.rotation.x=0;ombreBus(false);setPorte(0);phares.forEach(f=>f.material.color.set('#fff0b0'));
 const m=mood(i),fz=i===12?-16:i===13?-6:[8,9,10,29,30,41,42,43].includes(i)?-9:0;setMood(m,-1.5,fz);if(i>=5&&i<=38||i<5)sunIn(i);
 banc.visible=i<43;siegeC.visible=levier.visible=socle.visible=volant.visible=plateau.visible=true;horloge.visible=i===16;retro.visible=false;
 S[i](t,u,d,b-a);if(!p('georges').vis&&!p('jeune').vis&&i<43)siegeC.visible=levier.visible=socle.visible=volant.visible=plateau.visible=false;if(i===24||i===23)plateau.visible=true;if(i===11||i===33)levier.visible=false;
 for(const[k,s,e]of D.say)if(t>=s-.05&&t<=e+.1&&p(k).vis)p(k).amp=D.env[Math.floor(t*24)]||0;
 bus.position.set(0,shake,bz);for(const k in P){const q=P[k].p;if(q.vis&&q.y===FL)q.y+=shake;if(k==='ines'&&q.kneel){}P[k].apply(t)}
 // accessoires en main
 const h=(k,j)=>P[k].p.hands[j];
 X.ticket.position.copy(h('colette',1)).add(V(0,.09,.05));X.ticket.rotation.set(-.15,-.1,.12);
 X.montre.position.copy(h('colette',1)).add(V(.075,-.01,-.045));X.montre.rotation.set(.75,0,-.35);
 X.sacM.position.copy(h('colette',0)).add(V(.0,-.16,.06));X.bourse.position.copy(h('cravate',1)).add(V(0,.06,.05));
 if(can&&P.georges.p.vis){X.canne.visible=true;X.canne.position.set(...can);X.canne.rotation.set(P.georges.p.sit?.12:-.06,0,0)}
 if(P.maman.p.vis){X.balai.visible=true;const s=P.maman.p.balai[0];X.balai.position.set(.2+s*.1,.74,.4);X.balai.rotation.set(-.12,0,-.12-s*.16)}
 scene.updateMatrixWorld();draw();
 if(mir){ // image dans le rétroviseur
  sky();x.save();const im=R.domElement;const saved=document.createElement('canvas');saved.width=W;saved.height=H;const y=saved.getContext('2d');const g=y.createLinearGradient(0,0,0,H*.6);g.addColorStop(0,env.sky[0]);g.addColorStop(1,env.sky[1]);y.fillStyle=g;y.fillRect(0,0,W,H);y.drawImage(im,0,0);
  ros();const q=driver('jeune');for(const k in P)if(k==='ines')P[k].p.vis=false;q.look=[-.7,.95];for(const k in P)P[k].apply(t);C([.4,1.75,2.7],[.58,1.72,1.1],0,undefined,undefined,30);scene.updateMatrixWorld();draw();x.filter='blur(26px) brightness(.55)';x.drawImage(im,-60,-60,W+120,H+120);x.filter='none';
  const mx=70,my=520,mw=W-140,mh=640;x.fillStyle='#17111a';rr(mx-26,my-26,mw+52,mh+52,120);x.fill();x.fillStyle='#4b4552';rr(mx-12,my-12,mw+24,mh+24,106);x.fill();x.fillStyle='#17111a';rr(W/2-26,0,52,my-24,8);x.fill();x.save();rr(mx,my,mw,mh,96);x.clip();x.translate(W,0);x.scale(-1,1);x.drawImage(saved,0,H/2-mh/2*1.0-20,W,mh*W/mw,mx,my,mw,mh);x.restore();x.save();rr(mx,my,mw,mh,96);x.clip();x.globalAlpha=.13;x.fillStyle='#fff';x.beginPath();x.moveTo(300,my);x.lineTo(430,my);x.lineTo(230,my+mh);x.lineTo(100,my+mh);x.fill();x.restore();x.restore()}
 else{sky();x.drawImage(R.domElement,0,0)}
 if(larme>0){const q=V(0,0,0);P.georges.hc.updateWorldMatrix(true,false);q.set(-.14,-.03-.17*larme,.375).applyMatrix4(P.georges.hc.matrixWorld).project(cam);const X0=(q.x*.5+.5)*W,Y0=(-q.y*.5+.5)*H;x.fillStyle='#9fdcff';x.strokeStyle='#17111a';x.lineWidth=5;x.beginPath();x.moveTo(X0,Y0-26);x.quadraticCurveTo(X0+20,Y0+4,X0,Y0+16);x.quadraticCurveTo(X0-20,Y0+4,X0,Y0-26);x.stroke();x.fill()}
 if(m==='pluie'){x.strokeStyle='rgba(235,244,255,.42)';x.lineCap='round';for(let k=0;k<130;k++){const sp=1500+rnd(k)*900,l=36+rnd(k+500)*46;const yy=((rnd(k+99)*2400+t*sp)%2300)-200,xx=rnd(k+7)*1300-60-yy*.1;x.lineWidth=2+rnd(k+3)*2.5;x.beginPath();x.moveTo(xx,yy);x.lineTo(xx-l*.1,yy+l);x.stroke()}}
 if(feuilles)for(let k=0;k<20;k++){const yy=((rnd(k)*2200+t*(150+90*rnd(k+9)))%2100)-90,xx=rnd(k+31)*W+Math.sin(t*1.6+k)*80;x.save();x.translate(xx,yy);x.rotate(t*1.5+k);x.fillStyle=['#e08a35','#d9603b','#f0ad45'][k%3];x.strokeStyle='#17111a';x.lineWidth=3;x.beginPath();x.ellipse(0,0,19,9,0,0,7);x.fill();x.stroke();x.restore()}
 const v=x.createRadialGradient(W/2,H*.47,H*.34,W/2,H*.47,H*.72);v.addColorStop(0,'rgba(40,15,20,0)');v.addColorStop(1,'rgba(40,15,20,.38)');x.fillStyle=v;x.fillRect(0,0,W,H);
 // sous-titres
 const s=D.sub.find(q=>t>=q.s-.04&&t<q.e);if(s){const k=clamp((t-s.s+.04)/.11),sc=.86+.14*(1-(1-k)*(1-k));x.save();x.translate(W/2,1330);x.scale(sc,sc);x.font='800 78px Poppins';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const w=x.measureText(s.x).width;if(w>930)x.scale(930/w,930/w);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=14;x.shadowOffsetY=6;x.strokeStyle='#17111a';x.lineWidth=20;x.strokeText(s.x,0,0);x.shadowColor='transparent';x.fillStyle=s.d?'#ffd84a':'#fffaf0';x.fillText(s.x,0,0);x.restore()}
 const f=Math.max(1-ss(D.shots[39]-.22,D.shots[39],t)*(t<D.shots[39]?1:0)-(t>=D.shots[39]?1-ss(D.shots[39],D.shots[39]+.25,t):0),0);const g2=[D.shots[15],D.shots[51]].reduce((q,z)=>Math.max(q,1-Math.abs(t-z)/.2),0);const n=Math.max(1-f,g2,ss(D.end-.45,D.end-.02,t));if(n>0){x.fillStyle=`rgba(23,14,20,${n})`;x.fillRect(0,0,W,H)}
};
function sunIn(){}
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
window.shot=(t,q=.93)=>{window.renderAt(t);return cv.toDataURL('image/jpeg',q)};
document.fonts.load('800 78px Poppins').then(()=>window.pret=true);
