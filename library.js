// MMH Daily Podcast — THƯ VIỆN PODCAST (10/12/2026, người dùng: "khó xem / nghe lại bài cũ; bỏ Bản tin; không cần lược đồ bài học;
// cần các chuỗi bài theo chủ đề mình quan tâm, nhìn thấy và nghe ngay").
//   #/listen          = Thư viện: Nghe tiếp · chủ đề · chuỗi bài (series) · mọi tập (nút phát ngay trên từng dòng)
//   #/series/<id>     = một chuỗi bài: các tập theo thứ tự, tập nào đã nghe / đang dở / mới
//   #/listen/<ngày>   = trang nghe 1 tập (app.js ▸ listenPage) + thanh "‹ Thư viện · series · tập n/N" + "Tiếp theo trong chuỗi"
// KHÔNG đổi cách tính điểm: XP, chuỗi ngày vẫn do rank.js (nghe ≥ 80%) + study.js (bài học) gửi như cũ; trang này chỉ ĐỌC trạng thái.
(function () {
  const D = window.DAILY; if (!D) return;
  const S = D.S, esc = D.esc, store = D.store, L = (vi, en) => D.L(vi, en);
  const R = () => window.RANK || null;

  // chuỗi bài đang phát (lịch tuần) — thứ tự hiển thị
  const LINEUP = ['clinicroom', 'dentalroom', 'productlab', 'lawdesk', 'talk', 'aipulse', 'english', 'discipline'];
  const NEWSY = ['talk', 'weekly', 'briefing', 'healthdesk', 'markets', 'headlines', 'notes', 'quickfive', 'twotakes', 'story', 'editor', 'explainer', 'clinic'];
  const has = (e, ...ks) => [].concat(e.deep || []).some(k => ks.includes(k));
  // chủ đề (chip lọc): [khoá, VI, EN, điều kiện]
  const TOPICS = [
    ['all', 'Tất cả', 'All', () => true],
    ['eye', 'Nhãn khoa', 'Eye care', e => e.show === 'clinicroom' || e.show === 'clinic' || has(e, 'glaucoma', 'retina', 'cataract')],
    ['dental', 'Nha khoa', 'Dentistry', e => e.show === 'dentalroom' || has(e, 'endo', 'resto')],
    ['product', 'Sản phẩm MANI', 'MANI products', e => e.show === 'productlab' || has(e, 'suture')],
    ['law', 'Luật & đấu thầu', 'Law & tenders', e => e.show === 'lawdesk' || has(e, 'dauthau', 'phapquy')],
    ['news', 'Tin y tế & MMH', 'Health & MMH news', e => NEWSY.includes(e.show)],
    ['ai', 'AI', 'AI', e => e.show === 'aipulse'],
    ['skills', 'Kỹ năng & tiếng Anh', 'Skills & English', e => e.show === 'english' || e.show === 'discipline'],
  ];
  const TKEY = 'mmh_lib_topic', NEWKEY = 'mmh_lib_new1';
  const topic = () => { const k = store.get(TKEY, 'all'); return TOPICS.some(t => t[0] === k) ? k : 'all'; };
  const eds = () => (S.index && S.index.editions) || [];
  const seriesOf = id => (NEWSY.includes(id) && id !== 'talk' ? 'news' : id);   // chương trình tin cũ gộp 1 chuỗi
  const SNAME = id => (id === 'news' ? L('Bản tin các số trước', 'Earlier news shows') : D.showName(id));
  const SCOL = id => (id === 'news' ? '#3D5A3D' : D.showColor(id));
  const SDAY = id => { const s = (D.SERIES || []).find(x => x[0] === id); return s ? D.tr(s[1]) : ''; };
  const SDESC = id => (id === 'news' ? L('Các chương trình tin trước khi đổi lịch (Morning Briefing, Health Desk, Week in Review…)', 'News shows from before the new schedule') : D.showDesc(id));
  const cov = (id, date) => D.cover ? D.cover({ name: SNAME(id), color: SCOL(id) }, date) : '';
  const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.2 4.2L19 7"/></svg>';
  const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>';

  /* ── trạng thái từng tập (chỉ đọc: bộ nhớ máy + nhật ký máy chủ) ── */
  function st(date) {
    const me = R() && R().me ? R().me() || {} : {}, done = (me.done || {})[date] || {};
    const heard = !!((store.get('mmh_dy_lis', {}) || {})[date] || done.listen);
    const pct = ((store.get('mmh_dy_lpct', {}) || {})[date]) || 0, pos = ((store.get('mmh_daily_pos', {}) || {})[date]) || 0;
    const les = store.get('mmh_daily_lesson:' + date, {}) || {};
    const learned = !!(done.lesson || les.step === 'done');
    const k = learned ? 'learned' : heard ? 'heard' : (pct >= 3 || pos > 15) ? 'part' : 'new';
    return { k, pct: heard ? 100 : Math.max(pct, 0), pos };
  }
  const mins = e => { const s = e.dur || (e.words ? e.words / 130 * 60 : 0); return s ? Math.max(1, Math.round(s / 60)) : 0; };
  function badge(e, s) {
    if (s.k === 'learned') return `<span class="lb-st ok">${OK}${L('Đã học', 'Learned')}</span>`;
    if (s.k === 'heard') return `<span class="lb-st ok">${OK}${L('Đã nghe', 'Played')}</span>`;
    if (s.k === 'part') return `<span class="lb-st part">${L('Đang nghe', 'In progress')} ${s.pct ? s.pct + '%' : D.mmss(s.pos)}</span>`;
    return `<span class="lb-st new">${L('Mới', 'New')}</span>`;
  }
  // số thứ tự trong chuỗi (theo các tập còn lưu)
  function numbered(id) { return eds().filter(e => seriesOf(e.show) === id).slice().sort((a, b) => a.date.localeCompare(b.date)); }
  const titleOf = e => e.title || e.lead || SNAME(seriesOf(e.show));

  function row(e, opt = {}) {
    const s = st(e.date), id = seriesOf(e.show), m = mins(e);
    const cur = S.ep && S.ep.date === e.date;
    return `<div class="lb-ep st-${s.k}${cur ? ' cur' : ''}${opt.on ? ' on' : ''}" style="--show:${SCOL(id)}">
      <a class="lb-ep-a" href="#/listen/${e.date}"><span class="cv">${cov(id, e.date)}</span><span class="lb-ep-t">
        <small>${opt.n ? `${L('Tập', 'Ep.')} ${opt.n} · ` : `${esc(SNAME(id))} · `}${esc(D.dateL(e.date))}</small>
        <b>${esc(titleOf(e))}</b>
        <span class="lb-ep-m">${badge(e, s)}${m ? `<span>${m} ${L('phút', 'min')}</span>` : ''}${e.study ? `<span>${L('có bài học', 'lesson')}</span>` : ''}</span>
        ${s.k === 'part' ? `<i class="lb-bar"><em style="width:${Math.min(100, s.pct)}%"></em></i>` : ''}
      </span></a>
      <button class="lb-play" type="button" data-play="${e.date}" aria-label="${esc(L('Phát ', 'Play ') + titleOf(e))}">${D.ICON.play}</button></div>`;
  }

  /* ── Nghe tiếp: tập đang phát / đang dở gần nhất / tập mới nhất chưa nghe ── */
  function pickNext() {
    const E = eds(); if (!E.length) return null;
    if (S.ep && /^\d{4}-/.test(S.ep.date)) { const e = E.find(x => x.date === S.ep.date); if (e && st(e.date).k !== 'heard' && st(e.date).k !== 'learned') return { e, why: 'part' }; }
    const part = E.filter(e => st(e.date).k === 'part')[0]; if (part) return { e: part, why: 'part' };
    const fresh = E.find(e => st(e.date).k === 'new'); if (fresh) return { e: fresh, why: fresh === E[0] ? 'today' : 'new' };
    return { e: E[0], why: 'again' };
  }
  function nextCard() {
    const x = pickNext(); if (!x) return '';
    const e = x.e, s = st(e.date), id = seriesOf(e.show), m = mins(e);
    const k = { part: L('Nghe tiếp', 'Continue'), today: L('Tập mới nhất', 'Latest episode'), new: L('Chưa nghe', 'Not played yet'), again: L('Nghe lại tập mới nhất', 'Play the latest again') }[x.why];
    return `<section class="lb-next" style="--show:${SCOL(id)}">
      <a class="cv" href="#/listen/${e.date}">${cov(id, e.date)}</a>
      <div class="lb-next-t"><small>${esc(k)} · ${esc(SNAME(id))}</small>
        <a href="#/listen/${e.date}"><b>${esc(titleOf(e))}</b></a>
        <span>${esc(D.dateL(e.date))}${m ? ` · ${m} ${L('phút', 'min')}` : ''}</span>
        ${s.k === 'part' ? `<i class="lb-bar"><em style="width:${Math.min(100, s.pct)}%"></em></i>` : ''}
        <div class="lb-next-b"><button class="bigplay" type="button" data-play="${e.date}" aria-label="${L('Phát', 'Play')}">${D.ICON.play}</button>
          <a class="lb-open" href="#/listen/${e.date}">${L('Lời thoại & bài học', 'Transcript & lesson')} ${CHEV}</a></div>
      </div></section>`;
  }

  /* ── thẻ chuỗi bài ── */
  function seriesCard(id) {
    const list = numbered(id), n = list.length, heard = list.filter(e => /heard|learned/.test(st(e.date).k)).length;
    const nx = list.find(e => !/heard|learned/.test(st(e.date).k));
    return `<a class="lb-s" href="#/series/${id}" style="--show:${SCOL(id)}"><span class="cv">${cov(id)}</span>
      <b>${esc(SNAME(id))}</b><small>${esc(SDAY(id) || L('Lưu trữ', 'Archive'))}</small>
      <span class="lb-s-n">${n ? `${n} ${L('tập', n > 1 ? 'episodes' : 'episode')} · ${heard ? `${L('đã nghe', 'played')} ${heard}` : L('chưa nghe tập nào', 'none played')}` : L('Tập đầu sắp phát', 'First episode soon')}</span>
      ${n ? `<i class="lb-bar"><em style="width:${Math.round(heard / n * 100)}%"></em></i>` : ''}
      ${nx && heard ? `<span class="lb-s-x">${L('Tiếp:', 'Next:')} ${esc(D.dateL(nx.date).replace(/^[^,]+, /, ''))}</span>` : ''}</a>`;
  }
  // 2 kho lưu trữ có trang riêng: Iron Discipline bản ngắn (grit.js), Giảng đường tiếng Việt (acad.js)
  let EXTRA = null;
  async function loadExtra() {
    if (EXTRA) return EXTRA;
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
    const [g, a] = await Promise.all([get('data/grit/index.json'), get('data/acad/index.json')]);
    return (EXTRA = { grit: (g && g.eps) || [], acad: (a && a.eps) || [] });
  }
  function extraCards() {
    if (!EXTRA) return '';
    const heard = store.get('mmh_dy_lis', {}) || {};
    const c = (href, name, col, n, h, sub) => `<a class="lb-s arch" href="${href}" style="--show:${col}"><span class="cv">${D.cover({ name, color: col })}</span><b>${esc(name)}</b><small>${esc(sub)}</small>
      <span class="lb-s-n">${n} ${L('tập', 'episodes')} · ${L('đã nghe', 'played')} ${h}</span><i class="lb-bar"><em style="width:${n ? Math.round(h / n * 100) : 0}%"></em></i></a>`;
    const t = topic(), out = [];
    if (EXTRA.grit.length && (t === 'all' || t === 'skills')) out.push(c('#/grit', 'Iron Discipline · Shorts', '#8A2B12', EXTRA.grit.length, EXTRA.grit.filter(e => heard['g-' + e.date]).length, L('Bản ngắn 3–5 phút · lưu trữ', '3–5 min · archive')));
    const ac = EXTRA.acad.filter(e => t === 'all' || (t === 'eye' && e.series === 'nhan') || (t === 'dental' && e.series === 'nha') || (t === 'product' && e.series === 'mani'));
    if (ac.length) out.push(c('#/acad', 'Giảng đường MMH', '#1F4D5C', ac.length, ac.filter(e => heard['a-' + e.date]).length, L('Tiếng Việt · chuyên môn · lưu trữ', 'Vietnamese · clinical · archive')));
    return out.join('');
  }

  /* ── trang Thư viện ── */
  function chips() {
    const t = topic(), E = eds();
    return `<div class="lb-chips" role="group" aria-label="${L('Chủ đề', 'Topics')}">${TOPICS.map(([k, vi, en, f]) => {
      const n = k === 'all' ? E.length : E.filter(f).length;
      if (!n && k !== t) return '';
      return `<button type="button" data-lbt="${k}" class="${k === t ? 'on' : ''}" aria-pressed="${k === t}">${esc(L(vi, en))}${k !== 'all' ? ` <i>${n}</i>` : ''}</button>`;
    }).join('')}</div>`;
  }
  function body() {
    const t = topic(), f = (TOPICS.find(x => x[0] === t) || TOPICS[0])[3], E = eds().filter(f);
    const ids = [...LINEUP, 'news'].filter(id => (t === 'all' ? true : E.some(e => seriesOf(e.show) === id)) && (id !== 'news' || eds().some(e => seriesOf(e.show) === 'news')));
    const cards = ids.map(seriesCard).join('') + extraCards();
    return `<h2 class="lb-h">${L('Chuỗi bài', 'Series')}<small>${L('chạm để xem đủ các tập theo thứ tự', 'tap to see every episode in order')}</small></h2>
      <div class="lb-shelf">${cards || `<p class="lb-empty">${L('Chưa có chuỗi bài cho chủ đề này.', 'No series for this topic yet.')}</p>`}</div>
      <h2 class="lb-h">${t === 'all' ? L('Tất cả các tập', 'All episodes') : L('Các tập', 'Episodes') + ' · ' + esc(L(...(TOPICS.find(x => x[0] === t) || TOPICS[0]).slice(1, 3)))}<small>${E.length} ${L('tập · mới nhất ở trên', 'episodes · newest first')}</small></h2>
      <div class="lb-list">${E.map(e => row(e)).join('') || `<p class="lb-empty">${L('Chưa có tập nào cho chủ đề này.', 'No episodes for this topic yet.')}</p>`}</div>`;
  }
  function whatsNew() {
    if (store.get(NEWKEY, 0)) return '';
    return `<div class="lb-new"><b>${L('Mới: Thư viện podcast', 'New: podcast library')}</b>
      <span>${L('Mọi tập cũ ở ngay đây, xếp theo chuỗi bài và chủ đề; bấm ▶ trên dòng nào là nghe ngay. Đã bỏ Bản tin và lược đồ Lộ trình. XP, chuỗi ngày, bài học tính như cũ.', 'Every past episode is here, grouped by series and topic; tap ▶ on any row to play. News and the learning-path map are gone. XP, streaks and lessons work as before.')}</span>
      <button type="button" data-lb="new-x" aria-label="${L('Đã hiểu', 'Got it')}">${L('Đã hiểu', 'Got it')}</button></div>`;
  }
  function page() {
    if (!eds().length) return `<div class="ls lib"><div class="empty">${L('Chưa có tập nào. Tập đầu tiên sẽ có sau lượt chạy sáng mai.', 'No episodes yet.')}</div></div>`;
    const vnNow = new Date(Date.now() + 7 * 36e5), today = vnNow.toISOString().slice(0, 10), latest = eds()[0].date;
    const pend = latest < today && vnNow.getUTCHours() >= 5 ? `<p class="ls-pend">${L('Tập hôm nay đang được tạo tự động, vài phút nữa sẽ có.', 'Today\'s episode is being made and will appear in a few minutes.')}</p>` : '';
    return `<div class="ls lib">${pend}<div id="lb-next">${nextCard()}</div>${whatsNew()}${chips()}<div id="lb-body">${body()}</div></div>`;
  }

  /* ── trang một chuỗi bài ── */
  function seriesPage(id) {
    if (id === 'grit' || id === 'acad') { setTimeout(() => location.replace('#/' + id), 0); return ''; }
    const list = numbered(id), heard = list.filter(e => /heard|learned/.test(st(e.date).k)).length;
    const nx = list.find(e => !/heard|learned/.test(st(e.date).k)) || list[list.length - 1];
    return `<div class="ls lib lb-sp" style="--show:${SCOL(id)}">
      <nav class="lb-crumb"><a href="#/listen">${BACK}${L('Thư viện', 'Library')}</a></nav>
      <section class="lb-sh"><span class="cv">${cov(id)}</span><div>
        <small>${esc(SDAY(id) || L('Lưu trữ', 'Archive'))}</small><h1>${esc(SNAME(id))}</h1><p>${esc(SDESC(id))}</p>
        <span class="lb-s-n">${list.length} ${L('tập', 'episodes')} · ${L('đã nghe', 'played')} ${heard}/${list.length}</span>
        <i class="lb-bar"><em style="width:${list.length ? Math.round(heard / list.length * 100) : 0}%"></em></i>
        ${nx ? `<div class="lb-next-b"><button class="bigplay" type="button" data-play="${nx.date}" aria-label="${L('Phát', 'Play')}">${D.ICON.play}</button><span>${heard && heard < list.length ? L('Nghe tập tiếp theo', 'Play the next episode') : heard ? L('Nghe lại tập mới nhất', 'Play the latest again') : L('Nghe từ tập đầu', 'Start from episode 1')}</span></div>` : ''}
      </div></section>
      <div class="lb-list">${list.map((e, i) => row(e, { n: i + 1, on: nx && e.date === nx.date })).join('') || `<p class="lb-empty">${L('Chuỗi này chưa có tập nào — tập đầu sẽ phát theo lịch.', 'No episodes yet — the first one airs on schedule.')}</p>`}</div>
    </div>`;
  }

  /* ── trên trang nghe 1 tập ── */
  function crumb(ed) {
    const e = eds().find(x => x.date === ed.date), id = seriesOf((e && e.show) || ed.podcast.show), list = numbered(id), i = list.findIndex(x => x.date === ed.date);
    return `<nav class="lb-crumb"><a href="#/listen">${BACK}${L('Thư viện', 'Library')}</a><span>/</span><a href="#/series/${id}">${esc(SNAME(id))}</a>${i >= 0 ? `<span>· ${L('tập', 'ep.')} ${i + 1}/${list.length}</span>` : ''}</nav>`;
  }
  function upNext(ed) {
    const e0 = eds().find(x => x.date === ed.date), id = seriesOf((e0 && e0.show) || ed.podcast.show), list = numbered(id), i = list.findIndex(x => x.date === ed.date);
    const nxt = i >= 0 ? list[i + 1] : null, prv = i > 0 ? list[i - 1] : null;
    const others = eds().filter(e => seriesOf(e.show) !== id && e.date !== ed.date).slice(0, 4);
    return `<div class="ls-box lb-up"><h3>${L('Trong chuỗi', 'In this series')} · ${esc(SNAME(id))}</h3>
        ${nxt || prv ? `<div class="lb-pn">${prv ? `<a href="#/listen/${prv.date}">${BACK}<span><small>${L('Tập trước', 'Previous')}</small>${esc(titleOf(prv))}</span></a>` : '<span></span>'}${nxt ? `<a class="nx" href="#/listen/${nxt.date}"><span><small>${L('Tập tiếp theo', 'Next')}</small>${esc(titleOf(nxt))}</span>${CHEV}</a>` : ''}</div>` : ''}
        <div class="lb-list sm">${list.slice().reverse().slice(0, 6).map(e => row(e, { n: list.indexOf(e) + 1, on: e.date === ed.date })).join('')}</div>
        ${list.length > 6 ? `<a class="lb-more" href="#/series/${id}">${L('Xem đủ', 'See all')} ${list.length} ${L('tập', 'episodes')} ${CHEV}</a>` : ''}
      </div>
      ${others.length ? `<div class="ls-box lb-up" style="margin-top:16px"><h3>${L('Tập mới ở chuỗi khác', 'New in other series')}</h3><div class="lb-list sm">${others.map(e => row(e)).join('')}</div><a class="lb-more" href="#/listen">${L('Mở Thư viện', 'Open the library')} ${CHEV}</a></div>` : ''}`;
  }

  /* ── vẽ lại phần động ── */
  const onLib = () => /^#\/(listen\/?$|series\/)/.test(location.hash) || location.hash === '#/listen';
  function repaint() {
    if (!onLib()) return;
    const n = document.getElementById('lb-next'); if (n) n.innerHTML = nextCard();
    const b = document.getElementById('lb-body'); if (b) b.innerHTML = body();
    if (/^#\/series\//.test(location.hash)) { const v = document.getElementById('view'), id = location.hash.split('/')[2]; if (v && v.querySelector('.lb-sp')) v.innerHTML = seriesPage(id); }
    D.syncUi();
  }
  function after(r, a) {
    if (r === 'listen' && !a) loadExtra().then(() => { const b = document.getElementById('lb-body'); if (b && !b.querySelector('.lb-s.arch')) b.innerHTML = body(); });
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-lbt]');
    if (c) { store.set(TKEY, c.dataset.lbt); document.querySelectorAll('[data-lbt]').forEach(b => { const on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); const b = document.getElementById('lb-body'); if (b) b.innerHTML = body(); D.syncUi(); return; }
    const x = e.target.closest('[data-lb="new-x"]');
    if (x) { store.set(NEWKEY, 1); x.closest('.lb-new')?.remove(); }
  });
  // trạng thái thay đổi khi nghe ⇒ vẽ lại (thưa, không giật): dừng / hết bài / qua mốc 80%
  let tRe = 0;
  ['pause', 'ended'].forEach(ev => D.audio.addEventListener(ev, () => setTimeout(repaint, 300)));
  D.audio.addEventListener('timeupdate', () => { if (Date.now() - tRe > 15000 && onLib()) { tRe = Date.now(); repaint(); } });
  // hết một tập ⇒ gợi ý tập tiếp theo trong chuỗi
  D.audio.addEventListener('ended', () => {
    const ep = S.ep; if (!ep || !/^\d{4}-/.test(ep.date)) return;
    const e = eds().find(x => x.date === ep.date); if (!e) return;
    const list = numbered(seriesOf(e.show)), nx = list[list.findIndex(x => x.date === e.date) + 1];
    if (nx) D.toast(L('Tập tiếp theo trong chuỗi: ', 'Next in this series: ') + titleOf(nx));
  });

  window.LIB = { page, seriesPage, crumb, upNext, after, repaint, state: st };
})();
