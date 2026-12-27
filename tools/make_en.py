"""한국어 페이지에서 영어판(en/)을 다시 만든다. 기계 번역이 아니라 아래 표에 있는 문구만 바꾼다.
새 한국어 문구가 생기면 M 표에 영어를 더하고 다시 실행: python3 tools/make_en.py
실행 끝에 영어판에 남은 한글을 보여 준다(있으면 표에 추가)."""
import re, glob, os, json
from langs import toggle
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SITE = 'https://www.choieunyoung.net/'
def url(f, en=False):
    return SITE + ('en/' if en else '') + ('' if f == 'index.html' else f)
PAGES = sorted(p for p in glob.glob('*.html'))
# 검색에 내는 쪽(고운대표 2026-12-26 "이제 어느 정도 검색이 되어도 될 것 같아"). 여기 없는 쪽은 noindex로 막고 사이트맵에서도 뺀다.
# 소식·연락은 아직 "준비 중입니다"뿐이고, 영어판은 [English title] 같은 자리표시가 남아 있어 넣지 않았다.
OPEN = {'index.html', 'about.html', 'works.html', 'book-shoko.html', 'book-harmless.html', 'book-bright-night.html',
        'book-effortless.html', 'book-faint-light.html', 'book-blank-page.html'}
OPEN_EN = set()
assert OPEN | OPEN_EN <= set(PAGES), '검색 목록에 없는 쪽이 있다'
def robots(t, is_open):
    t = re.sub(r'<meta name="robots"[^\n]*\n', '', t)
    return t if is_open else t.replace('<title>', '<meta name="robots" content="noindex">\n<title>', 1)
