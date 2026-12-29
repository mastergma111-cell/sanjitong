/* 산지통 쇼핑몰(카페24) 대문 자동 갱신 위젯 — 2026-12-18 Claude
   카페24 대문 HTML에 <script src="https://sanjitong.com/cafe24-widget.js" defer></script> 한 줄만 넣으면:
   1) '생생한 구매후기'(#sanjitong-customer-reviews)를 sanjitong.com과 같은 공개 후기 시트로 최대 9개 카드 표시
   2) 이벤트 배너(#sanjitong-promo-banners)를 promos.json으로 그림(기간 지난 배너 자동 숨김)
   3) sanjitong.com의 '통영에서 온 산지 소식'(TODAY) 사진을 대문에 표시(사진이 바뀌면 자동 반영)
   실패하면 기존 화면을 그대로 둠. */
(() => {
  const BASE = 'https://sanjitong.com/';
  const SHEET = 'https://docs.google.com/spreadsheets/d/1v2GbFYPBpgZvzk8N7HLH2DmUz5sBvR6rPDVUjg0Ji6o/gviz/tq?tqx=out:csv&gid=212928976';
  if (!window.fetch) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const safe = u => /^https:\/\//.test(u || '') ? u : '';
  const onReady = f => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
  function csv(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function reviews() {
    const sec = document.getElementById('sanjitong-customer-reviews');
    if (!sec) return;
    const grid = sec.querySelector('div[style*="grid"]');
    if (!grid) return;
    fetch('https://sanjitong.com/reviews.csv', { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject()).catch(() => fetch(SHEET, { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject())).then(text => {
      const rows = csv(text); const head = rows.shift() || []; const col = n => head.indexOf(n);
      const items = rows.filter(r => (r[col('홈페이지 게시')] || '').trim() === '예' && (r[col('내용')] || '').trim())
        .sort((a, b) => {
          const pa = ['사진1', '사진2', '사진3'].some(k => a[col(k)]) ? 1 : 0, pb = ['사진1', '사진2', '사진3'].some(k => b[col(k)]) ? 1 : 0;
          return pb - pa || String(b[0]).localeCompare(String(a[0]));
        }).slice(0, 9);
      if (!items.length) return;
      grid.innerHTML = items.map(r => {
        const star = parseFloat(r[col('별점')]) || 5;
        const pic = ['사진1', '사진2', '사진3'].map(k => safe(r[col(k)])).filter(Boolean)[0];
        const buy = safe(r[col('구매 링크')]) || '/';
        return '<article style="padding:12px;background:#fff;border:1px solid #d6e1e4;border-radius:8px;display:flex;flex-direction:column;gap:8px">' +
          (pic ? '<img src="' + esc(pic) + '" referrerpolicy="no-referrer" loading="lazy" alt="구매후기 사진" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px">' : '') +
          '<div style="font-size:13px;color:#485d66"><strong style="color:#10283a">' + esc(r[col('상품')]) + '</strong> · ' + esc(r[col('판매처')]) + ' · ★ ' + star.toFixed(1) + '</div>' +
          '<p style="margin:0;font-size:14px;line-height:1.6;color:#10283a">' + esc(r[col('내용')]) + '</p>' +
          '<a href="' + esc(buy) + '" style="margin-top:auto;color:#1d5b74;font-weight:700;font-size:13px">구매하기 →</a></article>';
      }).join('');
    }).catch(() => {});
  }
  function promos() {
    const sec = document.getElementById('sanjitong-promo-banners');
    if (!sec) return;
    fetch(BASE + 'promos.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
      const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      const items = (d.items || []).filter(p => (!p.from || p.from <= today) && (!p.until || today <= p.until));
      if (!items.length) { sec.style.display = 'none'; return; }
      sec.innerHTML = '<div style="width:92%;max-width:1230px;margin:0 auto;padding:24px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px">' +
        items.map(p => '<a href="' + esc(p.href) + '" style="display:flex;gap:14px;align-items:center;padding:14px;background:#fff;border-radius:10px;color:#10283a;text-decoration:none">' +
          (safe(p.img) ? '<img src="' + esc(p.img) + '" alt="" loading="lazy" style="width:96px;height:96px;object-fit:cover;border-radius:8px;flex:none">' : '') +
          '<span><strong style="display:block;font-size:17px;margin-bottom:4px">' + esc(p.title) + '</strong><span style="font-size:13px;color:#485d66">' + esc(p.sub) + '</span></span></a>').join('') + '</div>';
    }).catch(() => {});
  }
  function today() {
    fetch(BASE + 'index.html', { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject()).then(html => {
      const m = html.match(/<!--TODAY:START-->([\s\S]*?)<!--TODAY:END-->/);
      if (!m) return;
      const tmp = document.createElement('div'); tmp.innerHTML = m[1];
      const figs = [...tmp.querySelectorAll('.gal figure')].slice(0, 8);
      if (!figs.length) return;
      const date = (tmp.querySelector('.arrival-date time') || {}).textContent || '';
      const items = figs.map(f => {
        const img = f.querySelector('img'), a = f.querySelector('a'), cap = f.querySelector('figcaption');
        const src = img ? new URL(img.getAttribute('src'), BASE).href : '';
        let href = a ? a.getAttribute('href') : '/';
        href = href.replace(/^https:\/\/sanjitong\.cafe24\.com/, '');
        return '<a href="' + esc(href) + '" style="display:block;color:#10283a;text-decoration:none"><img src="' + esc(src) + '" alt="' + esc(img ? img.alt : '') + '" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:8px"><span style="display:block;margin-top:6px;font-size:13px">' + esc(cap ? cap.textContent.replace(/^\d+/, '') : '') + '</span></a>';
      }).join('');
      let sec = document.getElementById('sanjitong-today');
      if (!sec) {
        sec = document.createElement('section'); sec.id = 'sanjitong-today';
        sec.style.cssText = 'width:92%;max-width:1230px;margin:0 auto clamp(40px,6vw,80px);';
        const anchor = document.getElementById('sanjitong-customer-reviews');
        if (anchor) anchor.parentNode.insertBefore(sec, anchor); else return;
      }
      sec.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:18px"><div><h2 style="margin:0 0 6px;font-size:clamp(24px,3vw,40px);letter-spacing:-.04em;color:#10283a">통영에서 온 산지 소식</h2><p style="margin:0;color:#485d66;font-size:14px">통영 작업장에 들어온 수산물 사진' + (date ? ' · ' + esc(date.replace(/\s+/g, ' ').trim()) : '') + '</p></div><a href="' + BASE + '#today" style="color:#1d5b74;font-weight:700">사진 더 보기 →</a></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(45%,180px),1fr));gap:12px">' + items + '</div>';
    }).catch(() => {});
  }
  // 게임 입구: 판매 채널 줄 아래에 표시. 빼려면 맨 아래 games() 호출만 지우면 됨
  function games() {
    if (document.getElementById('sanjitong-games')) return;
    const at = document.querySelector('nav[aria-label="산지통 판매 채널"]') || document.getElementById('sanjitong-promo-banners');
    if (!at) return;
    const pic = (n, z) => '<img src="' + BASE + 'game/img/' + n + '.webp" alt="" width="58" height="58" style="width:58px;height:58px;object-fit:contain;margin:0 -5px;position:relative;z-index:' + z + '">';
    const sec = document.createElement('section');
    sec.id = 'sanjitong-games'; sec.setAttribute('aria-label', '산지통 게임');
    sec.style.cssText = 'width:92%;max-width:1230px;margin:24px auto 0;';
    sec.innerHTML = '<a href="' + BASE + 'games?utm_source=cafe24&amp;utm_medium=banner&amp;utm_campaign=games" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:18px 20px;background:#1d5b74;border-radius:14px;color:#fff;text-decoration:none;word-break:keep-all">' +
      '<span style="display:flex;align-items:center;flex:none;padding:0 5px">' + pic('m_oyster1', 1) + pic('m_scallop1', 2) + pic('m_eel1', 3) + pic('m_crab1', 2) + '</span>' +
      '<span style="flex:1 1 190px"><strong style="display:block;font-size:19px;line-height:1.4;color:#fff">산지통 게임 한 판 하고 가세요</strong><span style="font-size:14px;line-height:1.5;color:#fff">퍼즐부터 상자 쌓기까지 4가지, 설치 없이 무료</span></span>' +
      '<span style="flex:0 1 auto;padding:12px 22px;background:#e2552b;border-radius:10px;font-weight:700;font-size:16px;color:#fff">게임하기</span></a>';
    at.parentNode.insertBefore(sec, at.nextSibling);
  }
  onReady(() => { reviews(); promos(); today(); games(); });
})();
