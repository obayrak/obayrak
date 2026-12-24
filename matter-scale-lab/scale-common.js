/* Matter Scale Explorers I–III: shared data, potentials, layout and controls.
   Every potential is in real units; sources are named in the notes. */
(function(){
'use strict';
const KE2=1.43996448;                     // e²/4πε₀ in eV·nm (= MeV·fm)
const HBC=.1973270;                       // ħc in GeV·fm
const A0=52.9177;                         // Bohr radius in pm

/* ---------- potentials: f(r, v) with adjustable parameters v ---------- */
const P=(name,v,min,max,step,unit='')=>({name,v,min,max,step,unit});
function born(M,r0,n,o){const A=M*KE2,B0=A*Math.pow(r0,n-1)/n;
  /* the repulsion keeps its strength at r0 when the exponent changes */
  return Object.assign({x:'r (nm)',y:'U (eV)',d:3,real:r0,f:(r,v)=>-A/r+v[1]*B0*Math.pow(r0,-n)*Math.pow(r0/r,v[0]),
    par:[P('Repulsion exponent n',n,5,14,.5),P('Repulsion strength',1,.4,2.5,.05,'×')]},o);}
function morse(D,r0,b,o){return Object.assign({x:'r (nm)',y:'U (eV)',d:3,f:(r,v)=>{const e=Math.exp(-v[2]*(r-v[1]));return v[0]*(e*e-2*e);},
    par:[P('Well depth D',D,+(D*.4).toPrecision(2),+(D*1.8).toPrecision(2),D>1?.05:.01,' eV'),P('Bond length r₀',r0,+(r0*.8).toFixed(3),+(r0*1.2).toFixed(3),.001,' nm'),P('Stiffness β',b,+(b*.5).toFixed(1),+(b*1.6).toFixed(1),.1,' /nm')]},o);}
function coulomb(n,mark,r,u){return{title:'Coulomb potential of the nucleus',x:'r (pm)',y:'U (eV)',r,d:0,u:v=>[u[0]*v[0]*v[0],u[1]*v[0]],
  f:(r,v)=>-1000*KE2*v[0]/r,line:v=>{const E=-13.6057*v[0]*v[0]/(n*n);return[E,`E${'₁₂₃'[n-1]} = −${(-E).toFixed(E>-10?2:1)} eV`];},mark:v=>[mark*A0/v[0],'most probable r'],
  par:[P('Nuclear charge Z',1,1,4,1)],
  note:n===1?'U = −Ze²/4πε₀r. For hydrogen, a classical electron with energy E₁ could not go beyond 2a₀ = 106 pm; the quantum electron is found there 24% of the time.':'U = −Ze²/4πε₀r. The curve is the same as for 1s; a higher level lies closer to zero, so the electron spreads farther out.'};}
const reid={title:'Nucleon–nucleon potential (Reid ¹S₀)',x:'r (fm)',y:'U (MeV)',r:[.45,3],u:[-200,200],d:2,
  f:(r,v)=>{const x=.7*r;return(-10.463*Math.exp(-x)-v[1]*1650.6*Math.exp(-4*x)+v[0]*6484.2*Math.exp(-7*x))/x;},
  par:[P('Repulsive core',1,.7,1.5,.05,'×'),P('Mid-range attraction',1,.6,1.3,.05,'×')],
  note:'Reid soft-core potential (1968): one-pion (Yukawa) attraction at long range, stronger attraction near 1 fm and a repulsive core that keeps nucleons apart.'};

/* ---------- crystals: conventional cell edge a (nm), atoms in cell units ---------- */
const FCC=[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]],sh=(l,d)=>l.map(p=>p.map((v,i)=>(v+d[i])%1));
const CRYSTALS=[
 {tab:'NaCl',a:.564,h:2,small:.4,layers:1,atoms:{'Na⁺':{r:.102,col:0x4a90f0,at:FCC},'Cl⁻':{r:.181,col:0xf0883c,at:sh(FCC,[.5,0,0])}},
  info:{desc:'A crystal is a solid whose atoms repeat in a regular pattern in all three directions. In table salt (NaCl), Na⁺ and Cl⁻ ions alternate along each cube axis. The cubic shape and flat cleavage faces of a salt grain come from this order.',
   facts:[['Na–Cl distance','0.282 nm'],['Unit cells per cm³','5.6 × 10²¹'],['Lattice','face-centred cubic'],['Bonding','ionic'],['Typical energy','7.9 eV per ion pair']],
   pot:born(1.747565,.282,9,{title:'Lattice energy per ion pair',r:[.15,1],u:[-10,6],note:'Coulomb energy of the whole crystal (Madelung constant 1.7476) plus Born repulsion ∝ 1/rⁿ. The minimum is the real nearest-neighbour distance.'})},
  cell:{desc:'The conventional cubic cell rebuilds the whole crystal when it is repeated. Na⁺ ions sit at the corners and face centres; Cl⁻ ions sit at the edge centres and the body centre. Each ion has 6 nearest neighbours of opposite charge.',
   facts:[['Cell edge a','0.564 nm'],['Ions per cell','4 Na⁺ + 4 Cl⁻'],['Ionic radii','Na⁺ 0.102, Cl⁻ 0.181 nm'],['Nearest neighbours','6'],['Typical energy','5.4 eV per free pair']],
   pot:born(1,.236,9,{title:'One free Na⁺–Cl⁻ pair',r:[.13,1],u:[-8,6],note:'Coulomb attraction plus Born repulsion ∝ 1/rⁿ. A free pair settles at 0.236 nm; inside the crystal the other neighbours stretch this to 0.282 nm.'})}},
 {tab:'CsCl',a:.4123,h:3,small:.4,layers:2,atoms:{'Cs⁺':{r:.174,col:0xa070e0,at:[[0,0,0]]},'Cl⁻':{r:.181,col:0xf0883c,at:[[.5,.5,.5]]}},
  info:{desc:'Cs⁺ is much larger than Na⁺, so eight Cl⁻ ions fit around it instead of six. Each kind of ion forms a simple cubic lattice, shifted by half a body diagonal. This is not a body-centred cubic lattice, because the centre ion is different.',
   facts:[['Cs–Cl distance','0.357 nm'],['Unit cells per cm³','1.4 × 10²²'],['Lattice','simple cubic'],['Bonding','ionic'],['Typical energy','6.4 eV per ion pair']],
   pot:born(1.762675,.357,10.5,{title:'Lattice energy per ion pair',r:[.2,1],u:[-9,6],note:'As for NaCl, with Madelung constant 1.7627. The larger ions stay farther apart, so the lattice energy is smaller.'})},
  cell:{desc:'One Cs⁺ at each corner and one Cl⁻ at the body centre. The eight corner ions are each shared by eight cells, so the cell contains one Cs⁺ and one Cl⁻.',
   facts:[['Cell edge a','0.412 nm'],['Ions per cell','1 Cs⁺ + 1 Cl⁻'],['Ionic radii','Cs⁺ 0.174, Cl⁻ 0.181 nm'],['Nearest neighbours','8'],['Typical energy','4.5 eV per free pair']],
   pot:born(1,.2906,10.5,{title:'One free Cs⁺–Cl⁻ pair',r:[.17,1],u:[-7,6],note:'A free CsCl molecule has a bond length of 0.291 nm; in the crystal it grows to 0.357 nm because each ion shares its attraction among eight neighbours.'})}},
 {tab:'Diamond',a:.3567,h:2,small:.5,layers:4,bond:.1546,atoms:{'C':{r:.0772,col:0x9fb4c4,at:FCC.concat(sh(FCC,[.25,.25,.25]))}},
  info:{desc:'Every carbon atom shares electrons with four neighbours at the corners of a tetrahedron. These strong, directed covalent bonds make diamond the hardest natural material, even though its atoms fill only 34% of the space.',
   facts:[['C–C distance','0.154 nm'],['Unit cells per cm³','2.2 × 10²²'],['Lattice','face-centred cubic, 2 atoms'],['Bonding','covalent'],['Typical energy','3.6 eV per bond']],
   pot:morse(3.6,.1545,19.7,{title:'One C–C covalent bond (Morse)',real:.1545,r:[.1,.4],u:[-5,4],note:'Morse curve with the C–C bond energy (about 346 kJ/mol) and stiffness. The bond breaks when it is stretched far beyond the minimum.'})},
  cell:{desc:'A face-centred cubic arrangement with four more atoms inside, a quarter of the way along the body diagonals. Each atom has only four nearest neighbours, and the angle between any two bonds is 109.5°.',
   facts:[['Cell edge a','0.357 nm'],['Atoms per cell','8'],['Bond angle','109.5°'],['Nearest neighbours','4'],['Space filled','34%']],pot:null}},
 {tab:'Copper',a:.3615,h:3,small:.45,layers:2,atoms:{'Cu':{r:.1278,col:0xd98250,at:FCC}},
  info:{desc:'In a metal the outer electrons move freely and hold the positive ions together. The bonds have no fixed direction, so the atoms pack as closely as possible. Close-packed layers can slide over each other, which is why copper bends instead of breaking.',
   facts:[['Cu–Cu distance','0.256 nm'],['Unit cells per cm³','2.1 × 10²²'],['Lattice','face-centred cubic'],['Bonding','metallic'],['Typical energy','3.5 eV per atom']],
   pot:morse(.3429,.2866,13.59,{title:'Cu–Cu effective pair (Morse)',real:.2866,r:[.2,.8],u:[-.5,.5],note:'Morse pair potential of Girifalco and Weizer (1959). In the crystal, more distant neighbours pull the atoms closer than this minimum, to 0.256 nm.'})},
  cell:{desc:'Copper atoms sit at the corners and face centres of the cube. The atoms touch along the face diagonals, so each has 12 nearest neighbours. This is the densest possible packing of equal spheres.',
   facts:[['Cell edge a','0.3615 nm'],['Atoms per cell','4'],['Atomic radius','0.128 nm'],['Nearest neighbours','12'],['Space filled','74%']],pot:null}}
];
for(const c of CRYSTALS)if(!c.cell.pot)c.cell.pot=c.info.pot;
/* all atoms with |x|,|y|,|z| ≤ h cells, centred on an atom site: {kind:[[x,y,z] nm]} */
function block(c,h=c.h){const o={};for(const k in c.atoms){o[k]=[];for(let i=-h-1;i<=h;i++)for(let j=-h-1;j<=h;j++)for(let l=-h-1;l<=h;l++)for(const p of c.atoms[k].at){const q=[i+p[0],j+p[1],l+p[2]];if(q.every(v=>Math.abs(v)<=h+1e-6))o[k].push(q.map(v=>v*c.a));}}return o;}
/* one conventional cell with its shared corner, edge and face atoms, centred on the origin */
function cell(c){const o={};for(const k in c.atoms){o[k]=[];for(const p of c.atoms[k].at)for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let l=0;l<2;l++){const q=[p[0]+i,p[1]+j,p[2]+l];if(q.every(v=>v<=1+1e-6))o[k].push(q.map(v=>(v-.5)*c.a));}}return o;}
function bonds(c,o){if(!c.bond)return[];const l=Object.values(o).flat(),b=[];l.forEach((p,i)=>{for(let j=i+1;j<l.length;j++)if(Math.hypot(p[0]-l[j][0],p[1]-l[j][1],p[2]-l[j][2])<c.bond)b.push([p,l[j]]);});return b;}

