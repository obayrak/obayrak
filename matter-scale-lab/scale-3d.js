/* Matter Scale Explorers II and III: 3D models built in real units (nm, pm or fm) */
/* opt.measure adds axes, labels and measuring (Explorer III) */
function Scale3D(opt){
'use strict';
const S=window.Scale;
const stage=S.build(opt.title,opt.hint,l=>{if(scene)load(l);});
const el=(tag,props,parent)=>{const e=Object.assign(document.createElement(tag),props);(parent||stage).append(e);return e;};
let scene,camera,renderer,root,mode=opt.mode,cut=0,U,pick=[],sel=[],labels=[],anim=null,auto=!S.still,dist=26,th=.75,ph=1.12;
const fail=()=>{el('div',{id:'fail',innerHTML:'<p>The 3D view could not start: WebGL or the three.js library is not available.<br><a href="../matter-scale-explorer-i/matter-scale-explorer-i.html">Open the 2D explorer</a></p>'});};
if(!window.THREE)return fail();
try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){return fail();}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.localClippingEnabled=true;
const cv=renderer.domElement;cv.style.touchAction='pan-y';stage.prepend(cv);
scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0f16);
camera=new THREE.PerspectiveCamera(40,1,.1,300);scene.add(camera);
scene.add(new THREE.AmbientLight(0xffffff,.55));
const sun=new THREE.DirectionalLight(0xffffff,.75);sun.position.set(-6,9,12);camera.add(sun);
const plane=new THREE.Plane(V(-1,0,0),0);   // removes the half x > cut

/* ---- controls ---- */
const tools=el('div',{id:'tools'}),MODES=[['full','Solid'],['transparent','Transparent'],['cross','Cross-section']];
const mb=MODES.map(([k,s])=>el('button',{type:'button',className:'btn',textContent:s,onclick:()=>{mode=k;look();}},tools));
const cutBox=el('label',{id:'cut-box',className:'btn',innerHTML:'Cut <input type="range" min="-1" max="1" step="0.01" value="0" aria-label="Cut position">'},tools);
cutBox.lastChild.oninput=e=>{cut=+e.target.value;look();};
const spin=el('button',{type:'button',className:'btn',textContent:'Rotate',onclick:()=>{auto=!auto;spin.setAttribute('aria-pressed',auto);}},tools);spin.setAttribute('aria-pressed',auto);
el('button',{type:'button',className:'btn',textContent:'＋',title:'Closer',ariaLabel:'Closer',onclick:()=>zoom(.85)},tools);
el('button',{type:'button',className:'btn',textContent:'－',title:'Farther',ariaLabel:'Farther',onclick:()=>zoom(1.18)},tools);
const info=opt.measure?(el('i',{className:'brk'},tools),el('div',{id:'measure'},tools)):null;info&&info.setAttribute('role','status');
const bar=el('div',{id:'bar3d',innerHTML:'<span></span><i></i>'});
const zoom=f=>{dist=Math.max(9,Math.min(70,dist*f));};
const ptr=new Map();let moved=0;
cv.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(ptr.size===2){const o=[...ptr].find(q=>q[0]!==e.pointerId)[1],a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(a>0&&b>0)zoom(a/b);}
  else{th-=dx*.007;ph=Math.max(.15,Math.min(Math.PI-.15,ph-dy*.007));}
  moved+=Math.abs(dx)+Math.abs(dy);ptr.set(e.pointerId,[e.clientX,e.clientY]);});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(ptr.delete(e.pointerId)&&n==='pointerup'&&moved<6)click(e);});
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.002));},{passive:false});

/* ---- building blocks ---- */
const geo=new THREE.SphereGeometry(1,28,20);
/* spheres of one kind; the flat-coloured back faces make a cut sphere look solid */
function balls(pos,r,col,kind){const mk=(m,back)=>{const im=new THREE.InstancedMesh(geo,m,pos.length),M=new THREE.Matrix4();
    pos.forEach((p,i)=>{M.makeScale(r*U,r*U,r*U).setPosition(p[0]*U,p[1]*U,p[2]*U);im.setMatrixAt(i,M);});im.frustumCulled=false;im.userData.back=back;root.add(im);return im;};
  const f=mk(new THREE.MeshPhongMaterial({color:col,shininess:55}),false);mk(new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(.72),side:THREE.BackSide}),true);
  if(kind){f.userData.pos=pos;f.userData.kind=kind;f.userData.r=r;pick.push(f);}return f;}
