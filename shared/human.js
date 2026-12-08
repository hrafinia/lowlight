// Shared procedural character rig for Lowlight games.
import * as THREE from 'three';
const SPH=new THREE.SphereGeometry(1,18,14);
export function limbGeo(len,r1,r2,bulge=0,seg=14){const p=[];
  for(let i=0;i<=4;i++){const a=-Math.PI/2+i/4*Math.PI/2;p.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r2),-len+Math.sin(a)*r2));}
  for(let i=1;i<10;i++){const t=i/10;p.push(new THREE.Vector2(r2+(r1-r2)*t+Math.sin(t*Math.PI)*bulge,-len+len*t));}
  for(let i=0;i<=4;i++){const a=i/4*Math.PI/2;p.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r1),Math.sin(a)*r1));}
  return new THREE.LatheGeometry(p,seg);}
function torsoGeo(w,muscle){const P=[[0.001,-0.07],[0.11,-0.06],[0.165,-0.01],[0.17,0.06],[0.155,0.15],[0.14,0.25],[0.155,0.33],[0.18,0.42],[0.2,0.49],[0.195,0.54],[0.15,0.585],[0.062,0.615],[0.001,0.625]];
  const g=new THREE.LatheGeometry(P.map(([x,y])=>new THREE.Vector2(x*w,y)),24);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i)*0.62;
    if(muscle){if(z>0&&y>0.38&&y<0.53){const k=1+Math.max(0,Math.sin((y-0.38)/0.15*Math.PI))*0.12*(1-Math.abs(x)/0.25);z*=k;} // pecs
      if(z>0&&y>0.14&&y<0.34){const ab=Math.max(0,Math.sin(y*58))*0.018;z+=ab*(Math.abs(x)<0.09?1:0);} // abs
      if(y>0.48&&Math.abs(x)>0.12){x*=1.06;}} // delts/lats
    if(z>0&&y>0.36&&y<0.53&&!muscle)z*=1.06;p.setXYZ(i,x,y,z);}
  g.computeVertexNormals();return g;}
const HEAD=(()=>{const g=new THREE.SphereGeometry(0.105,32,24);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<0)x*=Math.max(0.58,1+y*2.5);if(z<0)z*=1.08;if(y>0.03&&z>0.05)z*=0.96;if(y<0&&y>-0.06&&Math.abs(x)>0.04&&z>0.03)x*=0.9;if(y<-0.07)z*=0.92;
    if(z>0.07&&y>0.01&&y<0.04)z*=1.03; // brow
    p.setXYZ(i,x*0.86,y*1.12,z);}g.computeVertexNormals();return g;})();
const BLACK=new THREE.MeshBasicMaterial({color:0x080606});
function hand(mat,side,fist){const g=new THREE.Group();const p=new THREE.Mesh(SPH,mat);p.scale.set(.046,.056,.026);p.position.y=-.05;g.add(p);
  for(let i=0;i<4;i++){const f=new THREE.Group();f.position.set(-.029+i*.019,-.098,0);f.rotation.x=fist?-1.9:-.35;const m=new THREE.Mesh(limbGeo(.06,.0105,.008,0,8),mat);f.add(m);if(fist){const f2=new THREE.Mesh(limbGeo(.035,.009,.008,0,8),mat);f2.position.y=-.06;f2.rotation.x=-1.4;m.add(f2);}g.add(f);}
  const th=new THREE.Group();th.position.set(side*.04,-.045,.014);th.rotation.set(-.5,0,side*.7);th.add(new THREE.Mesh(limbGeo(.05,.012,.009,0,8),mat));g.add(th);return g;}