/* ---------- hydrogen states: radial function and angular part, r in a₀, axis along y ---------- */
const ORBITALS=[
 {tab:'1s',n:1,ext:150,max:12,mp:1,R:r=>Math.exp(-r),Y:()=>1,Ymax:1,
  desc:'One electron is bound to one proton. The electron has no orbit: |ψ|² gives the probability of finding it at each point. Each dot here is one simulated measurement of its position in the 1s ground state.',r:[8,300],u:[-80,5]},
 {tab:'2s',n:2,ext:520,max:30,mp:5.236,R:r=>(2-r)*Math.exp(-r/2),Y:()=>1,Ymax:1,
  desc:'The 2s state is round like 1s but about four times larger. It has an empty shell at 2a₀ = 106 pm, where the wave function changes sign and the electron is never found. The two colours show the two signs of ψ.',r:[20,1000],u:[-20,2]},
 {tab:'2p',n:2,ext:480,max:30,mp:4,R:r=>r*Math.exp(-r/2),Y:c=>c,Ymax:1,
  desc:'The 2p state has two lobes with opposite signs of ψ (two colours) and an empty plane between them. Here the lobes point along y; two more 2p states point along x and z. In many-electron atoms these shapes give chemical bonds their directions.',r:[20,1000],u:[-20,2]},
 {tab:'3d',n:3,ext:1000,max:55,mp:9,R:r=>r*r*Math.exp(-r/3),Y:c=>3*c*c-1,Ymax:2,
  desc:'This 3d state (m = 0) has two lobes along y and a ring around the middle, with the opposite sign of ψ. There are five 3d states. Partly filled d states give transition metals such as iron and copper their magnetism and colours.',r:[40,1800],u:[-8,1]}];
