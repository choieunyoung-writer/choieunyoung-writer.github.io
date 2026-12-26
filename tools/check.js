#!/usr/bin/env node
// 홈페이지 점검. 올리기 전에 돌린다: node tools/check.js
// 홈페이지로 실제 나가는 쪽만 본다(_config.yml에서 뺀 파일은 여기서도 404). 문제가 있으면 어디인지 보여 주고 1로 끝난다.
// 나눠 돌리기: node tools/check.js ko (한국어·영어) / node tools/check.js langs (다른 언어). 두 개를 함께 돌리면 빨리 끝난다.
// 필요한 것: node, python3, playwright(npm i -g playwright). 크롬이 깔려 있으면 브라우저를 따로 받지 않아도 된다.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { execSync, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://www.choieunyoung.net/';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const problems = {};
const bad = (part, msg) => (problems[part] = problems[part] || []).push(msg);

// ── 홈페이지로 나가지 않는 파일(_config.yml의 exclude, 이름이 _ 나 . 으로 시작하는 것)
const EXCLUDE = read('_config.yml').split(/^exclude:/m)[1].split('\n')
  .map(l => (/^\s*-\s*"?([^"#\s]+)"?/.exec(l) || [])[1]).filter(Boolean);
const hidden = rel => /(^|\/)[._]/.test(rel) ||
  EXCLUDE.some(p => p[0] === '*' ? rel.endsWith(p.slice(1)) : rel === p || rel.startsWith(p + '/'));
const ONLY = process.argv[2] || ''; // '' 모두, 'ko' 한국어·영어, 'langs' 다른 언어
const LANGS = fs.readdirSync(path.join(__dirname, 'lang')).map(f => f.replace(/\.json$/, '')).filter(d => fs.existsSync(path.join(ROOT, d)));
const MAIN = [...fs.readdirSync(ROOT), ...fs.readdirSync(path.join(ROOT, 'en')).map(f => 'en/' + f)].filter(f => f.endsWith('.html') && !hidden(f));
const OTHER = LANGS.flatMap(d => fs.readdirSync(path.join(ROOT, d)).map(f => d + '/' + f)).filter(f => f.endsWith('.html') && !hidden(f));
const PAGES = [...(ONLY === 'langs' ? [] : MAIN), ...(ONLY === 'ko' ? [] : OTHER)];

// ── 이 폴더를 보여 주는 작은 서버
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png' };
const server = http.createServer((req, res) => {
  let rel = path.posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).slice(1);
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  fs.readFile(path.join(ROOT, rel), (err, body) => {
    if (err || hidden(rel)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[rel.split('.').pop()] || 'application/octet-stream' });
    res.end(body);
  });
});

