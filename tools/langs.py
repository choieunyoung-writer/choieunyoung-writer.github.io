"""홈페이지에 있는 언어와, 오른쪽 위 언어 고르는 자리. make_en.py와 make_langs.py가 함께 쓴다.
책이 번역 출간된 언어를 싣는다(고운대표 2026-12-26). 출간 예정인 언어는 책이 나온 뒤에 더한다."""
SITE = 'https://www.choieunyoung.net/'
# 폴더 이름: (사람이 읽는 이름, html lang, og:locale, 글꼴, 글씨 갈래)
LANGS = {
 'ja': ('日本語', 'ja', 'ja_JP', 'Noto Serif JP', 'cjk'),
 'zh-hans': ('简体中文', 'zh-Hans', 'zh_CN', 'Noto Serif SC', 'cjk'),
 'zh-hant': ('繁體中文', 'zh-Hant', 'zh_TW', 'Noto Serif TC', 'cjk'),
 'es': ('Español', 'es', 'es_ES', '', 'latin'),
 'it': ('Italiano', 'it', 'it_IT', '', 'latin'),
 'pt': ('Português', 'pt', 'pt_BR', '', 'latin'),
 'pl': ('Polski', 'pl', 'pl_PL', '', 'latin'),
 'ru': ('Русский', 'ru', 'ru_RU', '', 'latin'),
 'tr': ('Türkçe', 'tr', 'tr_TR', '', 'latin'),
 'el': ('Ελληνικά', 'el', 'el_GR', '', 'latin'),
 'ar': ('العربية', 'ar', 'ar_AR', 'Noto Naskh Arabic', 'ar'),
 'vi': ('Tiếng Việt', 'vi', 'vi_VN', '', 'latin'),
 'th': ('ไทย', 'th', 'th_TH', 'Noto Serif Thai', 'th'),
 'mn': ('Монгол', 'mn', 'mn_MN', '', 'latin'),
}
SKIP = {'book.html'}  # 견본 쪽은 다른 언어로 만들지 않는다
GLOBE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.6 6 3.6 9s-.6 6-3.6 9c-3-3-3.6-6-3.6-9S9 6 12 3z"/></svg>'

def url(f, code=''):
    return SITE + (code + '/' if code else '') + ('' if f == 'index.html' else f)

def toggle(f, cur='ko', label='언어', more='다른 언어'):
    """한국어와 영어는 바로 누르고, 나머지는 지구 모양을 눌러 고른다. 스크립트 없이 열린다."""
    up = '' if cur == 'ko' else '../'
    def a(code, name, tag):
        if code == cur:
            return f'<a href="{f}" aria-current="true" lang="{tag}">{name}</a>'
        return f'<a href="{up}{"" if code == "ko" else code + "/"}{f}" lang="{tag}" hreflang="{tag}">{name}</a>'
    dot = '<span aria-hidden="true">·</span>'
    s = f'<div class="lang" aria-label="{label}">{a("ko", "한국어", "ko")}{dot}{a("en", "EN", "en")}'
    if f not in SKIP:
        here = LANGS.get(cur)
        now = f'<span lang="{here[1]}">{here[0]}</span>' if here else ''
        items = ''.join(f'<li>{a(c, v[0], v[1])}</li>' for c, v in LANGS.items())
        s += f'{dot}<details class="more-langs"><summary aria-label="{more}"{" data-on" if here else ""}>{GLOBE}{now}</summary><ul>{items}</ul></details>'
    return s + '</div>'