const SUP=['','²','³'];
for(const o of ORBITALS){ // radius that holds 90% of the probability, and the mean radius
  const N=6000,d=o.max/N;let s=0,m=0;const w=[];for(let i=1;i<=N;i++){const r=i*d,p=(r*o.R(r))**2;s+=p;m+=p*r;w.push(s);}
  o.r90=(w.findIndex(v=>v>.9*s)+1)*d;o.mean=m/s;
  o.facts=[['Energy',`−${(13.6057/o.n**2).toFixed(o.n>1?2:1)} eV`],['Most probable radius',`${o.mp===1?'a₀':+o.mp.toFixed(1)+' a₀'} = ${(o.mp*A0).toFixed(o.n>1?0:1)} pm`],['Mean radius',`${+o.mean.toFixed(1)} a₀ = ${(o.mean*A0).toFixed(0)} pm`],['90% probability inside',`${(o.r90*A0).toFixed(0)} pm`],['Atom / proton size','about 60 000']];
  if(o.n>1)o.facts[4]=['Energy rule','−13.6 eV / n²'];
  o.pot=coulomb(o.n,o.mp,o.r,o.u);}
/* n electron positions drawn from |ψ|² (pm) with the sign of ψ: [x,y,z,sign] */
function cloud(o,n,seed=7){const R=rng(seed),out=[];let top=0;for(let i=1;i<2000;i++){const r=i*o.max/2000;top=Math.max(top,(r*o.R(r))**2);}
  while(out.length<n){const r=R()*o.max;if(R()*top>(r*o.R(r))**2)continue;let c;do c=2*R()-1;while(R()*o.Ymax**2>o.Y(c)**2);
    const s=Math.sqrt(1-c*c),f=2*Math.PI*R(),q=r*A0;out.push([q*s*Math.cos(f),q*c,q*s*Math.sin(f),o.R(r)*o.Y(c)<0?-1:1]);}return out;}