/* o: {skin, top, pants, gloves, boots, mask, maskColor, hood, hair, hairColor, sash, build, scale, hat} */
export function makeHuman(o={}){
  const M=(c,r=.8,extra={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},extra));
  const skin=M(o.skin??0xc69a7a,.58),top=o.top!=null?M(o.top,.9):skin,pants=M(o.pants??0x2a2a2e,.92),glove=o.gloves!=null?M(o.gloves,.75):skin,boot=M(o.boots??0x1a1715,.7),mask=o.mask?M(o.maskColor??0x15151a,.85):null;
  const B=o.build??1,th=B;const root=new THREE.Group();root.rotation.order='YXZ';
  const thighL=0.45,shinL=0.43,hipH=thighL+shinL+0.08;const hips=new THREE.Group();hips.position.y=hipH;root.add(hips);
  const pelvis=new THREE.Mesh(SPH,pants);pelvis.scale.set(.175*B,.12,.12*B);pelvis.position.y=-.02;hips.add(pelvis);
  const spine=new THREE.Group();hips.add(spine);const chest=new THREE.Mesh(torsoGeo(B,o.top==null),top);spine.add(chest);
  if(o.sash!=null){const s=new THREE.Mesh(new THREE.TorusGeometry(.16*B,.028,8,24),M(o.sash,.9));s.rotation.x=Math.PI/2;s.scale.set(1,.64,1);s.position.y=.04;spine.add(s);const tail=new THREE.Mesh(new THREE.BoxGeometry(.06,.34,.015),M(o.sash,.9));tail.position.set(.08,-.12,.1);tail.rotation.z=.15;spine.add(tail);}
  const neck=new THREE.Group();neck.position.y=.6;spine.add(neck);const nk=new THREE.Mesh(limbGeo(.11,.05*B,.058*B),o.hood?mask:skin);nk.rotation.x=Math.PI;neck.add(nk);
  const head=new THREE.Group();head.position.y=.2;neck.add(head);const hm=new THREE.Mesh(HEAD,skin);head.add(hm);
  for(const sx of[-1,1]){const e=new THREE.Mesh(SPH,M(0xf2eee8,.3));e.scale.set(.014,.009,.008);e.position.set(sx*.034,.022,.088);head.add(e);const ir=new THREE.Mesh(SPH,o.glowEyes?new THREE.MeshBasicMaterial({color:o.glowEyes}):BLACK);ir.scale.set(.006,.006,.004);ir.position.set(sx*.034,.022,.095);head.add(ir);
    const ear=new THREE.Mesh(SPH,skin);ear.scale.set(.012,.026,.018);ear.position.set(sx*.088,.008,-.005);head.add(ear);const br=new THREE.Mesh(new THREE.BoxGeometry(.03,.006,.01),M(o.hairColor??0x1a120c));br.position.set(sx*.034,.04,.092);br.rotation.z=-sx*.12;head.add(br);}
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.014,.042,8),skin);nose.position.set(0,-.004,.1);nose.rotation.x=Math.PI/2-.35;head.add(nose);
  const mouth=new THREE.Mesh(SPH,BLACK);mouth.scale.set(.024,.004,.01);mouth.position.set(0,-.056,.084);head.add(mouth);
  if(o.hair){const hr=new THREE.Mesh(SPH,M(o.hairColor??0x16100b,.9));hr.scale.set(.096,.1,.106);hr.position.set(0,.034,-.012);head.add(hr);if(o.hair==='long'){const tl=new THREE.Mesh(limbGeo(.32,.07,.04),M(o.hairColor??0x16100b,.9));tl.position.set(0,.02,-.07);head.add(tl);}if(o.hair==='top'){const kn=new THREE.Mesh(SPH,M(o.hairColor??0x16100b,.9));kn.scale.setScalar(.04);kn.position.set(0,.12,-.03);head.add(kn);}}
  if(o.mask){const lm=new THREE.Mesh(new THREE.SphereGeometry(.11,20,12,0,Math.PI*2,Math.PI*.52,Math.PI*.48),mask);lm.scale.set(.9,1.14,1.04);lm.position.y=-.004;head.add(lm);}
  if(o.hood){const hd=new THREE.Mesh(new THREE.SphereGeometry(.125,20,14,0,Math.PI*2,0,Math.PI*.62),mask);hd.scale.set(.95,1.1,1.1);hd.position.set(0,.01,-.01);head.add(hd);}
  if(o.hat==='straw'){const ht=new THREE.Mesh(new THREE.ConeGeometry(.3,.13,28,1,true),M(0xb8975a,.95,{side:THREE.DoubleSide}));ht.position.y=.12;head.add(ht);}
  if(o.hat==='helm'){const ht=new THREE.Mesh(new THREE.SphereGeometry(.128,18,10,0,Math.PI*2,0,Math.PI/2),M(o.maskColor??0x3a3a3e,.4,{metalness:.7}));ht.scale.set(1,1,1.08);ht.position.y=.015;head.add(ht);}
  const arm=side=>{const sh=new THREE.Group();sh.position.set(side*.205*B,.53,0);spine.add(sh);const sj=new THREE.Mesh(SPH,o.sleeves?top:skin);sj.scale.setScalar(.072*B);sh.add(sj);
    sh.add(new THREE.Mesh(limbGeo(.29,.06*B,.045*B,.012*B),o.sleeves?top:skin));const el=new THREE.Group();el.position.y=-.29;sh.add(el);const ej=new THREE.Mesh(SPH,skin);ej.scale.setScalar(.048*B);el.add(ej);
    el.add(new THREE.Mesh(limbGeo(.26,.048*B,.035,.01*B),o.wraps!=null?M(o.wraps,.9):skin));const wr=new THREE.Group();wr.position.y=-.26;el.add(wr);wr.add(hand(glove,side,o.fist!==false));return {sh,el,wr};};
  const leg=side=>{const hp=new THREE.Group();hp.position.set(side*.095,0,0);hips.add(hp);const hj=new THREE.Mesh(SPH,pants);hj.scale.set(.095*B,.085,.095*B);hp.add(hj);hp.add(new THREE.Mesh(limbGeo(thighL,.092*B,.06,.016),pants));
    const kn=new THREE.Group();kn.position.y=-thighL;hp.add(kn);const kj=new THREE.Mesh(SPH,pants);kj.scale.setScalar(.064);kn.add(kj);kn.add(new THREE.Mesh(limbGeo(shinL,.062,.038,.012),pants));
    const an=new THREE.Group();an.position.y=-shinL;kn.add(an);const ft=new THREE.Mesh(new THREE.BoxGeometry(.1,.085,.25),boot);ft.position.set(0,-.045,.05);an.add(ft);return {hp,kn,an};};
  const h={root,hips,spine,neck,head,mouth,hipH,armL:arm(1),armR:arm(-1),legL:leg(1),legR:leg(-1),mats:{skin,top,pants}};
  root.scale.setScalar(o.scale??1);root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});return h;}
