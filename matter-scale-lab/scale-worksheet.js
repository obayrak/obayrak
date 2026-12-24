/* Matter Scale Explorer III: measuring tasks that check themselves */
function ScaleSheet(tools){
'use strict';
const S=window.Scale,KEY='matterScaleSheet';
/* text, unit, expected value, tolerance, where to go, hint, name in the table */
const T=[
 ['Measure the shortest distance between a Na⁺ and a Cl⁻ ion.','nm',.282,.003,[1,'crystal',0],'Click a Na⁺ and a Cl⁻ next to each other along an edge of the cube.','Na–Cl distance'],
 ['Measure the shortest distance between two Na⁺ ions.','nm',.3988,.004,[1,'crystal',0],'Take a corner ion and the ion at the centre of a face that touches this corner.','Na–Na distance'],
 ['Divide the second result by the first. Which square root is this?','',Math.SQRT2,.02,[1,'crystal',0],'The Na–Na line is the diagonal of a square whose sides are Na–Cl distances.','Ratio Na–Na / Na–Cl'],
 ['Measure the O–H bond length in a water molecule.','nm',.0957,.001,[2],'Click an oxygen and a hydrogen joined by a solid stick.','O–H bond length'],
 ['Measure the H–O–H angle.','°',104.5,.6,[2],'Click H, then O, then the other H of the same molecule. The middle click is the corner of the angle.','H–O–H angle'],
 ['Measure the length of a hydrogen bond, from H to the O of the next molecule.','nm',.1803,.002,[2],'Follow a dashed line from its H to the O at its other end.','Hydrogen bond H···O'],
 ['Measure the C–C–C angle in diamond.','°',109.5,.6,[1,'crystal',2],'Choose an atom inside the cell as the middle click, with two of its bonded neighbours.','C–C–C angle in diamond'],
 ['Calculate the radius of ²⁰⁸Pb with R = 1.2 ∛A.','fm',7.11,.06,[4,'nucleus',3],'The cube root of 208 is about 5.92.','Radius of ²⁰⁸Pb']];
let st=T.map(()=>({v:'',ok:null}));
try{const q=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(q)&&q.length===T.length)st=q.map(x=>({v:String(x.v||'').slice(0,12),ok:null}));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
const side=document.getElementById('side'),info=document.getElementById('side-info'),box=document.createElement('div');box.id='sheet';box.hidden=true;side.append(box);
const btn=Object.assign(document.createElement('button'),{type:'button',className:'btn',textContent:'Worksheet'});btn.setAttribute('aria-pressed','false');tools.append(btn);
btn.onclick=()=>{box.hidden=!box.hidden;info.hidden=!box.hidden;btn.setAttribute('aria-pressed',!box.hidden);side.scrollTop=0;if(!box.hidden&&matchMedia('(max-width:760px)').matches)box.scrollIntoView({behavior:'smooth'});};
box.innerHTML=`<h2>Worksheet</h2><p>Click particles in the model to measure, type your result and check it. Both 0.282 and 0,282 work.</p><ol>${T.map((t,i)=>`<li><b>${i+1}.</b> ${t[0]} <button type="button" class="go">Go to model</button>
 <div class="ans"><input inputmode="decimal" aria-label="Answer ${i+1}"><span>${t[1]}</span><button type="button" class="btn chk">Check</button></div><div class="fb" role="status"></div></li>`).join('')}</ol>
 <p id="score" role="status"></p><div class="foot"><button type="button" class="btn" id="cp">Copy results table</button><button type="button" class="btn" id="clr">Clear</button></div><p class="fb" id="cpf" role="status"></p>`;
const num=s=>{s=s.trim().replace(',','.').replace(/[^\d.eE+-]/g,'');return s===''?NaN:Number(s);};
const score=()=>{const n=st.filter(x=>x.ok).length;box.querySelector('#score').textContent=n?`${n} of ${T.length} correct`:'';};
box.querySelectorAll('li').forEach((li,i)=>{const t=T[i],inp=li.querySelector('input'),fb=li.querySelector('.fb');inp.value=st[i].v;
  li.querySelector('.go').onclick=()=>{const[l,k,v]=t[4];if(k)S.choose(k,v);S.goTo(l);if(matchMedia('(max-width:760px)').matches)document.getElementById('stage').scrollIntoView({behavior:'smooth'});};
  const check=()=>{const x=num(inp.value);st[i].v=inp.value;fb.className='fb no';
    if(!isFinite(x)){st[i].ok=null;fb.textContent='Type a number first.';}
    else if(Math.abs(x-t[2])<=t[3]){st[i].ok=true;fb.className='fb ok';fb.textContent=`Correct. Accepted value: ${+t[2].toFixed(4)} ${t[1]}`;}
    else{st[i].ok=false;const f=x/t[2],pw=Math.log10(Math.abs(f));fb.textContent=(f>0&&Math.abs(pw)>.9&&Math.abs(pw-Math.round(pw))<.01?'The digits are right; check the unit. ':'Not yet. ')+t[5];}
    save();score();};
  li.querySelector('.chk').onclick=check;inp.onkeydown=e=>{if(e.key==='Enter')check();};inp.oninput=()=>{st[i]={v:inp.value,ok:null};fb.textContent='';save();score();};
  if(st[i].v)check();});
score();
box.querySelector('#cp').onclick=async()=>{const rows=[['No','Quantity','Unit','Measured','Accepted','Difference (%)']].concat(T.map((t,i)=>{const x=num(st[i].v);return[i+1,t[6],t[1],isFinite(x)?x:'',+t[2].toFixed(4),isFinite(x)?((x-t[2])/t[2]*100).toFixed(1).replace(/^-0\.0$/,'0.0'):''];}));
  const txt=rows.map(r=>r.join('\t')).join('\n'),html='<table border="1">'+rows.map(r=>'<tr>'+r.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('')+'</table>',f=box.querySelector('#cpf');
  try{if(window.ClipboardItem)await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([txt],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);else await navigator.clipboard.writeText(txt);f.className='fb ok';f.textContent='Copied. Paste it into Word or Excel.';}
  catch(e){const a=document.createElement('textarea');a.value=txt;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}a.remove();f.className='fb '+(ok?'ok':'no');f.textContent=ok?'Copied. Paste it into Word or Excel.':'The browser did not allow copying.';}};
box.querySelector('#clr').onclick=()=>{st=T.map(()=>({v:'',ok:null}));save();box.querySelectorAll('li').forEach(li=>{li.querySelector('input').value='';li.querySelector('.fb').textContent='';});box.querySelector('#cpf').textContent='';score();};
}