/* ---------- nuclei ---------- */
const NUCLEI=[['⁴He','helium-4',2,4,28.3,1.68,'The alpha particle: two protons and two neutrons. It is unusually strongly bound for its size, so heavy nuclei can emit it whole in alpha decay.'],
 ['¹²C','carbon-12',6,12,92.2,2.47,'The nucleus holds almost all of the mass of an atom. Here are the 6 protons and 6 neutrons of carbon-12. The nuclear force binds them against the electric repulsion of the protons, but only acts over a few femtometres.'],
 ['¹⁶O','oxygen-16',8,16,127.6,2.70,'With 8 protons and 8 neutrons, both numbers are “magic”: they fill complete shells. This makes oxygen-16 very stable.'],
 ['²⁰⁸Pb','lead-208',82,208,1636.4,5.50,'With 208 nucleons, lead has 52 times as many as helium but only 3.7 times the radius, because the volume grows with A and the radius with ∛A. The 44 extra neutrons add attraction without electric repulsion.']
].map(([tab,name,Z,A,B,rc,desc])=>({tab,name,Z,A,ext:1.2*Math.cbrt(A),desc,
  facts:[['Radius 1.2 ∛A',(1.2*Math.cbrt(A)).toFixed(1)+' fm'],['Measured charge radius (rms)',rc.toFixed(2)+' fm'],['Binding energy',B+' MeV'],['Typical energy',(B/A).toFixed(1)+' MeV per nucleon'],['Density','2.3 × 10¹⁷ kg/m³']]}));
