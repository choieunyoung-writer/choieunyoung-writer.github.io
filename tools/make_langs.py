"""한국어 쪽에서 다른 언어판을 만든다: python3 tools/make_langs.py (make_en.py를 먼저 돌린다)
번역은 tools/lang/<언어>.json에 있다. author 작가 이름, titles 책 제목, t 문구(한국어 → 그 나라 말).
- 책 제목은 그 나라에서 나온 책의 제목을 확인한 것만 쓴다. 없으면 공식 영어 제목, 그것도 없으면 한국어 제목이다.
- 작품 속 문장은 번역가의 글이 있으므로 우리가 옮기지 않고 뺀다. 수록작은 공식 영어 제목이 있는 것만 남긴다.
- 그 나라 말을 아는 분이 읽어 보기 전에는 OPEN에 넣지 않는다. 넣지 않은 언어는 noindex라 검색에 나오지 않는다."""
import re, json, glob, os, subprocess
from langs import LANGS, SKIP, SITE, url, toggle
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
OPEN = set()  # 검색에 낼 언어(폴더 이름)
src = open('tools/make_en.py', encoding='utf-8').read()
ns = {}; exec(src[src.index('M = ['):src.index('\n]\n', src.index('M = [')) + 3], ns)
NAMES = [('아주 희미한 빛으로도', 'FAINT'), ('내게 무해한 사람', 'HARMLESS'), ('애쓰지 않아도', 'EFFORT'), ('백지 앞에서', 'BLANK'),
         ('쇼코의 미소', 'SHOKO'), ('밝은 밤', 'NIGHT'), ('그 여름', 'SUMMER'), ('최은영', 'AUTHOR')]
def tok(x):
    x = re.sub(r'\s+', ' ', x).strip()
    for a, b in NAMES: x = x.replace(a, '{' + b + '}')
    return x
def english(x):
    e = '>' + x + '<'
    for a, b in ns['M']: e = e.replace(a, b)
    return '' if re.search(r'[가-힣\[]', e) else e[1:-1]