function rod(a,b,r,col,o){const A=V(...a).multiplyScalar(U),B=V(...b).multiplyScalar(U),d=B.clone().sub(A);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,10),o&&o.flat?new THREE.MeshBasicMaterial({color:col}):new THREE.MeshPhongMaterial({color:col}));
  m.scale.y=d.length();m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.userData.keep=!!(o&&o.keep);root.add(m);return m;}
function label(s,p,col,h=.9,o={}){const c=document.createElement('canvas'),x=c.getContext('2d'),F="600 56px 'JetBrains Mono',Consolas,monospace";x.font=F;c.width=Math.ceil(x.measureText(s).width)+20;c.height=80;
  x.font=F;x.textBaseline='middle';x.textAlign='center';x.lineWidth=10;x.strokeStyle='#0a0f16';x.strokeText(s,c.width/2,42);x.fillStyle=col;x.fillText(s,c.width/2,42);
  const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  sp.scale.set(h*c.width/c.height,h,1);sp.position.set(p[0]*U,p[1]*U,p[2]*U);sp.renderOrder=5;sp.userData.keep=true;(o.parent||root).add(sp);if(!o.fixed)labels.push(sp);return sp;}
const UNIT=['nm','nm','nm','pm','fm','fm'],EXT=l=>S.info(l).ext;   // EXT: half-size of the model
function axes(l){const L=EXT(l)*1.25,s=S.niceStep(EXT(l)*1.3,3),n=Math.floor(L/s+1e-9);
  [['x','#ff8a7a',[1,0,0]],['y','#8fe388',[0,1,0]],['z','#8cb4ff',[0,0,1]]].forEach(([k,c,d])=>{const at=q=>d.map(v=>v*q);
    rod([0,0,0],at(L),.045,c,{flat:1,keep:1});label(k,at(L*1.07),c,.95,{fixed:1});
    for(let i=1;i<=n;i++){const p=at(i*s),q=p.slice(),w=.16/U;q[d[1]?0:1]-=w;p[d[1]?0:1]+=w;rod(p,q,.03,c,{flat:1,keep:1});
      const z=at(i*s);z[d[1]?0:1]-=.6/U;label(`${+(i*s).toPrecision(3)}`,z,c,.55,{fixed:1});}});}