/* packs A nucleons into a ball; each is [x,y,z,isProton] in fm */
function nucleons(N){if(N.p)return N.p;const R=rng(11+N.A),r0=N.ext,p=[];
  for(let i=0;i<N.A;i++){let q;do q=[0,1,2].map(()=>2*R()-1);while(Math.hypot(...q)>1);p.push(q.map(v=>v*r0));}
  const n=N.A>100?110:260;for(let it=0;it<n;it++){const pull=it<n-35?.02:0;for(const q of p)for(let k=0;k<3;k++)q[k]*=1-pull;
    for(let rep=0;rep<2;rep++)for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const d=[0,1,2].map(k=>p[j][k]-p[i][k]),l=Math.hypot(...d);if(l<1.95){const f=(1.95-l)/2/(l||1);for(let k=0;k<3;k++){p[i][k]-=d[k]*f;p[j][k]+=d[k]*f;}}}}
  const c=[0,1,2].map(k=>p.reduce((s,q)=>s+q[k],0)/p.length);p.forEach((q,i)=>{for(let k=0;k<3;k++)q[k]-=c[k];q[3]=i<N.Z;});
  /* swap labels while that lowers the number of touching proton pairs */
  const near=p.map((q,i)=>p.map((_,j)=>j).filter(j=>j!==i&&Math.hypot(q[0]-p[j][0],q[1]-p[j][1],q[2]-p[j][2])<2.4)),pp=i=>near[i].filter(j=>p[j][3]).length;
  for(let t=0;t<N.A*60;t++){const i=Math.floor(R()*N.A),j=Math.floor(R()*N.A);if(p[i][3]===p[j][3])continue;const a=p[i][3]?i:j,b=a===i?j:i;if(pp(b)-(near[b].includes(a)?1:0)<pp(a)){p[a][3]=false;p[b][3]=true;}}
  return N.p=p;}

const LEVELS=[
 {tab:'Crystal',size:'1 cm',key:'crystal'},{tab:'Unit cell',size:'0.56 nm',key:'crystal'},
 {tab:'Molecule',size:'0.3 nm',name:'Water molecules',scale:'H₂O, about 0.3 nm across',ext:.36,
  desc:'A water molecule is bent, so its oxygen side is slightly negative and its hydrogen side slightly positive. A hydrogen of one molecule is attracted to the oxygen of the next: a hydrogen bond (dashed). These bonds give water its high boiling point and surface tension.',
  facts:[['O–H bond','0.0957 nm'],['H–O–H angle','104.5°'],['O···O distance','about 0.28 nm'],['Typical energy','0.2 eV per hydrogen bond']],
  pot:{title:'Lennard-Jones, O···O (SPC/E water)',x:'r (nm)',y:'U (kJ/mol)',r:[.24,1],u:[-2,2],d:3,real:null,f:(r,v)=>{const s=Math.pow(v[1]/r,6);return 4*v[0]*(s*s-s);},
   par:[P('Well depth ε',.65,.1,1.9,.05,' kJ/mol'),P('Size σ',.3166,.26,.4,.0002,' nm')],
   note:'Only the van der Waals part. The much stronger hydrogen bond (about 20 kJ/mol) comes from the electric charges and pulls the molecules closer, to about 0.28 nm.'}},
 {tab:'Atom',size:'100 pm',key:'atom'},{tab:'Nucleus',size:'5 fm',key:'nucleus'},
 {tab:'Quarks',size:'< 1 am',name:'Quarks and gluons',scale:'proton 1.7 fm across; quarks below 10⁻¹⁸ m',ext:.84,
  desc:'A proton contains two up quarks and one down quark; a neutron contains one up and two down. Gluons bind them and keep changing their colour charge, while the three colours together always stay neutral. A single quark has never been observed.',
  facts:[['Charges','u +2/3 e, d −1/3 e'],['Gluon types','8'],['Quark size','< 10⁻¹⁸ m (no size seen)'],['Quark share of proton mass','about 1%'],['Typical energy','938 MeV (proton mass)']],
  pot:{title:'Quark–antiquark (Cornell) potential',x:'r (fm)',y:'U (GeV)',r:[.05,1.5],u:[-1.5,1.5],d:2,f:(r,v)=>-v[0]*HBC/r+r*v[1],
   par:[P('Coulomb strength κ',.52,.1,1,.02),P('String tension σ',.925,0,1.5,.025,' GeV/fm')],
   note:'U = −κ/r + σr, fitted to heavy quark pairs. The linear part means confinement: with σ = 0 the quarks could escape. In reality the string breaks near 1.2 fm by making a new quark pair.'}}
];
const VARIANTS={crystal:CRYSTALS,atom:ORBITALS,nucleus:NUCLEI},chosen={crystal:0,atom:0,nucleus:1};
/* everything the side panel and the drawings need to know about level l */
function info(l){const L=LEVELS[l],v=L.key&&VARIANTS[L.key][chosen[L.key]];
  if(l===0)return{name:v.tab+' crystal',scale:'1 cm crystal, lattice magnified tens of millions of times',...v.info,v,ext:v.h*v.a};
  if(l===1)return{name:v.tab+' unit cell',scale:`cube edge a = ${v.a} nm`,...v.cell,v,ext:v.a/2};
  if(l===3)return{name:`Hydrogen atom, ${v.tab} state`,scale:`90% of the cloud is ${Math.round(2*v.r90*A0/10)*10} pm across`,desc:v.desc,facts:v.facts,pot:v.pot,v,ext:v.ext};
  if(l===4)return{name:`Atomic nucleus: ${v.tab}`,scale:`${v.name}, about ${(2*v.ext).toFixed(v.A>100?0:1)} fm across`,desc:v.desc,facts:v.facts,pot:reid,v,ext:v.ext};
  return L;}