function playwright() {
  try { return require('playwright'); } catch (e) { /* 아래에서 다시 찾는다 */ }
  try { return require(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright')); } catch (e) { /* 없음 */ }
  console.error('playwright가 없습니다. 먼저 설치하세요: npm i -g playwright');
  process.exit(2);
}

// ── 1. 검색: 여는 쪽(사이트맵)과 noindex가 맞는지, 여는 쪽에 미완성 표시가 없는지
function checkSearch() {
  const map = [...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
  for (const f of PAGES) {
    const html = read(f), url = SITE + f.replace(/index\.html$/, ''), open = map.includes(url);
    if (/<meta name="robots" content="noindex/.test(html) === open) bad('검색', `${f}: ${open ? '사이트맵에 있는데 noindex가 걸려 있음' : 'noindex가 없는데 사이트맵에 없음'}`);
    if (!html.includes(`<link rel="canonical" href="${url}">`)) bad('검색', `${f}: 대표 주소(canonical)가 다름`);
    const text = html.replace(/<!--[\s\S]*?-->|<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    const unfinished = text.match(/\[[^\]\n]{2,}\]|작가님 확인 전|준비 중|pending/);
    if (open && unfinished) bad('검색', `${f}: 검색에 내는 쪽에 미완성 표시 "${unfinished[0]}"`);
  }
  for (const u of map) if (![...MAIN, ...OTHER].includes(u.replace(SITE, '').replace(/(^|\/)$/, '$1index.html'))) bad('검색', `사이트맵에 없는 쪽이 있음: ${u}`);
  if (/^Disallow: \/\s*$/m.test(read('robots.txt'))) bad('검색', 'robots.txt가 검색을 모두 막고 있음');
}

// ── 2. 영어판과 다른 언어판: 한국어 쪽을 고친 뒤 make_en.py, make_langs.py를 돌렸는지(임시 폴더에서 다시 만들어 견준다)
function checkEnglish() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'check-en-'));
  try {
    fs.mkdirSync(path.join(tmp, 'tools'));
    for (const f of ['make_en.py', 'make_langs.py', 'langs.py']) fs.copyFileSync(path.join(__dirname, f), path.join(tmp, 'tools', f));
    fs.cpSync(path.join(__dirname, 'lang'), path.join(tmp, 'tools/lang'), { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'talk.js'), path.join(tmp, 'talk.js'));
    const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
    for (const f of files) fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));
    execFileSync('python3', [path.join(tmp, 'tools/make_en.py')], { stdio: 'pipe' });
    for (const f of [...files, ...files.map(f => 'en/' + f), 'sitemap.xml'])
      if (!fs.existsSync(path.join(ROOT, f)) || read(f) !== fs.readFileSync(path.join(tmp, f), 'utf8')) bad('영어판', `${f}: 다시 만들어야 함 → python3 tools/make_en.py`);
    const said = execFileSync('python3', [path.join(tmp, 'tools/make_langs.py')], { encoding: 'utf8' });
    said.split('\n').filter(l => /문구 [1-9]|남은 한글 \{/.test(l)).forEach(l => bad('영어판', '번역이 빠짐: ' + l.slice(0, 160)));
    for (const d of LANGS) for (const f of fs.readdirSync(path.join(tmp, d)))
      if (!fs.existsSync(path.join(ROOT, d, f)) || read(d + '/' + f) !== fs.readFileSync(path.join(tmp, d, f), 'utf8')) bad('영어판', `${d}/${f}: 다시 만들어야 함 → python3 tools/make_langs.py`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// ── 3. 모든 쪽을 여러 너비에서: 가로 넘침, 오류, 없는 파일, 제목 개수, 겹친 id, 끊긴 링크
const links = new Map();
function pageJobs(browser, base) {
  const views = [320, 390, 768, 1024, 1366, 1920].map(w => [w, 'reduce']).concat([[390, 'no-preference'], [1366, 'no-preference']]);
  // 다른 언어는 꾸밈이 같으므로 가장 좁은 폰과 PC만 본다. 언어를 나눠 함께 돌린다
  const jobs = views.map(v => [...v, PAGES.filter(f => MAIN.includes(f))]);
  for (const d of LANGS) for (const v of [[320, 'reduce'], [1366, 'reduce']]) jobs.push([...v, PAGES.filter(f => f.startsWith(d + '/'))]);
  return jobs.filter(j => j[2].length).map(([width, reducedMotion, pages]) => async () => {
    const ctx = await browser.newContext({ viewport: { width, height: width === 1366 ? 650 : 850 }, reducedMotion });
    for (const f of pages) {
      const page = await ctx.newPage(), err = [];
      page.on('pageerror', e => err.push('스크립트 오류 ' + e.message));
      page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) err.push('없는 파일 ' + r.url().slice(base.length)); });
      await page.goto(base + f, { waitUntil: 'load' });
      const o = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
        return {
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          h1: document.querySelectorAll('h1').length,
          dup: ids.filter((x, i) => ids.indexOf(x) !== i),
          links: [...document.querySelectorAll('a[href]')].map(a => a.href),
        };
      });
      if (o.over > 0) err.push(`가로로 ${o.over}px 넘침`);
      if (o.h1 !== 1) err.push(`h1이 ${o.h1}개`);
      if (o.dup.length) err.push('겹친 id ' + o.dup.join(','));
      for (const l of o.links) if (l.startsWith(base)) links.set(l.slice(base.length), f);
      err.forEach(e => bad('화면', `${f} (너비 ${width}): ${e}`));
      await page.close();
    }
    await ctx.close();
  });
}
function checkLinks() {
  for (const [to, from] of links) {
    const [p, hash] = to.split('#');
    let rel = decodeURIComponent(p.split('?')[0]);
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    if (hidden(rel) || !fs.existsSync(path.join(ROOT, rel))) bad('링크', `${from} → ${to}: 홈페이지에 없는 쪽`);
    else if (hash && !new RegExp(`id="${hash}"`).test(read(rel))) bad('링크', `${from} → ${to}: 그 자리(#${hash})가 없음`);
  }
}

