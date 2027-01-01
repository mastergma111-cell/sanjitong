/* 자사몰로 나가는 링크에 유입 출처(UTM)를 붙임. SNS 링크로 들어온 방문은 그 출처를 그대로 넘기고, 아니면 어느 페이지에서 나갔는지 적음.
   개인정보는 저장하지 않음. 이미 UTM이 있는 링크는 그대로 둠. 2027-01-02 Claude */
(() => {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  const clean = v => /^[\w.\-]{1,60}$/.test(v || '') ? v : '';
  const here = new URLSearchParams(location.search);
  let from = {};
  keys.forEach(k => { const v = clean(here.get(k)); if (v) from[k] = v; });
  try {
    if (from.utm_source) sessionStorage.setItem('sjt_utm', JSON.stringify(from));
    else from = JSON.parse(sessionStorage.getItem('sjt_utm') || '{}') || {};
  } catch (e) {}
  const page = clean(location.pathname.replace(/^\/|\.html$|\/$/g, '').replace(/\//g, '-')) || 'home';
  const utm = from.utm_source ? from : { utm_source: 'homepage', utm_medium: 'link', utm_campaign: page };
  const tag = e => {
    const a = e.target.closest && e.target.closest('a[href^="https://sanjitong.cafe24.com/"]');
    if (!a) return;
    const u = new URL(a.href);
    if (u.pathname.startsWith('/exec/') || u.searchParams.has('utm_source')) return;
    keys.forEach(k => { const v = clean(utm[k]); if (v) u.searchParams.set(k, v); });
    a.href = u.href;
  };
  ['click', 'auxclick'].forEach(n => document.addEventListener(n, tag, true));
})();
