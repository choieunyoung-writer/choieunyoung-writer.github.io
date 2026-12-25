// 책을 누르면 표지가 열리고 속지가 스르르 넘어간 뒤 상세 페이지로 들어가기.
// 종이에 찍히는 글은 들어갈 상세 페이지에서 읽어 온다(제목·차례·본문 발췌). 여기에 문장을 따로 적지 않는다.
// transform·opacity만 움직임. 움직임을 꺼 둔 사용자, 새 탭 열기(ctrl·cmd·가운데 클릭)는 그냥 이동.
(function(){
  if(!document.body.animate)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  var busy=false,layer=null,hidden=null,go=null,texts={};
  var en=document.documentElement.lang==='en',AUTHOR=((document.querySelector('.brand')||{}).textContent||'').trim()||'최은영';

  function coverFor(a){
    return a.querySelector('.cover')||
      ((a.closest('.entry')||a.closest('.room')||document.createElement('i')).querySelector('.cover'))||null;
  }
  function face(src){
    var cs=getComputedStyle(src),d=document.createElement('div');
    ['backgroundColor','backgroundImage','backgroundSize','backgroundPosition','backgroundRepeat'].forEach(function(k){d.style[k]=cs[k]});
    return d;
  }
  function el(cls,parent){var d=document.createElement('div');d.className=cls;parent.appendChild(d);return d}

  function ok(s){return /^\[/.test(s)?'':s} // [자리표시]는 종이에 찍지 않는다
  function isBook(a){return a&&!a.target&&/(^|\/)book[\w-]*\.html(\?|#|$)/.test(a.getAttribute('href')||'')}
  // 상세 페이지의 글 읽어 오기. 책에 손이 닿을 때 미리 받아 두면 누르는 순간 바로 쓸 수 있다
  function load(u){
    u=u.split('#')[0];
    return texts[u]||(texts[u]=fetch(u).then(function(r){return r.ok?r.text():Promise.reject()}).then(function(h){
      var d=new DOMParser().parseFromString(h,'text/html');
      function tx(s){var e=d.querySelector(s);return e?ok(e.textContent.trim()):''}
      var o={title:tx('.stage-title'),line:tx('.stage-line'),quote:tx('.book-excerpt p'),from:tx('.book-excerpt footer'),
        meta:tx('.stage-meta'),label:tx('#toc-h'),
        toc:[].map.call(d.querySelectorAll('.story-list h3'),function(e){return ok(e.textContent.trim())}).filter(Boolean)};
      // 영어 제목이 아직 없는 책은 한국어 쪽의 글을 찍는다
      var ko=d.querySelector('.lang a[lang="ko"]');
      if(!o.title&&en&&ko&&!ko.hasAttribute('aria-current'))return load(new URL(ko.getAttribute('href'),u).href).then(function(k){if(k)k.author='최은영';return k});
      if(document.fonts&&document.fonts.load)document.fonts.load('400 16px "Noto Serif KR"',[o.title,o.line,o.quote,o.from,o.meta,o.label].concat(o.toc).join('')).catch(function(){});
      return o;
    }).catch(function(){delete texts[u];return null}));
  }
  function put(page,tag,cls,text){
    if(!text)return;var e=document.createElement(tag);e.className=cls;e.textContent=text;page.appendChild(e);
  }
  function fit(page){ // 글이 쪽을 넘치면 글자를 줄이고, 긴 차례는 다음 쪽으로 이어지듯 남는 줄을 뺀다
    function over(){return page.scrollHeight>page.clientHeight+1}
    var toc=page.classList.contains('bo-toc'),k=1;
    while(over()&&k>(toc?.86:.62)){k-=.04;page.style.setProperty('--fit',k.toFixed(2))}
    while(toc&&over()&&page.children.length>3)page.lastChild.remove();
  }
  function titlePage(page,o){
    page.textContent='';page.classList.add('bo-title');
    put(page,'b','',o.title);put(page,'span','',o.author||AUTHOR);
  }
  function tocPage(page,o){
    page.classList.add('bo-toc');put(page,'b','',o.label);
    o.toc.forEach(function(s){put(page,'span','',s)});
  }
  function linePage(page,o){
    if(!o.line)return titlePage(page,o);
    page.classList.add('bo-line');put(page,'p','',o.line);
  }
  function print(P,o){ // P: 넘어가는 순서대로 [앞,뒤]×3, 마지막에 펼쳐진 오른쪽 쪽
    titlePage(P[0],o);
    P[1].classList.add('bo-foot');put(P[1],'span','',o.meta);
    var hasToc=o.toc.length>0;
    if(o.quote){
      if(hasToc)tocPage(P[2],o);else titlePage(P[2],o);
      linePage(P[4],o);
      var m=/[「“]([^」”]+?),?[」”]/.exec(o.from);
      P[5].classList.add('bo-chapter');put(P[5],'b','',m?m[1]:o.title);
      P[6].classList.add('bo-text');put(P[6],'p','',o.quote);put(P[6],'span','',o.from);
    }else{ // 발췌가 없는 책은 차례에서 펼쳐진다
      (hasToc?linePage:titlePage)(P[2],o);
      titlePage(P[4],o);
      P[5].classList.add('bo-chapter');put(P[5],'b','',o.title);
      (hasToc?tocPage:linePage)(P[6],o); // 차례도 없으면 한 줄 소개에서 펼쳐진다
    }
    P[3].classList.add('bo-foot');put(P[3],'span','',o.title);
    P.forEach(fit);
  }

  function open(a,cover){
    busy=true;
    var r=cover.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
    // 화면 가운데, 펼친 두 쪽이 다 들어오는 크기로. 글자가 또렷하도록 처음부터 큰 크기로 만들고 줄여서 시작한다
    var s=Math.min(vh*.62/r.height,vw*.44/r.width,3.2),W=r.width*s,H=r.height*s;

    layer=el('bo-layer',document.body);layer.setAttribute('aria-hidden','true');
    var dim=el('bo-dim',layer);
    var book=el('bo-book',layer);
    book.style.cssText='left:'+r.left+'px;top:'+(r.top+r.height/2-H/2)+'px;width:'+W+'px;height:'+H+'px;--w:'+W+'px';
    var block=el('bo-block',book),last=el('bo-page',block);
    // 먼저 넘어갈 종이가 맨 위에 오도록 뒤에서부터 쌓는다
    var sheets=[],P=[];
    for(var n=2;n>=0;n--){sheets[n]=el('bo-sheet',book);P[n*2]=el('bo-page',sheets[n]);P[n*2+1]=el('bo-page bo-back',sheets[n])}
    P[6]=last;
    var front=el('bo-cover',book);
    var outside=face(cover);outside.className='bo-out';front.appendChild(outside);
    el('bo-in',front);
    var veil=el('bo-veil',layer);
    hidden=cover.closest('.tome')||cover;hidden.style.visibility='hidden'; // 입체 책이면 책등·속지까지 함께 숨긴다

    titlePage(P[0],{title:ok(cover.textContent.trim())});
    load(a.href).then(function(o){if(o&&layer&&P[0].isConnected)print(P,o)});

    var ease='cubic-bezier(.645,.045,.355,1)';
    // 1) 책이 화면 가운데로 떠오름. 책등이 화면 가운데에 오게 해서 열린 두 쪽이 균형 있게
    var tx=vw/2-r.left, ty=vh/2-(r.top+r.height/2);
    book.animate([
      {transform:'translate(0,0) scale('+1/s+')'},
      {transform:'translate('+tx+'px,'+ty+'px) scale(1)'}
    ],{duration:520,easing:ease,fill:'both'});
    dim.animate([{opacity:0},{opacity:.88}],{duration:520,easing:'ease-out',fill:'forwards'});
    // 2) 표지가 열림
    front.animate([{transform:'translateZ(4px) rotateY(0deg)'},{transform:'translateZ(4px) rotateY(-168deg)'}],
      {duration:700,delay:340,easing:'cubic-bezier(.3,.1,.25,1)',fill:'both'});
    // 3) 속지가 한 장씩 스르르
    sheets.forEach(function(p,i){
      var z='translateZ('+(3-i)+'px) ';
      p.animate([{transform:z+'rotateY(0deg)'},{transform:z+'rotateY(-'+(164-i*4)+'deg)'}],
        {duration:600,delay:860+i*170,easing:'cubic-bezier(.35,.05,.3,1)',fill:'both'});
    });
    // 4) 펼쳐진 쪽을 잠깐 보여 준 뒤 흰 종이빛으로 덮이며 다음 페이지로. 그 사이 한 번 더 누르면 바로 들어간다
    go=function(){
      go=null;
      try{sessionStorage.setItem('bookOpen','1')}catch(e){}
      location.href=a.href;
    };
    veil.animate([{opacity:0},{opacity:1}],{duration:320,delay:2150,easing:'ease-in',fill:'forwards'})
      .onfinish=function(){if(go)go()};
  }

  function reset(){
    if(layer){layer.remove();layer=null}
    if(hidden){hidden.style.visibility='';hidden=null}
    busy=false;go=null;
  }
  // 뒤로 가기로 돌아왔을 때(페이지 캐시) 펼친 책 지우기
  addEventListener('pageshow',function(e){if(e.persisted)reset()});

  ['pointerover','touchstart','focusin'].forEach(function(k){
    document.addEventListener(k,function(e){
      var a=e.target.closest&&e.target.closest('a[href]');
      if(isBook(a)&&!(reduce&&reduce.matches))load(a.href);
    },{passive:true});
  });

  document.addEventListener('click',function(e){
    if(busy&&go&&e.button===0){e.preventDefault();go();return}
    if(busy||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(reduce&&reduce.matches)return;
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!isBook(a))return;
    var cover=coverFor(a);if(!cover)return;
    var r=cover.getBoundingClientRect();
    if(r.width<20||r.bottom<0||r.top>innerHeight)return; // 화면 밖이면 그냥 이동
    e.preventDefault();open(a,cover);
  });
})();