// ── 4. 휴대폰(360px): 작은 글자, 누르기 좁은 자리, 이름 없는 단추, 설명 없는 그림, 제목 단계
function phoneJobs(browser, base) {
  return [0, 1, 2].map(i => async () => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const f of PAGES.filter((_, n) => n % 3 === i)) {
      await page.goto(base + f); await page.waitForTimeout(300);
      const found = await page.evaluate(() => {
        const out = [], text = e => e.textContent.trim().slice(0, 16);
        const seen = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
        for (const e of document.querySelectorAll('body *')) {
          if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !seen(e) || e.closest('[aria-hidden=true],.cover')) continue;
          const size = parseFloat(getComputedStyle(e).fontSize);
          if (size < 12) out.push(`글자 ${size.toFixed(1)}px "${text(e)}"`);
        }
        for (const e of document.querySelectorAll('a,button,summary')) {
          if (!seen(e) || e.closest('[aria-hidden=true]') || e.tabIndex < 0) continue;
          // 책장에서 앞을 보는 책은 단추가 옆으로 서 있어, 누르는 자리는 앞표지다
          const r = (e.matches('.vol.sel') ? e.querySelector('.vol-front') : e).getBoundingClientRect();
          if (r.height < 23.5 || r.width < 23.5) out.push(`누르는 자리 ${Math.round(r.width)}×${Math.round(r.height)}px "${text(e)}"`);
          if (!text(e) && !e.getAttribute('aria-label') && !e.querySelector('img[alt]:not([alt=""])')) out.push('이름 없는 단추 ' + e.outerHTML.slice(0, 60));
        }
        for (const e of document.querySelectorAll('img:not([alt])')) out.push('설명(alt) 없는 그림 ' + e.getAttribute('src'));
        let last = 0;
        for (const h of document.querySelectorAll('h1,h2,h3,h4')) { const n = +h.tagName[1]; if (n > last + 1) out.push(`제목 단계를 건너뜀 h${last}→h${n} "${text(h)}"`); last = n; }
        for (const a of document.querySelectorAll('a[target=_blank]')) if (!/noopener/.test(a.rel)) out.push('새 창 링크에 noopener 없음 ' + a.href);
        return out;
      });
      found.forEach(m => bad('휴대폰', `${f}: ${m}`));
    }
    await ctx.close();
  });
}