M = [
 # 검색에 보이는 제목과 설명(2026-12-26). 긴 문장이라 다른 줄보다 먼저 바꾼다
 ('최은영의 첫 소설집 『쇼코의 미소』(문학동네, 2016). 책 소개와 수록작, 번역 출간된 언어, 서점 링크를 볼 수 있습니다.', 'Shoko’s Smile (Munhakdongne, 2016), Choi Eunyoung’s first story collection. Contents, translations and where to buy.'),
 ('최은영의 두 번째 소설집 『내게 무해한 사람』(문학동네, 2018). 책 소개와 수록작, 번역 출간된 언어, 서점 링크를 볼 수 있습니다.', 'Someone Who Can’t Hurt Me (Munhakdongne, 2018), Choi Eunyoung’s second story collection. Contents, translations and where to buy.'),
 ('최은영의 세 번째 소설집 『아주 희미한 빛으로도』(문학동네, 2023). 책 소개와 수록작, 번역 출간된 언어, 서점 링크를 볼 수 있습니다.', 'Even the Faintest Light (Munhakdongne, 2023), Choi Eunyoung’s third story collection. Contents, translations and where to buy.'),
 ('최은영의 첫 장편소설 『밝은 밤』(문학동네, 2021). 여성 4대의 이야기. 책 소개와 인물, 번역 출간된 언어, 서점 링크를 볼 수 있습니다.', 'Bright Night (Munhakdongne, 2021), Choi Eunyoung’s first novel, follows four generations of women. Characters, translations and where to buy.'),
 ('최은영의 짧은 소설집 『애쓰지 않아도』(마음산책, 2022). 김세희의 그림이 함께 실려 있습니다. 책 소개와 수록작, 서점 링크를 볼 수 있습니다.', '@@EFF@@ (Maumsanchaek, 2022), Choi Eunyoung’s short fiction, with illustrations. About the book and where to buy.'),
 ('최은영의 첫 산문집 『백지 앞에서』(문학동네, 2026). 책 소개와 실린 글, 서점 링크를 볼 수 있습니다.', 'Before a Blank Page (Munhakdongne, 2026), Choi Eunyoung’s first essay collection. About the book and where to buy.'),
 ('소설가 최은영 공식 홈페이지', 'Choi Eunyoung | Official Website of the Korean Novelist'),
 ('소설가 최은영 작가의 공식 홈페이지. 『쇼코의 미소』, 『내게 무해한 사람』, 『밝은 밤』, 『애쓰지 않아도』, 『아주 희미한 빛으로도』, 『백지 앞에서』를 소개합니다.', 'The official website of Korean novelist Choi Eunyoung, author of Shoko’s Smile, Bright Night and Even the Faintest Light.'),
 ('최은영 작가 소개 | 소설가 최은영', 'About Choi Eunyoung | Korean Novelist'),
 ('소설가 최은영의 프로필. 1984년 경기도 광명에서 태어나 2013년 『작가세계』 신인상으로 작품 활동을 시작했습니다. 수상 내역과 작품 세계를 소개합니다.', 'A profile of Korean novelist Choi Eunyoung, born in Gwangmyeong in 1984 and first published in 2013: her awards and her work.'),
 ('최은영 작품 목록 | 소설집·장편소설·산문집', 'Books by Choi Eunyoung | Stories, Novel and Essays'),
 ('최은영 작가의 책 여섯 권을 출간 연도순으로 모았습니다. 처음 읽는 분을 위한 책 고르기 안내와 번역된 언어도 볼 수 있습니다.', 'All six books by Choi Eunyoung in order of publication, with a guide for new readers and the languages they are translated into.'),
 ('쇼코의 미소 | 최은영 소설집', 'Shoko’s Smile | Stories by Choi Eunyoung'),
 ('내게 무해한 사람 | 최은영 소설집', 'Someone Who Can’t Hurt Me | Stories by Choi Eunyoung'),
 ('아주 희미한 빛으로도 | 최은영 소설집', 'Even the Faintest Light | Stories by Choi Eunyoung'),
 ('밝은 밤 | 최은영 장편소설', 'Bright Night | A Novel by Choi Eunyoung'),
 ('애쓰지 않아도 | 최은영 짧은 소설', '@@EFF@@ | Short Fiction by Choi Eunyoung'),
 ('백지 앞에서 | 최은영 산문집', 'Before a Blank Page | Essays by Choi Eunyoung'),
 # 책 고르기 안내(works.html 맨 위). 영어 제목이 없는 책은 한국어 제목 그대로 둔다
 ('>어떤 책부터 읽을까요?<', '>Where would you like to begin?<'),
 ('>처음 읽는다면<', '>If you are new to her books<'), ('>긴 이야기를 읽고 싶다면<', '>If you want a long story<'),
 ('>짧게 읽고 싶다면<', '>If you want something short<'), ('>지난날을 돌아보고 싶다면<', '>If you are looking back<'),
 ('>누군가를 만나 달라진 적이 있다면<', '>If meeting someone once changed you<'), ('>작가의 이야기가 궁금하다면<', '>If you are curious about the writer<'),
 ('첫 소설집. 최은영은 표제작 「쇼코의 미소」로 작품 활동을 시작했습니다.', 'Her first story collection. Choi made her debut with the title story.'),
 ('장편소설. 증조할머니에서 지연까지, 여성 4대의 이야기가 이어집니다.', 'A novel following four generations of women, from great-grandmother to Ji-yeon.'),
 ('짧은 소설 모음. 김세희의 그림이 함께 실려 있습니다.', 'A collection of short fiction, with illustrations.'),
 ('미숙했던 지난날의 작은 모서리를 쓰다듬는 소설집입니다.', 'Stories that run a gentle hand over the small rough edges of our younger days.'),
 ('다시 대학생이 된 희원과 젊은 강사처럼, 서로를 바꾸어 놓는 만남을 그린 소설집입니다.', 'Stories of encounters that change both people, like Hee-won, back at university, and her young lecturer.'),
 ('첫 산문집. 지금까지 말하지 않고 남겨 두었던 이야기들입니다.', 'Her first essay collection, filled with stories she had previously left unsaid.'),
 ('>책 보기 →<', '>See the book →<'), ('<b>애쓰지 않아도</b>', '<b lang="ko">@@EFF@@</b>'),
 # 포트폴리오 「Why it matters」
 ('인물들은 복잡하고 때로 모순되며, 자기 마음을 다 말하지 못한다. 상실을 겪고, 뜻밖에 멀어지고, 하지 못한 말을 남긴다. 그러면서도 이 책은 공감으로 이어질 수 있는 자리를 남겨 둔다. 외로움을 누군가 알아볼 때의 안도, 이해받았다고 느끼게 하는 뜻밖의 다정함, 그러지 않으면 잃어버렸을 것을 붙잡아 두는 글쓰기.', 'Her characters are complicated, often contradictory, and do not fully articulate their feelings. They experience loss and unexpected distance from others. Things are left unsaid. The book also makes room for possible connection through empathy. It offers the relief of having one’s loneliness recognized, the unexpected kindness that makes someone feel understood, and the act of writing as a way to hold on to what might otherwise be lost.'),
 ('전쟁으로 헤어진 영옥과 희자는 서로 다른 길을 걷고, 편지에 마음을 숨기는 사이 조금씩 멀어진다. 첫아이를 잃은 어머니 미선의 풀리지 않은 슬픔은 지연과의 거리가 되었다. 정치의 격변과 피란, 앞 세대의 선택이 뒤에 오는 사람들의 삶을 어떻게 빚는지, 그 속에서 여성들의 유대가 어떻게 쉴 곳과 힘이 되는지를 따라간다.', 'Separated by the Korean War, Young-ok and Hee-ja go separate ways, and their relationship fades as they keep hiding their emotions in their letters. Misun’s unresolved grief after the death of her first child made her relationship with Ji-yeon distant. The novel traces how political upheaval, displacement, and the consequences of earlier generations’ choices shape the lives of their descendants, and how sisterly bonds offer refuge and strength.'),
 ('시선은 가까운 관계에서 생기는 아픔과 오해를 넘어, 여성들의 삶을 빚는 계급과 젠더, 일터의 불평등으로 넓어진다. 사적으로만 보이는 관계가 더 큰 사회 구조 속에서 어떻게 만들어지는지, 읽고 쓰고 듣는 일이 어떻게 저항과 연대가 될 수 있는지를 보여 준다.', 'In this collection, her focus extends beyond the pain and misunderstandings that arise in intimate relationships to the class, gender, and workplace inequality shaping women’s lives. It demonstrates how seemingly private relationships are shaped by larger social structures, and how reading, writing, and listening can become forms of resistance and solidarity.'),
 ('소설에서 최은영은 슬픔과 불안, 사회의 불의가 관계를 어떻게 빚는지, 연민이 어떻게 사람을 잇고 상처를 낫게 하는지 탐구해 왔다. 첫 산문집에서는 시선을 안으로 돌려, 그 문학 세계를 만든 경험과 감정을 솔직하게 고백한다.', 'Across her fiction, Choi explores how grief, insecurity, and social injustice shape relationships, and how compassion can create connection and heal wounds. In her first essay collection, she turns inward, honestly confessing the experiences and emotions that shaped her literary world.'),
 # 수상: 포트폴리오의 공식 영문 상 이름
 ('김만중문학상', 'Kim Man-jung Literary Award'), ('제11회 젊은작가상', '11th Munhakdongne Young Author Award'), ('제8회 젊은작가상', '8th Munhakdongne Young Author Award'), ('제5회 젊은작가상', '5th Munhakdongne Young Author Award'),
 ('제8회 허균문학작가상', '8th Heo Gyun Literary Award'), ('<span class="w">「그 여름」</span>', '<span class="w">“The Summer”</span>'), ('<span class="w">「쇼코의 미소」</span>', '<span class="w">“Shoko’s Smile”</span>'), ('<span class="w">「아주 희미한 빛으로도」</span>', '<span class="w">“Even the Faintest Light”</span>'),
 ('<span class="w">『아주 희미한 빛으로도』</span>', '<span class="w"><i>Even the Faintest Light</i></span>'), ('<span class="w">『밝은 밤』</span>', '<span class="w"><i>Bright Night</i></span>'), ('<span class="w">『내게 무해한 사람』</span>', '<span class="w"><i>Someone Who Can’t Hurt Me</i></span>'),
 ('</span>작가세계 신인상', '</span>New Writers’ Award, Writer’s World'),
 # ── 2026-12 개편: 문학동네 「Author Portfolio」(고운대표 전달 2026-12)의 영어 원문. 공식 영문 제목·발췌도 여기서 가져왔다 ──
 ('간결하고 꾸밈없는 문장으로, 동시대의 정치적 현실 속에 놓인 여성들의 삶을 가까이에서 그려 왔다. 소외된 삶을 또렷이 비추어 온 작품들은 열일곱 개 언어로 옮겨졌다.', 'She is known for her crisp, unembellished prose and for painting intimate portraits of women’s lives in a contemporary political setting. Throughout her career, she has written stories that bring marginalized lives into focus. Her works have been translated into seventeen languages.'),
 ('창가에 서서 먼 곳을 바라보는 소설가 최은영', 'Novelist Choi Eunyoung standing by a window, looking into the distance'),
 # 책 한 줄 / 소개
 ('거짓 없이, 감춤 없이, 후회 없이. 담대한 용기로 빛나는 순백의 글쓰기', 'An intimate and bold collection of essays that turns inward.'),
 ('시선을 자신의 안쪽으로 돌린 내밀하고 대담한 산문집. 소설 속 깊은 공감 뒤에 있던 경험과 두려움, 연약함을 꺼내어 보인다.', 'Essays that turn inward, revealing very personal experiences, fears, and vulnerabilities behind her characteristic empathy.'),
 ('관계와 사회, 글쓰기를 생각하게 하는 여성들의 이야기 일곱 편. 강사와 학생, 동료와 친구, 남매와 가족이 서로에게 오래 남을 흔적을 새긴다. 알아보고 이해하고 용기 내는 아주 희미한 몸짓이 나아갈 길을 비춘다.', 'Seven stories about women suggesting ideas about relationships, societal issues, and writing. Through encounters between lecturer and student, colleagues, friends, siblings, and family members, people leave lasting marks on one another—and even the faintest gestures of recognition, understanding, and courage can illuminate a way forward.'),
 ('증조할머니, 할머니, 어머니, 딸. 네 세대 여성의 삶이 얽히며 이어지는 고요하고도 다정한 연대. 곁의 남자들이 사라지고 가족이 갈라지고 전쟁에 집을 떠나야 했던 때, 그들을 지탱한 우정이 한가운데에 있다.', 'A quiet yet deeply tender sense of solidarity through the intertwined lives of four generations of women: great-grandmother, grandmother, mother, and daughter. At its center are the friendships that sustain them when men in their lives disappear, families fracture, and war forces them from their homes.'),
 ('헤어진 뒤에도 남는 우정, 말하지 못한 애정, 나이 들며 달라지는 기억. 나이와 국적, 계급과 역사적 배경이 다른 여성들이 서로를 이해하려 애쓰는 일곱 편의 이야기.', 'Friendships that outlast separation, affections that go unspoken, and memories that change as we grow older. Seven stories of women trying to understand one another across differences of age, nationality, class, and historical context.'),
 ('내밀하고 미세한 감정의 결을 파고들어 현재 가장 뜨거운 문제와 접촉시키는 7편의 감정-사회 소설', 'Friendships that outlast separation, affections that go unspoken, and memories that change as we grow older.'),
 ('백 년의 시간을 감싸안으며 이어지는 사랑과 숨의 기록', 'A quiet yet deeply tender sense of solidarity through the intertwined lives of four generations of women.'),
 ('『내게 무해한 사람』 이후 5년, 고요하게 휘몰아치는 최은영의 세계', 'Even the faintest gestures of recognition, understanding, and courage can illuminate a way forward.'),
 # 발췌(공식 영역)
 ('시간이 지나고 하나의 관계가 끝날 때마다 나는 누가 떠나는 쪽이고 누가 남겨지는 쪽인지 생각했다. 어떤 경우 나는 떠났고, 어떤 경우 남겨졌지만 정말 소중한 관계가 부서졌을 때는 누가 떠나고 누가 남겨지는 쪽인지 알 수 없었다.', 'As time passed and each relationship came to an end, I found myself wondering who left and who was left behind. Sometimes I was the one who walked away; other times, I was the one left behind. But when a relationship I truly cherished fell apart, I could no longer tell. Sometimes both had walked away; sometimes both had been left behind. And often, the line between was impossible to discern.'),
 ('— 「씬짜오, 씬짜오」에서', '— “Xin Chào, Xin Chào,” pp. 89–90'),
 ('그녀에게는 희망이라는 싹이 있었다. 그건 아무리 뽑아내도 잡초처럼 퍼져나가서 막을 수 없었다. 그녀는 희망을 지배할 수 없었다. 희망이 끌고 가면 그곳이 가시덤불이라도 그저 끌려갈 수밖에 없었다.', 'If my heart were a detachable organ, I would have liked to reach in and pull it out once in a while to bathe it in warm water. I wanted to wash it clean, dry it with a towel, and leave it to dry in a warm, breezy spot.'),
 ('— 본문에서', '— p. 14'),
 ('그대로라는 말이 거짓인 것만은 아니었다.', 'Maybe I wanted someone like me to walk a little ahead, holding up a lantern, and give me the simple assurance that the next step I took wouldn’t be into the void.'),
 ('— 「몫」에서', '— “Even the Faintest Light,” p. 44'),
 ('<!-- 발췌 자리: 영어판에만 문장이 있음(tools/make_en.py) -->', '<blockquote class="book-excerpt"><p>Stories inside me that keep me moving forward, the way of life that leaves me no choice, my fragile identity when not writing. All of them put me in front of a blank page again.</p><footer>— “Before a Blank Page,” p. 49</footer></blockquote>'),
 # 책 소개(Premise)
 ('표제작에서 한국의 고등학생 소유는 일본인 교환학생 쇼코와 단순하지 않은 우정을 맺고, 쇼코가 돌아간 뒤에도 오래 편지를 주고받는다. 세월이 흐르며 소유는 가장 가까운 사람들이 뜻밖의 모습으로 낯선 사람일 수 있음을 알게 된다. 다른 이야기들도 그만큼 섬세한 관계를 들여다본다. 관계에 금을 내는 감정 뒤에는 식민과 독재, 전쟁, 인종차별, 세월호 참사 같은 역사가 보이지 않는 흉터로 남아 있다.', 'In the title story, a Korean high-school student develops a complicated friendship with a Japanese exchange student as they continue exchanging letters long after Shoko returns to Japan. As the years pass, Soyu discovers that the people closest to her may remain strangers in ways she never imagined. The other stories explore similarly delicate relationships. Behind emotions that create cracks in their relationships are larger political and historical subjects—colonialism, dictatorship, war, racism, and the Sewol ferry disaster—that mark invisible scars and tensions among characters.'),
 ('이혼 뒤 바닷가 마을 희령으로 옮겨 온 지연은 오래 만나지 못한 할머니 영옥과 다시 이어진다. 영옥은 자신보다 먼저 살아간 여성들의 이야기를 들려주며 가족의 숨은 역사를 조금씩 꺼내 놓는다. 일제강점기 백정의 딸로 태어난 증조할머니 정선은 차별과 전쟁, 가난과 피란을 겪으면서도 새비 아주머니와의 우정에서 힘을 얻었다. 이야기를 들으며 지연은 멀게만 느껴지던 어머니의 마음 뒤에 있던 아픔을 이해하기 시작한다.', 'Newly divorced and recently settled in the coastal town of Heeryung, Ji-yeon reconnects with her estranged grandmother, Young-ok, who gradually reveals the family’s hidden history through stories of the women who came before her. Born into a socially marginalized baekjeong family during Japanese colonial rule, Ji-yeon’s great-grandmother Jeong-sun endured discrimination, war, poverty, and displacement, finding strength through her friendship with Aunt Saebi. As Young-ok recounts these stories, Ji-yeon begins to understand the suffering behind her mother’s emotional distance.'),
 ('표제작에서 스물일곱에 다시 대학생이 된 희원은 젊은 여성 강사의 수업을 들으며 달라져 간다. 서로의 지성에 사로잡힌 두 사람은 돌이킬 수 없는 변화를 서로에게 새긴다. 교지를 함께 만드는 세 대학생, 정규직과 인턴으로 만난 두 사람. 앞의 이야기들이 관계가 겹쳤다가 어긋나는 순간을 그린다면, 뒤의 이야기들은 남매, 이모와 조카, 할머니와 손주처럼 여러 모양의 가족을 들여다본다. 누군가에게 이해받는다는 느낌이 우리를 잇고 세계를 비춘다.', 'The title piece depicts the change that 27-year-old Hee-won undergoes upon re-enrolling in university and taking the class of a young female lecturer. The women become completely enthralled by each other’s intellects and engrave irrevocable changes upon each other. Three college students edit the school newspaper together; a permanent employee and a temporary intern forge a relationship. In the latter half of the collection, the stories peer into sibling, aunt-niece, grandmother-grandchild, and other diverse familial relationships. The feeling of being understood by others can connect us and illuminate our world.'),
 ('등단하고 13년 만에 펴낸 첫 산문집. 지금까지 말하지 않고 남겨 두었던 이야기들로 채웠다. 작가로서, 한 사람으로서 자신을 만들어 온 것들을 꺼내 보이고, 동물권과 세월호 참사 같은 사회의 문제로 시선을 넓히며 다른 존재와 이어져 있다는 감각을 일깨운다. 표제작 「백지 앞에서」는 삶을 움직이고 낫게 하는 글쓰기의 의미를 생각하게 한다.', 'The novelist’s first essay collection, thirteen years after her debut. Before a Blank Page is filled with stories the author has previously left unsaid. She unveils what shapes her as an author and an individual, and awakens our sense of connection with others through social issues such as animal rights and the Sewol Ferry disaster. The title piece guides readers to contemplate the genuine meaning of writing that drives and heals life.'),
 # 수록작 설명
 ('일본인 교환학생 쇼코가 머물던 집의 딸 소유와 친구가 된다. 여러 해 뒤 소유는 할아버지와 쇼코 사이의 뜻밖의 연결을 마주한다.', 'Shoko, a Japanese exchange student, becomes friends with Soyu, the daughter of her Korean host family. Years later, Soyu confronts surprising connections between her grandfather and Shoko.'),
 ('독일에 사는 한국 가족과 베트남 가족이 가까워진다. 저녁 식탁에서 나온 베트남전쟁 이야기가 역사의 상처를 드러내기 전까지는.', 'A Korean family and a Vietnamese family living in Germany become closer, until an uncomfortable conversation about the Vietnam War at the dinner table exposes the historical wounds.'),
 ('유럽의 한 수도원에서 만난 한국인 대학원생과 케냐인 수의사가 깊이 이어진다. 그 연결이 끊어진 뒤, 두 사람은 되돌릴 길을 찾지 못한 채 집으로 돌아간다.', 'At a European monastery retreat, a Korean graduate student and a Kenyan veterinarian develop an intense connection. The connection is lost, and the two return home without finding a way to rebuild their relationship.'),
 ('한 사람이 세상을 떠난 뒤 젊은 한국 여성이 러시아로 간다. 그 사람의 흔적을, 상실 뒤에 남은 것을 이해할 길을 찾아서.', 'A young Korean woman travels to Russia after someone’s death, searching for traces of the person and a way to understand what remains after loss.'),
 ('이혼 뒤 희령으로 옮겨 와 이십여 년 만에 할머니를 다시 만난다. 할머니가 들려주는 가족의 이야기를 들으며 어머니를 보는 눈이 달라진다.', 'After her divorce, Ji-yeon moves to Heeryung and reconnects with her grandmother after more than twenty years apart. Listening to Young-ok’s stories of her family history, she changes the way she sees her mother, Misun.'),
 ('지연의 외할머니. 희령의 저녁마다 자신의 어린 시절과 어머니 정선, 가족이 잃어버린 사람들의 이야기를 들려준다. 전쟁 때 헤어진 어린 시절의 친구 희자를 잊은 적이 없다.', 'Ji-yeon’s maternal grandmother. Over evenings spent together in Heeryung, she tells Ji-yeon about her childhood, her mother Jeong-sun, and the people their family lost along the way. She has never forgotten her childhood best friend Hee-ja, whom she was separated from during the Korean War.'),
 ('영옥의 어머니. 백정의 딸로 태어났지만 차별 앞에서 분노를 삼키려 하지 않았다. 잘 알지 못하는 남자와 고향을 떠나 개성에서 새 삶을 시작한다.', 'Young-ok’s mother. Born into a baekjeong family during the Japanese colonial period, she didn’t want to hold back her anger against discrimination. She leaves home with a man she barely knows and begins a new life in Kaesong.'),
 ('스물일곱에 다시 대학생이 된 희원은 지적으로 독립적인 젊은 여성 강사에게 이끌려 자신의 바람과 글쓰기를 다시 생각한다. 세월이 흘러 강사가 된 희원은 두 사람의 관계를 돌아보며 그 사람의 선택을 이해하기 시작한다.', 'Hee-won, a twenty-seven-year-old return-to-university student, is captivated by a young female lecturer whose intellectual independence inspires her to reconsider her own ambitions and approach to writing. Years later, having become a lecturer herself, Hee-won looks back on their complicated relationship and begins to understand the other woman’s choices.'),
 ('대학 교지를 만들며 세 사람이 가까워진다. 글쓰기를 향한 열정이 그들을 묶어 주지만, 여성 문제를 보는 서로 다른 눈이 관계의 긴장과 한계를 드러낸다.', 'Three college students become close while publishing their campus newspaper. Their shared passion for writing brings them together, but their differing views on women’s issues reveal tensions and limitations in their relationship.'),
 ('정규직 직원과 인턴이 다른 처지에서도 가까워진다. 두 사람의 연결은 생겨나고 달라지다가 끝내 불평등한 조건 앞에서 흔들린다.', 'A permanent employee and a temporary intern develop a relationship despite their different positions at work. Their connection forms, shifts, and eventually becomes unsettled by unequal circumstances.'),
 ('일찍 어머니를 여읜 뒤 자신을 키워 준 오빠의 사랑과 희생을 여동생이 뒤늦게 알아 간다.', 'A younger sister comes to recognize the love and sacrifices of the older brother who raised her after their mother’s early death.'),
 ('육십대 여성이 작은딸을 만나러 홍콩에 간다. 껄끄러운 사이를 마주하며, 평생의 사랑과 상처가 남긴 흔적을 다시 생각한다.', 'A woman in her sixties travels to Hong Kong to visit her younger daughter. Their strained relationship forces her to confront the emotional distance between them and reconsider the traces that a lifetime of love and hurt leaves behind.'),
 ('자신의 재능을 오래 의심해 온 마음과 불확실했던 시간, 그리고 글쓰기가 어떻게 앞으로 나아가게 했는지를 적는다.', 'Choi confesses her long-standing doubts about her literary talent and the uncertainty she faced as she developed as a writer. The essay explores how writing helped her move forward and find healing.'),
 ('세월호 참사 이후를 개인의 자리에서 돌아본다. 함께 겪은 비극은 계속해서 기억과 책임을 요청한다.', 'A personal engagement with the aftermath of the Sewol Ferry disaster and the ways collective tragedy continues to call for remembrance and responsibility.'),
 # 작품 세계(Themes & Style)
 ('섬세한 마음의 끈은 최은영 소설의 중심에 있다. 인물들은 자라나고 무너지는 복잡한 관계 속을 지난다. 시간이 흐르며 멀어지는 우정, 오해로 금이 간 가족, 거리와 원망과 상실 속에서도 끊어지지 않는 연결. 관계를 이상화하지 않고 그 안의 모순된 마음을 찬찬히 들여다본다. 가장 의미 있는 관계가 꼭 다툼 없는 관계는 아니며, 용기를 내어 기억하고 이해하고 서로에게 손을 내미는 관계임을 보여 준다.', 'Delicate emotional bonds are the central theme in Choi’s fiction. Her characters navigate complicated relationships that develop and fall apart: strained friendships over time, families fractured by misunderstanding, and connections that persist despite distance, resentment, or loss. Rather than idealizing human relationships, Choi carefully examines their contradictory emotions. Her fiction suggests that the most meaningful relationships are not necessarily those untouched by conflict, but those in which people find the courage to remember, understand, and reach for one another.'),
 ('여성과 사회의 가장자리에 놓인 사람들이 언제나 이야기의 한가운데 선다. 가부장의 기대와 사회의 위계, 불안한 생계, 제도의 차별에 묶인 이들의 고통은 쉽게 지나쳐지곤 한다. 그들을 피해자로만 그리지 않고, 섬세한 감정과 저마다의 욕망, 때로는 모순된 반응까지 돌려준다. 가려져 있던 목소리는 소설 안에서 귀 기울여지고, 사회를 더 넓게 이해하게 한다.', 'Women and socially marginalized individuals are consistently placed at the center of her narratives. The sufferings of her characters are often overlooked, particularly those constrained by patriarchal expectations, social hierarchies, economic insecurity, and institutional discrimination. While Choi does not depict them as victims, she gives them delicate emotional lives, individual desires, and sometimes contradictory responses to their circumstances. People whose voices have been marginalized gain attention in her fiction, offering a broader understanding of society.'),
 ('인물들은 지난 기억으로 되돌아간다. 그 기억은 세월호 참사와 인혁당 사건, 베트남전쟁, 성차별과 노동자의 불안정한 처지처럼 말로 옮기기 어려운 사회와 역사의 상처에 닿아 있다. 슬픔과 죄책감, 후회는 사건이 끝난 뒤에도 오래 남는다. 그래도 인물들은 이해할 수 없어 보이던 행동 뒤의 아픔에 공감하고, 지금과 새롭게 관계 맺는 길을 찾는다.', 'Memory and trauma define Choi’s literary world. Her characters revisit memories of the past, which are often connected to traumatic societal and historical subjects, including the Sewol Ferry disaster, the Inhyukdang incident, the Vietnam War, gender inequality, and workers’ precarious circumstances, which are difficult to articulate. Grief, guilt, regret, and unresolved emotional wounds often persist long after the events that caused them. Yet Choi’s characters understand others, show empathy for the pain behind seemingly incomprehensible behavior, and discover new ways of relating to the present.'),
 ('절제되고 꾸밈없는 문장으로, 가장 아프고 격한 이야기를 할 때에도 과장하지 않는다. 문장은 단순해 보이지만, 일상의 말로 보통의 삶에 떠오르는 미묘한 감정을 그린다. 소외와 외로움, 관계가 남긴 상처, 그리고 사람 사이에 생겨나는 연대의 끈을.', 'Renowned for her distinctively restrained, unembellished style, Choi avoids overly dramatized narratives even when she turns to deeply painful, highly emotional subjects. The prose may appear simple, but she uses everyday language to portray the subtle feelings that surface in ordinary life, such as alienation, loneliness, the wounds inflicted by human relationships, and the bonds of solidarity that emerge between people.'),
 ('관계를 이상화하지 않고 그 안의 모순된 마음까지 들여다본다. 의미 있는 관계가 꼭 다툼 없는 관계는 아니며, 용기를 내어 기억하고 이해하고 서로에게 손을 내미는 관계임을 보여 준다.', 'Rather than idealizing human relationships, Choi carefully examines their contradictory emotions. The most meaningful are those in which people find the courage to remember, understand, and reach for one another.'),
 ('여성과 사회의 가장자리에 놓인 사람들이 언제나 이야기의 한가운데 선다. 그들을 피해자로만 그리지 않고, 저마다의 섬세한 감정과 욕망을 돌려준다.', 'Women and socially marginalized individuals are consistently placed at the center of her narratives. She gives them delicate emotional lives, individual desires, and sometimes contradictory responses.'),
 ('인물들은 역사와 사회가 남긴 말하기 어려운 기억으로 되돌아간다. 슬픔과 죄책감은 오래 남지만, 이해할 수 없던 행동 뒤의 아픔에 공감하며 지금과 새로 관계 맺는다.', 'Her characters revisit memories connected to traumatic historical subjects that are difficult to articulate. Yet they show empathy for the pain behind seemingly incomprehensible behavior, and discover new ways of relating to the present.'),
 ('가장 아픈 이야기를 할 때에도 과장하지 않는다. 일상의 말로 외로움과 상처, 그리고 사람 사이에 생겨나는 연대의 미묘한 결을 그린다.', 'Choi avoids overly dramatized narratives even when she turns to deeply painful subjects. She uses everyday language to portray the subtle feelings that surface in ordinary life.'),
 ('자라고 부서지는 관계', 'Growing and Shattering Relationships'),
 ('여성의 연대, 가려진 목소리', 'Female Solidarity and the Recovery of Marginalized Voices'),
 ('기억과 애도, 이어지는 상처', 'Memory, Grief, and the Inheritance of Trauma'),
 ('꾸밈없는 문장의 힘', 'Understated Prose and the Power of Simplicity'),
 ('작품 세계</h2>', 'Themes &amp; Style</h2>'),
 # 열쇠말
 ('여성의 우정', 'Female friendship'), ('역사의 상처', 'Historical wounds'), ('상실과 후회', 'Loss and regret'), ('멀어짐', 'Estrangement'), ('<li>기억</li>', '<li>Memory</li>'),
 ('여성 4대의 이야기', 'Four-generation family saga'), ('여성들의 유대', 'Female bonds'), ('한국 근현대사', 'Modern Korean history'), ('트라우마', 'Trauma'), ('여성 연대', 'Female solidarity'),
 ('연약함', 'Personal vulnerability'), ('나를 받아들이기', 'Self-acceptance'), ('공감과 함께 지는 책임', 'Empathy and shared responsibility'), ('<li>글쓰기</li>', '<li>Writing</li>'),
 # 수록작 제목 — 포트폴리오에 영문 제목이 있는 것만
 ('<h3>씬짜오, 씬짜오</h3>', '<h3>Xin Chào, Xin Chào</h3>'), ('<h3>한지와 영주</h3>', '<h3>Hanji and Youngju</h3>'), ('<h3>먼 곳에서 온 노래</h3>', '<h3>A Song from Afar</h3>'),
 ('<h3>몫</h3>', '<h3>Duty</h3>'), ('<h3>일 년</h3>', '<h3>One Year</h3>'), ('<h3>파종</h3>', '<h3>Sowing</h3>'), ('<h3>사라지는, 사라지지 않는</h3>', '<h3>What Vanishes, What Does Not Vanish</h3>'),
 ('<h3>지연</h3>', '<h3>Ji-yeon</h3>'), ('<h3>영옥</h3>', '<h3>Young-ok</h3>'), ('<h3>정선</h3>', '<h3>Jeong-sun</h3>'),
 ('<h3>당신이 더는 나를 원하지 않는다는 기분</h3>', '<h3>The Feeling That You No Longer Want Me</h3>'), ('<h3>긴 겨울</h3>', '<h3>A Long Winter</h3>'), ('<h3>못생겼다는 느낌</h3>', '<h3>The Feeling of Being Ugly</h3>'), ('<h3>그날 이후</h3>', '<h3>After That Day</h3>'),
 # 서지
 ('2016년 7월 7일, 문학동네', 'July 7, 2016, Munhakdongne'), ('2018년 6월 30일, 문학동네', 'June 30, 2018, Munhakdongne'), ('2021년 7월 27일, 문학동네', 'July 27, 2021, Munhakdongne'),
 ('2022년 4월 30일, 마음산책', 'April 30, 2022, Maumsanchaek'), ('2023년 8월 7일, 문학동네', 'August 7, 2023, Munhakdongne'), ('2026년 4월 30일, 문학동네', 'April 30, 2026, Munhakdongne'),
 ('한국어판 300쪽 · 영어판 272쪽', '272 pages in English · 300 pages in Korean'), ('한국어판 343쪽', '343 pages in Korean'), ('한국어판 349쪽', '349 pages in Korean'), ('한국어판 273쪽', '273 pages in Korean'),
 ('김세희', '[Illustrator’s name in English]'),
 ('영어·이탈리아어·포르투갈어·폴란드어·일본어·베트남어·튀르키예어·아랍어·중국어·스페인어로 번역', 'Translated into English, Italian, Portuguese, Polish, Japanese, Vietnamese, Turkish, Arabic, Chinese and Spanish'),
 ('일본어·중국어·태국어·러시아어로 번역', 'Translated into Japanese, Chinese, Thai and Russian'),
 ('중국어·일본어·폴란드어·러시아어·튀르키예어·그리스어·몽골어·태국어로 번역', 'Translated into Chinese, Japanese, Polish, Russian, Turkish, Greek, Mongolian and Thai'),
 ('일본어·중국어로 번역', 'Translated into Japanese and Chinese'), ('중국어판 출간 예정', 'Forthcoming in Chinese'),
 ('중국어(간체)', 'Simplified Chinese'), ('중국어(번체)</li>', 'Complex Chinese</li>'), ('중국어(번체)</p>', 'Complex Chinese</p>'),
 ('<li>영어</li>', '<li>English</li>'), ('이탈리아어', 'Italian'), ('포르투갈어', 'Portuguese'), ('폴란드어', 'Polish'), ('<li>일본어</li>', '<li>Japanese</li>'), ('베트남어', 'Vietnamese'), ('튀르키예어', 'Turkish'), ('아랍어', 'Arabic'),
 ('<li>스페인어</li>', '<li>Spanish</li>'), ('<li>중국어</li>', '<li>Chinese</li>'), ('태국어', 'Thai'), ('러시아어', 'Russian'), ('그리스어', 'Greek'), ('몽골어', 'Mongolian'), ('세르비아어', 'Serbian'), ('우크라이나어', 'Ukrainian'), ('인도네시아어', 'Indonesian'), ('네덜란드어', 'Dutch'),
 # 화면 글자
 ('번역 출간된 언어', 'Published translations'), ('<b>출간 예정</b>', '<b>Forthcoming in</b>'),
 ('<dt>번역</dt><dd>[언어 · 출판사', '<dt>Translations</dt><dd>[Language · publisher'),
 ('첫 산문집 · ', 'First essay collection · '), ('첫 소설집 · ', 'First story collection · '), ('두 번째 소설집 · ', 'Second story collection · '), ('세 번째 소설집 · ', 'Third story collection · '), ('첫 장편소설 · ', 'First novel · '),
 ('이 책 펼치기', 'Open this book'), ('안으로', 'Enter'), ('열쇠말', 'Keywords'), ('연도로 가기', 'Jump to year'), ('다른 책으로', 'Other books'), ('책장', 'Bookshelf'), ('앞선 책', 'Earlier book'), ('다음 책', 'Next book'),
 ('소개 더 보기 →', 'More about the author →'), ('수록작</h2>', 'Selected stories</h2>'), ('실린 글</h2>', 'Selected essays</h2>'), ('인물</h2>', 'Characters</h2>'),
 ('<dt>출간</dt>', '<dt>Published</dt>'), ('<dt>분량</dt>', '<dt>Length</dt>'), ('<dt>그림</dt>', '<dt>Illustrations</dt>'), ('<dt>서점</dt>', '<dt>Bookshops</dt>'),
 # 긴 문장부터
 ('소설가 최은영의 공식 홈페이지. 『쇼코의 미소』, 『밝은 밤』, 『아주 희미한 빛으로도』 등 작품을 소개합니다.', 'The official website of novelist Choi Eunyoung and her books.'),
 ('소설가 최은영의 프로필과 작품 세계.', 'A profile of novelist Choi Eunyoung and her work.'),
 ('최은영 작가의 소설집·장편·짧은 소설·산문 작품 목록.', 'A list of Choi Eunyoung’s story collections, novels, short fiction and essays.'),
 ('최은영 작가의 강연·낭독·행사 소식.', 'News on Choi Eunyoung’s talks, readings and events.'),
 ('최은영 작가에게 문의하기.', 'Get in touch with Choi Eunyoung.'),
 ('최은영 소설집 『쇼코의 미소』 소개.', 'About Choi Eunyoung’s story collection Shoko’s Smile.'),
 ('최은영 소설집 『내게 무해한 사람』 소개.', 'About Choi Eunyoung’s story collection Someone Who Can’t Hurt Me.'),
 ('최은영 장편소설 『밝은 밤』 소개.', 'About Choi Eunyoung’s novel Bright Night.'),
 ('최은영 산문집 『백지 앞에서』 소개.', 'About Choi Eunyoung’s essay collection Before a Blank Page.'),
 ('최은영 작가의 작품 소개.', 'About this book by Choi Eunyoung.'),
 ('본문으로 바로가기', 'Skip to content'),
 ('내밀하고 미세한 감정의 결을 파고들어 현재 가장 뜨거운 문제와 접촉시키는 7편의 감정-사회 소설', '[Publisher’s description — English pending]'),
 ('시간이 지나고 하나의 관계가 끝날 때마다 나는 누가 떠나는 쪽이고 누가 남겨지는 쪽인지 생각했다. 어떤 경우 나는 떠났고, 어떤 경우 남겨졌지만 정말 소중한 관계가 부서졌을 때는 누가 떠나고 누가 남겨지는 쪽인지 알 수 없었다.', '[Excerpt from the book — English translation pending]'),
 ('— 「씬짜오, 씬짜오」에서', '— [source, English pending]'),
 ('미숙했던 지난날의 작은 모서리를 쓰다듬는 부드러운 손길', '[Publisher’s description — English pending]'),
 ('물질은 사라지지 않는다. 변형될 뿐. 산화되어 재만 남는다고 하더라도 보이지 않는 영역에서 물질은 아주 작은 부분도 사라지지 않고 여전히 존재한다. 그 과학적 명제는 어린 나에게 세상 어떤 위로의 말보다도 다정하게 다가왔었다.', '[Excerpt from the book — English translation pending]'),
 ('— 「모래로 지은 집」에서', '— [source, English pending]'),
 ('백 년의 시간을 감싸안으며 이어지는 사랑과 숨의 기록', '[Publisher’s description — English pending]'),
 ('그녀에게는 희망이라는 싹이 있었다. 그건 아무리 뽑아내도 잡초처럼 퍼져나가서 막을 수 없었다. 그녀는 희망을 지배할 수 없었다. 희망이 끌고 가면 그곳이 가시덤불이라도 그저 끌려갈 수밖에 없었다.', '[Excerpt from the book — English translation pending]'),
 ('— 본문에서', '— [source, English pending]'),
 ('여러 나라의 『내게 무해한 사람』', 'Someone Who Can’t Hurt Me around the world'),
 ('내게는 지난 이 년이 성인이 된 이후 보낸 가장 어려운 시간이었다. 그 시간의 절반 동안은 글을 쓰지 못했고 나머지 시간 동안 『밝은 밤』을 썼다. 그 시기의 나는 사람이 아니었던 것 같은데, 누가 툭 치면 쏟아져내릴 물주머니 같은 것이었는데, 이 소설을 쓰는 일은 그런 내가 다시 내 몸을 얻고, 내 마음을 얻어 한 사람이 되어가는 과정이었다.', '[From the author’s afterword — English translation pending the author’s confirmation]'),
 ('— ‘작가의 말’에서', '— from the author’s afterword'),
 ('여러 나라의 『밝은 밤』', 'Bright Night around the world'),
 ('최은영 짧은 소설 『애쓰지 않아도』 소개.', 'About Choi Eunyoung’s short fiction [English title].'),
 ('최은영 소설집 『아주 희미한 빛으로도』 소개.', 'About Choi Eunyoung’s story collection Even the Faintest Light.'),
 ('여러 나라의 『애쓰지 않아도』', '[English title] around the world'),
 ('여러 나라의 『아주 희미한 빛으로도』', 'Even the Faintest Light around the world'),
 ('삶의 모난 부분을 보듬는 섬세한 시선과 폭력에 맞서는 단호한 태도', '[Publisher’s description — English pending]'),
 ('사랑은 애써 증거를 찾아내야 하는 고통스러운 노동이 아니었다.', '[Excerpt from the book — English translation pending]'),
 ('— 표제작 「애쓰지 않아도」에서', '— [source, English pending]'),
 ('『내게 무해한 사람』 이후 5년, 고요하게 휘몰아치는 최은영의 세계', '[Publisher’s description — English pending]'),
 ('그대로라는 말이 거짓인 것만은 아니었다.', '[Excerpt from the book — English translation pending]'),
 ('— 「몫」에서', '— [source, English pending]'),
 ('목차', 'Contents'),
 ('작가의 말 (347쪽)', 'Author’s afterword (p.347)'),
 ('작가의 말', 'Author’s afterword'),
 ('데비 챙', '[Story title]'),
 ('꿈결', '[Story title]'),
 ('숲의 끝', '[Story title]'),
 ('우리가 배울 수 없는 것들', '[Story title]'),
 ('한남동 옥상 수영장', '[Story title]'),
 ('저녁 산책', '[Story title]'),
 ('우리가 그네를 타며 나눴던 말', '[Story title]'),
 ('문동', '[Story title]'),
 ('호시절', '[Story title]'),
 ('손 편지', '[Story title]'),
 ('임보 일기', '[Story title]'),
 ('안녕, 꾸꾸', '[Story title]'),
 ('무급휴가', '[Story title]'),
 ('일 년 (85쪽)', '[Story title] (p.85)'),
 ('답신 (125쪽)', '[Story title] (p.125)'),
 ('파종 (181쪽)', '[Story title] (p.181)'),
 ('이모에게 (213쪽)', '[Story title] (p.213)'),
 ('사라지는, 사라지지 않는 (267쪽)', '[Story title] (p.267)'),
 ('해설 「더 가보고 싶어」 — 양경언 (321쪽)', '[Afterword] — Yang Gyeong-eon (p.321)'),
 ('몫 (47쪽)', '[Story title] (p.47)'),
 ('아주 희미한 빛으로도 (7쪽)', 'Even the Faintest Light (p.7)'),
 ('제11회 젊은작가상', '11th Young Writers’ Award'),
 ('제51회 한국일보문학상', '51st Hankook Ilbo Literary Award'),
 ('제1회 이해조소설문학상', '1st Lee Hae-jo Literary Award for Fiction'),
 ('제24회 김준성문학상', '24th Kim Jun-seong Literary Award'),
 ('최은영은 1984년 경기도 광명에서 태어난 소설가다. 2013년 『작가세계』 신인상에 중편소설 「쇼코의 미소」가 당선되며 작품 활동을 시작했다.', 'Choi Eunyoung was born in 1984 in Gwangmyeong, South Korea. She made her literary debut in 2013 when her novella “Shoko’s Smile” received the New Writers’ Award from Writer’s World.'),
 ('[작품 세계 소개 — 작가님이 주시거나 확인하신 글로 채웁니다]', '[About her work — from text the author provides or confirms]'),
 ('소설집 『쇼코의 미소』(2016), 『내게 무해한 사람』(2018), 『아주 희미한 빛으로도』(2023), 장편소설 『밝은 밤』(2021), 짧은 소설 『애쓰지 않아도』(2022), 산문집 『백지 앞에서』(2026)를 펴냈다.', 'Her books include the story collections Shoko’s Smile (2016), Someone Who Can’t Hurt Me (2018) and Even the Faintest Light (2023), the novel Bright Night (2021), the short fiction collection [English title pending] (2022), and the essay collection Before a Blank Page (2026).'),
 ('작품은 영어·일본어·중국어·스페인어 등으로 번역되어 출간되었다.', 'Her work has been published in English, Japanese, Chinese, Spanish and other languages.'),
 ('(작가님 확인 전)', '(pending confirmation)'),
 ('<figcaption>사진: 문학광장</figcaption>', '<figcaption>Photo: Munhak Gwangjang</figcaption>'), ('>책 정보</h2>', '>Book details</h2>'),
 ('시안입니다. 아래 내용은 작가님 확인 전 자리표시이며 실제 정보가 아닙니다.', 'Draft. Content below is placeholder, pending the author’s confirmation.'),
 ('2013년 『작가세계』 신인상, 중편소설 「쇼코의 미소」 당선', '2013, Writer’s World (Jakga Segye) New Writer’s Award for the novella “Shoko’s Smile”'),
 ('사진: 문학광장 작가정보 [촬영자 표기 — 작가님 확인 후]', 'Photo: Munjang (Literature Plaza) author page [Photographer credit — pending confirmation]'),
 ('[작가 소개 한두 줄 — 작가님이 주신 글로 채웁니다]', '[One or two lines about the author — from the author’s own text]'),
 ('[작가 소개 — 작가님이 주신 글로 채웁니다]', '[Author biography — from the author’s own text]'),
 ('[소개 한두 줄 — 작가님이 주신 내용으로]', '[One or two lines — from the author]'),
 ('[수록작·번역 출간 정보 — 작가님 확인 후]', '[Contents and translations — pending confirmation]'),
 ('[작품 속 문장 한 줄 — 작가님이 고른 것]', '[A line from the book — chosen by the author]'),
 ('[작품 소개 — 작가님·출판사 확인 후]', '[About the book — pending confirmation]'),
 ('[언어 · 출판사 — 작가님 확인 후]', '[Language · publisher — pending confirmation]'),
 ('[작가님 공개 이메일 — 확인 후 기재]', '[Public email — pending confirmation]'),
 ('[전체 수상 목록 — 작가님 확인 후 보완]', '[Full list of awards — pending confirmation]'),
 ('[작가 사진 — 저작권 확인 후]', '[Author photo — pending permission]'),
 ('[링크 — 작가님이 주신 링크]', '[Link — from the author]'),
 ('[매체 인용 — 허락 확인 후]', '[Press quote — pending permission]'),
 ('교보문고 ↗', 'Kyobo ↗'), ('예스24 ↗', 'YES24 ↗'), ('알라딘 ↗', 'Aladin ↗'),
 ('[서점 링크 — 작가님 확인 후]', '[Bookshop link — pending confirmation]'),
 ('[한 줄 소개 — 작가님 확인 후]', '[One-line description — pending confirmation]'),
 ('[번역 출간 — 작가님 확인 후]', '[Translations — pending confirmation]'),
 ('[수상 내역 — 작가님 확인 후]', '[Awards — pending confirmation]'),
 ('[작가님이 고른 문장 한 줄]', '[A line chosen by the author]'),
 ('[작품 속 문장 한 줄]', '[A line from the book]'),
 ('판본을 누르면 설명이 열립니다.', 'Select an edition to read more.'),
 ('(판본 목록은 작가님 확인 전)', '(List of editions pending confirmation)'),
 ('영어·일본어·중국어·스페인어 등 번역', 'Translated into English, Japanese, Chinese, Spanish and more'),
 ('(작가님 확인 전)', '(pending confirmation)'),
 ('2016년 7월 7일 · 소설집(첫 소설집) · 문학동네', 'July 7, 2016 · Stories (first collection) · Munhakdongne'),
 ('2026년 4월 30일 · 산문(첫 산문집) · 문학동네', 'April 30, 2026 · Essays (first essay collection) · Munhakdongne'),
 ('2016년 7월 7일', 'July 7, 2016'),
 ('2026년 4월 30일', 'April 30, 2026'),
 ('소설집(첫 소설집)', 'Stories (first collection)'),
 ('산문(첫 산문집)', 'Essays (first essay collection)'),
 ('2026 · 산문 · 문학동네', '2026 · Essays · Munhakdongne'),
 ('2016 · 소설집 · 문학동네', '2016 · Stories · Munhakdongne'),
 (' · 산문 · 문학동네', ' · Essays · Munhakdongne'),
 (' · 소설집 · 문학동네', ' · Stories · Munhakdongne'),
 ('첫 산문집 ', 'First essay collection '),
 ('여러 나라의 『쇼코의 미소』', 'Shoko’s Smile around the world'),
 ('여러 나라의 『백지 앞에서』', 'Before a Blank Page around the world'),
 ('여러 나라의 『[작품명]』', '[Title] around the world'),
 ('제29회 대산문학상 소설부문', '29th Daesan Literary Award (Fiction)'),
 ('제8회 젊은작가상', '8th Young Writers’ Award'),
 ('제8회 허균문학작가상', '8th Heo Gyun Literary Award for Writers'),
 ('제5회 젊은작가상', '5th Young Writers’ Award'),
 ('작가세계 신인상', 'Writer’s World New Writer’s Award'),
 ('1984년, 경기도 광명', '1984, Gwangmyeong, Gyeonggi Province, South Korea'),
 ('<p class="soon">준비 중입니다</p>', '<p class="soon">Coming soon</p>'),
 ('일정', 'Events'),
 ('판본 페이지 보기 ↗', 'View this edition ↗'),
 ('[더 있는 판본]', '[More editions]'),
 ('작가님 확인 후', 'Pending confirmation'),
 ('[연도 · 분류 · 출판사]', '[Year · Category · Publisher]'),
 ('[매체 · 제목 링크]', '[Outlet · Title link]'),
 ('[강연·낭독 일정]', '[Talks and readings]'),
 ('[이어지는 소개 문단]', '[Further paragraph]'),
 ('[작가님 확인 후]', '[Pending confirmation]'),
 ('[소설집 · 출판사]', '[Story collection · Publisher]'),
 ('[장편 · 출판사]', '[Novel · Publisher]'),
 ('[산문 · 출판사]', '[Essays · Publisher]'),
 ('[분류 · 출판사]', '[Category · Publisher]'),
 ('출간 연도순 작품', 'Books by year'),
 ('[최근 작품명]', '[Latest title]'),
 ('[번역판 제목]', '[Translated title]'),
 ('[언어/나라]', '[Language/Country]'),
 ('[한국어판]', '[Korean edition]'),
 ('중국어(번체)/대만', 'Chinese (Traditional)/Taiwan'),
 ('스페인어/멕시코', 'Spanish/Mexico'),
 ('일본어/일본', 'Japanese/Japan'),
 ('영어/미국', 'English/US'),
 ('영어/영국', 'English/UK'),
 ('한국어/한국', 'Korean/Korea'),
 ('아주 희미한 빛으로도', 'Even the Faintest Light'),
 ('내게 무해한 사람', 'Someone Who Can’t Hurt Me'),
 ('애쓰지 않아도', '[English title]'),
 ('밝은 밤', 'Bright Night'),
 ('마음산책', 'Maumsanchaek'),
 ('짧은 소설', 'Short fiction'),
 ('쇼코의 미소', 'Shoko’s Smile'),
 ('백지 앞에서', 'Before a Blank Page'),
 ('문학동네', 'Munhakdongne'),
 ('전체 서지 보기', 'Full bibliography'),
 ('모든 작품 →', 'All books →'),
 ('>작품 목록</h2>', '>All books</h2>'),
 ('← 작품 목록', '← All books'),
 ('출간 연도순', 'By year'),
 ('[작품명]', '[Title]'), ('[연도]', '[Year]'), ('[출간일]', '[Date]'), ('[출판사]', '[Publisher]'),
 ('[번역가]', '[Translator]'), ('[날짜]', '[Date]'), ('[나라]', '[Country]'),
 ('언어/나라', 'Language/Country'),
 ('© 최은영', '© Choi Eunyoung'), ('| 최은영', '| Choi Eunyoung'), ('최은영 | 소설가', 'Choi Eunyoung | Novelist'),
 ('소설가 최은영', 'Novelist Choi Eunyoung'),
 ('주 메뉴', 'Main menu'), ('대표작', 'Selected'), ('새 책', 'New book'), ('소설가', 'Novelist'), ('프로필', 'Profile'),
 ('소설집', 'Stories'), ('장편', 'Novel'), ('산문', 'Essays'), ('전체', 'All'), ('분류', 'Category'),
 ('행사', 'Events'), ('인터뷰', 'Interviews'), ('리뷰', 'Reviews'), ('서평', 'Press'),
 ('출생', 'Born'), ('데뷔', 'Debut'), ('학력', 'Education'), ('사진', 'Photo'), ('수상', 'Awards'),
 ('출판사', 'Publisher'), ('연도', 'Year'), ('번역', 'Translator'),
 ('작품', 'Books'), ('소식', 'News'), ('소개', 'About'), ('연락', 'Contact'),
 ('언어', 'Language'), ('최은영', 'Choi Eunyoung'),
]
# 영어판에만: 포트폴리오의 공식 영어 발췌(한국어 쪽은 원문을 받은 뒤에 싣는다)
EXCERPTS = {
 'book-shoko.html': [
  ('People often say that out of sight means out of mind, or that affection—whether born of love or dislike—grows through frequent encounters. But it was different with Shoko. For her to call someone a friend, that person had to be someone who could never intrude upon her life, someone far away, beyond the reach of sight or sound.', '“Shoko’s Smile,” p. 17'),
  ('Time passes, people leave, we become alone again. If we don’t accept that fact, memory erodes the present and exhausts the mind until it ages us and ails us.', '“Hanji and Youngju,” p. 165')],
 'book-bright-night.html': [
  ('Great-grandmother had this talent of not fooling herself under any circumstances. Unfair things felt unfair, sad things felt sad, and loneliness was loneliness.', 'p. 54'),
  ('I thought of all the nameless women who lent me their shoulders. Can’t imagine how exhausted she must be to sleep like this. Wouldn’t it be nice to make her just a tiny bit more comfortable. I thought sometimes it took just a small kindness to save someone. Both the person who leans and the person who lends her shoulder.', 'p. 300')],
 'book-faint-light.html': [
  ('You wanted to write something like that. A text you once read and can never be you like before. A solid, powerful text nobody can logically defeat; a text that breaks the wall of the first sentence and moves forward, so existing text cannot be a barrier to what comes next; a text that transforms your deep, underlying sentiment and ideas into words so they can reach others.', '“Duty,” p. 52'),
  ('Talking to Da-hee felt like swimming in warm ocean water. Everything was so natural, like water flowing around her body.', '“One Year,” p. 101')],
 'book-blank-page.html': [
  ('So I write about my trivial stories. Not that those stories are extraordinary, but because they are intertwined with my true self. Because I believe your wounds, as well as mine, deserve respect.', '“The Feeling of Being Ugly,” p. 178'),
  ('To me, how one views others’ death tells me how human one is. One’s attitude toward death is the attitude toward human beings. Grief is what makes us human and is a human right. How long one grieves, and how, depends on who does it.', '“After That Day,” p. 237')],
}
def excerpts(f):
    q = ''.join(f'\n      <blockquote><p>{t}</p><footer>— {w}</footer></blockquote>' for t, w in EXCERPTS[f])
    return f'<section class="from-book" aria-labelledby="fb-h">\n    <h2 id="fb-h" class="side-label">From the book</h2>\n    <div class="reveal">{q}\n    </div>\n  </section>\n  '

