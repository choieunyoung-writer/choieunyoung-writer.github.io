# 검색에 나오게 하기 (2026-12-26 고침)

고운대표 말씀(2026-12-26): "이제 어느정도 검색이 되어도 될것같아". 완성된 쪽부터 연다.

## 무엇을 열고 무엇을 막나
- **검색에 내는 쪽(9):** 홈, 소개, 작품, 책 여섯 권 상세 (모두 한국어)
- **계속 막는 쪽:** 소식·연락("준비 중입니다"만 있음), 영어판 전체(자리표시가 남아 있음), 응접실(`/studio`)
- 목록은 `tools/make_en.py`의 `OPEN`(한국어)·`OPEN_EN`(영어) 두 줄이다. 쪽 이름을 넣고 `python3 tools/make_en.py`를 돌리면 noindex·사이트맵·언어 짝이 같이 바뀐다. 목록에 없는 쪽은 저절로 막힌다.
- `robots.txt`는 모두 허용이다. 막을 쪽은 그 쪽의 noindex로 막는다. `robots.txt`에서 막으면 로봇이 noindex를 읽지 못해 주소만 검색에 남을 수 있다.
- `_config.yml`이 작업 메모(`docs/`, `open-items.md`, `CLAUDE.md` 등)와 견본 쪽(`book.html`)을 홈페이지에서 뺀다. 깃허브 저장소에는 그대로 있다.

## 등록 (고운대표 로그인 필요)
검색을 막지 않는 것만으로는 언제 나올지 알 수 없어서 직접 등록한다. 공개한 뒤에 한다.

| 검색엔진 | 할 일 | "홈페이지 제작" 창에 알려 줄 것 |
|---|---|---|
| 구글 서치콘솔 | [search.google.com/search-console](https://search.google.com/search-console) → 속성 추가 → **URL 접두어**에 `https://www.choieunyoung.net/` → 확인 방법 **HTML 태그** | `google-site-verification` 코드 |
| 네이버 서치어드바이저 | [searchadvisor.naver.com](https://searchadvisor.naver.com) → 웹마스터 도구 → 사이트 등록 → **HTML 태그** | `naver-site-verification` 코드 |
| 빙 웹마스터 도구 (선택) | [bing.com/webmasters](https://www.bing.com/webmasters) → 구글 서치콘솔에서 가져오기 | 없음 |
| 다음 웹마스터도구 (선택) | [webmaster.daum.net](https://webmaster.daum.net) → PIN 코드 발급 | `robots.txt`에 넣을 PIN 줄 |

순서: ① 대표님이 코드를 받아 알려 준다 → ② "홈페이지 제작" 창이 홈에 넣고 공개한다 → ③ 대표님이 "확인"을 누른다 → ④ 사이트맵에 `https://www.choieunyoung.net/sitemap.xml`을 제출한다.

## 되돌리기
다시 막으려면 `OPEN`을 비우고 `python3 tools/make_en.py`를 돌려 공개한다. 이미 검색에 나온 결과는 로봇이 다시 다녀간 뒤에 사라진다. 급하면 서치콘솔의 "삭제" 메뉴를 쓴다.
