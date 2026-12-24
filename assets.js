(function(){
  /*sitetheme: site pages follow the Night/Day choice stored in localStorage "siteTheme"*/
  var THEME_KEY='siteTheme';
  function readTheme(){ try{ return localStorage.getItem(THEME_KEY)||''; }catch(e){ return ''; } }
  function applyChrome(m){
    var night=(m==='night');
    document.documentElement.setAttribute('data-theme',night?'night':'day');
    var tb=document.getElementById('theme-btn');
    if(tb){ tb.innerHTML=night?'&#9728;':'&#9790;'; tb.title=night?'Day mode':'Night mode'; tb.setAttribute('aria-label',tb.title); }
  }
  applyChrome(readTheme());
  window.addEventListener('storage',function(e){ if(e.key===THEME_KEY) applyChrome(e.newValue||''); });
  /*headtools: Full screen + Open in new tab on the title line*/
  (function(){
    var head=document.querySelector('.pagehead'), fr=document.querySelectorAll('.frame');
    if(!head || fr.length!==1) return;
    var bar=fr[0].querySelector('.bar'); if(!bar) return;
    var box=document.createElement('div'); box.className='headtools';
    Array.prototype.slice.call(bar.querySelectorAll('[data-fs], a[target=_blank]')).forEach(function(el){ box.appendChild(el); });
    head.appendChild(box);
    if(!bar.children.length) bar.classList.add('empty');
  })();
  var btn=document.getElementById('menu-btn');
  if(btn){btn.addEventListener('click',function(e){e.stopPropagation();document.body.classList.toggle('menu');});}
  var mn=document.querySelector('main'); if(mn){mn.addEventListener('click',function(){document.body.classList.remove('menu');});}
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.body.classList.remove('menu');});
  var topIn=document.querySelector('.topbar .in');
  if(topIn && !document.getElementById('theme-btn')){
    var themeBtn=document.createElement('button'); themeBtn.type='button'; themeBtn.id='theme-btn';
    topIn.appendChild(themeBtn); applyChrome(readTheme());
    themeBtn.addEventListener('click',function(){
      var m=(document.documentElement.getAttribute('data-theme')==='night')?'day':'night';
      try{ localStorage.setItem(THEME_KEY,m); }catch(e){}
      applyChrome(m);
      document.querySelectorAll('.frame iframe').forEach(function(f){ try{ if(f.contentWindow && f.contentWindow.__siteTheme) f.contentWindow.__siteTheme.set(m); }catch(e){} });
      if(window.__siteThemeSync) window.__siteThemeSync(m);
    });
  }
  var siteRoot=new URL(document.querySelector('link[rel=stylesheet]').getAttribute('href'),location.href).href.replace(/assets\.css.*$/,'');
  /*analytics: visitor statistics (see analytics.js)*/
  (function(){ var s=document.createElement('script'); s.src=siteRoot+'analytics.js'; s.defer=true; document.head.appendChild(s); })();
  /*footer: "Visitor Statistics" link on every page*/
  (function(){
    var f=document.querySelector('footer .in span:last-child'); if(!f || document.getElementById('st-link')) return;
    f.insertAdjacentHTML('beforeend',' &middot; <a id="st-link" href="'+siteRoot+'statistics/index.html">Visitor Statistics</a>');
  })();
  /*english menu: adds the English section to the side menu of pages that do not list it.
    (Home and the pages in english/ have their own copy in the HTML.)*/
  (function(){
    var nav=document.querySelector('aside ul.nav'); if(!nav || nav.querySelector('a[href$="english/index.html"]')) return;
    var e=siteRoot+'english/', tab=' target="_blank" rel="noopener"';
    var items=[
      ['English_middle%20school.html','English Middle School',tab],
      ['english-teacher/index.html','English Teacher A1\u2013C2',''],
      ['academy/index.html','English Academy',''],
      ['english-academy/index.html','English Academy (Android app)',tab],
      ['reading/index.html','Graded Reading Library','']
    ];
    var li=document.createElement('li');
    li.innerHTML='<details><summary><a href="'+e+'index.html">English</a></summary><ul>'+items.map(function(i){
      return '<li><a href="'+e+i[0]+'"'+i[2]+'>'+i[1]+'</a></li>'; }).join('')+'</ul></details>';
    var next=nav.querySelector('a[href$="fractals-in-physics/index.html"]');
    nav.insertBefore(li,next?next.closest('li'):null);
  })();
  function wire(f){
    var d; try{d=f.contentDocument;}catch(e){return;} if(!d||!d.documentElement) return;
    d.addEventListener('click',function(ev){
      var a=ev.target&&ev.target.closest?ev.target.closest('a[href]'):null; if(!a) return;
      var raw=a.getAttribute('href')||''; if(raw.charAt(0)==='#'||/^(javascript|mailto|tel|blob|data):/i.test(raw)) return;
      if(a.hasAttribute('download')) return;
      var u; try{u=new URL(a.href);}catch(e){return;}
      if(u.href.indexOf(siteRoot)===0 && /\/(index\.html)?$/.test(u.pathname) ){ ev.preventDefault(); window.top.location.href=u.href; return; }
      if(u.origin!==location.origin){ ev.preventDefault(); window.open(u.href,'_blank','noopener'); }
    },true);
    if(f.classList.contains('auto')){
      /* Grow the frame to fit its content. If the content uses 100vh / innerHeight,
         every resize makes the content taller by the same amount (feedback loop).
         Detect that and fall back to a fixed-height frame that scrolls internally. */
      var ro=null, added=0, strikes=0, stopped=false;
      var stop=function(){ stopped=true; f.classList.remove('auto'); f.style.height=''; try{ if(ro&&ro.disconnect) ro.disconnect(); }catch(e){} };
      var fit=function(){
        if(stopped) return;
        try{
          var h=Math.max(d.documentElement.scrollHeight,d.body?d.body.scrollHeight:0), cur=f.clientHeight;
          if(h>cur+4){
            var inc=h-cur;
            if(added>0 && inc>=added*0.5){ if(++strikes>=3) return stop(); } else strikes=0;
            added=inc; f.style.height=h+'px';
            if(h>50000) stop();
          }
        }catch(e){}
      };
      fit(); setTimeout(fit,500); setTimeout(fit,2000);
      try{ if(window.ResizeObserver){ ro=new ResizeObserver(fit); ro.observe(d.body||d.documentElement); } }catch(e){}
    }
  }
  function themeBar(f){
    var w; try{ w=f.contentWindow; }catch(e){ return; }
    if(!w || !w.__siteTheme) return;
    var bar=f.parentNode.querySelector('.bar'); if(!bar || bar.querySelector('.th-n')) return;
    var n=document.createElement('button'), d=document.createElement('button');
    n.type=d.type='button'; n.className='th-n'; d.className='th-d';
    n.innerHTML='&#9790; Night'; d.innerHTML='&#9728; Day'; n.title='Night mode'; d.title='Day mode';
    n.onclick=function(){ w.__siteTheme.set('night'); }; d.onclick=function(){ w.__siteTheme.set('day'); };
    bar.insertBefore(d,bar.firstChild); bar.insertBefore(n,d); bar.classList.remove('empty');
    window.__siteThemeSync(w.__siteTheme.mode());
  }
  window.__siteThemeSync=function(m){
    applyChrome(m);
    document.querySelectorAll('.frame .bar .th-n').forEach(function(b){ b.classList.toggle('on',m==='night'); });
    document.querySelectorAll('.frame .bar .th-d').forEach(function(b){ b.classList.toggle('on',m==='day'); });
  };
  document.querySelectorAll('.frame iframe').forEach(function(f){
    f.addEventListener('load',function(){wire(f); themeBar(f);}); if(f.contentDocument&&f.contentDocument.readyState==='complete'){ wire(f); themeBar(f); }
  });
  document.querySelectorAll('[data-fs]').forEach(function(b){
    b.addEventListener('click',function(){var f=document.getElementById(b.getAttribute('data-fs')); if(f.requestFullscreen) f.requestFullscreen();});
  });
})();