/* ---- the six models ---- */
const k2=c=>c.tab==='NaCl'||c.tab==='CsCl'?'ions':'atoms';
const BUILD=[
 ()=>{const c=S.info(0).v,o=S.block(c);for(const k in o)balls(o[k],c.atoms[k].r,c.atoms[k].col,k);return c.tab==='Diamond'?'atoms drawn at the covalent radius':c.tab==='Copper'?'true atomic radius: atoms touch':'true ionic radii';},
 ()=>{const c=S.info(1).v,o=S.cell(c),h=c.a/2;
   for(const s of[-h,h])for(const u of[-h,h]){rod([-h,s,u],[h,s,u],.05,0x7cb0cc,{flat:1});rod([s,-h,u],[s,h,u],.05,0x7cb0cc,{flat:1});rod([s,u,-h],[s,u,h],.05,0x7cb0cc,{flat:1});}
   S.bonds(c,o).forEach(b=>rod(b[0],b[1],.16,0xc8d8e2));
   for(const k in o){balls(o[k],c.atoms[k].r*c.small,c.atoms[k].col,k);if(opt.measure)o[k].forEach(p=>label(k,p,'#ffffff',.7));}
   return`${k2(c)} at ${c.small*100}% of their size`;},
 ()=>{/* one molecule hydrogen-bonded to four neighbours */
   const b=.0957,D=.276,w=104.5*Math.PI/360,add=(p,q,k)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k],Os=[],Hs=[];
   const mol=(o,h1,h2)=>{Os.push(o);[h1,h2].forEach(d=>{const h=add(o,d,b);Hs.push(h);rod(o,h,.16,0xb0c8d8);});};
   const hb=(h,o)=>{for(let i=0;i<5;i++){const at=q=>[0,1,2].map(n=>h[n]+(o[n]-h[n])*q);rod(at(.12+i*.17),at(.2+i*.17),.05,0x7ccdf0,{flat:1});}};
   const c0=[0,0,0],d1=[Math.sin(w),Math.cos(w),0],d2=[-Math.sin(w),Math.cos(w),0];mol(c0,d1,d2);
   [d1,d2].forEach(d=>{const o=add(c0,d,D),z=[0,0,1];hb(add(c0,d,b),o);mol(o,add(d.map(v=>v*Math.cos(w)),z,Math.sin(w)),add(d.map(v=>v*Math.cos(w)),z,-Math.sin(w)));});
   const t=54.75*Math.PI/180;[1,-1].forEach(s=>{const e=[0,-Math.cos(t),s*Math.sin(t)],o=add(c0,e,D),i=e.map(v=>-v);hb(add(o,i,b),c0);
     const side=[1,0,0],h2=add(i.map(v=>v*Math.cos(2*w)),side,s*Math.sin(2*w));mol(o,i,h2);});
   balls(Os,.045,0xe0402c,'O');balls(Hs,.027,0xe4f0f8,'H');if(opt.measure){Os.forEach(p=>label('O',p,'#ffe0dc',.6));Hs.forEach(p=>label('H',p,'#ffffff',.45));}return'dashed: hydrogen bonds';},
 ()=>{const o=S.info(3).v,D=S.cloud(o,o.n>1?20000:14000),h=o.ext/150;
   for(const[sg,col]of[[1,0x8cc8ff],[-1,0xffa06e]]){const q=D.filter(p=>p[3]===sg);if(!q.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.flatMap(p=>[p[0]*U,p[1]*U,p[2]*U]),3));
     root.add(new THREE.Points(g,new THREE.PointsMaterial({color:col,size:.07,transparent:true,opacity:.8})));}
   balls([[0,0,0]],3.2*h,0xff9a5c);label('p',[0,-9*h,0],'#ffc8a0',.7);
   if(o.n===1){const pts=[];for(let i=0;i<=96;i++)pts.push(V(Math.cos(i/48*Math.PI),Math.sin(i/48*Math.PI),0).multiplyScalar(S.A0*U));
     [0,1,2].forEach(i=>{const r=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x8fe388}));if(i===1)r.rotation.x=Math.PI/2;if(i===2)r.rotation.y=Math.PI/2;r.userData.keep=true;root.add(r);});label('a₀',[37.4,37.4,0],'#8fe388',.8);}
   return(o.n>1?'blue: ψ positive, orange: ψ negative. ':'')+'Proton not to scale';},
 ()=>{const o=S.info(4).v,p=S.nucleons(o),f=n=>p.filter(q=>q[3]===n).map(q=>q.slice(0,3)),A=f(true),B=f(false);balls(A,.84,0xf0683c,'p');balls(B,.84,0x8098c8,'n');
   if(opt.measure&&o.A<20){A.forEach(q=>label('p',q,'#ffe4d8',.9));B.forEach(q=>label('n',q,'#e8f0ff',.9));}return`${o.name}: ${o.Z} protons (orange), ${o.A-o.Z} neutrons (blue)`;},
 ()=>{const bag=new THREE.Mesh(new THREE.SphereGeometry(.84*U,48,32),new THREE.MeshPhongMaterial({color:0x9a80f0,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));bag.userData.glass=true;root.add(bag);
   const q=[0,1,2].map(i=>{const m=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:0xffffff,shininess:55}));m.scale.setScalar(.1*U);m.userData.keep=true;root.add(m);return{m,l:label('uud'[i],[0,0,0],'#ffffff',.8,{fixed:1}),t:rod([0,0,0],[0,.1,0],.07,0xb4a0e8,{flat:1,keep:1})};});
   anim=t=>{const s=S.colours(t),P=q.map((_,i)=>{const a=t*.7+i*2.0944+.25*Math.sin(t*1.7+i*2),r=(.42+.09*Math.sin(t*1.3+i*2.4))*U;return V(r*Math.cos(a),.2*U*Math.sin(t*.9+i*2),r*Math.sin(a));}),J=V(0,0,0);P.forEach(p=>J.addScaledVector(p,1/3));
     q.forEach((o,i)=>{o.m.position.copy(P[i]);o.l.position.copy(P[i]);o.m.material.color.set(S.QCOL[s.c[i]]);const d=J.clone().sub(P[i]);o.t.scale.y=d.length();o.t.position.copy(P[i]).addScaledVector(d,.5);o.t.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.t.material.color.set(s.pair.includes(i)?0xf0dc8c:0xb4a0e8);});};
   anim(S.still?2:performance.now()/1000);return'proton; quarks drawn far larger than their real size';}
];
const cap=document.createElement('span');cap.style.cssText='display:block;margin-top:5px;max-width:170px;color:#9db3c0;font:12px/1.35 Inter,system-ui,sans-serif';bar.append(cap);

function free(o){o.traverse(x=>{if(x.geometry&&x.geometry!==geo)x.geometry.dispose();if(x.material){if(x.material.map)x.material.map.dispose();x.material.dispose();}if(x.isInstancedMesh)x.dispose();});}
function load(l){if(root){scene.remove(root);free(root);}root=new THREE.Group();scene.add(root);pick=[];sel=[];labels=[];anim=null;marks=null;
  U=6/EXT(l);dist=[35,37,29,29,28,26][l]*(opt.measure?1.06:1);cap.textContent=BUILD[l]();if(opt.measure)axes(l);cut=0;cutBox.lastChild.value=0;look();report();}