# 검색 등록 확인 코드. 구글 서치 콘솔과 네이버 서치어드바이저가 준 값만 넣는다. 비어 있으면 아무것도 넣지 않는다
VERIFY = {'google-site-verification': 'FIqfdFyhO-y73LSqsjB8ELxmR1FZNue4_1BmeGW437o', 'naver-site-verification': '681a449f65c2b530e8ae16ab1717ba946d505b2a'}
# 책 쪽의 책 정보(검색이 읽는 것): 제목, 갈래, 출판사, 나온 해. 쪽에 적힌 것과 같아야 한다
BOOK_LD = {
 'book-shoko.html': ('쇼코의 미소', '소설집', '문학동네', '2016'), 'book-harmless.html': ('내게 무해한 사람', '소설집', '문학동네', '2018'),
 'book-bright-night.html': ('밝은 밤', '장편소설', '문학동네', '2021'), 'book-effortless.html': ('애쓰지 않아도', '짧은 소설집', '마음산책', '2022'),
 'book-faint-light.html': ('아주 희미한 빛으로도', '소설집', '문학동네', '2023'), 'book-blank-page.html': ('백지 앞에서', '산문집', '문학동네', '2026'),
}
def book_ld(f, page):
    t, g, p, y = BOOK_LD[f]
    d = {'@context': 'https://schema.org', '@type': 'Book', '@id': url(f) + '#book', 'name': t, 'url': url(f), 'inLanguage': 'ko', 'genre': g, 'datePublished': y,
         'author': {'@type': 'Person', '@id': SITE + '#author', 'name': '최은영', 'url': SITE}, 'publisher': {'@type': 'Organization', 'name': p}}
    m = re.search(r'og:image" content="([^"]+)"', page)
    if m: d['image'] = m[1]
    return '<script type="application/ld+json">\n' + json.dumps(d, ensure_ascii=False) + '\n</script>\n'