/* pose: keys spine,neck,head,shL,elL,shR,elR,hpL,knL,hpR,knR,anL,anR = [x,y,z]; hips = dy; */
const J=h=>({spine:h.spine,neck:h.neck,head:h.head,shL:h.armL.sh,elL:h.armL.el,shR:h.armR.sh,elR:h.armR.el,hpL:h.legL.hp,knL:h.legL.kn,hpR:h.legR.hp,knR:h.legR.kn,anL:h.legL.an,anR:h.legR.an});
export function pose(h,P,k){const j=h._j||(h._j=J(h));for(const n in j){const t=P[n]||[0,0,0],r=j[n].rotation;r.x+=(t[0]-r.x)*k;r.y+=((t[1]||0)-r.y)*k;r.z+=((t[2]||0)-r.z)*k;}h.hips.position.y+=((h.hipH+(P.hips||0))-h.hips.position.y)*k;}
export function mix(A,B,t){const o={};for(const n of new Set([...Object.keys(A),...Object.keys(B)])){if(n==='hips'){o.hips=(A.hips||0)*(1-t)+(B.hips||0)*t;continue;}const a=A[n]||[0,0,0],b=B[n]||[0,0,0];o[n]=[0,1,2].map(i=>(a[i]||0)*(1-t)+(b[i]||0)*t);}return o;}