/* apply the view mode to every material */
function look(){mb.forEach((b,i)=>b.setAttribute('aria-pressed',MODES[i][0]===mode));cutBox.style.display=mode==='cross'?'':'none';
  plane.constant=cut*EXT(S.level)*U*1.1+1e-3;
  root.traverse(o=>{const m=o.material;if(!m)return;if(o.userData.back)o.visible=mode==='cross';
    m.clippingPlanes=mode==='cross'&&!o.userData.keep?[plane]:[];
    if(o.isInstancedMesh&&!o.userData.back){m.transparent=mode==='transparent';m.opacity=mode==='transparent'?.28:1;m.depthWrite=mode!=='transparent';}
    if(o.isPoints)m.opacity=mode==='transparent'?.3:.8;m.needsUpdate=true;});
  labels.forEach(s=>s.visible=mode!=='cross'||s.position.x<=plane.constant);
  if(mode==='cross'&&sel.some(s=>s.p[0]*U>plane.constant)){sel=[];report();}}

/* ---- measuring (Explorer III) ---- */
let marks=null;
function click(e){if(!opt.measure||!pick.length)return;const b=cv.getBoundingClientRect(),r=new THREE.Raycaster();
  r.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera);
  const h=r.intersectObjects(pick).find(q=>mode!=='cross'||q.object.userData.pos[q.instanceId][0]*U<=plane.constant);
  if(!h){sel=[];return report();}
  if(sel.length===3)sel=[];const d=h.object.userData,p=d.pos[h.instanceId];
  if(sel.some(s=>s.p===p))sel=sel.filter(s=>s.p!==p);else sel.push({p,k:d.kind,r:d.r});report();}
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function report(){if(!info)return;const l=S.level,u=UNIT[l],dg=l===4?2:4;
  if(marks){root.remove(marks);free(marks);}marks=new THREE.Group();const R=root;root=marks;
  sel.forEach((s,i)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffe45c,wireframe:true}));m.scale.setScalar(s.r*U*1.08);m.position.set(...s.p.map(v=>v*U));m.userData.keep=true;marks.add(m);if(i)rod(sel[i-1].p,s.p,.06,0xffe45c,{flat:1,keep:1}).material.depthTest=false;});
  root=R;root.add(marks);
  if(!pick.length)info.textContent=l===3?'The electron has no fixed position, so there is nothing to click here. Read distances on the axes.':'Quarks never sit still, so there is nothing to click here. Read distances on the axes.';
  else if(!sel.length)info.textContent='Click a particle.';
  else if(sel.length===1)info.textContent=`${sel[0].k} selected. Click a second particle.`;
  else{const f=(a,b)=>`${a.k}–${b.k} ${gap(a.p,b.p).toFixed(dg)} ${u}`;let s=f(sel[0],sel[1]);
    if(sel.length===3){const[a,b,c]=sel.map(q=>q.p),x=gap(a,b),y=gap(b,c),z=gap(a,c);s+=`, ${f(sel[1],sel[2])}, angle ${sel.map(q=>q.k).join('–')} ${(Math.acos(Math.max(-1,Math.min(1,(x*x+y*y-z*z)/(2*x*y))))*180/Math.PI).toFixed(1)}°`;}
    else s+='. Click a third for the angle.';info.textContent=s;}}

/* ---- drawing ---- */
let last=0,barKey='';
new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}).observe(stage);
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.1,(ts-last)/1000);last=ts;if(auto&&!ptr.size&&!sel.length)th+=dt*.15;
  const d=dist*Math.max(1,.95/camera.aspect);
  camera.position.set(d*Math.sin(ph)*Math.cos(th),d*Math.cos(ph),d*Math.sin(ph)*Math.sin(th));camera.lookAt(0,0,0);
  if(anim&&!S.still)anim(ts/1000);renderer.render(scene,camera);
  const px=stage.clientHeight/(2*Math.tan(camera.fov*Math.PI/360)*d)*U,v=S.niceStep(360/px,4),w=Math.round(v*px),k=v+'|'+w;
  if(k!==barKey){barKey=k;bar.children[0].textContent=`${+v.toPrecision(2)} ${UNIT[S.level]} (at centre)`;bar.children[1].style.width=w+'px';}}
load(0);requestAnimationFrame(frame);
if(opt.measure&&window.ScaleSheet)ScaleSheet(tools);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>load(S.level));
window.__s3={get sel(){return sel;},get pick(){return pick;},get U(){return U;},camera,cv,get auto(){return auto;},set auto(v){auto=v;}};
}