os.makedirs('en', exist_ok=True)
for f in PAGES:
    ko = open(f).read()
    # 한국어 쪽: 언어 줄과 hreflang을 이 파일 이름에 맞게
    ko = re.sub(r'<div class="lang".*?</div>', toggle(f), ko, flags=re.S)
    if '<div class="lang"' not in ko:
        ko = ko.replace('</nav>\n</header>', '</nav>\n  ' + toggle(f) + '\n</header>', 1)
    # 검색·공유용 주소: 대표 주소(canonical), 한국어·영어 짝, 공유 그림은 모두 실제 주소로 적는다
    ko = re.sub(r'<link rel="(?:alternate" hreflang="ko"|canonical")[^\n]*\n', '', ko)
    ko = re.sub(r'<meta property="og:url"[^\n]*\n', '', ko)
    ko = re.sub(r'(<meta property="og:image" content=")(?!https?:)', r'\1' + SITE, ko)
    ko = ko.replace('<meta property="og:image"', f'<meta property="og:url" content="{url(f)}">\n<meta property="og:image"', 1)
    alt = f'<link rel="alternate" hreflang="ko" href="{url(f)}"><link rel="alternate" hreflang="en" href="{url(f, True)}">\n' if f in OPEN and f in OPEN_EN else ''
    ko = robots(ko, f in OPEN)
    ko = ko.replace('<link rel="stylesheet"', alt + f'<link rel="canonical" href="{url(f)}">\n<link rel="stylesheet"', 1)
    if f in BOOK_LD:
        ko = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', ko, flags=re.S)
        ko = ko.replace('</head>', book_ld(f, ko) + '</head>', 1)
    if f == 'index.html':
        ko = re.sub(r'<meta name="(?:google|naver)-site-verification"[^\n]*\n', '', ko)
        ko = ko.replace('<title>', ''.join(f'<meta name="{k}" content="{v}">\n' for k, v in VERIFY.items() if v) + '<title>', 1)
    open(f, 'w').write(ko)
    en = ko.replace('<html lang="ko">', '<html lang="en">')
    en = re.sub(r'(href|src)="(?!https?:|#|\.\./|mailto:)(style\.css[^"]*|book-open\.js[^"]*|home\.js[^"]*|paper\.js[^"]*|home-book\.js[^"]*|talk\.js[^"]*|images/[^"]*|studio/[^"]*)"', r'\1="../\2"', en)
    en = en.replace(toggle(f), toggle(f, 'en', 'Language', 'More languages'))
    en = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', en, flags=re.S)  # 홈페이지 이름 정보는 대표 주소인 한국어 첫 화면에만
    en = en.replace(f'<link rel="canonical" href="{url(f)}">', f'<link rel="canonical" href="{url(f, True)}">').replace(f'og:url" content="{url(f)}"', f'og:url" content="{url(f, True)}"')
    en = en.replace(toggle(f, 'en', 'Language', 'More languages'), '@@LANG@@')
    # 히어로 아래 줄: 영어판에서는 한글 이름을 함께 보여 준다
    en = en.replace('<span lang="en">Choi Eunyoung</span>', '<span lang="ko">@@NAME@@</span>')
    for k, v in M:
        en = en.replace(k, v)
    en = en.replace('@@LANG@@', toggle(f, 'en', 'Language', 'More languages')).replace('@@NAME@@', '최은영').replace('@@EFF@@', '애쓰지 않아도')
    # 공식 영문이 없는 발췌·수록작은 빈 자리표시를 늘어놓지 않고 뺀다(영문을 받으면 M 표에 더하면 다시 나온다)
    en = re.sub(r'\s*<blockquote class="(?:room-quote|book-excerpt)[^"]*"><p>\[(?:(?!</blockquote>).)*</blockquote>', '', en, flags=re.S)
    if f in EXCERPTS:
        en = en.replace('<section class="world"', excerpts(f) + '<section class="world"', 1)
    if f == 'book-harmless.html':  # 포트폴리오에 영문 제목이 있는 수록작은 한 편
        en = re.sub(r'<ol class="story-list plain">.*?</ol>', '<ol class="story-list"><li><h3>The Summer</h3></li></ol>', en, flags=re.S)
    en = re.sub(r'<ol class="story-list plain">.*?</ol>', '<p>[Contents — English titles pending]</p>', en, flags=re.S)
    en = re.sub(r'\s*<li><h3>(?:[^<]*[가-힣\[][^<]*|Author’s afterword)</h3>.*?</li>', '', en)
    open('en/' + f, 'w').write(robots(en, f in OPEN_EN))