HANGUL = re.compile('[가-힣]')
def build(code):
    name, tag, og, font, kind = LANGS[code]
    d = json.load(open(f'tools/lang/{code}.json', encoding='utf-8'))
    val = {k: v['title'] for k, v in d['titles'].items()}; val['AUTHOR'] = d['author']['name']
    miss = set()
    def tr(x):
        if not HANGUL.search(x): return x
        k = tok(x)
        if HANGUL.search(k):
            if k not in d['t']: miss.add(k); return x
            k = d['t'][k]
        lead, tail = re.match(r'\s*', x)[0], re.search(r'\s*$', x)[0]
        return lead + re.sub(r'\{([A-Z]+)\}', lambda m: val[m[1]], k) + tail
    os.makedirs(code, exist_ok=True)
    for f in sorted(set(glob.glob('*.html')) - SKIP):
        s = open(f, encoding='utf-8').read()
        s = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', s, flags=re.S)
        s = re.sub(r'\s*<blockquote.*?</blockquote>', '', s, flags=re.S)
        s = re.sub(r'<a href="studio/" class="catdoor".*?</a>', '', s, flags=re.S)  # 고치는 분들이 쓰는 문은 한국어판에만 둔다
        s = re.sub(r'\s*<section class="contents"(?:(?!</section>).)*<ol class="story-list plain">.*?</section>', '', s, flags=re.S)
        def story(m):
            h = re.search(r'<h3>(.*?)</h3>', m[0], re.S); e = english(h[1].strip())
            if not e or '작가의 말' in h[1]: return ''
            return m[0].replace(h[0], h[0] if not HANGUL.search(tok(h[1])) else f'<h3 lang="en">{e}</h3>')
        s = re.sub(r'<ol class="story-list">.*?</ol>', lambda o: re.sub(r'\s*<li>.*?</li>', story, o[0], flags=re.S), s, flags=re.S)
        lang_label, more_label = tr('언어') if '언어' in d['t'] else 'Language', d['t'].get('언어', 'Language')
        s = re.sub(r'<div class="lang".*?</div>', '@@LANG@@', s, flags=re.S)
        s = s.replace('<html lang="ko">', f'<html lang="{tag}" class="x-{kind}"' + (' dir="rtl"' if kind == 'ar' else '') + '>')
        s = re.sub(r'(href|src)="(?!https?:|#|\.\./|mailto:)(style\.css[^"]*|book-open\.js[^"]*|home\.js[^"]*|paper\.js[^"]*|home-book\.js[^"]*|talk\.js[^"]*|images/[^"]*|studio/[^"]*)"', r'\1="../\2"', s)
        s = s.replace(f'<link rel="canonical" href="{url(f)}">', f'<link rel="canonical" href="{url(f, code)}">').replace(f'og:url" content="{url(f)}"', f'og:url" content="{url(f, code)}"')
        s = re.sub(r'\n?<link rel="alternate" hreflang[^\n]*', '', s)
        s = s.replace('og:locale" content="ko_KR"', f'og:locale" content="{og}"')
        s = re.sub(r'<meta name="robots"[^\n]*\n', '', s)
        if code not in OPEN: s = s.replace('<title>', '<meta name="robots" content="noindex">\n<title>', 1)
        if font: s = s.replace('family=EB+Garamond', f'family={font.replace(" ", "+")}:wght@300;400;500;600&family=EB+Garamond', 1)
        s = s.replace('<span lang="en">Choi Eunyoung</span>', '<span lang="ko">@@NAME@@</span>')
        parts = re.split(r'(<script.*?</script>|<style.*?</style>|<!--.*?-->)', s, flags=re.S)
        for i in range(0, len(parts), 2):
            p = re.sub(r'(?<=>)([^<>]+)(?=<)', lambda m: tr(m[1]), parts[i])
            parts[i] = re.sub(r'((?:alt|content|aria-label|title)=")([^"]*)(")', lambda m: m[1] + tr(m[2]) + m[3], p)
        s = ''.join(parts).replace('@@LANG@@', toggle(f, code, lang_label, more_label)).replace('@@NAME@@', '최은영')
        if kind == 'ar': s = s.replace(' →<', ' ←<')
        s = s.replace('<script src="../talk.js', '<script src="talk-text.js?v=1"></script>\n<script src="../talk.js', 1)
        open(f'{code}/{f}', 'w', encoding='utf-8').write(s)
    # 하얀 빛(talk.js)의 글
    js = open('talk.js', encoding='utf-8').read(); a, b = js.index('var BOOKS='), js.index('var ALL=')
    T, BOOKS = json.loads(subprocess.check_output(['node', '-e', 'const en=false;' + js[a:b].split('var X=')[0] + ';console.log(JSON.stringify([T,BOOKS]))']))
    def walk(v):
        if isinstance(v, dict): return {k: walk(x) for k, x in v.items()}
        if isinstance(v, list): return [walk(x) for x in v]
        return tr(v) if isinstance(v, str) else v
    rows = [[r[0], r[1], tr(r[2]), tr(r[3]), tr(r[4]) if r[4] else ''] for r in BOOKS]
    open(f'{code}/talk-text.js', 'w', encoding='utf-8').write('// tools/make_langs.py가 만든다. 여기서 고치지 않는다\nwindow.TALK_TEXT=' + json.dumps({'T': walk(T), 'BOOKS': rows}, ensure_ascii=False) + ';\n')
    left = {}
    for f in sorted(glob.glob(code + '/*')):
        s = re.sub(r'<!--.*?-->|<div class="lang".*?</div>|<script.*?</script>|data-(?:f|kind)="[^"]*"', '', open(f, encoding='utf-8').read(), flags=re.S)
        s = re.sub(r'^//.*$', '', s, flags=re.M)
        l = set(x.strip() for x in re.findall(r'[가-힣][가-힣 ·]*', s)) - {'최은영', '애쓰지 않아도', '응접실'}
        if l: left[f] = l
    return miss, left
if __name__ == '__main__':
    done = [c for c in LANGS if os.path.exists(f'tools/lang/{c}.json')]
    for c in done:
        miss, left = build(c)
        print(f'{c}: 번역이 없는 문구 {len(miss)}개', sorted(miss)[:3] if miss else '', '남은 한글', left or '없음')
    print('만든 언어', len(done), '/', len(LANGS))
