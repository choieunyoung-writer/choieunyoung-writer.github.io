// 희미한 빛: 화면 오른쪽 아래의 작은 빛을 누르면 자주 묻는 질문과 답이 열린다.
// 이름은 『아주 희미한 빛으로도』에서 왔다. 눌러 보고 싶게 단추에는 글자를 적지 않는다(이름은 화면 읽기 프로그램에만 들린다).
// AI가 아니다. 아래에 미리 적어 둔 답만 보여 주고, 아무것도 보내거나 저장하지 않는다. 글을 적는 칸도 없다.
// 답은 홈페이지에 이미 있는 내용만 쓴다. 책·번역·소개·연락 쪽을 고치면 여기 답도 함께 고친다.
// 영어판은 <html lang="en">을 보고 영어 답을 고른다(이 파일은 make_en.py의 M 표를 거치지 않는다).
// 오른쪽 위 언어 목록: 바깥을 누르거나 Esc를 누르면 닫힌다(여는 것은 스크립트 없이도 된다)
(function(d){
  if(!d)return;
  document.addEventListener('click',function(e){if(d.open&&!d.contains(e.target))d.open=false});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open){d.open=false;d.firstChild.focus()}});
})(document.querySelector('.more-langs'));

(function(){
  if(!window.HTMLDialogElement||document.querySelector('.tk-open'))return;
  var en=document.documentElement.lang==='en',src=document.currentScript.src;

  // [연도, 파일, 한국어 제목·분류·번역, 영어 제목·분류·번역]. 공식 영어 제목이 없는 책은 한국어 제목 그대로 둔다
  var BOOKS=[
    ['2016','book-shoko.html','쇼코의 미소','소설집','영어·이탈리아어·포르투갈어·폴란드어·일본어·베트남어·튀르키예어·아랍어·중국어·스페인어',
      'Shoko’s Smile','Stories','English, Italian, Portuguese, Polish, Japanese, Vietnamese, Turkish, Arabic, Chinese, Spanish'],
    ['2018','book-harmless.html','내게 무해한 사람','소설집','일본어·중국어·태국어·러시아어',
      'Someone Who Can’t Hurt Me','Stories','Japanese, Chinese, Thai, Russian'],
    ['2021','book-bright-night.html','밝은 밤','장편','중국어·일본어·폴란드어·러시아어·튀르키예어·그리스어·몽골어·태국어',
      'Bright Night','Novel','Chinese, Japanese, Polish, Russian, Turkish, Greek, Mongolian, Thai'],
    ['2022','book-effortless.html','애쓰지 않아도','짧은 소설','','','Short fiction',''],
    ['2023','book-faint-light.html','아주 희미한 빛으로도','소설집','일본어·중국어',
      'Even the Faintest Light','Stories','Japanese, Chinese'],
    ['2026','book-blank-page.html','백지 앞에서','산문','중국어판 출간 예정',
      'Before a Blank Page','Essays','Forthcoming in Chinese']
  ];

  // q 질문, say 답, books 책 목록(kind 분류, lang 번역)과 눌렀을 때 갈 자리(at), go 이어지는 곳, next 다음에 보여 줄 질문
  var T=en?{
    name:'A Faint Light',label:'A Faint Light, site guide',close:'Close',log:'Questions and answers',all:'See all questions',
    greet:['This is an automated guide to Choi Eunyoung’s website. It only shows prepared answers; the author does not reply here.','Please choose a question.'],
    a:{
      begin:{q:'Which book should I read first?',say:['For readers new to her books, we begin with Shoko’s Smile, her first story collection.','At the top of the Books page, choose one of six prompts to see a book that suits it.'],go:['Go to the reading guide','works.html#guide-h'],next:['books','buy']},
      books:{q:'See the six books',say:['Listed by year. Choose a title to open its page.'],books:'kind',at:'',next:['begin','buy']},
      author:{q:'About the author',say:['Choi Eunyoung was born in 1984 in Gwangmyeong, South Korea. She made her literary debut in 2013 when her novella “Shoko’s Smile” received the New Writers’ Award from Writer’s World.','She is known for her crisp, unembellished prose and for painting intimate portraits of women’s lives in a contemporary political setting.'],go:['Read more about the author','about.html'],next:['books','begin']},
      world:{q:'Books in translation',say:['Here are the languages for each book. Choose a title for details.'],books:'lang',at:'#ed-h',next:['buy','books']},
      buy:{q:'Where can I buy the books?',say:['Each book page links to the Korean bookshops Kyobo, YES24 and Aladin. Please choose a book.'],books:'kind',at:'#shops',go:['English editions of Shoko’s Smile','book-shoko.html#ed-h'],next:['world','begin']},
      ask:{q:'Talks, interviews and permissions',say:['Contact details are coming soon.','This is an automated guide, so it cannot take or pass on enquiries.'],go:['Go to Contact','contact.html'],next:['author','books']}
    }
  }:{
    name:'희미한 빛',label:'희미한 빛, 홈페이지 안내',close:'닫기',log:'질문과 답',all:'질문 모두 보기',
    greet:['최은영 작가 홈페이지의 자동 안내입니다. 미리 적어 둔 답만 보여 드리며, 작가가 직접 답하지는 않습니다.','궁금한 것을 눌러 주세요.'],
    a:{
      begin:{q:'어떤 책부터 읽을까요?',say:['처음 읽는 분께는 첫 소설집 『쇼코의 미소』를 먼저 보여 드리고 있습니다.','‘작품’ 맨 위에서 여섯 가지 물음 가운데 하나를 누르면, 어울리는 책이 한 권 나옵니다.'],go:['책 고르기 안내로','works.html#guide-h'],next:['books','buy']},
      books:{q:'책 여섯 권 보기',say:['출간 연도순입니다. 제목을 누르면 책 소개로 갑니다.'],books:'kind',at:'',next:['begin','buy']},
      author:{q:'작가 소개',say:['최은영은 1984년 경기도 광명에서 태어난 소설가입니다. 2013년 『작가세계』 신인상에 중편소설 「쇼코의 미소」가 당선되며 작품 활동을 시작했습니다.','간결하고 꾸밈없는 문장으로, 동시대의 정치적 현실 속에 놓인 여성들의 삶을 가까이에서 그려 왔습니다.'],go:['소개 더 보기','about.html'],next:['books','begin']},
      world:{q:'번역된 책',say:['책마다 어떤 언어로 번역되었는지 모았습니다. 제목을 누르면 그 책의 번역 정보로 갑니다.'],books:'lang',at:'#ed-h',next:['buy','books']},
      buy:{q:'책은 어디서 사나요?',say:['책마다 교보문고, 예스24, 알라딘으로 가는 링크가 있습니다. 찾으시는 책을 눌러 주세요.'],books:'kind',at:'#shops',next:['world','begin']},
      ask:{q:'강연·인터뷰·저작권 문의',say:['문의를 받을 연락처는 아직 준비 중입니다.','여기는 자동 안내라서 문의를 받거나 전해 드릴 수 없습니다.'],go:['연락 보기','contact.html'],next:['author','books']}
    }
  };
  // 다른 언어판은 tools/make_langs.py가 만든 talk-text.js의 글을 쓴다
  var X=window.TALK_TEXT;if(X){T=X.T;BOOKS=X.BOOKS}
  var ALL=Object.keys(T.a);
  // 직접 적어 묻기(한국어·영어판). 적은 글은 이 화면 안에서 낱말만 맞춰 보고 어디에도 보내지 않는다. 위에서부터 먼저 맞는 답을 보여 준다
  var W=X?null:en?{hint:'Type a short question',send:'Send',note:'Automated guide. What you type is not sent anywhere.',none:'There is no prepared answer for that yet. Please choose one below.',
    k:{ask:/talk|interview|permission|contact|e-?mail|rights|event/i,world:/translat|language/i,buy:/buy|shop|order|store|where/i,begin:/first|start|begin|recommend/i,author:/author|who|choi|about|award|born/i,books:/book|novel|stor|essay|list/i}}
  :{hint:'궁금한 것을 짧게 적어 주세요',send:'보내기',note:'자동 안내입니다. 적은 글은 어디에도 보내지 않습니다.',none:'그 물음의 답은 아직 적어 두지 않았습니다. 아래에서 골라 주세요.',
    k:{ask:/강연|인터뷰|문의|연락|저작권|행사|북토크|낭독|섭외|메일/,world:/번역|외국|해외|영어|일본|중국|언어/,buy:/사고|사나|사려|살 ?수|구매|구입|서점|교보|예스|알라딘|파나|파는|파시/,begin:/처음|먼저|추천|부터|입문/,author:/작가|최은영|누구|소개|프로필|수상|태어|데뷔/,books:/책|작품|소설|산문|목록|신간/}};

  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
  function button(cls,text){var b=el('button',cls,text);b.type='button';return b}
  function icon(d){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>'}

  var open=button('tk-open');
  open.innerHTML='<span class="tk-light" aria-hidden="true"><i></i></span>';
  open.setAttribute('aria-label',T.label);
  open.setAttribute('aria-haspopup','dialog');

  // <dialog>를 쓰면 초점 가두기, Esc로 닫기, 닫은 뒤 단추로 돌아가기를 브라우저가 해 준다
  var box=el('dialog','tk'),head=el('div','tk-head'),title=el('p','tk-title',T.name),shut=button('tk-shut'),log=el('div','tk-log');
  title.id='tk-title';
  shut.setAttribute('aria-label',T.close);shut.innerHTML=icon('M6 6l12 12M18 6L6 18');
  log.tabIndex=-1;log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-label',T.log);
  function ava(){var a=el('span','tk-ava');a.setAttribute('aria-hidden','true');return a}
  head.appendChild(ava());head.appendChild(title);head.appendChild(shut);
  box.setAttribute('aria-labelledby','tk-title');
  box.appendChild(head);box.appendChild(log);

  function link(cls,href){
    var a=el('a',cls);a.href=href;
    a.addEventListener('click',function(e){if(!(e.metaKey||e.ctrlKey||e.shiftKey))box.close()});
    return a;
  }
  function bookList(o){
    var ul=el('ul','tk-books tk-'+o.books);
    BOOKS.forEach(function(b){
      var note=o.books==='lang'?b[en?7:4]:b[en?6:3];
      if(!note)return; // 번역 정보가 없는 책
      var li=el('li'),a=link('',b[1]+o.at),t=el('b','',en&&b[5]||b[2]);
      if(en&&!b[5])t.lang='ko';
      a.appendChild(el('time','',b[0]));a.appendChild(t);a.appendChild(el('span','',note));
      li.appendChild(a);ul.appendChild(li);
    });
    return ul;
  }
  // 말풍선이 하나씩 온다. 물음은 말풍선 아래 단추로 고르고, 이미 물은 것은 다시 권하지 않는다
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,busy=false,asked={};
  function wait(ms){return new Promise(function(f){setTimeout(f,still?0:ms)})}
  function chips(keys,more){
    var box=el('div','tk-chips');
    keys.forEach(function(k){var b=button('',T.a[k].q);b.addEventListener('click',function(){answer(k)});box.appendChild(b)});
    if(more){var m=button('tk-all',T.all);m.addEventListener('click',function(){if(busy)return;box.remove();var c=chips(ALL);c.firstChild.focus({preventScroll:true});down()});box.appendChild(m)}
    log.appendChild(box);
    return box;
  }
  var anchor=null; // 방금 물은 말풍선. 답이 길어도 이 자리가 위로 사라지지 않게 한다
  function down(){var end=log.scrollHeight-log.clientHeight;log.scrollTop=anchor?Math.min(end,anchor.offsetTop-14):end}
  function reply(say,rest){
    busy=true;
    var t=el('div','tk-turn');t.appendChild(ava());log.appendChild(t);
    return say.reduce(function(p,x){return p.then(function(){
      var d=el('div','tk-b tk-dots');d.innerHTML='<i></i><i></i><i></i>';d.setAttribute('aria-hidden','true');t.appendChild(d);down();
      return wait(420).then(function(){d.remove();t.appendChild(el('p','tk-b',x));down()});
    })},Promise.resolve()).then(function(){if(rest)rest(t);busy=false;down()});
  }
  function me(text){
    log.querySelectorAll('.tk-chips').forEach(function(c){c.remove()});
    anchor=el('p','tk-q',text);anchor.tabIndex=-1;log.appendChild(anchor);
  }
  function answer(k,text){
    if(busy)return;
    var o=T.a[k];asked[k]=1;me(text||o.q);
    if(!text)anchor.focus({preventScroll:true}); // 화면 읽기 프로그램과 자판이 새 답에서 이어지게
    reply(o.say,function(t){
      if(o.books){var b=el('div','tk-b tk-list');b.appendChild(bookList(o));t.appendChild(b)}
      // 지금 보고 있는 쪽으로 가는 링크는 넣지 않는다
      if(o.go&&(o.go[1].indexOf('#')>0||new URL(o.go[1],location.href).pathname!==location.pathname)){
        var a=link('tk-go',o.go[1]);a.textContent=o.go[0];t.appendChild(a);
      }
      chips(o.next.concat(ALL).filter(function(x,i,l){return !asked[x]&&l.indexOf(x)===i}).slice(0,2),true);
    });
  }
  if(W){
    var form=el('form','tk-form'),inp=el('input'),send=el('button','tk-send');
    inp.type='text';inp.maxLength=80;inp.autocomplete='off';inp.placeholder=W.hint;inp.setAttribute('aria-label',W.hint);inp.enterKeyHint='send';
    send.type='submit';send.setAttribute('aria-label',W.send);send.innerHTML=icon('M5 12h14M13 6l6 6-6 6');
    form.appendChild(inp);form.appendChild(send);form.appendChild(el('p','tk-note',W.note));box.appendChild(form);
    form.addEventListener('submit',function(e){
      e.preventDefault();var v=inp.value.trim();if(!v||busy)return;inp.value='';
      var k=ALL.filter(function(x){return W.k[x]}).sort(function(a,b){var o=Object.keys(W.k);return o.indexOf(a)-o.indexOf(b)}).filter(function(x){return W.k[x].test(v)})[0];
      if(k)answer(k,v);else{me(v);reply([W.none],function(){chips(ALL)})}
    });
  }

  open.addEventListener('click',function(){
    open.classList.add('tk-seen'); // 한 번 눌러 본 빛은 더 반짝이지 않고 켜져 있는다
    box.showModal();log.focus({preventScroll:true});
    if(!log.firstChild)reply(T.greet,function(){chips(ALL)});
  });
  shut.addEventListener('click',function(){box.close()});
  box.addEventListener('click',function(e){if(e.target===box)box.close()}); // 바깥을 누르면 닫기

  // 글을 가리지 않게: 하단 메뉴와 겹치면 그 위로 비켜선다. 옆 여백이 좁은 화면에서는 처음 자리에 글이 있거나 읽어 내려가는 동안 숨었다가,
  // 위로 올리거나 끝에 닿으면 나온다
  var narrow=matchMedia('(max-width:1400px)'),nav=document.querySelectorAll('.footnav a'),last=scrollY,way='';
  function hit(r,b){return r.right>b.left-8&&r.left<b.right+8&&r.bottom>b.top-8&&r.top<b.bottom+8}
  function onText(b){
    var range=document.createRange();
    return [b.left,(b.left+b.right)/2,b.right-1].some(function(x){return [b.top,(b.top+b.bottom)/2,b.bottom-1].some(function(y){
      return document.elementsFromPoint(x,y).some(function(e){return !open.contains(e)&&[].some.call(e.childNodes,function(n){
        if(n.nodeType!==3||!n.data.trim())return false;
        range.selectNodeContents(n);return [].some.call(range.getClientRects(),function(r){return hit(r,b)});
      })});
    })});
  }
  function place(){
    if(!open.isConnected)return;
    var y=scrollY,end=y+innerHeight>=document.documentElement.scrollHeight-2,lift=0;
    if(Math.abs(y-last)>4){way=y>last?'down':'up';last=y}
    if(y<=40)way='';
    // offset 값은 비켜선 거리를 뺀 원래 자리다
    var b={top:open.offsetTop,left:open.offsetLeft};b.bottom=b.top+open.offsetHeight;b.right=b.left+open.offsetWidth;
    nav.forEach(function(a){var r=a.getBoundingClientRect();if(hit(r,b))lift=Math.max(lift,b.bottom+8-r.top)});
    open.style.transform=lift?'translateY(-'+Math.round(lift)+'px)':'';
    b.top-=lift;b.bottom-=lift; // 글이 있는지는 비켜선 자리에서 본다
    open.classList.toggle('tk-away',narrow.matches&&!end&&(way==='down'||!way&&onText(b)));
  }
  addEventListener('scroll',place,{passive:true});addEventListener('resize',place);addEventListener('load',place);
  if(document.fonts)document.fonts.ready.then(place); // 글꼴이 늦게 와서 글줄이 바뀐 뒤 다시 본다

  // 모양(talk.css)이 온 뒤에 붙인다. 못 받으면 아무것도 나타나지 않는다
  var css=el('link');css.rel='stylesheet';css.href=src.replace('talk.js','talk.css');
  css.onload=function(){document.body.appendChild(open);document.body.appendChild(box);place()};
  document.head.appendChild(css);
})();
