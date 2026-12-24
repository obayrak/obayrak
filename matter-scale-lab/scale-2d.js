/* Matter Scale Explorer I: 2D drawings to scale, continuous zoom, scale model and energy scale */
(function(){
'use strict';
const S=window.Scale,MONO="'JetBrains Mono',Consolas,monospace";
const hex=c=>'#'+c.toString(16).padStart(6,'0'),mix=(c,t,k)=>'rgb('+[16,8,0].map(s=>Math.round((c>>s&255)*(1-k)+t*k)).join(',')+')',pal=(c,dim=0)=>[mix(c,255,.6-dim*.5),mix(c,0,dim),mix(c,0,.62+dim*.3)];
const O=pal(0xe0402c),H=pal(0xc4dcec),P=pal(0xf0683c),N=pal(0x8098c8);
let W=0,HT=0,cx=0,cy=0,m=0,ctx;
const stage=S.build('Matter Scale Explorer I','From a salt crystal down to quarks. Use the tabs, the ← → keys or keys 1–6.',(l,from)=>{trans=l===from||view!=='draw'?null:{from,to:l,t0:null};});
let view='draw';
const cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','Drawing of the selected scale');stage.prepend(cv);ctx=cv.getContext('2d');
new ResizeObserver(()=>{const D=Math.min(2,devicePixelRatio||1);W=stage.clientWidth;HT=stage.clientHeight;cv.width=W*D;cv.height=HT*D;ctx.setTransform(D,0,0,D,0,0);dpr=D;cx=W/2;cy=(HT-30)/2;m=Math.min(W,HT-90);}).observe(stage);
let trans=null,dpr=1;

const sprites=new Map();
function ball(x,y,r,c,txt){if(x<-r||y<-r||x>W+r||y>HT+r||r<.4)return;
  if(r>150){paint(ctx,x,y,r,c,txt);return;}
  const q=Math.max(1,Math.round(r*2)/2),key=q+c[1]+(txt||'')+c[0]+dpr;let s=sprites.get(key);
  if(!s){if(sprites.size>500)sprites.clear();s=document.createElement('canvas');s.width=s.height=Math.ceil((2*q+4)*dpr);const g=s.getContext('2d');g.scale(dpr,dpr);paint(g,q+2,q+2,q,c,txt);sprites.set(key,s);}
  const w=s.width/dpr*r/q;ctx.drawImage(s,x-w*(q+2)/(s.width/dpr),y-w*(q+2)/(s.width/dpr),w,w);}
function paint(ctx,x,y,r,c,txt){const g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.05,x,y,r);g.addColorStop(0,c[0]);g.addColorStop(.5,c[1]);g.addColorStop(1,c[2]);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  if(txt&&r>8){ctx.font=`600 ${Math.max(9,Math.min(16,r*.75))}px ${MONO}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.strokeText(txt,x,y);ctx.fillStyle='#fff';ctx.fillText(txt,x,y);}}
function text(s,x,y,col='#c8d8e2',al='center',px=13){ctx.font=`${px}px ${MONO}`;ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.fillStyle=col;ctx.fillText(s,x,y);}
function ring(r,col,label,below){ctx.setLineDash([6,6]);ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.setLineDash([]);if(label)text(label,cx,below?cy+r+16:cy-r-7,col);}
/* scale bar: k = pixels per unit */
function bar(k,unit){const v=S.niceStep(m*.25/k*4,4),w=v*k,x=14,y=HT-(W<560?62:18);ctx.strokeStyle='#e2edf3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y-6);ctx.stroke();text(`${+v.toPrecision(2)} ${unit}`,x,y-11,'#e2edf3','left');}
function legend(items){items.forEach(([c,s],i)=>{const y=22+i*20;ctx.fillStyle=c;ctx.beginPath();ctx.arc(20,y,6,0,7);ctx.fill();text(s,33,y+4,'#c8d8e2','left');});}
const caption=s=>text(s,cx,W<560?HT-92:HT-58,'#9db3c0','center',12.5);
function rot(p,a,b){const c=Math.cos(a),s=Math.sin(a),x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,C=Math.cos(b),D=Math.sin(b);return[x,p[1]*C-z*D,p[1]*D+z*C];}

/* crystal seen along a cube edge; deeper layers are darker */
const layers=new Map();
function plane(c){if(layers.has(c))return layers.get(c);const L=[],n=Math.ceil(4.6/c.a);
  for(const k in c.atoms)for(const p of c.atoms[k].at){const z=Math.round(((1-p[2])%1)*c.layers);if(z>=c.layers)continue;
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)L.push({x:(i+p[0])*c.a,y:(j+p[1])*c.a,z,k,r:c.atoms[k].r,c:pal(c.atoms[k].col,z*.2)});}
  L.sort((a,b)=>b.z-a.z);layers.set(c,L);return L;}
function crystal(t){const c=S.info(0).v,k=m/2.76,hx=(W/2-24)/k,hy=1.3;
  for(const o of plane(c)){if(Math.abs(o.x)+o.r>hx||Math.abs(o.y)+o.r*.5>hy)continue;const q=o.x*43+o.y*71+o.z,v=.004;
    ball(cx+(o.x+v*Math.sin(t*5+q))*k,cy+(o.y+v*Math.cos(t*4.3+q*1.7))*k,o.r*k,o.c,o.k);}
  bar(k,'nm');if(c.layers>1)caption('seen along a cube edge; deeper layers are darker');}
const cells=new Map();
function cellAt(c,k,t,X,Y){if(!cells.has(c)){const o=S.cell(c);cells.set(c,{o,b:S.bonds(c,o)});}
  const{o,b}=cells.get(c),h=c.a/2,A=t*.25+.5,B=.38,pt=p=>{const q=rot(p,A,B);return[X+q[0]*k,Y-q[1]*k,q[2]];},list=[];
  const ln=(p,q,col,w)=>{const u=pt(p),v=pt(q);list.push({l:[u,v],col,w,z:(u[2]+v[2])/2});};
  for(const s of[-h,h])for(const u of[-h,h]){ln([-h,s,u],[h,s,u],'#5c8ca8',1.6);ln([s,-h,u],[s,h,u],'#5c8ca8',1.6);ln([s,u,-h],[s,u,h],'#5c8ca8',1.6);}
  b.forEach(q=>ln(q[0],q[1],'#c8d8e2',Math.max(2,.012*k)));
  for(const n in o)for(const p of o[n]){const u=pt(p);list.push({p:u,z:u[2],n});}
  list.sort((x,y)=>x.z-y.z);
  for(const q of list){if(q.l){ctx.strokeStyle=q.col;ctx.lineWidth=q.w;ctx.beginPath();ctx.moveTo(q.l[0][0],q.l[0][1]);ctx.lineTo(q.l[1][0],q.l[1][1]);ctx.stroke();}
    else ball(q.p[0],q.p[1],c.atoms[q.n].r*c.small*k,pal(c.atoms[q.n].col),q.n);}}
function cell(t){const c=S.info(1).v,k=m*.56/c.a;cellAt(c,k,t,cx,cy);
  legend(Object.keys(c.atoms).map(n=>[hex(c.atoms[n].col),n]));bar(k,'nm');caption(`${c.tab==='NaCl'||c.tab==='CsCl'?'ions':'atoms'} drawn at ${c.small*100}% of their size`);}
function water(t){const D=.276,b=.0957,th=104.5*Math.PI/180,k=m/.92,mol=[];
  for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;mol.push([D*Math.cos(a),D*Math.sin(a)]);}
  const hs=mol.map((o,i)=>{const n=mol[(i+1)%6],w=.05*Math.sin(t*2.1+i*1.9),f=Math.atan2(n[1]-o[1],n[0]-o[0])+w;return[f,f-th].map(q=>[o[0]+b*Math.cos(q),o[1]+b*Math.sin(q)]);});
  const X=p=>cx+p[0]*k,Y=p=>cy+p[1]*k;
  mol.forEach((o,i)=>{const n=mol[(i+1)%6],h=hs[i][0];ctx.setLineDash([5,6]);ctx.strokeStyle='#7ccdf0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(h),Y(h));ctx.lineTo(X(n),Y(n));ctx.stroke();ctx.setLineDash([]);});
  mol.forEach((o,i)=>{hs[i].forEach(h=>{ctx.strokeStyle='#a8c4d4';ctx.lineWidth=.02*k;ctx.beginPath();ctx.moveTo(X(o),Y(o));ctx.lineTo(X(h),Y(h));ctx.stroke();});
    ball(X(o),Y(o),.045*k,O,'O');hs[i].forEach(h=>ball(X(h),Y(h),.027*k,H,'H'));});
  text('δ⁻',X(mol[4])-.062*k,Y(mol[4])+5,'#ff9a8c');text('δ⁺',X(hs[4][1]),Y(hs[4][1])-.034*k,'#8ccdf8');
  text('(H₂O)₆ ring',cx,cy+5);legend([[O[1],'oxygen'],[H[1],'hydrogen'],['#7ccdf0','- - hydrogen bond']]);bar(k,'nm');}
const clouds=new Map(),COL={'1':'rgba(120,190,255,.62)','-1':'rgba(255,160,110,.7)'};
function dots(o){if(!clouds.has(o))clouds.set(o,S.cloud(o,o.n>1?9000:5000));return clouds.get(o);}
function atom(t){const o=S.info(3).v,k=m/2/(o.n===1?175:o.ext),A=t*.15,D=dots(o);
  for(const s of[1,-1]){ctx.fillStyle=COL[s];for(const p of D)if(p[3]===s){const q=rot(p,A,.3);ctx.fillRect(cx+q[0]*k-.8,cy-q[1]*k-.8,1.6,1.6);}}
  if(o.n===1)ring(S.A0*k,'#8fe388','a₀ = 52.9 pm');if(o.tab==='2s')ring(2*S.A0*k,'#8fe388','never found here: 106 pm');
  ring(o.r90*S.A0*k,'#9db3c0',`90% inside ${Math.round(o.r90*S.A0)} pm`);
  ctx.fillStyle='#ff9a5c';ctx.beginPath();ctx.arc(cx,cy,3.5,0,7);ctx.fill();text('proton',cx,cy+18,'#ffb888');
  if(o.n>1)legend([['#78beff','ψ positive'],['#ffa06e','ψ negative']]);
  bar(k,'pm');caption('proton not to scale: it is 60 000 times smaller than a₀');}
function nucleus(t){const o=S.info(4).v,k=m/2/(o.ext*1.2),A=t*.3,s=o.A>100?0:.08;
  S.nucleons(o).map((p,i)=>({q:rot([p[0]+s*Math.sin(t*3+i),p[1]+s*Math.cos(t*2.6+i*2),p[2]],A,.4),pr:p[3]})).sort((a,b)=>a.q[2]-b.q[2])
   .forEach(({q,pr})=>ball(cx+q[0]*k,cy-q[1]*k,.84*k,pr?P:N,pr?'p':'n'));
  ring(o.ext*k,'#dce8f0',`R = 1.2 ∛A = ${o.ext.toFixed(1)} fm`);legend([[P[1],o.Z+' protons'],[N[1],(o.A-o.Z)+' neutrons']]);bar(k,'fm');}
function quarks(t){const k=Math.min(m/2.2,W/4.3),s=S.colours(t);
  [['uud','proton',-1],['udd','neutron',1]].forEach(([f,name,side])=>{const X=cx+side*1.02*k,Y=cy,g=ctx.createRadialGradient(X,Y,0,X,Y,.84*k);
    g.addColorStop(0,'rgba(150,110,240,.34)');g.addColorStop(.8,'rgba(120,90,220,.18)');g.addColorStop(1,'rgba(120,90,220,.05)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,.84*k,0,7);ctx.fill();ctx.strokeStyle='#8c78d0';ctx.lineWidth=1.2;ctx.stroke();
    const q=[0,1,2].map(i=>{const a=t*.7*side+i*2.0944+.25*Math.sin(t*1.7+i*2),r=(.42+.09*Math.sin(t*1.3+i*2.4))*k;return[X+r*Math.cos(a),Y+r*Math.sin(a)];});
    const j=[(q[0][0]+q[1][0]+q[2][0])/3,(q[0][1]+q[1][1]+q[2][1])/3];
    q.forEach((p,i)=>{const dx=j[0]-p[0],dy=j[1]-p[1],l=Math.hypot(dx,dy);ctx.strokeStyle=s.pair.includes(i)?'#f0dc8c':'#b4a0e8';ctx.lineWidth=1.8;ctx.beginPath();
      for(let n=0;n<=40;n++){const u=n/40,w=Math.sin(u*Math.PI*9-t*8)*.028*k*Math.sin(u*Math.PI);ctx.lineTo(p[0]+dx*u-dy/l*w,p[1]+dy*u+dx/l*w);}ctx.stroke();});
    q.forEach((p,i)=>{const c=S.QCOL[s.c[i]];ball(p[0],p[1],.13*k,['#fff',c,c],f[i]);});
    text(name+' ('+f+')',X,Y+.84*k+18);text(side<0?'2/3 + 2/3 − 1/3 = +1':'2/3 − 1/3 − 1/3 = 0',X,Y+.84*k+35,'#9db3c0','center',12);});
  text('A gluon swaps two colours at a time; each nucleon always has one of each',cx,24,'#c8d8e2','center',W<560?9.5:12.5);
  bar(k,'fm');caption('quarks drawn far larger than their real size');}
/* ================= continuous zoom ================= */
const fmtX=x=>{const e=Math.floor(Math.log10(x)+1e-9),f=x/10**e,sup=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');return x<1000?String(+x.toPrecision(2)):`${f>=1.05&&f<9.95?f.toFixed(1)+' × ':''}10${sup(f>=9.95?e+1:e)}`;};
const LEN=[[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm'],[1e-12,'pm'],[1e-15,'fm'],[1e-18,'am']];
const len=x=>{if(x>=9.46e15)return(x/9.46e15).toPrecision(2).replace(/\.0$/,'')+' light-years';if(x>=1e12)return(+(x/1e12).toPrecision(2))+' billion km';if(x>=1e9)return(+(x/1e9).toPrecision(2))+' million km';for(const[u,n]of LEN)if(x>=u*.9995){const v=x/u;return(v>=100?Math.round(+v.toPrecision(2)):+v.toPrecision(2)).toLocaleString('en').replace(/,/g,' ')+' '+n;}return(x/1e-18).toPrecision(1)+' am';};
/* size in m, name, sentence, side-panel level */
const OBJ=[[1e-2,'Salt crystal','1 cm',0],[3e-4,'Grain of table salt','0.3 mm',0],[1e-5,'Animal cell','about 10 µm',0],[1e-7,'Virus','about 100 nm',0],[5.64e-10,'Salt unit cell','0.56 nm',1],[1.5e-10,'Carbon atom','0.15 nm',3],[5.5e-15,'Carbon-12 nucleus','5.5 fm',4],[1.68e-15,'Proton','1.7 fm',5]];
const S0=-1.72,S1=-18;let zs=S0,target=null,playing=false,zoomEl,playEl;
const clamp=x=>Math.max(0,Math.min(1,x));
function cube(k,size,rough){const s=size*k/1.75,p=[[0,-1],[.87,-.5],[.87,.5],[0,1],[-.87,.5],[-.87,-.5]].map(([x,y],i)=>[cx+x*s*(1+rough*Math.sin(i*5.1)),cy+y*s*(1+rough*Math.cos(i*3.7))]);
  [[5,0,1,'#dcebf4'],[5,4,3,'#93aebf'],[1,2,3,'#6f8a9c']].forEach(([a,b,c,col])=>{const mid=[cx+s*rough,cy-s*rough];ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(...mid);ctx.lineTo(...p[a]);ctx.lineTo(...p[b]);ctx.lineTo(...p[c]);ctx.closePath();ctx.fill();ctx.strokeStyle='#f2f8fc';ctx.lineWidth=1;ctx.stroke();});}
function animalCell(k){const r=5e-6*k,g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(120,200,170,.35)');g.addColorStop(1,'rgba(80,160,140,.55)');ctx.fillStyle=g;ctx.strokeStyle='#8fe3c0';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=60;i++){const a=i/60*2*Math.PI,q=r*(1+.05*Math.sin(3*a)+.03*Math.cos(5*a));ctx.lineTo(cx+q*Math.cos(a),cy+q*Math.sin(a));}ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(130,110,210,.75)';ctx.beginPath();ctx.ellipse(cx-r*.3,cy-r*.2,r*.32,r*.28,.4,0,7);ctx.fill();
  ctx.fillStyle='rgba(240,150,90,.7)';for(let i=0;i<9;i++){const a=i*2.4,q=r*(.45+.3*((i*37%10)/10));ctx.beginPath();ctx.ellipse(cx+q*Math.cos(a)+r*.15,cy+q*Math.sin(a)*.85+r*.1,r*.09,r*.045,a,0,7);ctx.fill();}}
function virus(k){const r=4e-8*k;ctx.strokeStyle='#f08a7a';ctx.lineWidth=Math.max(1,r*.05);for(let i=0;i<22;i++){const a=i/22*2*Math.PI;ctx.beginPath();ctx.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));ctx.lineTo(cx+r*1.2*Math.cos(a),cy+r*1.2*Math.sin(a));ctx.stroke();ball(cx+r*1.22*Math.cos(a),cy+r*1.22*Math.sin(a),r*.07,pal(0xf08a7a));}ball(cx,cy,r,pal(0xb05868));}
let ccloud=null;
function carbon(k){ccloud=ccloud||S.cloud(S.ORBITALS[0],5000,5);const f=7.5e-11/(1.6*S.A0)*k;ctx.fillStyle='rgba(120,190,255,.62)';for(const p of ccloud){const x=cx+p[0]*f,y=cy+p[1]*f;if(x>0&&x<W&&y>0&&y<HT)ctx.fillRect(x-.8,y-.8,1.6,1.6);}}
/* nucleus, proton and quark sit exactly inside one another: the front proton, then its first quark, is at the centre */
let inner=null;
function core(k,t){if(!inner){const p=S.nucleons(S.NUCLEI[1]),c=p.filter(q=>q[3]).sort((a,b)=>b[2]-a[2])[0];inner=p.map(q=>[(q[0]-c[0])*1e-15,(q[1]-c[1])*1e-15,q[2],q[3],q===c]).sort((a,b)=>a[2]-b[2]);}
  const off=.45e-15*k,rp=.84e-15*k;if(rp<1.2){ctx.fillStyle='#ff9a5c';ctx.beginPath();ctx.arc(cx,cy,2.5,0,7);ctx.fill();return;}
  const seeIn=clamp((Math.log10(rp/m)+.85)/.35);
  for(const q of inner){const x=cx+q[0]*k,y=cy-q[1]*k+off;if(!q[4]){ctx.globalAlpha=1-.75*seeIn;ball(x,y,rp,q[3]?P:N,q[3]?'p':'n');ctx.globalAlpha=1;continue;}
    ctx.globalAlpha=1-seeIn;ball(x,y,rp,P,seeIn<.3?'p':'');ctx.globalAlpha=1;
    if(seeIn>0){ctx.globalAlpha=seeIn;ctx.fillStyle='#1c1836';ctx.strokeStyle='#8c78d0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,Math.min(rp,1e5),0,7);ctx.fill();ctx.stroke();
      const c=S.colours(t),Q=[0,1,2].map(i=>{const a=-Math.PI/2+i*2.0944;return[x+off*Math.cos(a),y+off*Math.sin(a)];});
      Q.forEach((p,i)=>{ctx.strokeStyle='#b4a0e8';ctx.lineWidth=1.8;ctx.beginPath();const n=60,l=off;for(let j=0;j<=n;j++){const u=Math.min(1,j/n*Math.min(1,3*W/Math.max(l,1))),w=Math.sin(u*Math.PI*9-t*6)*Math.min(8,.05*l)*Math.sin(u*Math.PI);const dx=x-p[0],dy=y-p[1];ctx.lineTo(p[0]+dx*u-dy/l*w,p[1]+dy*u+dx/l*w);}ctx.stroke();});
      Q.forEach((p,i)=>{const col=S.QCOL[c.c[i]];ball(p[0],p[1],Math.min(9,.13*rp+3),['#fff',col,col],'');text('uud'[i],p[0]+15,p[1]+5,'#e2edf3','left');});ctx.globalAlpha=1;}}}
const SHAPE=[k=>cube(k,1e-2,0),k=>cube(k,3e-4,.07),animalCell,virus,(k,t)=>cellAt(S.CRYSTALS[0],k*1e-9,t,cx,cy),carbon];
function zoomView(t,dt){
  if(playing){zs=Math.max(S1,zs-dt*.42);if(zs<=S1)stop();}else if(target!==null){const d=target-zs,step=dt*Math.max(1.2,Math.abs(d)*2.2);if(Math.abs(d)<=step){zs=target;target=null;}else zs+=Math.sign(d)*step;}
  zoomEl.value=-zs;const w=10**zs,k=Math.min(W,HT-120)/w;cy=(HT-70)/2+12;
  const f=i=>OBJ[i][0]/w; // share of the view that object i fills
  let main=null;
  for(let i=0;i<6;i++){const a=f(i);let al=a<.02?0:clamp((Math.log10(a)+1.7)/.35);
    if(i===4)al=clamp((Math.log10(a)+1.7)/.35)*clamp((zs-(-9.55))/.18);
    if(i===5)al=clamp((-9.5-zs)/.2);else if(i<4)al*=1-clamp((Math.log10(a)-.5)/.45);
    if(al<=0)continue;ctx.globalAlpha=al;SHAPE[i](k,t);ctx.globalAlpha=1;}
  if(zs<-9.6)core(k,t);
  for(let i=0;i<8;i++){const a=f(i);if(a>.12&&a<4.5&&(i!==4||zs>-9.5)&&(i!==5||zs<-9.4)&&(main===null||Math.abs(Math.log(a/.55))<Math.abs(Math.log(f(main)/.55))))main=i;}
  let head,sub;
  if(main!==null){head=OBJ[main][1];sub=OBJ[main][2]+' across';}
  else if(zs<-16)[head,sub]=['Inside the proton','a quark still looks like a point: no size has ever been measured'];
  else if(zs<-10.4&&zs>-14)[head,sub]=['Inside the atom','nothing solid here, only the electron cloud; the nucleus is still a dot'];
  else{const nx=OBJ.findIndex((o,i)=>f(i)<=.12);[head,sub]=['Between two sizes',nx>0?`next: ${OBJ[nx][1].toLowerCase()}, ${OBJ[nx][2]}`:''];}
  const nw=W<560;ctx.font=`13px ${MONO}`;const long=!nw&&ctx.measureText(sub).width>W-410;ctx.fillStyle='rgba(10,15,22,.78)';ctx.fillRect(0,0,W,nw?92:long?76:58);
  text(head,14,24,'#5cc8f2','left',17);text(sub,14,nw?45:long?66:45,'#c8d8e2','left',nw?(sub.length>50?8.8:11):13);
  text(`view ${len(w)} wide`,nw?14:W-104,nw?64:24,'#e2edf3',nw?'left':'right',13);text(w<.0099?`${fmtX(.01/w)} times smaller than 1 cm`:'',nw?14:W-104,nw?82:45,'#ff9a5c',nw?'left':'right',13);
  // ruler: one step is a factor of ten
  const X=s=>22+(W-44)*(s-S0)/(S1-S0),y=HT-44;ctx.fillStyle='rgba(10,15,22,.85)';ctx.fillRect(0,HT-84,W,84);ctx.strokeStyle='#6d8496';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(S0),y);ctx.lineTo(X(S1),y);
  for(let e=-2;e>=-18;e--){ctx.moveTo(X(e),y);ctx.lineTo(X(e),y+(e%3?4:8));}ctx.stroke();
  for(let e=-3;e>=-18;e-=3)text({'-3':'1 mm','-6':'1 µm','-9':'1 nm','-12':'1 pm','-15':'1 fm','-18':'1 am'}[e],Math.min(X(e),W-20),y+19,'#9db3c0','center',11);
  OBJ.forEach((o,i)=>{const x=X(Math.log10(o[0])),on=i===main;ctx.fillStyle=on?'#ff9a5c':'#5cc8f2';ctx.beginPath();ctx.arc(x,y,on?5:3.5,0,7);ctx.fill();if(W>640)text(['crystal','grain','cell','virus','unit cell','atom','nucleus','proton'][i],x+(i===4?-14:i===5?12:i===6?-12:i===7?12:0),y-(i%2?11:25),on?'#ff9a5c':'#9db3c0','center',11);});
  S.follow(zs>-8?0:zs>-9.5?1:zs>-13?3:zs>-14.75?4:5);}
function stop(){playing=false;playEl.textContent='▶ Play';}
const AT=[-1.72,-9.02,-9.6,-9.65,-14.0,-14.65];

/* ================= scale model ================= */
const THINGS=[['Quark (upper limit)',1e-18],['Proton',1.68e-15],['Carbon-12 nucleus',5.5e-15],['Hydrogen atom (2a₀)',1.058e-10],['Water molecule',3e-10],['Salt unit cell',5.64e-10],['Virus',1e-7],['Animal cell',1e-5],['Grain of salt',3e-4]];
const DAILY=[['a grain of sand',5e-4],['a pea',.008],['a marble',.015],['a tennis ball',.067],['a football',.22],['a person',1.7],['a bus',12],['a football pitch',105],['the Eiffel Tower',330],['Mount Everest',8849],['a marathon',42195],['the distance Istanbul–Ankara',3.5e5],['the length of Türkiye',1.6e6],['the Earth',1.2742e7],['the distance to the Moon',3.844e8],['the Sun',1.39e9],['the distance to the Sun',1.496e11],['the distance to Neptune',4.5e12],['a light-year',9.46e15]];
const AS=[['a grain of sand, 0.5 mm',5e-4],['a pea, 8 mm',.008],['1 cm',.01],['a tennis ball, 6.7 cm',.067],['a football, 22 cm',.22],['a football pitch, 105 m',105],['the Earth, 12 742 km',1.2742e7]];
function like(x){if(x<1e-4)return x<1e-9?'far too small to see':'too small to see';let b=DAILY[0];for(const d of DAILY)if(Math.abs(Math.log(x/d[1]))<Math.abs(Math.log(x/b[1])))b=d;const q=x/b[1];return q>.8&&q<1.25?`about the size of ${b[0]}`.replace('the size of the distance','').replace('the size of the length','the length').replace('the size of a light-year','a light-year').replace('  ',' '):`${+q.toPrecision(2)} × ${b[0]}`;}
function modelPanel(p){p.innerHTML=`<h2>Scale model</h2><p>Choose something invisible, pretend that it is as big as an everyday object, and see how big everything else becomes.</p>
  <div class="row"><label>If a <select id="m1">${THINGS.slice(1).map((o,i)=>`<option value="${i+1}">${o[0].toLowerCase()}</option>`).join('')}</select></label><label>were as big as <select id="m2">${AS.map((o,i)=>`<option value="${i}">${o[0]}</option>`).join('')}</select></label></div>
  <p class="read" id="m3" role="status"></p><table><thead><tr><th>Object</th><th>Real size</th><th>Size in the model</th><th>Compare with</th></tr></thead><tbody id="m4"></tbody></table>`;
  const a=p.querySelector('#m1'),b=p.querySelector('#m2');b.value=2;
  const go=()=>{const o=THINGS[+a.value],k=AS[+b.value][1]/o[1];
    p.querySelector('#m3').textContent=`Everything is enlarged ${fmtX(k)} times. The electron of a hydrogen atom would most often be found ${len(5.29177e-11*k)} from its proton.`;
    p.querySelector('#m4').innerHTML=THINGS.map((q,i)=>`<tr class="${i===+a.value?'on':''}"><td>${q[0]}</td><td class="n">${i?'':'&lt; '}${len(q[1])}</td><td class="n">${i?'':'&lt; '}${q[1]*k<1e-18?'below 1 am':len(q[1]*k)}</td><td>${i===+a.value?'your choice':like(q[1]*k)}</td></tr>`).join('');};
  a.onchange=b.onchange=go;go();}

/* ================= energy scale ================= */
const HC=197.32698,ME=510998.95,MN=938.92e6; // ħc in eV·nm, masses in eV
const kin=(L,M)=>{const pc=HC/(L*1e9);return pc*pc/(Math.sqrt(pc*pc+M*M)+M);};
const en=E=>{for(const[u,n]of[[1e9,'GeV'],[1e6,'MeV'],[1e3,'keV'],[1,'eV'],[1e-3,'meV'],[1e-6,'µeV']])if(E>=u*.9995)return+(E/u).toPrecision(3)+' '+n;return(E/1e-9).toPrecision(2)+' neV';};
const EN=[[2.76e-10,.21,'hydrogen bond, 0.2 eV',10,4,'left'],[2.82e-10,7.9,'salt, 7.9 eV per ion pair',6,-11,'left'],[5.29e-11,13.6,'hydrogen atom, 13.6 eV',10,16,'left'],[2.75e-15,7.68e6,'carbon nucleus, 7.7 MeV per nucleon',-10,10,'right'],[.84e-15,9.38e8,'proton, 938 MeV',-10,-4,'right']];
function energyPanel(p){p.innerHTML=`<h2>Smaller means more energy</h2><p>A particle confined to a region of size L has a momentum of at least about ħ/L (uncertainty principle), so it must have kinetic energy. The lines show this energy for an electron and for a nucleon. The points are real systems.</p>
  <div class="row"><label for="e1">Size L</label><input id="e1" type="range" min="9" max="15.5" step="0.001" value="${-Math.log10(5.29177e-11)}"></div><p class="read" id="e2" role="status"></p>
  <canvas role="img" aria-label="Energy against size, both on logarithmic scales"></canvas><p id="e3"></p>`;
  const c=p.querySelector('canvas'),e=p.querySelector('#e1');
  const go=()=>{const L=10**-e.value;p.querySelector('#e2').textContent=`L = ${len(L)}:  electron ${en(kin(L,ME))},  nucleon ${en(kin(L,MN))}`;
    p.querySelector('#e3').textContent=L>2e-10?'Energies of a few eV or less: chemistry, light and batteries work here.':L>2e-11?'Near 53 pm the electron line passes exactly through the 13.6 eV of hydrogen. This is why atoms have the size they have.':L>1e-14?'Few systems live here: atoms are much larger and nuclei much smaller.':'An electron squeezed into a nucleus would need tens of MeV, far more than the nuclear binding energy. This is why nuclei contain no electrons, while a nucleon needs only a few MeV.';draw(L);};
  function draw(L){const w=c.clientWidth,h=c.clientHeight;if(!w)return;const D=Math.min(3,devicePixelRatio||1),g=c.getContext('2d');c.width=w*D;c.height=h*D;g.scale(D,D);
    const x0=58,y0=10,gw=w-x0-12,gh=h-y0-44,X=l=>x0+gw*(-9-Math.log10(l))/6.7,Y=E=>y0+gh*(10-Math.log10(E))/13;g.font=`11.5px ${MONO}`;g.lineWidth=1;g.strokeStyle='#22313f';g.fillStyle='#9db3c0';
    g.textAlign='center';for(const[s,n]of[[1e-9,'1 nm'],[1e-10,'0.1 nm'],[1e-12,'1 pm'],[1e-14,'10 fm'],[1e-15,'1 fm']]){g.beginPath();g.moveTo(X(s),y0);g.lineTo(X(s),y0+gh);g.stroke();if(w>=560||s!==1e-10)g.fillText(n,X(s)+(s===1e-9?10:0),y0+gh+16);}
    g.textAlign='right';for(const[E,n]of[[1e9,'1 GeV'],[1e6,'1 MeV'],[1e3,'1 keV'],[1,'1 eV'],[1e-3,'1 meV']]){g.beginPath();g.moveTo(x0,Y(E));g.lineTo(x0+gw,Y(E));g.stroke();g.fillText(n,x0-6,Y(E)+4);}
    g.textAlign='center';g.fillText('size L (smaller to the right)',x0+gw/2,h-8);
    g.save();g.beginPath();g.rect(x0,y0,gw,gh);g.clip();
    for(const[M,col,n,l0]of[[ME,'#5cc8f2','electron',2e-12],[MN,'#8fe388','nucleon',6e-13]]){g.strokeStyle=col;g.lineWidth=2;g.beginPath();for(let i=0;i<=100;i++){const l=10**(-9-6.7*i/100);i?g.lineTo(X(l),Y(kin(l,M))):g.moveTo(X(l),Y(kin(l,M)));}g.stroke();g.fillStyle=col;g.textAlign=M===ME?'right':'left';g.fillText(n,X(l0)+(M===ME?-10:10),Y(kin(l0,M))+(M===ME?-4:12));}
    g.setLineDash([5,5]);g.strokeStyle='#9db3c0';g.lineWidth=1.2;g.beginPath();g.moveTo(x0,Y(.0253));g.lineTo(x0+gw,Y(.0253));g.stroke();g.fillStyle='#9db3c0';g.textAlign='right';g.fillText('heat at room temperature, 25 meV',x0+gw-6,Y(.0253)-6);
    g.strokeStyle='#ff9a5c';g.beginPath();g.moveTo(X(L),y0);g.lineTo(X(L),y0+gh);g.stroke();g.setLineDash([]);
    EN.forEach(([l,E,n,dx,dy,al],i)=>{g.fillStyle='#ffcf6a';g.beginPath();g.arc(X(l),Y(E),4.5,0,7);g.fill();if(w<560){dx=i<3?8:-8;n=n.split(',')[0];if(i===1){dx=-2;dy=-9;al='center';n='salt';}}g.textAlign=al;g.lineWidth=3;g.strokeStyle='#0a0f16';g.strokeText(n,X(l)+dx,Y(E)+dy);g.fillText(n,X(l)+dx,Y(E)+dy);});
    g.restore();}
  e.oninput=go;new ResizeObserver(go).observe(c);go();}

/* ================= views ================= */
const bar0=document.createElement('div');bar0.id='views';bar0.setAttribute('role','group');bar0.setAttribute('aria-label','View');stage.parentNode.prepend(bar0);
const VIEWS=[['draw','Drawings'],['zoom','Continuous zoom'],['model','Scale model'],['energy','Energy scale']];let panel=null;
const vb=VIEWS.map(([k,n])=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=n;b.onclick=()=>setView(k);bar0.append(b);return b;});
zoomEl=Object.assign(document.createElement('input'),{type:'range',id:'zoom',min:-S0,max:-S1,step:.005,hidden:true});zoomEl.setAttribute('aria-label','Zoom, one step is a factor of ten');
zoomEl.oninput=()=>{stop();target=null;zs=-zoomEl.value;};
playEl=Object.assign(document.createElement('button'),{type:'button',id:'play',className:'btn',textContent:'▶ Play',hidden:true});playEl.onclick=()=>{if(playing)return stop();target=null;if(zs<S1+.2)zs=S0;playing=true;playEl.textContent='❚❚ Pause';};
stage.append(zoomEl,playEl);
cv.addEventListener('wheel',e=>{if(view!=='zoom')return;e.preventDefault();stop();target=null;zs=Math.max(S1,Math.min(S0,zs-Math.max(-80,Math.min(80,-e.deltaY))*.0016));},{passive:false});
function setView(k){view=k;trans=null;stop();vb.forEach((b,i)=>b.setAttribute('aria-pressed',VIEWS[i][0]===k));
  document.getElementById('nav').style.display=k==='draw'?'':'none';zoomEl.hidden=playEl.hidden=k!=='zoom';stage.classList.toggle('free',k==='model'||k==='energy');
  if(panel){panel.remove();panel=null;}if(k==='model'||k==='energy'){panel=document.createElement('section');panel.className='panel';stage.append(panel);(k==='model'?modelPanel:energyPanel)(panel);}
  cy=(HT-30)/2;if(k==='zoom'){zs=AT[S.level];target=null;}}
S.hooks.tab=l=>{if(view==='zoom'&&l!==2){stop();target=AT[l];return true;}if(view!=='draw')setView('draw');return false;};
S.setView=setView;S.zoomTo=s=>{zs=s;target=null;};
const DRAW=[crystal,cell,water,atom,nucleus,quarks];

function layer(i,t,scale,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,cy);ctx.scale(scale,scale);ctx.translate(-cx,-cy);DRAW[i](t);ctx.restore();}
let last=0;setView('draw');
function frame(ts){requestAnimationFrame(frame);if(!W||view==='model'||view==='energy'){last=ts;return;}
  const t=S.still?2:ts/1000;ctx.fillStyle='#0a0f16';ctx.fillRect(0,0,W,HT);
  if(view==='zoom'){zoomView(t,Math.min(.1,(ts-last)/1000));last=ts;return;}last=ts;
  if(trans){if(trans.t0===null)trans.t0=ts;const u=S.still?1:Math.min(1,(ts-trans.t0)/800),inw=trans.to>trans.from;
    if(u<.5){const e=u*2;layer(trans.from,t,inw?1+4*e*e:1-.8*e,1-e);}else{const e=(1-u)*2;layer(trans.to,t,inw?1-.8*e:1+4*e*e,1-e);}
    if(u>=1)trans=null;
  }else layer(S.level,t,1,1);}
requestAnimationFrame(frame);
})();