# 사이트맵: 검색에 내는 쪽만
with open('sitemap.xml', 'w') as s:
    s.write('<?xml version="1.0" encoding="UTF-8"?>\n<!-- tools/make_en.py가 만든다 -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n')
    for f in sorted(OPEN | OPEN_EN, key=lambda p: (p != 'index.html', p)):
        pair = f'    <xhtml:link rel="alternate" hreflang="ko" href="{url(f)}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="{url(f, True)}"/>\n' if f in OPEN and f in OPEN_EN else ''
        for e, pages in ((False, OPEN), (True, OPEN_EN)):
            if f in pages:
                s.write(f'  <url>\n    <loc>{url(f, e)}</loc>\n{pair}  </url>\n')
    s.write('</urlset>\n')
left = {}
for f in PAGES:
    s = open('en/' + f).read()
    s = re.sub(r'<script.*?</script>', '', s, flags=re.S); s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    l = set(re.findall(r'[가-힣][가-힣 ·]*', s)) - {'한국어', '최은영', '애쓰지 않아도'}
    if l: left[f] = l
print('pages:', PAGES); print('leftover Korean in en/:', left or 'none')
# 검색에 낸 쪽에 미완성 표시가 남아 있으면 알려 준다
def unfinished(p):
    s = re.sub(r'<!--.*?-->|<script.*?</script>', '', open(p).read(), flags=re.S)
    return re.findall(r'\[[^\]<]{2,}\]|작가님 확인 전|준비 중|pending', re.sub(r'<[^>]+>', ' ', s))
print('검색에 낸 쪽의 미완성 표시:', {p: u for p in [*OPEN, *('en/' + f for f in OPEN_EN)] if (u := unfinished(p))} or '없음')