// ── 5. 책 넘김: 여섯 권·두 언어·두 크기에서 종이 일곱 쪽에 글이 찍히고 넘치지 않는지, 누르고 들어가는 흐름
const BOOKS = MAIN.filter(f => /^book-/.test(f));
function bookJobs(browser, base) {
  const jobs = [];
  for (const [width, height] of [[1366, 768], [360, 740]]) for (const dir of [...(ONLY === 'langs' ? [] : ['', 'en/']), ...(ONLY === 'ko' ? [] : LANGS.map(d => d + '/'))]) jobs.push(async () => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', e => bad('책 넘김', `${dir}index.html (너비 ${width}): ${e.message}`));
    for (const f of BOOKS) {
      await page.goto(base + dir + 'index.html'); await page.waitForTimeout(700);
      // 손님처럼: 연도를 눌러 그 책까지 넘긴 뒤, 한 번 더 눌러 표지를 연다
      const link = `.ledge a[href="${f}"]`;
      const at = await page.evaluate(q => [...document.querySelectorAll('.ledge .work')].indexOf(document.querySelector(q).closest('.work')) + 1, link);
      // 첫 화면은 책장이다. 앞을 보는 책을 눌러 펼쳐야 연도 줄이 나온다
      await page.waitForTimeout(1100);
      await page.locator('.vol.sel .vol-front').click({ force: true });
      await page.waitForFunction(() => window.homeBook && window.homeBook.state().cur > 0);
      await page.waitForTimeout(1300);
      if (await page.evaluate(() => window.homeBook.state().cur) !== at) await page.locator(link).click();
      await page.waitForFunction(i => window.homeBook.state().cur === i, at);
      await page.waitForTimeout(1300);
      const sheets = await page.evaluate(async q => {
        document.querySelector(q).click();
        // 종이가 모두 넘어간 순간에 멈춰 두고 잰다
        document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if (t && /^bo-/.test(t.className || '')) { a.currentTime = 2120; a.pause(); } });
        await new Promise(r => setTimeout(r, 500));
        return [...document.querySelectorAll('.bo-page')].map(e => ({ text: e.textContent, over: e.scrollHeight - e.clientHeight > 1 || e.scrollWidth - e.clientWidth > 1 }));
      }, link);
      const where = `${dir}${f} (너비 ${width})`;
      if (sheets.length !== 7) bad('책 넘김', `${where}: 종이가 ${sheets.length}쪽(7쪽이어야 함)`);
      sheets.forEach((s, i) => {
        if (!s.text) bad('책 넘김', `${where}: ${i + 1}쪽에 글이 없음`);
        if (s.over) bad('책 넘김', `${where}: ${i + 1}쪽 글이 종이를 넘침`);
        if (/\[/.test(s.text)) bad('책 넘김', `${where}: ${i + 1}쪽에 자리표시가 찍힘`);
      });
    }
    await page.close();
  });
  if (ONLY !== 'langs') jobs.push(async () => {
    const step = async (name, fn) => { try { if (await fn() === false) bad('책 넘김', name); } catch (e) { bad('책 넘김', `${name} (${e.message.split('\n')[0]})`); } };
    // 첫 화면은 책장 → 책 펴기 → 아래 연도 줄. 연도 줄은 처음 누르면 넘기고, 펼친 책을 다시 누르면 들어간다
    // 책 순서는 파일 이름순이 아니라 화면의 연도 줄 순서다. a: 책장에서 처음 앞을 보는 셋째 책, b: 둘째 책
    const [, b, a] = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<li class="work[^>]*>[\s\S]*?href="(book-[^"]+)"/g)].map(m => m[1]);
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const year = f => `.ledge a[href="${f}"]`;
    const open = async p => { await p.goto(base + 'index.html'); await p.waitForTimeout(1800); await p.click('.vol.sel .vol-front'); await p.waitForFunction(() => window.homeBook.state().cur === 3, null, { timeout: 4000 }); await p.waitForTimeout(1300); };
    await step('책장의 책을 눌러도 펼쳐지지 않음', () => open(page));
    await step('다른 연도를 누르면 넘어가지 않고 바로 들어감', async () => { const url = page.url(); await page.click(year(b)); await page.waitForTimeout(1500); return page.url() === url && await page.evaluate(() => window.homeBook.state().cur) === 2; });
    await step('펼친 책을 다시 눌러도 상세 쪽으로 들어가지 않음', async () => { await page.click(year(b)); await page.waitForURL('**/' + b, { timeout: 8000 }); });
    await step('뒤로 오면 펼친 책이 남아 있음', async () => { await page.goBack(); await page.waitForTimeout(700); return await page.locator('.bo-layer').count() === 0; });
    await step('한 번 더 눌러도 바로 들어가지 않음', async () => { await open(page); await page.click(year(a)); await page.waitForTimeout(400); await page.mouse.click(500, 300); await page.waitForURL('**/' + a, { timeout: 2200 }); });
    await page.close();
    const ctx = await browser.newContext({ reducedMotion: 'reduce' }), still = await ctx.newPage();
    await step('"움직임 줄이기"에서 바로 들어가지 않음', async () => { await open(still); await still.click(year(a)); await still.waitForURL('**/' + a, { timeout: 2000 }); });
    await ctx.close();
  });
  return jobs;
}

