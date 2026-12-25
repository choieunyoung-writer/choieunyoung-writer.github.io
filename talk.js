// 희미한 빛: 화면 오른쪽 아래의 작은 빛을 누르면 자주 묻는 질문과 답이 열린다.
// 이름은 『아주 희미한 빛으로도』에서 왔다. 눌러 보고 싶게 단추에는 글자를 적지 않는다(이름은 화면 읽기 프로그램에만 들린다).
// AI가 아니다. 아래에 미리 적어 둔 답만 보여 주고, 아무것도 보내거나 저장하지 않는다. 글을 적는 칸도 없다.
// 답은 홈페이지에 이미 있는 내용만 쓴다. 책·번역·소개·연락 쪽을 고치면 여기 답도 함께 고친다.
// 영어판은 <html lang="en">을 보고 영어 답을 고른다(이 파일은 make_en.py의 M 표를 거치지 않는다).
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
  var ALL=Object.keys(T.a);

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
  log.tabIndex=-1;log.setAttribute('role','group');log.setAttribute('aria-label',T.log);
  head.appendChild(title);head.appendChild(shut);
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
  function ask(keys,more){ // 질문 목록. 하나를 누르면 이 목록은 사라지고 답이 이어진다
    var ul=el('ul','tk-ask');
    function row(text,cls,fn){
      var li=el('li'),b=button(cls,text);
      b.addEventListener('click',function(){ul.remove();fn()});
      li.appendChild(b);ul.appendChild(li);
    }
    keys.forEach(function(k){row(T.a[k].q,'',function(){answer(k)})});
    if(more)row(T.all,'tk-all',function(){var u=ask(ALL);u.querySelector('button').focus({preventScroll:true});u.scrollIntoView({block:'nearest'})});
    log.appendChild(ul);
    return ul;
  }
  function turn(say){
    var d=el('div','tk-a');
    say.forEach(function(s){d.appendChild(el('p','',s))});
    log.appendChild(d);
    return d;
  }
  function answer(k){
    var o=T.a[k],q=el('p','tk-q',o.q);
    log.appendChild(q);
    var d=turn(o.say);
    if(o.books)d.appendChild(bookList(o));
    // 지금 보고 있는 쪽으로 가는 링크는 넣지 않는다
    if(o.go&&(o.go[1].indexOf('#')>0||new URL(o.go[1],location.href).pathname!==location.pathname)){
      var a=link('tk-go',o.go[1]);a.textContent=o.go[0];d.appendChild(a);
    }
    ask(o.next,true);
    q.tabIndex=-1;q.focus({preventScroll:true}); // 화면 읽기 프로그램과 자판이 새 답에서 이어지게
    log.scrollTop=q.offsetTop-16;
  }

  open.addEventListener('click',function(){
    if(!log.firstChild){turn(T.greet);ask(ALL)}
    open.classList.add('tk-seen'); // 한 번 눌러 본 빛은 더 반짝이지 않고 켜져 있는다
    box.showModal();log.focus({preventScroll:true});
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