/* ---------- geometry shared by the 2D and 3D pages (nm, pm or fm) ---------- */
function rng(seed){return()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* colour charges (0 red, 1 green, 2 blue) of three quarks; a gluon swaps two of them every 1.6 s */
function colours(t){const c=[0,1,2],n=Math.floor(t/1.6)%6;let pair=[0,1];for(let i=0;i<=n;i++){pair=[[0,1],[1,2],[2,0]][i%3];if(i<n){const[a,b]=pair;[c[a],c[b]]=[c[b],c[a]];}}return{c,pair,phase:t/1.6%1};}
const QCOL=['#ff5a5a','#4fd97a','#5c8cff'];

/* ---------- potential graph ---------- */
function minimum(p,v){let b=null;for(let i=0;i<=3000;i++){const r=p.r[0]+(p.r[1]-p.r[0])*i/3000,u=p.f(r,v);if(!b||u<b[1])b=[r,u,i];}return b[2]>5&&b[2]<2995?b:null;}
function niceStep(span,n){const s=span/n,m=Math.pow(10,Math.floor(Math.log10(s))),q=s/m;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*m;}
const fmt=(v,s)=>{const d=Math.max(0,-Math.floor(Math.log10(s)+1e-9));return(Math.abs(v)<s/1e6?0:v).toFixed(d).replace('-','−');};
class Graph{
  constructor(cv,read){this.cv=cv;this.read=read;this.hover=null;
    const at=e=>{const b=cv.getBoundingClientRect(),q=(e.clientX-b.left)*cv.clientWidth/b.width;this.hover=Math.max(0,Math.min(1,(q-this.g[0])/this.g[2]));this.draw();};
    cv.addEventListener('pointermove',at);cv.addEventListener('pointerdown',at);
    cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){this.hover=null;this.draw();}});
    new ResizeObserver(()=>this.draw()).observe(cv);}
  set(p){this.p=p;this.def=p.par.map(q=>q.v);this.v=this.def.slice();this.hover=null;this.update();}
  update(){this.min=minimum(this.p,this.v);this.min0=minimum(this.p,this.def);this.draw();}
  draw(){const cv=this.cv,v=this.v,q0=this.p,p=q0&&{...q0,f:r=>q0.f(r,v),u:typeof q0.u==='function'?q0.u(v):q0.u,line:q0.line&&q0.line(v),mark:q0.mark&&q0.mark(v)},w=cv.clientWidth,h=cv.clientHeight;if(!p||!w)return;
    const D=Math.min(3,devicePixelRatio||1),c=cv.getContext('2d');cv.width=w*D;cv.height=h*D;c.scale(D,D);
    const x0=46,y0=20,gw=w-x0-10,gh=h-y0-36;this.g=[x0,y0,gw,gh];
    const X=r=>x0+gw*(r-p.r[0])/(p.r[1]-p.r[0]),Y=u=>y0+gh*(p.u[1]-u)/(p.u[1]-p.u[0]);
    c.font="11px 'JetBrains Mono',Consolas,monospace";c.lineWidth=1;
    c.fillStyle='#9db3c0';c.strokeStyle='#22313f';
    const sx=niceStep(p.r[1]-p.r[0],5),sy=niceStep(p.u[1]-p.u[0],4);
    c.textAlign='center';for(let r=Math.ceil(p.r[0]/sx)*sx;r<=p.r[1]+1e-9;r+=sx){c.beginPath();c.moveTo(X(r),y0);c.lineTo(X(r),y0+gh);c.stroke();c.fillText(fmt(r,sx),Math.min(X(r),w-12),y0+gh+14);}
    c.textAlign='right';for(let u=Math.ceil(p.u[0]/sy)*sy;u<=p.u[1]+1e-9;u+=sy){c.beginPath();c.moveTo(x0,Y(u));c.lineTo(x0+gw,Y(u));c.stroke();c.fillText(fmt(u,sy),x0-5,Y(u)+4);}
    c.strokeStyle='#7d95a5';c.beginPath();c.moveTo(x0,Y(0));c.lineTo(x0+gw,Y(0));c.stroke();
    c.strokeRect(x0,y0,gw,gh);
    c.textAlign='left';c.fillText(p.y,2,12);c.textAlign='center';c.fillText(p.x,x0+gw/2,h-5);
    c.save();c.beginPath();c.rect(x0,y0,gw,gh);c.clip();
    if(p.line){c.setLineDash([5,4]);c.strokeStyle='#8fe388';c.beginPath();c.moveTo(x0,Y(p.line[0]));c.lineTo(x0+gw,Y(p.line[0]));c.stroke();c.setLineDash([]);c.fillStyle='#8fe388';c.textAlign='right';c.fillText(p.line[1],x0+gw-4,Y(p.line[0])+13);}
    if(p.mark){c.setLineDash([3,4]);c.strokeStyle='#5cc8f2';c.beginPath();c.moveTo(X(p.mark[0]),y0);c.lineTo(X(p.mark[0]),y0+gh);c.stroke();c.setLineDash([]);c.fillStyle='#5cc8f2';c.textAlign='left';c.fillText(p.mark[1],X(p.mark[0])+4,y0+gh-6);}
    const changed=v.some((q,i)=>q!==this.def[i]),line=(f,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=400;i++){const r=p.r[0]+(p.r[1]-p.r[0])*i/400,y=Math.max(y0-50,Math.min(y0+gh+50,Y(f(r))));i?c.lineTo(X(r),y):c.moveTo(X(r),y);}c.stroke();};
    if(changed){c.setLineDash([4,4]);line(r=>q0.f(r,this.def),'#8aa0b0',1.5);c.setLineDash([]);}
    line(p.f,'#ff9a5c',2.2);
    c.restore();
    const ux=p.x.match(/\((.*)\)/)[1],uy=p.y.match(/\((.*)\)/)[1],num=(v,d)=>v.toFixed(d).replace('-','−');
    const ud=q0.y.includes('MeV')||Math.abs(p.u[1]-p.u[0])>=300?0:2;
    if(this.min){c.fillStyle='#8fe388';c.beginPath();c.arc(X(this.min[0]),Y(this.min[1]),4,0,7);c.fill();}
    if(this.hover!==null){const r=p.r[0]+(p.r[1]-p.r[0])*this.hover,u=p.f(r),e=1e-4*r,f=-(p.f(r+e)-p.f(r-e))/(2*e);
      c.strokeStyle='#e2edf3';c.lineWidth=1;c.beginPath();c.moveTo(X(r),y0);c.lineTo(X(r),y0+gh);c.stroke();
      if(u>=p.u[0]&&u<=p.u[1]){c.fillStyle='#fff';c.beginPath();c.arc(X(r),Y(u),4,0,7);c.fill();}
      this.read.textContent=`r = ${num(r,p.d)} ${ux}, U = ${num(u,ud)} ${uy}, ${f>0?'repulsive':'attractive'}`;
    }else this.read.textContent=this.min?`Minimum: ${num(this.min[1],ud)} ${uy} at ${num(this.min[0],p.d)} ${ux}`+(changed&&this.min0?` (real: ${num(this.min0[1],ud)} at ${num(this.min0[0],p.d)})`:''):changed&&this.min0?'No minimum: this pair would not stay bound':'Move over the curve to read values';
  }
}

