import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {T};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,u)=>a+(b-a)*u;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const gm=new T.DataTexture(new Uint8Array([120,120,120,255,178,178,178,255,222,222,222,255,255,255,255,255]),4,1);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
const cache={};
export function toon(c,o={}){const k=c+JSON.stringify(o);return cache[k]||(cache[k]=new T.MeshToonMaterial({color:c,gradientMap:gm,...o}))}
export const flat=(c,o={})=>new T.MeshBasicMaterial({color:c,...o});
const outs={};
function outMat(px){return outs[px]||(outs[px]=new T.ShaderMaterial({side:T.BackSide,uniforms:{px:{value:px}},vertexShader:`uniform float px;void main(){vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);float w=px*clamp(3.6/c.w,.28,1.25);c.xy+=normalize(n.xy+vec2(1e-5))*w*2./vec2(1080.,1920.)*c.w;gl_Position=c;}`,fragmentShader:`void main(){gl_FragColor=vec4(.085,.06,.07,1.);}`}))}
export function mesh(g,mat,px=6,sh=true){if(typeof mat!=='object')mat=toon(mat);const m=new T.Mesh(g,mat);if(px){const o=new T.Mesh(g,outMat(px));o.raycast=()=>{};m.add(o);m.outline=o}m.castShadow=sh;m.receiveShadow=true;return m}
export function put(m,x=0,y=0,z=0,rx=0,ry=0,rz=0){m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m}
export const box=(w,h,d,c,px=6,r)=>mesh(new RoundedBoxGeometry(w,h,d,2,r??Math.min(w,h,d)*.18),c,px);
export const ball=(r,c,px=6)=>mesh(new T.SphereGeometry(r,28,20),c,px);
export const cap=(r,l,c,px=6)=>mesh(new T.CapsuleGeometry(r,l,6,16),c,px);
export function lathe(pts,c,px=6,seg=28){const cv=new T.SplineCurve(pts.map(p=>new T.Vector2(...p)));return mesh(new T.LatheGeometry(cv.getPoints(26),seg),c,px)}
export function cyl(r,h,c,px=6,b=.12){const e=Math.min(r,h)*b;const p=[[.0001,-h/2],[r-e,-h/2],[r-e*.3,-h/2+e*.3],[r,-h/2+e],[r,h/2-e],[r-e*.3,h/2-e*.3],[r-e,h/2],[.0001,h/2]].map(q=>new T.Vector2(...q));return mesh(new T.LatheGeometry(p,28),c,px)}
export function grp(...a){const g=new T.Group();a.forEach(m=>g.add(m));return g}
export function textTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function panel(w,h,tex,lit=true){const m=new T.Mesh(new T.PlaneGeometry(w,h),lit?new T.MeshToonMaterial({map:tex,gradientMap:gm}):new T.MeshBasicMaterial({map:tex}));return m}
// tube souple (bras, jambes)
const SG=10,RD=10;
export class Limb{constructor(c,r0,r1,px=6){const n=(SG+3)*(RD+1),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));const ix=[];for(let i=0;i<SG+2;i++)for(let j=0;j<RD;j++){const a=i*(RD+1)+j,b=a+RD+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setIndex(ix);this.g=g;this.r0=r0;this.r1=r1;this.m=mesh(g,c,px);this.m.frustumCulled=false;if(this.m.outline)this.m.outline.frustumCulled=false}
 set(a,b,c){const P=this.g.attributes.position,N=this.g.attributes.normal;const cv=new T.QuadraticBezierCurve3(a,b,c);let up=V(.31,.2,1);let k=0;
  for(let i=0;i<SG+3;i++){const u=clamp((i-1)/SG),p=cv.getPoint(u),t=cv.getTangent(u).normalize();let s=V().crossVectors(t,up);if(s.length()<.1)s=V().crossVectors(t,V(1,0,0));s.normalize();const q=V().crossVectors(s,t);const cp=i===0?-1:i===SG+2?1:0;if(cp)p.addScaledVector(t,cp*(cp<0?this.r0:this.r1)*.6);const r=cp?.0005:lerp(this.r0,this.r1,u);
   for(let j=0;j<=RD;j++){const f=-j/RD*Math.PI*2,n=V().addScaledVector(s,Math.cos(f)).addScaledVector(q,Math.sin(f));P.setXYZ(k,p.x+n.x*r,p.y+n.y*r,p.z+n.z*r);if(cp)n.addScaledVector(t,cp*2).normalize();N.setXYZ(k,n.x,n.y,n.z);k++}}
  P.needsUpdate=N.needsUpdate=true}}
