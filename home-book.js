// 홈 첫 화면: 빈 종이가 펼쳐진 책 한 권. 이름이 한 자씩 쳐지고, 종이를 끌면 휘어 넘어가며 한 장에 책 한 권씩 나온다.
// 글과 표지는 같은 쪽 아래의 작품 방(.room)에서 읽어 온다. 여기에 문장을 따로 적지 않는다.
// WebGL2가 없거나 스크립트가 꺼져 있으면 원래의 책 선반이 그대로 보인다.
(function(){
  var hall=document.querySelector('.hall'),ledge=document.querySelector('.ledge'),turns=document.querySelector('.turns');
  if(!hall||!ledge||!turns||!window.Paper)return;
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,rtl=document.documentElement.dir==='rtl';
  var items=[].slice.call(ledge.querySelectorAll('.work')),n=items.length;
  var rooms=items.map(function(li){return document.querySelector('.room[class~="'+(/book-[\w-]+/.exec(li.className)||[''])[0]+'"]')});
  if(rooms.indexOf(null)>=0)return;
  function el(tag,cls,parent,text){var e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;if(parent)parent.appendChild(e);return e}

  var canvas=el('canvas','leaves-gl');canvas.setAttribute('aria-hidden','true');
  var paper=window.Paper(canvas,{n:n,page:paint,leaves:[].map.call(document.querySelectorAll('.hall-leaves path'),function(p){return p.getAttribute('d')})});
  if(!paper)return;
  hall.insertBefore(canvas,hall.querySelector('.hall-title'));
  hall.classList.add('paged');turns.hidden=false;

  /* ── 쪽 짜기: 보이지 않는 자리에 HTML로 짜서 브라우저가 줄을 나누게 하고, 그 자리 그대로 종이 그림에 옮긴다 ── */
  var desk=el('div','pb');desk.setAttribute('aria-hidden','true');hall.appendChild(desk);
  var P={},single=false,ratio=2;
  function t(r,s){var e=r.querySelector(s);return e?e.textContent.trim():''}
  function build(){
    desk.textContent='';P={};single=innerWidth<760;desk.classList.toggle('single',single);
    var a=el('div','pb-page pb-name',desk);
    var h=el('p','pb-h',a,t(hall,'h1'));h.dataset.type='150';
    [].forEach.call(hall.querySelectorAll('.hall-sub span'),function(s){var e=el('p','pb-s',a,s.textContent.trim());e.lang=s.lang||'';e.dataset.type='70'});
    P.R0={el:a};
    items.forEach(function(li,i){
      var r=rooms[i],R=el('div','pb-page pb-book',desk),L=single?R:el('div','pb-page pb-plate',desk);
      var c=li.querySelector('.cover').cloneNode(false),box=el('div',(/book-[\w-]+/.exec(li.className)||[''])[0]+' work',L);box.appendChild(c);
      var hd=el('div','pb-head',R);
      el('p','pb-y',hd,t(li,'time'));el('p','pb-t',hd,t(li,'.t'));el('p','pb-m',hd,t(r,'.room-meta'));
      var q=r.querySelector('blockquote.room-quote'),b=el('p','pb-q',R,q?t(q,'p'):t(r,'.room-desc'));b.dataset.type='26';
      if(q)el('p','pb-f',R,t(q,'footer')).dataset.type='16';
      P['R'+(i+1)]={el:R};if(!single)P['L'+(i+1)]={el:L,plate:c};else P['R'+(i+1)].plate=c;
      for(var k=1;R.scrollHeight>R.clientHeight+1&&k>.6;)R.style.setProperty('--fit',(k-=.04).toFixed(2));
    });
  }
  // 글자 자리 재기: 한 자씩 자리를 받아 둔다. 이어 쓰는 글자(아랍, 태국)는 줄째로 그린다
  var JOIN=/[\u0600-\u06FF\u0E00-\u0E7F]/;
  function measure(pg){
    if(pg.runs)return;pg.runs=[];
    var o=pg.el.getBoundingClientRect(),rg=document.createRange(),cx=probe;
    [].forEach.call(pg.el.querySelectorAll('p'),function(e){
      var node=e.firstChild;if(!node)return;var cs=getComputedStyle(e),s=node.data,font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;cx.font=font;
      var up=cx.measureText('가').fontBoundingBoxAscent,dn=cx.measureText('가').fontBoundingBoxDescent,run={font:font,color:cs.color,size:parseFloat(cs.fontSize),type:+e.dataset.type||0,ch:[],join:JOIN.test(s)},line=null;
      Array.from(s).reduce(function(i,c){
        rg.setStart(node,i);rg.setEnd(node,i+c.length);var b=rg.getClientRects()[0];
        if(b){var x=b.left-o.left,y=b.top-o.top+(b.height-up-dn)/2+up;
          if(run.join){if(!line||Math.abs(line.y-y)>3)run.ch.push(line={c:'',x:rtl?0:x,y:y});line.c+=c;if(rtl)line.x=Math.max(line.x,b.right-o.left)}
          else run.ch.push({c:c,x:x,y:y,w:b.width})}
        return i+c.length},0);
      pg.runs.push(run);
    });
  }
  var probe=document.createElement('canvas').getContext('2d');
  /* ── 타자 ── 한글은 치는 순서 그대로: ㅊ → 초 → 최 */
  var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',TWO={9:[8],10:[8],11:[8],14:[13],15:[13],16:[13],19:[18]};
  function strokes(c){var k=c.charCodeAt(0)-0xAC00;if(k<0||k>11171)return [c];
    var a=k/588|0,v=(k%588)/28|0,f=k%28,o=[CHO[a]];if(TWO[v])o.push(String.fromCharCode(0xAC00+(a*21+TWO[v][0])*28));o.push(String.fromCharCode(0xAC00+(a*21+v)*28));if(f)o.push(c);return o}
  function script(pg){ // [기다릴 시간, 덩어리, 글자 번호, 그 순간의 모양]
    if(pg.keys)return;pg.keys=[];measure(pg);
    pg.runs.forEach(function(r,ri){if(!r.type)return;
      (r.join?[].concat.apply([],r.ch.map(function(l,i){return Array.from(l.c).map(function(_,k,a){return [i,a.slice(0,k+1).join('')]})})):[].concat.apply([],r.ch.map(function(h,i){return strokes(h.c).map(function(s){return [i,s]})})))
        .forEach(function(k,i,a){var prev=i?a[i-1][1].slice(-1):'',w=r.type*(.62+.76*Math.abs(Math.sin(i*12.9898+ri)));if(!i)w+=ri?320:120;else if(/[.,。、]/.test(prev))w+=r.type*9;pg.keys.push([w,ri,k[0],k[1]])});
    });
  }
  function ink(ctx,r,h,s){ctx.fillStyle=r.color;ctx.font=r.font;ctx.textAlign=r.join&&rtl?'right':'left';ctx.direction=r.join&&rtl?'rtl':'ltr';ctx.fillText(s===undefined?h.c:s,h.x,h.y)}
  function paint(id){
    var pg=P[id];if(!pg)return null;measure(pg);
    if(!pg.base){
      var b=pg.base=document.createElement('canvas'),k=ratio,w=pg.el.clientWidth,h=pg.el.clientHeight,c=b.getContext('2d');b.width=Math.round(w*k);b.height=Math.round(h*k);c.scale(b.width/w,b.height/h);c.fillStyle='#fff';c.fillRect(0,0,w,h);
      if(pg.plate){var o=pg.el.getBoundingClientRect(),q=pg.plate.getBoundingClientRect(),x=q.left-o.left,y=q.top-o.top;pg.box=[x/w,1-(y+q.height)/h,(x+q.width)/w,1-y/h];
        var im=img(getComputedStyle(pg.plate).backgroundImage,id);
        if(im){c.save();c.shadowColor='rgba(30,38,56,.34)';c.shadowBlur=9*k;c.shadowOffsetX=3*k;c.shadowOffsetY=4*k;c.fillRect(x,y,q.width,q.height);c.restore();var z=Math.max(q.width/im.width,q.height/im.height),sw=q.width/z,sh=q.height/z;c.imageSmoothingQuality='high';c.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,q.width,q.height)}}
      pg.runs.forEach(function(r){if(!r.type)r.ch.forEach(function(h){ink(c,r,h)})});
      pg.out=document.createElement('canvas');pg.out.width=b.width;pg.out.height=b.height;pg.w=w;pg.h=h;
    }
    script(pg);if(still||pg.at===undefined)pg.at=still?pg.keys.length:0;
    var c2=pg.out.getContext('2d');c2.setTransform(1,0,0,1,0,0);c2.drawImage(pg.base,0,0);c2.scale(pg.out.width/pg.w,pg.out.height/pg.h);
    var last={};for(var i=0;i<pg.at;i++)last[pg.keys[i][1]+'.'+pg.keys[i][2]]=pg.keys[i];
    for(var key in last)ink(c2,pg.runs[last[key][1]],pg.runs[last[key][1]].ch[last[key][2]],last[key][3]);
    if(pg.caret&&pg.keys.length){ // 깜빡이는 막대
      var kk=pg.keys[Math.max(0,pg.at-1)],r=pg.runs[kk[1]],h=r.ch[kk[2]],cw=pg.at?(c2.font=r.font,c2.measureText(kk[3]).width):0;
      c2.fillStyle='#164C8B';c2.fillRect(h.x+(r.join&&rtl?-cw-3:cw+2),h.y-r.size*.86,Math.max(1.1,r.size*.045),r.size*1.06)}
    return pg.out;
  }
  var pics={};
  function img(css,id){var u=(/url\("?([^")]+)/.exec(css)||[])[1];if(!u)return null;var p=pics[u];
    if(!p){p=pics[u]={im:new Image(),ids:[]};p.im.onload=function(){p.ok=true;p.ids.forEach(function(i){redo(i)})};p.im.src=u}
    if(p.ok)return p.im;p.ids.push(id);return null}
  function redo(id){if(P[id]){P[id].base=null;paper.repaint(id,paint(id));wake()}}

  /* ── 자리 잡기 ── */
  var stage=hall.querySelector('.stage-gap');
  /* 넓게 펼친 책이 이름, 언어 줄, 메뉴에 붙지 않게: 책 윗변이 그 높이에 걸리면 옆이 비킬 때까지 줄인다 */
  function clearHead(v,r){
    var head=document.querySelector('.sitehead');if(!head)return;
    var boxes=[].map.call(head.querySelectorAll('.menu a, .lang a, .lang button'),function(e){var q=e.getBoundingClientRect();return q.width>1?[q.left-r.left,q.right-r.left,q.bottom-r.top]:null}).filter(Boolean);
    var brand=head.querySelector('.brand'),cs=getComputedStyle(head);
    if(brand){var x=head.getBoundingClientRect().left-r.left+parseFloat(cs.paddingLeft);boxes.push([x,x+brand.scrollWidth,head.getBoundingClientRect().top-r.top+parseFloat(cs.paddingTop)+brand.scrollHeight])} /* 닫힌 책장에서는 이름이 숨어 있어 글자 크기로 잰다 */
    function hit(){var R=paper.project([1.05,paper.H*.52,0]),L=paper.project([-1.05,paper.H*.52,0]);return boxes.some(function(q){return R[1]<q[2]+14&&L[0]<q[1]+22&&R[0]>q[0]-22})}
    for(var i=0;i<30&&hit();i++)v.s*=.98;
  }
  function layout(first){
    var r=hall.getBoundingClientRect(),q=stage.getBoundingClientRect(),w=r.width,h=r.height,one=innerWidth<760,tilt=one?.2:.3,f=Math.cos(tilt)*paper.H;
    var s=one?Math.min(w*.8,q.height/f/1.06):Math.min(q.width/2/1.1,q.height/f/1.13,470),mid=q.left-r.left+q.width/2,old=desk.style.getPropertyValue('--pw');
    var v={w:w,h:h,dpr:Math.min(window.devicePixelRatio||1,2,Math.sqrt(5.2e6/(w*h))),s:s,x:one?mid-s*.485:mid,y:q.top-r.top+q.height*(one?.5:.485),dist:one?5:4.4,tilt:tilt};
    if(shelving())arrange();
    paper.view=v;
    if(!one)clearHead(v,r);s=v.s;
    paper.fade=one?.12:.17;
    if(first||old!==s.toFixed(1)+'px'||one!==single){desk.style.setProperty('--pw',s.toFixed(1)+'px');desk.style.setProperty('--ph',(s*paper.H).toFixed(1)+'px');
      ratio=Math.min(3,Math.max(1.6,v.dpr*1.2),1080/s);var at={};for(var k in P)at[k]=P[k].at;paper.forget();build();for(k in P)P[k].at=at[k]&&at[k]>0?1e4:undefined;
      for(k in P)if(P[k].at)P[k].at=(script(P[k]),P[k].keys.length)}
    wake();
  }

  /* ── 넘기기 ── */
  var cur=0,S=paper.sheets,drag=null,raf=0,last=0,seen=true,T0=performance.now(),typing=null,idle=0,touched=false,tint=[1,1,1],goal=[1,1,1];
  var ease=function(k){return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2},out=function(k){return 1-Math.pow(1-k,3)};
  function rgb(i){if(!i)return [1,1,1];var e=items[i-1],m=(getComputedStyle(e).getPropertyValue('--spine')||'#fff').trim().slice(1);if(m.length===3)m=m.replace(/./g,'$&$&');return [0,2,4].map(function(k){return .7+.3*parseInt(m.substr(k,2),16)/255})}
  function go(k,quick){
    k=Math.max(0,Math.min(n,k));if(k===cur&&!quick)return;
    var now=performance.now(),d=k>cur?1:-1,many=Math.abs(k-cur);touched=true;
    S.forEach(function(s,i){var to=i<k?1:0;if(s.to===undefined)s.to=s.t>=1?1:0;if(s.to===to&&s.t===to&&!s.a)return;
      var order=d>0?i-Math.min(cur,k):Math.max(cur,k)-1-i;s.to=to;s.a={from:s.t,to:to,at:now+(many>1?Math.max(0,order)*95:0),ms:still?1:quick?260+620*Math.abs(to-s.t):many>1?820:1150,f:quick?out:ease};if(!quick){s.yg=many>1?.5:0;s.c=many>1?.12:.5}});
    leave(cur);cur=k;goal=rgb(k);mark();wake();
  }
  function leave(i){var p=P['R'+i];if(typing&&typing.p===p)typing=null;if(p&&p.keys&&p.at>0&&p.at<p.keys.length||p&&p.caret){p.at=p.keys.length;p.caret=false;paper.repaint('R'+i,paint('R'+i))}}
  function settle(){ // 다 넘어갔으면 그 쪽의 글을 치기 시작한다
    var id='R'+cur,p=P[id];if(!p||typing&&typing.p===p)return;paint(id);if(still||p.at>=p.keys.length)return;
    typing={p:p,id:id,next:performance.now()+(cur?220:700),end:0};
  }
  function type(now){
    if(!typing)return;var p=typing.p,ch=false;
    if(typing.end){var on=((now-typing.end)/530|0)%2===0;if(now-typing.end>3200){p.caret=false;typing=null;ch=true}else if(on!==p.caret){p.caret=on;ch=true}}
    else{if(!p.caret){p.caret=true;ch=true}
      while(p.at<p.keys.length&&now>=typing.next){p.at++;ch=true;typing.next+=p.at<p.keys.length?p.keys[p.at][0]:0}
      if(p.at>=p.keys.length)typing.end=now}
    if(ch){var id='R'+[].concat(Object.keys(P)).filter(function(k){return P[k]===p})[0].slice(1);paper.repaint(id,paint(id))}
  }
  function mark(){
    items.forEach(function(li,i){var a=li.querySelector('a');if(i+1===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    var b=turns.querySelectorAll('button'),a=turns.querySelector('a');b[0].disabled=cur===0;b[1].disabled=cur===n;
    a.classList.toggle('off',!cur);if(cur){a.href=items[cur-1].querySelector('a').getAttribute('href');a.removeAttribute('tabindex')}else a.tabIndex=-1;
    hall.classList.toggle('turned',cur>0);
  }
  var odd=0;
  function frame(now){
    raf=0;if(!seen||document.hidden){last=0;return}
    var dt=last?Math.min(.05,(now-last)/1000):.016,moving=!!drag;last=now;
    S.forEach(function(s,i){
      if(drag&&drag.i===i){s.t+=(drag.goal-s.t)*(1-Math.exp(-dt*24));s.c+=(drag.c-s.c)*(1-Math.exp(-dt*10));return}
      if(s.a){moving=true;var k=(now-s.a.at)/s.a.ms;if(k<0)return;if(k>=1){s.t=s.a.to;s.a=null}else s.t=s.a.from+(s.a.to-s.a.from)*s.a.f(k);return}
      // 모서리가 살짝 들려 넘겨 보라고 한다
      var want=0;if(i===cur&&!still){if(peek===1)want=.11;else if(!touched&&!cur&&typing===null&&P.R0.at){var w=(now-idle)%4200;want=idle&&w<1500?.1*Math.sin(w/1500*Math.PI):0}}
      if(i===cur-1&&peek===-1&&!still)want=.89;
      if(i===cur){if(s.t!==want||want){s.t+=(want-s.t)*(1-Math.exp(-dt*9));if(Math.abs(s.t-want)<.0008)s.t=want;moving=true;s.yg=peek===1?peekY:0;s.c=.5}}
      if(i===cur-1){var full=peek===-1?.89:1;if(s.t!==full){s.t+=(full-s.t)*(1-Math.exp(-dt*9));if(Math.abs(s.t-full)<.0008)s.t=full;moving=true}}
    });
    var busy=S.some(function(s){return s.a});
    if(!busy&&!drag&&ready&&!shelving()){var was=typing;settle();if(!typing&&!idle&&P.R0.at)idle=now;if(was!==typing)moving=true}
    type(now);
    for(var k=0;k<3;k++){tint[k]+=(goal[k]-tint[k])*(1-Math.exp(-dt*2.2))}paper.tint=tint;
    // 가만히 있을 때는 잎 그림자만 흔들리므로 두 번에 한 번 그린다
    if(moving||(odd^=1))paper.draw(still?0:(now-T0)/1000);
    if(!still||moving||busy)raf=requestAnimationFrame(frame);
  }
  function wake(){if(!raf)raf=requestAnimationFrame(frame)}

  /* ── 손 ── */
  var peek=0,peekY=0,ready=false;
  function at(e){var r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  function where(e){var q=at(e),b=paper.pick(q[0],q[1]);return {x:b[0],y:b[1],px:q[0],py:q[1],in:Math.abs(b[0])<=1.04&&b[1]>-.03&&b[1]<1.03}}
  function plate(w){if(!cur)return false;var p=P[(single?'R':'L')+cur],b=p&&p.box,x=single?w.x:1+w.x;return !!b&&w.in&&(single?w.x>0:w.x<0)&&x>b[0]&&x<b[2]&&w.y>b[1]&&w.y<b[3]}
  canvas.addEventListener('pointerdown',function(e){
    if(e.button)return;var w=where(e);if(!w.in||S.some(function(s){return s.a}))return;
    var fwd=w.x>0,i=fwd?cur:cur-1;drag=null;down={w:w,i:i,fwd:fwd,ok:i>=0&&i<n,id:e.pointerId,x:w.px,t:e.timeStamp,vx:0};
  });
  var down=null;
  canvas.addEventListener('pointermove',function(e){
    var w=where(e);
    if(!down){if(e.pointerType==='mouse'){var h=plate(w);canvas.style.cursor=h?'pointer':w.in?(w.x>0&&cur<n?'e-resize':w.x<0&&cur?'w-resize':''):'';
      var pk=!h&&w.in&&!typingName()?(w.x>.62&&cur<n?1:w.x<-.62&&cur&&!single?-1:0):0;if(pk!==peek){peek=pk;peekY=w.y>.5?1:0;if(pk<0){S[cur-1].yg=peekY;S[cur-1].c=.5}wake()}}return}
    if(e.pointerId!==down.id||!down.ok)return;
    var dx=w.px-down.w.px;
    if(!drag){if(Math.abs(dx)<6)return;canvas.setPointerCapture(e.pointerId);touched=true;peek=0;leave(cur);var s=S[down.i];s.yg=down.w.y<0?0:down.w.y>1?1:down.w.y;s.yg=s.yg<.4?0:s.yg>.6?1:.5;drag={i:down.i,goal:s.t,c:s.c}}
    var a=(e.timeStamp-down.t)||16;down.vx=down.vx*.6+(w.px-down.x)/a*.4;down.x=w.px;down.t=e.timeStamp;
    // 잡은 데서 끝까지의 거리만큼 앞서 가게 해서 잡은 자리가 손에 붙어 오게 한다
    var v=paper.view,far=down.fwd?(1-down.w.x)*v.s:-(1+down.w.x)*v.s,k=Math.max(0,Math.min(1,1-Math.abs(dx)/(v.s*1.2)));
    drag.c=Math.min(.95,.28+Math.abs(w.py-down.w.py)/(v.s*.7));
    drag.goal=Math.max(0,Math.min(1,paper.reach(w.px+far*k,S[drag.i].yg,S[drag.i].c)));wake();
  });
  function up(e){
    if(!down||e.pointerId!==down.id)return;var d=down;down=null;
    if(drag){var s=S[drag.i],turn=e.type!=='pointercancel'&&(Math.abs(d.vx)>.35?d.vx<0:s.t>.42);var i=drag.i;drag=null;go(turn?i+1:i,true);return}
    if(e.type==='pointercancel')return;
    if(plate(d.w)){if(!document.querySelector('.bo-layer'))setTimeout(enter,0);return}
    if(d.ok)go(cur+(d.fwd?1:-1));
  }
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('pointerleave',function(){if(peek){peek=0;wake()}});
  // 펼친 책으로 들어가기. 아래 연도 줄에는 표지가 없어서, 종이 위 그림 자리에 표지를 잠깐 세워 book-open.js가 거기서 열게 한다
  function enter(){
    var li=items[cur-1],p=P[(single?'R':'L')+cur],b=p.box,c=canvas.getBoundingClientRect();
    // 그림은 3차원 종이 위에 그려지므로, 화면 자리는 종이에 비춰 셈한다
    function at(x,y){return paper.project([single?x:x-1,(y-.5)*paper.H,0])}
    var tl=at(b[0],b[3]),tr=at(b[2],b[3]),r={left:c.left+tl[0],top:c.top+tl[1],width:tr[0]-tl[0]};
    var a=el('a',(/book-[\w-]+/.exec(li.className)||[''])[0]+' work',hall);a.href=li.querySelector('a').getAttribute('href');
    a.style.cssText='position:fixed;display:block;margin:0;animation:none;pointer-events:none;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px';
    a.appendChild(p.plate.cloneNode(false));
    a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:9}));a.remove();
  }
  function typingName(){return !cur&&typing&&!typing.end}
  turns.querySelectorAll('button')[0].addEventListener('click',function(){go(cur-1)});
  turns.querySelectorAll('button')[1].addEventListener('click',function(){go(cur+1)});
  hall.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&!e.altKey&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go(cur+d)}});
  // 아래 연도 줄: 누르면 그 책까지 종이가 주르륵 넘어간다. 이미 펼쳐진 책이면 그 책으로 들어간다
  ledge.addEventListener('click',function(e){
    var a=e.target.closest('a');if(!a||e.detail===9||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var i=items.indexOf(a.closest('.work'))+1;if(!i)return;e.preventDefault();e.stopPropagation();if(i===cur)enter();else go(i);
  },true);

  /* ── 첫 화면은 책장: 책등이 서 있고 한 권만 앞을 본다. 책등을 누르면 빠져나와 돌아서고, 다시 누르면 펼쳐진다 ── */
  var shelf=el('div','bookcase',hall),name=el('p','shelf-name',shelf),row=el('div','shelf-row',shelf);name.setAttribute('aria-hidden','true');
  el('i','shelf-board',shelf);
  /* 책등은 실제 책 비율: 키(mm)는 210·210·210·185·200·200, 두께는 책등 사진의 가로세로 비율 */
  var REAL={'book-shoko':[1,.076,'소설'],'book-harmless':[1,.083,'소설'],'book-bright-night':[1,.094,'장편소설'],'book-effortless':[.881,.092,'',1],'book-faint-light':[.952,.128,'소설'],'book-blank-page':[.952,.071,'산문']},ko=/^ko/i.test(document.documentElement.lang);
  var full=t(hall,'h1'),THICK=[],TALL=[],pick=Math.min(2,n-1),leaving=0;
  var books=items.map(function(li,i){
    var key=(/book-[\w-]+/.exec(li.className)||[''])[0],b=el('button','vol '+key,row);b.type='button';b.setAttribute('aria-label',t(li,'.t')+' '+t(li,'time'));
    var R=REAL[key]||[.95,.09,''];TALL[i]=R[0];THICK[i]=R[1];
    var sp=el('span','vol-spine',b);el('span','vol-t',sp,t(li,'.t').replace(/’/g,"'")); /* 세로 글에서 둥근 따옴표는 벌어진다 */
    if(ko)el('span','vol-a',sp,'최은영'+(R[2]?(key==='book-harmless'?'\n':' ')+R[2]:''));
    el('span','vol-p',sp,R[3]?(ko?'마음산책':'Maumsanchaek'):(ko?'문학동네':'Munhakdongne'));
    var fr=el('span','vol-front '+key+' work',b);fr.appendChild(li.querySelector('.cover').cloneNode(false));
    b.addEventListener('click',function(){if(i===pick)openBook();else choose(i)});
    return b;
  });
  var openLink=turns.querySelector('a'),back=turns.querySelector('.to-shelf');
  function shelving(){return hall.classList.contains('shelving')}
  function arrange(){
    var rw=row.clientWidth,rh=row.clientHeight;if(!rw||!rh)return;
    var lean=n-1,extra=.1,sum=THICK.reduce(function(a,v,i){return a+(i===pick?.66*TALL[i]:v)},0)+extra+.05;
    var H=Math.min(rh/1.04,rw/sum,480),xs=0,list=books.map(function(b,i){
      var h=H*TALL[i],front=h*.66,thick=H*THICK[i],w=i===pick?front:thick,gap=i===pick?H*.025:2;
      if(i===lean&&i!==pick)xs+=H*extra;xs+=i===pick?gap:0;var c=xs+w/2;xs+=w+gap;return {h:h,f:front,t:thick,c:c}});
    var off=(rw-xs)/2;
    books.forEach(function(b,i){var q=list[i],sel=i===pick,tilt=!sel&&i===lean?'rotateZ(-7deg) ':'';
      b.style.height=q.h.toFixed(1)+'px';b.style.width=q.t.toFixed(1)+'px';b.style.setProperty('--f',q.f.toFixed(1)+'px');b.style.setProperty('--t',q.t.toFixed(1)+'px');
      b.style.transform='translateX('+(off+q.c-q.t/2).toFixed(1)+'px) '+tilt+(sel?'translateZ('+(-q.t/2+18).toFixed(1)+'px) rotateY(-90deg)':'translateZ('+(-q.f/2).toFixed(1)+'px) rotateY(0deg)');
      b.classList.toggle('sel',sel)});
    fit();
  }
  /* 긴 제목은 잘리지 않게 글자를 줄인다 */
  function fit(){books.forEach(function(b){var e=b.querySelector('.vol-t');e.style.fontSize='';e.classList.remove('two');var px=parseFloat(getComputedStyle(e).fontSize);while(px>10&&e.scrollHeight>e.clientHeight+1){px=Math.max(10,px-.5);e.style.fontSize=px+'px'}if(e.scrollHeight>e.clientHeight+1)e.classList.add('two')})} /* 10px보다 줄이지 않고 두 줄로 */
  if(document.fonts)document.fonts.ready.then(fit);
  function label(){openLink.classList.remove('off');openLink.href=items[pick].querySelector('a').getAttribute('href');openLink.removeAttribute('tabindex')}
  function choose(i){pick=i;arrange();label()}
  function openBook(){
    if(leaving)return;var i=pick+1,p=P['R'+i];
    S.forEach(function(s,j){s.t=s.to=j<i-1?1:0;s.a=null});cur=i-1;typing=null;
    if(p&&p.keys){p.at=0;p.caret=false;paper.repaint('R'+i,paint('R'+i))}
    paper.repaint('R'+(i-1),paint('R'+(i-1)));
    hall.classList.remove('shelving');mark();
    leaving=setTimeout(function(){leaving=0;go(i)},still?0:420);wake();
  }
  function closeBook(){if(leaving){clearTimeout(leaving);leaving=0}leave(cur);pick=Math.max(0,cur-1);typing=null;hall.classList.add('shelving');hall.classList.remove('turned');arrange();label();books[pick].focus({preventScroll:true})}
  back.addEventListener('click',closeBook);
  openLink.addEventListener('click',function(e){if(shelving()){e.preventDefault();openBook()}});
  row.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();e.stopPropagation();choose(Math.max(0,Math.min(n-1,pick+d)));books[pick].focus()});
  function typeName(){ // 이름은 치는 순서대로 한 자씩
    if(still){name.textContent=full;return}var keys=[],done='';
    Array.from(full).forEach(function(c){strokes(c).forEach(function(s){keys.push(done+s)});done+=c});
    name.textContent='\u00a0';keys.forEach(function(k,i){setTimeout(function(){name.textContent=k},500+i*150)});
  }

  layout(true);mark();
  hall.classList.add('shelving');label();arrange();typeName();
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen)wake()}).observe(hall);
  document.addEventListener('visibilitychange',wake);
  var rs;addEventListener('resize',function(){clearTimeout(rs);rs=setTimeout(function(){layout()},120)});
  canvas.addEventListener('webglcontextlost',function(){hall.classList.remove('paged','turned','shelving');shelf.remove();back.remove();canvas.remove();turns.hidden=true;seen=false});
  function start(){if(ready)return;ready=true;for(var k in P){P[k].runs=P[k].keys=P[k].base=null}paper.forget();wake()}
  if(document.fonts)document.fonts.ready.then(function(){start();arrange()});setTimeout(start,2500);
  window.homeBook={go:go,choose:choose,open:openBook,close:closeBook,state:function(){return {cur:cur,t:S.map(function(s){return +s.t.toFixed(3)}),typing:!!typing}}};
})();