/* ---------- page ---------- */
let level=0,graph,onChange=()=>{};
function show(l){const L=info(l),$=id=>document.getElementById(id);
  document.querySelectorAll('#levels button').forEach((b,i)=>b.setAttribute('aria-current',i===l));
  $('info-title').textContent=L.name;$('info-scale').textContent=L.scale;$('info-desc').textContent=L.desc;
  $('info-facts').innerHTML=L.facts.map(f=>`<tr><td>${f[0]}</td><td>${f[1].replace('<','&lt;')}</td></tr>`).join('');
  $('pot-title').textContent=L.pot.title;$('pot-note').textContent=L.pot.note;
  $('prev').disabled=l===0;$('next').disabled=l===5;
  const k=LEVELS[l].key,vb=$('variants');vb.hidden=!k;vb.innerHTML='';
  if(k)VARIANTS[k].forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=v.tab;b.setAttribute('aria-pressed',i===chosen[k]);b.onclick=()=>choose(k,i);vb.append(b);});
  graph.set(L.pot);
  const box=$('pars');box.innerHTML='';
  L.pot.par.forEach((q,i)=>{const w=document.createElement('label'),dg=(String(q.step).split('.')[1]||'').length,out=()=>{w.children[1].textContent=(q.unit==='×'?'× ':'')+graph.v[i].toFixed(Math.min(dg,3))+(q.unit==='×'?'':q.unit);};
    w.innerHTML=`<span>${q.name}</span><b></b><input type="range" min="${q.min}" max="${q.max}" step="${q.step}" value="${q.v}">`;out();
    w.lastChild.oninput=e=>{graph.v[i]=+e.target.value===+(+q.v).toFixed(6)?q.v:+e.target.value;out();graph.hover=null;graph.update();};box.append(w);});
  const rs=document.createElement('button');rs.type='button';rs.className='btn';rs.textContent='Real values';rs.onclick=()=>show(l);box.append(rs);}