// ---------- personnages ----------
export function person(o){
 const S=o.s||1,fat=o.fat||1,g=new T.Group(),r={g,o};g.scale.setScalar(S);
 const body=new T.Group();g.add(body);r.body=body;
 const hipY=.4;
 const torso=lathe([[.001,-.06],[.17*fat,-.04],[.235*fat,.08],[.225*fat,.25],[.17*fat,.44],[.09,.53],[.001,.55]],o.top);body.add(torso);r.torso=torso;torso.scale.z=.86;
 if(o.coat){const sk=lathe([[.001,-.17],[.285*fat,-.19],[.3*fat,-.16],[.22*fat,.1],[.12,.14]],o.top);sk.scale.z=.9;body.add(sk);r.skirt=sk}
 if(o.shirt){const s=lathe([[.001,.13],[.06,.16],[.115,.3],[.1,.47],[.001,.52]],o.shirt,0);s.scale.z=.5;s.position.z=.142*fat;body.add(s);const t=lathe([[.001,.1],[.045,.18],[.026,.42],[.045,.47],[.001,.5]],o.tie||'#a22',3);t.scale.z=.4;t.position.z=.2*fat;body.add(t)}
 if(o.buttons)for(let i=0;i<3;i++)body.add(put(ball(.02,o.buttons,2),0,.36-i*.12,(.155+i*.021)*fat));
 // tête
 const h=new T.Group();h.position.y=.5;body.add(h);r.head=h;const sk=o.skin;
 const hc=new T.Group();hc.position.y=.35;h.add(hc);r.hc=hc;
 const sf=ball(.36,sk);sf.scale.set(1.06,1,.97);hc.add(sf);
 for(const s of[-1,1]){const e=ball(.075,sk);e.scale.set(.6,1,.9);hc.add(put(e,s*.385,-.03,0));const ck=ball(.05,o.cheek||'#f08a78',0);ck.scale.set(1.15,.7,.25);ck.material=new T.MeshBasicMaterial({color:o.cheek||'#f08a78',transparent:true,opacity:.55});ck.castShadow=false;hc.add(put(ck,s*.225,-.125,.285,.1,s*.65,0))}
 const nose=ball(.043,sk,4);hc.add(put(nose,0,-.05,.365));
 r.eyes=[];r.brows=[];
 for(const s of[-1,1]){const e=new T.Group();const w=ball(.105,'#fffdf6',5);w.material=flat('#fffdf6');w.scale.set(1,1.12,.5);w.castShadow=false;e.add(w);
  const p=new T.Group();const ir=ball(.064,'#20130f',0);ir.material=flat(o.eye||'#24140f');ir.scale.set(1,1.1,.32);const hl=ball(.021,'#fff',0);hl.material=flat('#ffffff');hl.position.set(.02,.028,.018);const h2=ball(.01,'#fff',0);h2.material=flat('#ffffff');h2.position.set(-.02,-.025,.02);p.add(ir,hl,h2);p.position.z=.043;e.add(p);
  put(e,s*.137,.045,.3,-.06,s*.3,0);hc.add(e);const lid=mesh(new T.TorusGeometry(.085,.014,8,16,Math.PI),flat('#2a1713'),0);lid.rotation.z=Math.PI;lid.position.set(s*.142,.05,.335);lid.scale.y=.45;lid.rotation.y=0;hc.add(lid);r.eyes.push({e,p,lid,s});
  const b=cap(.019,.1,o.brow||o.hair,2);hc.add(b);r.brows.push({b,s})}
 // bouche
 const mo=new T.Group();mo.position.set(0,-.185,.316);mo.rotation.x=.3;hc.add(mo);const dk=flat('#3a1512');
 const arc=(R,a,th)=>{const m=new T.Mesh(new T.TorusGeometry(R,th,8,20,a),dk);return m};
 const sm=arc(.085,2.1,.013);sm.rotation.z=-Math.PI/2-1.05;sm.position.y=.055;const fr=arc(.075,1.9,.013);fr.rotation.z=Math.PI/2-.95;fr.position.y=-.075;const fl=new T.Mesh(new T.CapsuleGeometry(.012,.09,4,8),dk);fl.rotation.z=Math.PI/2;
 const op=new T.Group();const oc=ball(.06,'#5b1717',4);oc.material=flat('#5b1717');oc.scale.z=.35;const tg=ball(.036,'#e8696a',0);tg.material=flat('#e8696a');tg.scale.z=.35;tg.position.set(0,-.025,.012);op.add(oc,tg);
 const gr=new T.Group();const gm2=new T.Mesh(new T.CircleGeometry(.1,24,Math.PI,Math.PI),flat('#5b1717',{side:2}));const gt=new T.Mesh(new T.PlaneGeometry(.17,.028),flat('#fffdf6'));gt.position.set(0,-.014,.004);const g3=arc(.1,Math.PI,.009);g3.rotation.z=Math.PI;const g4=new T.Mesh(new T.CapsuleGeometry(.009,.2,4,8),dk);g4.rotation.z=Math.PI/2;gr.add(gm2,gt,g3,g4);gr.position.set(0,.03,.01);
 mo.add(sm,fr,fl,op,gr);r.mouth={sm,fr,fl,op,gr};
 // cheveux
 const H=o.hair,shell=(R,th,c=H)=>{const m=mesh(new T.SphereGeometry(R,28,16,0,Math.PI*2,0,th),toon(c,{side:2}));m.scale.set(1.08,1.02,1);return m};
 if(o.style==='court'){const c=shell(.385,1.25);c.rotation.x=-.3;hc.add(c);const f=ball(.13,H);f.scale.set(1.7,.6,.8);hc.add(put(f,-.07,.285,.21,.3,0,.12))}
 if(o.style==='plaque'){const c=shell(.383,1.3);c.rotation.x=-.42;hc.add(c);const f=ball(.12,H);f.scale.set(1.5,.45,1.1);hc.add(put(f,.1,.33,.12,.2,0,-.2))}
 if(o.style==='chignon'){const c=shell(.39,1.3);c.rotation.x=-.45;hc.add(c);hc.add(put(ball(.15,H),0,.42,-.12));for(const s of[-1,1])hc.add(put(ball(.09,H),s*.35,.08,-.02))}
 if(o.style==='couettes'){const c=shell(.39,1.32);c.rotation.x=-.42;hc.add(c);r.puffs=[];for(const s of[-1,1]){const p=grp(put(ball(.17,H),0,0,0),put(ball(.12,H),s*.08,.09,.02),put(ball(.12,H),s*.07,-.09,-.03),put(ball(.05,o.ruban||'#ffcf3f',4),-s*.13,-.02,.03));p.position.set(s*.42,.22,-.08);hc.add(p);r.puffs.push(p)}const f=grp(ball(.1,H),put(ball(.09,H),.13,-.02,0),put(ball(.09,H),-.13,-.02,0));hc.add(put(f,0,.29,.2))}
 if(o.style==='couronne'){for(const s of[-1,1])hc.add(put(ball(.12,H),s*.33,.06,-.1));const b=ball(.3,H);b.scale.set(1.1,.7,.5);hc.add(put(b,0,.0,-.24))}
 if(o.style==='long'){const c=shell(.39,1.3);c.rotation.x=-.42;hc.add(c);const q=ball(.17,H);q.scale.set(.9,1.8,.8);hc.add(put(q,0,-.12,-.36,-.2,0,0));for(const s of[-1,1]){const k=ball(.13,H);k.scale.set(.75,2.3,.9);hc.add(put(k,s*.37,-.12,-.05,0,0,s*.1))}const f=ball(.15,H);f.scale.set(1.7,.5,.7);hc.add(put(f,.1,.27,.22,.35,0,-.25))}
 if(o.beard){const b=mesh(new T.SphereGeometry(.375,28,16,0,Math.PI*2,1.95,1.2),toon(H,{side:2}));b.scale.set(1.06,1,1);b.position.z=.012;hc.add(b);const m=grp(put(ball(.07,H,4),-.06,0,0,0,0,.3),put(ball(.07,H,4),.06,0,0,0,0,-.3));m.children.forEach(c=>c.scale.set(1.3,.55,.6));hc.add(put(m,0,-.115,.36));mo.position.z=.345;mo.position.y=-.2}
 if(o.mous){const m=grp();for(const s of[-1,1]){const b=ball(.07,o.mous,4);b.scale.set(1.35,.55,.6);m.add(put(b,s*.075,0,0,0,0,-s*.25))}hc.add(put(m,0,-.118,.352));mo.position.y=-.215}
 if(o.lunettes){for(const s of[-1,1]){const l=mesh(new T.TorusGeometry(.118,.013,8,28),toon(o.lunettes),0);hc.add(put(l,s*.145,.04,.375,-.05,s*.22,0))}const b=cap(.011,.04,o.lunettes,0);hc.add(put(b,0,.05,.41,0,0,Math.PI/2))}
 if(o.casq){const c=new T.Group();const d=lathe([[.001,.2],[.3,.185],[.4,.1],[.375,-.02],[.36,-.03]],o.casq);d.material=toon(o.casq,{side:2});d.rotation.y=Math.PI;const bd=mesh(new T.TorusGeometry(.366,.03,8,30),toon(o.band||'#1c2540'),4);bd.rotation.x=Math.PI/2;const vs=ball(.2,'#151a2c');vs.scale.set(1.15,.12,.75);c.add(d,bd,put(vs,0,-.06,.4,.3,0,0),put(ball(.045,'#f6c945',4),0,.06,.385));hc.add(put(c,0,.235,-.015,o.casqTilt||-.1,0,0));r.cap=c}
 if(o.bonnet){const c=shell(.4,1.35,o.bonnet);c.rotation.x=-.25;hc.add(c);hc.add(put(ball(.09,'#fff'),0,.43,-.1));const bd=mesh(new T.TorusGeometry(.385,.045,10,30),toon('#fff4dc'),4);hc.add(put(bd,0,.1,-.015,Math.PI/2-.25,0,0))}
 // membres
 const sl=o.sleeve||o.top;r.arms=[-1,1].map(s=>{const l=new Limb(sl,.085*Math.sqrt(fat),.062);g.add(l.m);const hd=ball(.078,o.skin);g.add(hd);return{l,hd,s}});
 r.legs=[-1,1].map(s=>{const l=new Limb(o.pants,.095*Math.sqrt(fat),.07);g.add(l.m);const sh=ball(.1,o.shoes);sh.scale.set(.95,.7,1.45);g.add(sh);return{l,sh,s}});
 r.hipY=hipY;
 r.reset=()=>{r.p={x:0,y:0,z:0,ry:0,hip:hipY,lean:0,roll:0,bob:0,hx:0,hy:0,hz:0,look:[0,0],mouth:'smile',brow:[0,0],blink:0,amp:0,hands:[V(-.33,.42,.08),V(.33,.42,.08)],elbow:[V(-.36,.62,-.06),V(.36,.62,-.06)],feet:[V(-.12,.06,.03),V(.12,.06,.03)],fr:[0,0],vis:true,sit:false}};
 r.reset();
 r.apply=(tt)=>{const p=r.p;g.visible=p.vis;if(!p.vis)return;put(g,p.x,p.y,p.z,0,p.ry,0);
  body.position.set(0,p.hip+p.bob,0);body.rotation.set(p.lean,0,p.roll);const br=1+Math.sin(tt*2.1+(o.ph||0))*.008;torso.scale.y=br;
  h.rotation.set(p.hx+Math.sin(tt*1.3+(o.ph||0))*.012,p.hy,p.hz+Math.sin(tt*.9+(o.ph||0)*2)*.012,'YXZ');
  const bt=(tt+(o.ph||0)*1.7)%3.3;let bl=Math.max(p.blink,bt<.16?Math.sin(bt/.16*Math.PI):0);
  r.eyes.forEach(q=>{q.e.scale.y=Math.max(.02,1-bl);const c=bl>.86;q.e.visible=!c;q.lid.visible=c;q.p.position.x=clamp(p.look[0],-1,1)*.043;q.p.position.y=clamp(p.look[1],-1,1)*.043});
  r.brows.forEach(q=>put(q.b,q.s*.145,.205+p.brow[0]*.05+(o.browY||0),.315,-.35,q.s*.35,Math.PI/2+q.s*(-.12+p.brow[1]*.45)));
  let m=p.mouth;if(p.amp>.12)m='open';const M=r.mouth;for(const k in M)M[k].visible=false;
  if(m==='open'){M.op.visible=true;const a=p.amp>.12?p.amp:.7;M.op.scale.set(1.15-.25*a,.3+.85*a,1)}else if(m==='o'){M.op.visible=true;M.op.scale.set(.62,.75,1)}else(M[{smile:'sm',frown:'fr',flat:'fl',grin:'gr'}[m]]||M.sm).visible=true;
  if(r.puffs)r.puffs.forEach((q,i)=>q.position.y=.22+Math.sin(tt*9+i)*.02*(p.run||0));
  body.updateMatrix();
  r.arms.forEach((a,i)=>{const sh=V(a.s*.13*fat,.385,0).applyMatrix4(body.matrix);a.l.set(sh,p.elbow[i],p.hands[i]);a.hd.position.copy(p.hands[i])});
  r.legs.forEach((a,i)=>{const hp=V(a.s*.105*fat,p.hip+p.bob+.02,0),f=p.feet[i];const kn=p.sit?V(a.s*.13,p.hip+.09,.36):hp.clone().lerp(f,.5).add(V(0,.02,.05+(p.run||0)*.09));a.l.set(hp,kn,V(f.x,f.y+.07,f.z));put(a.sh,f.x,f.y,f.z+.045,p.fr[i],a.s*.12,0)});
 };
 r.sit=()=>{const p=r.p;p.sit=true;p.hip=.5;p.feet=[V(-.13,.06,.36),V(.13,.06,.36)];p.hands=[V(-.16,.6,.27),V(.16,.6,.27)];p.elbow=[V(-.4,.6,.04),V(.4,.6,.04)]};
 r.run=(ph,k=1)=>{const p=r.p;p.run=k;const c=Math.sin(ph),d=Math.cos(ph);p.lean=.2*k;p.bob=Math.abs(Math.sin(ph))*.07*k;const ft=(a,b)=>V(0,.06+Math.max(0,b)*.2*k,a*.3*k);const A=ft(c,d),B=ft(-c,-d);A.x=-.11;B.x=.11;p.feet=[A,B];p.fr=[Math.max(0,-c)*.8*k,Math.max(0,c)*.8*k];p.hands=[V(-.3,.56+.1*Math.abs(c),-c*.3*k+.06),V(.3,.56+.1*Math.abs(c),c*.3*k+.06)];p.elbow=[V(-.4,.56,-.12-c*.12),V(.4,.56,-.12+c*.12)];p.roll=c*.04};
 return r}