// ── 6. "어떤 책부터 읽을까요?": 물음마다 책 한 권만 나오고 칸 높이가 흔들리지 않는지
function guideJobs(browser, base) {
  return PAGES.filter(f => /(^|\/)works\.html$/.test(f)).map(f => async () => {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 860 } });
      await page.goto(base + f); await page.waitForTimeout(500);
      const ask = page.locator('.guide-ask button'), n = await ask.count(), heights = new Set(), shown = new Set();
      if (n !== BOOKS.length) bad('책 고르기', `${f}: 물음이 ${n}개(책은 ${BOOKS.length}권)`);
      for (let i = 0; i < n; i++) {
        await ask.nth(i).click();
        const o = await page.evaluate(() => ({ books: [...document.querySelectorAll('.guide-book')].filter(e => e.offsetParent).map(e => e.id), on: document.querySelectorAll('.guide-ask [aria-pressed=true]').length, h: document.querySelector('.guide-out').offsetHeight }));
        if (o.books.length !== 1 || o.on !== 1) bad('책 고르기', `${f} (너비 ${width}): ${i + 1}번째 물음에 책이 ${o.books.length}권 나옴`);
        shown.add(o.books[0]); heights.add(o.h);
      }
      if (shown.size !== n) bad('책 고르기', `${f} (너비 ${width}): 다른 물음에 같은 책이 나옴`);
      if (heights.size > 1) bad('책 고르기', `${f} (너비 ${width}): 누를 때 칸 높이가 바뀜 ${[...heights].join('·')}`);
      await page.close();
    }
  });
}

// ── 7. 홈의 책마다 다른 색 방: 글자와 벽 색의 대비가 4.5:1 이상인지(빛이 든 곳, 원래 벽 색, 아래 그늘)
function colorJobs(browser, base) {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  return ONLY === 'langs' ? [] : [async () => {
    const page = await browser.newPage(); await page.goto(base + 'index.html');
    const rooms = await page.evaluate(() => [...document.querySelectorAll('.room')].map(e => {
      const s = getComputedStyle(e), v = k => s.getPropertyValue(k).trim();
      return { name: e.className, wall: v('--wall-c'), glow: v('--glow'), txt: v('--txt'), sub: v('--sub') };
    }));
    if (rooms.length !== BOOKS.length) bad('색 대비', `index.html: 색 방이 ${rooms.length}칸(책은 ${BOOKS.length}권)`);
    for (const r of rooms) {
      const wall = rgb(r.wall), shade = wall.map((x, i) => x * .93 + [31, 36, 48][i] * .07), walls = [wall, r.glow.split(' ').map(Number), shade];
      for (const [what, color] of [['본문', r.txt], ['보조 글자', r.sub]]) {
        const low = Math.min(...walls.map(w => ratio(rgb(color), w)));
        if (!(low >= 4.5)) bad('색 대비', `index.html .${r.name.replace(/ /g, '.')}: ${what} 대비 ${low.toFixed(1)}(4.5 이상이어야 함)`);
      }
    }
    await page.close();
  }];
}

(async () => {
  const started = Date.now();
  checkSearch();
  checkEnglish();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`, pw = playwright();
  const browser = await pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' }));
  // 오래 걸리는 것부터 여섯 개씩 함께 돌린다
  const jobs = [...bookJobs(browser, base), ...pageJobs(browser, base), ...phoneJobs(browser, base), ...guideJobs(browser, base), ...colorJobs(browser, base)];
  await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.shift()(); }));
  checkLinks();
  await browser.close(); server.close();
  const parts = ['검색', '영어판', '화면', '링크', '휴대폰', '책 넘김', '책 고르기', '색 대비'];
  for (const p of parts) {
    const list = [...new Set(problems[p] || [])];
    console.log(`${list.length ? '✗' : '✓'} ${p}${list.length ? ` 문제 ${list.length}건` : ''}`);
    list.slice(0, 20).forEach(m => console.log('    ' + m));
    if (list.length > 20) console.log(`    … ${list.length - 20}건 더`);
  }
  const total = Object.keys(problems).length;
  console.log(`${PAGES.length}쪽 점검, ${Math.round((Date.now() - started) / 1000)}초. ${total ? '문제를 고친 뒤 다시 돌리세요.' : '문제 없음'}`);
  process.exitCode = total ? 1 : 0;
})().catch(e => { console.error('점검이 멈춤:', e); process.exit(2); });