function choose(k,i){if(chosen[k]===i)return;chosen[k]=i;show(level);onChange(level,level);}
function goTo(l){if(!(l>=0&&l<=5)||(hooks.tab&&hooks.tab(l))||l===level)return;const from=level;level=l;show(l);onChange(l,from);}
/* follow a level without a transition (continuous zoom) */
function follow(l){if(l!==level){level=l;show(l);}}
const hooks={};
function build(title,hint,cb){
  const app=document.createElement('div');app.id='app';
  app.innerHTML=`<header id="header"><h1>${title}</h1><p>${hint}</p></header>
   <nav id="levels" aria-label="Scale">${LEVELS.map((L,i)=>`<button type="button" data-l="${i}">${L.tab}<small>${L.size.replace('<','&lt;')}</small></button>`).join('')}</nav>
   <div id="main"><div id="left"><div id="stage"><div id="nav"><button type="button" class="btn" id="prev">◀ Zoom out</button><button type="button" class="btn" id="next">Zoom in ▶</button></div></div></div>
   <aside id="side"><div id="side-info"><div id="variants" role="group" aria-label="Example"></div><div aria-live="polite"><h2 id="info-title"></h2><p id="info-scale"></p><p id="info-desc"></p></div><table id="info-facts"></table>
   <h3 id="pot-title"></h3><canvas id="pot" role="img" aria-label="Potential energy curve"></canvas><p id="pot-read"></p><details id="par-box"><summary>Change the potential</summary><div id="pars"></div></details><p id="pot-note"></p></div></aside></div>`;
  document.body.prepend(app);
  graph=new Graph(document.getElementById('pot'),document.getElementById('pot-read'));
  document.getElementById('levels').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goTo(+b.dataset.l);});
  document.getElementById('prev').onclick=()=>goTo(level-1);
  document.getElementById('next').onclick=()=>goTo(level+1);
  document.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input'))return;
    if(e.key==='ArrowRight')goTo(level+1);else if(e.key==='ArrowLeft')goTo(level-1);else if(/^[1-6]$/.test(e.key))goTo(+e.key-1);});
  onChange=cb;show(0);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>graph.draw());
  return document.getElementById('stage');
}
window.Scale={build,goTo,choose,follow,hooks,info,get level(){return level;},LEVELS,CRYSTALS,ORBITALS,NUCLEI,block,cell,bonds,cloud,nucleons,A0,QCOL,colours,niceStep,rng,
  still:matchMedia('(prefers-reduced-motion: reduce)').matches};
})();
