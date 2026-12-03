/* MMH Daily Podcast — NHÁNH TIẾNG VIỆT (Giảng đường MMH, 02/12/2026, người dùng yêu cầu). Mục Nghe chia 2 nhánh: Tiếng Anh (tin tức, học tiếng Anh) · Tiếng Việt (chuyên môn).
   3 series: Nhãn khoa (thứ Tư) · Sản phẩm MANI (thứ Sáu) · Nha khoa (Chủ nhật) — giảng dễ hiểu theo chuỗi, nguồn Bộ Y tế + tài liệu hãng (ACADEMY.md).
   Mỗi tập có BÀI KIỂM TRA CHUYÊN MÔN (đạt từ 80%), cuối mỗi chặng có bài kiểm tra chặng (gom câu hỏi các tập đã phát của chặng).
   Đường dẫn: #/acad (tổng quan) · #/acad/s/<series> (lộ trình) · #/acad/<series>/<ngày> (một tập; #/acad/<ngày> cũ vẫn mở được) · #/acad/test · #/acad/test/<series>/<chặng>.
   Dữ liệu: data/acad/index.json + data/acad/eps/<ngày>.json (ed.date trong app = 'a-<ngày>'). Kết quả kiểm tra trên máy: localStorage mmh_acad_res; XP qua RANK.event('quiz'). */
(function () {
  const D = window.DAILY; if (!D) return;
  const esc = D.esc, $ = s => document.querySelector(s);
  const PASS = 0.8, MOD_MAX = 15;
  const A = { idx: null, at: 0, eds: {} };
  const day = d => String(d).replace(/^a-/, '');
  const mins = s => (s ? Math.max(1, Math.round(s / 60)) : 0);
  const need = n => Math.ceil(n * PASS - 1e-9);
  const KIND = { byt: 'Văn bản Bộ Y tế', guide: 'Hướng dẫn chuyên ngành', book: 'Giáo trình', study: 'Nghiên cứu', mmh: 'Tài liệu MANI / MMH' };
  const dateVi = d => { if (!/^\d{4}-\d\d-\d\d$/.test(day(d))) return 'Bản nháp'; const x = new Date(day(d) + 'T00:00:00Z'); return `${x.getUTCDate()}/${x.getUTCMonth() + 1}/${x.getUTCFullYear()}`; };
  const parts = () => location.hash.replace(/^#\/?/, '').split('/').slice(1);
  const epHref = e => `#/acad/${e.series}/${e.date}`;

  async function loadIdx(force) {
    if (A.idx && !force && Date.now() - A.at < 5 * 60e3) return A.idx;
    const r = await fetch('data/acad/index.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-cache' });
    if (!r.ok) throw new Error('acad ' + r.status);
    A.idx = await r.json(); A.at = Date.now(); return A.idx;
  }
  async function loadEp(date) {
    if (A.eds[date]) return A.eds[date];
    const r = await fetch(`data/acad/eps/${date}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error('episode ' + r.status);
    const ed = await r.json(); ed.date = 'a-' + ed.date;
    return (A.eds[date] = ed);
  }
  /* bản nháp chờ duyệt (data/acad/bank/<slug>.json, "draft": true): xem trước video + bài kiểm tra trước khi đăng */
  async function loadDraft(slug, idx) {
    const r = await fetch(`data/acad/bank/${encodeURIComponent(slug)}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error('draft ' + r.status);
    const b = await r.json(), s = idx.series[b.series] || {}, A0 = (s.hosts || [])[0] || { name: 'Giảng viên', role: '' };
    return { ...b, draft: true, date: 'nhap-' + b.slug, ep: b.order, formatVi: b.video ? 'Video bài giảng' : b.format,
      podcast: { show: 'acad-' + b.series, name: `${idx.name} · ${s.name}`, hosts: [{ id: 'A', name: A0.name, role: A0.role }], color: s.color, turns: b.turns, words: b.words } };
  }
  const heard = () => D.store.get('mmh_dy_lis', {}) || {};
  const RES = () => D.store.get('mmh_acad_res', {}) || {};
  const resOf = k => RES()[k] || null;
  const badge = r => (!r ? '' : r.pass ? `<span class="ac-st ok">Đạt ${r.best}/${r.n}</span>` : `<span class="ac-st no">Chưa đạt ${r.best}/${r.n}</span>`);
  const page = () => `<div class="ls ac" id="ac-root" style="--show:#1F4D5C"><div class="skel" style="height:220px;border-radius:14px"></div><div class="skel" style="width:70%"></div></div>`;

  /* ── tổng quan nhánh tiếng Việt ── */
  function hub(idx) {
    const ser = Object.values(idx.series), R = RES();
    const card = s => {
      const eps = idx.eps.filter(e => e.series === s.id), ok = eps.filter(e => R['ep:' + e.date]?.pass).length;
      const total = (s.syllabus || []).reduce((a, m) => a + m.eps.length, 0);
      return `<a class="ac-ser" href="#/acad/s/${s.id}" style="--show:${s.color}">
        <div class="cv">${D.cover({ name: s.name, color: s.color })}</div>
        <div><span class="ac-k">${esc(s.dayVi)} hằng tuần</span><b>${esc(s.name)}</b><p>${esc(s.desc)}</p>
        <span class="ac-hosts">${s.hosts.map(x => `${esc(x.name)} <i>${esc(x.role)}</i>`).join(' · ')}</span>
        <span class="ac-bar"><i style="width:${total ? Math.round(ok / total * 100) : 0}%"></i></span>
        <span class="ac-cnt">${eps.length ? `Đã đạt ${ok}/${eps.length} bài đã phát · lộ trình ${total} bài` : `Tập đầu sắp ra · lộ trình ${total} bài`}</span></div></a>`;
    };
    return `<section class="ac-top"><span class="ac-k">Nhánh tiếng Việt · chuyên môn</span><h1>${esc(idx.name)}</h1>
        <p>Kiến thức chuyên môn nhãn khoa, nha khoa và sản phẩm MANI — giải thích dễ hiểu, theo tài liệu Bộ Y tế và tài liệu hãng. Nghe xong làm bài kiểm tra: đạt từ 80% là qua.</p>
        <p class="ac-note"><b>Nhãn khoa</b> thứ Tư · <b>Sản phẩm MANI</b> thứ Sáu · <b>Nha khoa</b> Chủ nhật · mỗi tập 8–15 phút · <a href="#/acad/test">Bài kiểm tra chặng</a></p></section>
      ${(idx.drafts || []).length && document.documentElement.classList.contains('is-admin') ? `<div class="ls-box ac-drafts"><h3>Bản nháp chờ duyệt<small>chỉ Admin thấy</small></h3><div class="eps">${idx.drafts.map(b => `<a class="ep" href="#/acad/nhap/${esc(b.slug)}"><div><b>${esc(b.title)}</b><span>${esc(idx.series[b.series]?.short || b.series)} · bài ${b.order}${b.video ? ' · video' : ''}</span></div><em>Xem trước ›</em></a>`).join('')}</div></div>` : ''}
      <div class="ac-sers">${ser.map(card).join('')}</div>
      ${idx.eps.length ? `<div class="ls-box"><h3>Tập mới<small>${idx.eps.length} tập</small></h3><div class="eps">${idx.eps.slice(0, 8).map(e => epRow(e, idx)).join('')}</div></div>` : ''}`;
  }
  const epRow = (e, idx, cur) => { const s = idx.series[e.series], h = heard();
    return `<a class="ep${e.date === cur ? ' on' : ''}" href="${epHref(e)}"><div class="cv">${D.cover({ name: s.name, color: s.color }, e.date)}</div><div><b>${esc(e.title)}</b><span>${esc(s.short)} · ${e.video ? 'Video' : 'Tập'} ${e.ep} · ${esc(e.formatVi || '')} · ${dateVi(e.date)}${h['a-' + e.date] ? ' · đã nghe' : ''}</span></div><em>${badge(resOf('ep:' + e.date)) || (e.dur ? mins(e.dur) + ' ph' : '')}</em></a>`; };

  /* ── trang một series: lộ trình theo chặng ── */
  function seriesPage(idx, sid) {
    const s = idx.series[sid], eps = idx.eps.filter(e => e.series === sid), R = RES();
    const syl = s.syllabus || [];
    return `<section class="ac-top" style="--show:${s.color}"><span class="ac-k">${esc(s.dayVi)} hằng tuần · ${s.hosts.map(x => esc(x.name)).join(' & ')}</span><h1>${esc(s.name)}</h1><p>${esc(s.desc)}</p></section>
      ${syl.map(m => {
        const rel = m.eps.map(t => eps.find(x => x.slug === t.slug)).filter(Boolean), mr = R['mod:' + sid + ':' + m.id];
        return `<div class="ls-box ac-road" style="--show:${s.color}"><div class="ac-mh"><b>${esc(m.name)}</b><span>${esc(m.why || '')}</span></div>
          <ol>${m.eps.map(t => { const e = eps.find(x => x.slug === t.slug), r = e && R['ep:' + e.date];
            return `<li class="${e ? 'on' : ''}">${e ? `<a href="${epHref(e)}">${esc(t.t)}</a>` : `<span>${esc(t.t)}</span>`}<em>${esc(t.f || '')}${e ? ' · ' + dateVi(e.date) : ' · sắp ra'}</em>${badge(r)}</li>`; }).join('')}</ol>
          <div class="ac-modt">${rel.length ? `<a class="ac-btn" href="#/acad/test/${sid}/${m.id}">Kiểm tra chặng (${rel.length} bài đã phát)</a>${badge(mr)}` : '<span class="ac-mut">Kiểm tra chặng mở khi có bài đầu tiên.</span>'}</div></div>`;
      }).join('')}`;
  }

  /* ── trang Kiểm tra: mọi chặng có bài đã phát ── */
  function testsPage(idx) {
    const R = RES();
    const rows = Object.values(idx.series).map(s => {
      const eps = idx.eps.filter(e => e.series === s.id);
      const mods = (s.syllabus || []).map(m => ({ m, n: m.eps.filter(t => eps.some(x => x.slug === t.slug)).length })).filter(x => x.n);
      if (!mods.length && !eps.length) return '';
      return `<div class="ls-box ac-road" style="--show:${s.color}"><div class="ac-mh"><b>${esc(s.name)}</b><span>Bài kiểm tra từng tập + bài kiểm tra chặng</span></div>
        ${mods.map(({ m, n }) => `<div class="ac-modt"><a class="ac-btn" href="#/acad/test/${s.id}/${m.id}">${esc(m.name)} · ${n} bài</a>${badge(R['mod:' + s.id + ':' + m.id])}</div>`).join('')}
        <ol>${eps.slice().reverse().map(e => `<li class="on"><a href="${epHref(e)}/q">${esc(e.title)}</a><em>Tập ${e.ep} · ${e.quiz} câu</em>${badge(R['ep:' + e.date]) || '<span class="ac-st">Chưa làm</span>'}</li>`).join('')}</ol></div>`;
    }).join('');
    const all = Object.values(R), ok = all.filter(r => r.pass).length;
    return `<section class="ac-top"><span class="ac-k">Nhánh tiếng Việt</span><h1>Bài kiểm tra chuyên môn</h1>
      <p>Mỗi tập có 1 bài kiểm tra, cuối mỗi chặng có bài kiểm tra chặng gom câu hỏi của các tập đã phát. Đạt từ 80% là qua; làm lại bao nhiêu lần cũng được, máy giữ điểm cao nhất.</p>
      ${all.length ? `<p class="ac-note">Bạn đã đạt <b>${ok}</b> / ${all.length} bài đã làm.</p>` : ''}</section>${rows || '<div class="empty">Chưa có bài nào được phát.</div>'}`;
  }

  /* ── bài kiểm tra (dùng chung cho tập và chặng) ── */
  function testBox(host, o) {   // o: {key, title, qs:[{q,opts,a,why,turn?,ed?}], show, date, seek(i)}
    let ans = {}, sub = false;
    const paint = () => {
      const n = o.qs.length, got = o.qs.filter((x, i) => ans[i] === x.a).length, done = Object.keys(ans).length, r = resOf(o.key);
      host.innerHTML = `<h3>${esc(o.title)}<small>${n} câu · đạt từ ${need(n)}/${n}${r ? ' · ' : ''}${badge(r)}</small></h3>
        ${sub ? `<div class="ac-score ${got >= need(n) ? 'ok' : 'no'}"><b>${got}/${n} câu đúng</b><span>${got >= need(n) ? 'Đạt — bạn đã nắm bài.' : `Chưa đạt — cần ${need(n)} câu. Xem lại phần giải thích rồi làm lại.`}</span></div>` : ''}
        ${o.qs.map((x, i) => { const a = ans[i];
          return `<div class="ac-q${sub ? ' done' : ''}" data-q="${i}"><p><b>${i + 1}.</b> ${esc(x.q)}${x.from ? `<em>${esc(x.from)}</em>` : ''}</p><div class="ac-opts">${x.opts.map((op, j) => {
            const cls = sub ? (j === x.a ? ' ok' : j === a ? ' no' : '') : (j === a ? ' sel' : '');
            return `<button type="button" data-o="${j}" class="${cls}"${sub ? ' disabled' : ''}>${'ABCD'[j]}. ${esc(op)}</button>`; }).join('')}</div>
            ${sub ? `<p class="ac-why">${a === x.a ? 'Đúng.' : 'Chưa đúng.'} ${esc(x.why)}${x.turn != null && o.seek ? ` <a href="#" data-seek="${i}">Nghe lại đoạn này</a>` : ''}</p>` : ''}</div>`; }).join('')}
        <div class="ac-tf">${sub ? `<button type="button" class="ac-btn" data-redo="1">Làm lại</button>` : `<button type="button" class="ac-btn" data-sub="1"${done < n ? ' disabled' : ''}>Nộp bài (${done}/${n})</button>`}</div>`;
    };
    host.onclick = e => {
      const sk = e.target.closest('[data-seek]');
      if (sk) { e.preventDefault(); o.seek(+sk.dataset.seek); return; }
      if (e.target.closest('[data-redo]')) { ans = {}; sub = false; if (o.reshuffle) o.qs = o.reshuffle(); paint(); host.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (e.target.closest('[data-sub]')) {
        const n = o.qs.length; if (Object.keys(ans).length < n) return;
        const got = o.qs.filter((x, i) => ans[i] === x.a).length, R = RES(), p = R[o.key] || { best: 0, n, tries: 0 };
        R[o.key] = { best: Math.max(p.best || 0, got), last: got, n, tries: (p.tries || 0) + 1, pass: !!p.pass || got >= need(n), at: Date.now() };
        D.store.set('mmh_acad_res', R); sub = true; paint();
        if (window.RANK && RANK.event) RANK.event('quiz', { date: o.date, show: o.show, right: got, n }, { key: o.key + '|' + R[o.key].tries });
        D.toast(got >= need(n) ? `Đạt: ${got}/${n} câu đúng` : `Chưa đạt: ${got}/${n} — cần ${need(n)} câu`);
        host.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
      }
      const b = e.target.closest('[data-o]'), q = e.target.closest('[data-q]'); if (!b || !q || sub) return;
      ans[q.dataset.q] = +b.dataset.o; paint();
    };
    paint();
  }

  /* ── một tập ── */
  function epPage(ed, idx) {
    const p = ed.podcast, a = p.audio, s = idx.series[ed.series], turns = (p.turns || []).filter(t => t.text), hosts = Object.fromEntries(p.hosts.map(h => [h.id, h]));
    const d = day(ed.date), same = idx.eps.filter(e => e.series === ed.series);
    const vid = !!(ed.video && window.VID);
    return `${vid ? '<div id="vs-host"></div>' : ''}<section class="ls-hero${vid ? ' ac-vhero' : ''}"><div class="cv">${D.cover({ name: s.name, color: s.color }, d, true)}</div><div>
        <div class="ls-k">${esc(s.name)} · ${vid ? 'Video bài giảng' : 'Tập'} ${esc(String(ed.ep))} · ${esc(ed.module.name)}</div>
        <h1 class="ls-t ac-t">${esc(ed.title)}</h1>
        <p class="ls-d">${esc(ed.intro)}</p>
        <div class="ls-meta"><span>${p.hosts.map(x => `${esc(x.name)} (${esc(x.role.toLowerCase())})`).join(' · ')}</span>${a ? `<span>${mins(a.dur)} phút</span>` : ''}<span>${esc(ed.formatVi)}</span><span>${dateVi(d)}</span></div>
      </div></section>
      <div class="ls-ctl">
        <button class="bigplay" id="ls-play" type="button" aria-label="Phát">${D.ICON.play}</button>
        <button class="ibtn" id="ls-back" type="button" aria-label="Lùi 15 giây">${$('#mini-back').innerHTML}</button>
        <button class="ibtn" id="ls-fwd" type="button" aria-label="Tới 15 giây">${$('#mini-fwd').innerHTML}</button>
        <button class="spd" id="ls-spd" type="button" title="Tốc độ đọc">${(D.store.get('mmh_daily_rate', 1)).toFixed(2).replace(/0$/, '')}×</button>
        <a class="dl ac-go" href="#ac-quiz">Làm bài kiểm tra</a>
        ${a ? `<a class="dl" href="${esc(a.file + '?v=' + (a.bytes || ''))}" download>Tải MP3</a>` : ed.draft ? `<span class="dl">Bản nháp — chưa có giọng đọc</span>` : `<span class="dl">Giọng đọc đang được tạo — mở lại sau ít phút</span>`}
      </div>
      ${vid ? '' : '<div class="nowsub" id="nowsub" aria-live="off"><span class="en"></span><span class="vi"></span></div>'}
      <div class="seek"><span id="ls-cur">0:00</span><div class="tr" id="ls-tr"><i id="ls-prog" style="width:0"></i></div><span id="ls-dur">${a ? D.mmss(a.dur) : '--:--'}</span></div>
      <div class="ac-cards">
        <div class="ac-card"><span class="ac-lb">Mục tiêu bài học</span><ul>${ed.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
        <div class="ac-card ac-key"><span class="ac-lb">3 điều cần nhớ</span><ol>${ed.key.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>
      </div>
      <div class="ls-grid">
        <div>
          <div class="ls-box ac-quiz" id="ac-quiz"></div>
          <details class="ls-box ac-txd"><summary>Lời giảng<small>chạm một câu để nghe lại từ đó</small></summary>
            <div class="tx ac-tx" id="tx">${turns.map(t => `<p data-t="${t.t ?? ''}" class="sp-${t.sp}"><b>${esc(hosts[t.sp]?.name || t.sp)}</b><span class="vt">${esc(t.text)}</span></p>`).join('')}</div></details>
        </div>
        <div>
          <div class="ls-box ac-terms"><h3>Thuật ngữ chuẩn<small>${ed.terms.length} thuật ngữ</small></h3>
            <dl>${ed.terms.map(t => `<dt>${esc(t.vi)}<i>${esc(t.en)}</i></dt>${t.note ? `<dd>${esc(t.note)}</dd>` : ''}`).join('')}</dl></div>
          <div class="ls-box ac-src"><h3>Nguồn tham khảo</h3><ul>${ed.sources.map(x => `<li><span>${esc(KIND[x.kind] || x.kind)}</span>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t)}</li>`).join('')}</ul>
            ${ed.fictional ? '<p class="ac-fic">Ca bệnh trong tập là tình huống giả định để minh hoạ, không phải người bệnh thật.</p>' : ''}
            <p class="ac-fic">Nội dung phục vụ đào tạo nội bộ; chẩn đoán và điều trị cụ thể do bác sĩ quyết định.</p></div>
          ${ed.next ? `<div class="ls-box ac-next"><h3>Tập sau</h3><p>${esc(ed.next)}</p></div>` : ''}
          <div class="ls-box"><h3>${esc(s.name)}<small>${same.length} tập · <a href="#/acad/s/${s.id}">lộ trình</a></small></h3><div class="eps">${same.map(e => epRow(e, idx, d)).join('')}</div></div>
        </div>
      </div>`;
  }

  /* ── bài kiểm tra chặng: gom câu hỏi các tập đã phát của chặng, xáo, tối đa 15 câu ── */
  async function modTest(idx, sid, mid) {
    const s = idx.series[sid], m = (s?.syllabus || []).find(x => x.id === mid); if (!m) return null;
    const eps = idx.eps.filter(e => e.series === sid && m.eps.some(t => t.slug === e.slug));
    if (!eps.length) return null;
    const eds = await Promise.all(eps.map(e => loadEp(e.date).catch(() => null)));
    const pool = eds.filter(Boolean).flatMap(ed => ed.quiz.map(q => ({ ...q, turn: null, from: `Tập ${ed.ep}: ${ed.title}` })));
    const pick = () => pool.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, MOD_MAX).map(x => x[1]);
    return { s, m, eps, pick };
  }

  async function render() {
    const root = $('#ac-root'); if (!root) return;
    let idx;
    try { idx = await loadIdx(); } catch { root.innerHTML = `<div class="empty">Chưa tải được nhánh tiếng Việt. Thử lại sau ít phút.</div>`; return; }
    if (!$('#ac-root')) return;
    const [x, y, z] = parts(), foot = t => { $('#foot').innerHTML = `<span><b>Giảng đường MMH</b> · nhánh tiếng Việt của MMH Daily Podcast</span><span>${t}</span>`; };
    D.S.cur = null; root.style.setProperty('--show', '#1F4D5C');
    if (x === 's' && idx.series[y]) { root.innerHTML = seriesPage(idx, y); root.style.setProperty('--show', idx.series[y].color); foot('Lộ trình · đạt từ 80% mỗi bài'); return; }
    if (x === 'test' && y) {
      const t = await modTest(idx, y, z); if (!$('#ac-root')) return;
      if (!t) { root.innerHTML = `<div class="empty">Chặng này chưa có bài nào được phát. <a href="#/acad/test">Về trang Kiểm tra</a></div>`; return; }
      root.style.setProperty('--show', t.s.color);
      root.innerHTML = `<section class="ac-top"><span class="ac-k">${esc(t.s.name)} · kiểm tra chặng</span><h1>${esc(t.m.name)}</h1><p>Câu hỏi gom từ ${t.eps.length} bài đã phát trong chặng, xáo ngẫu nhiên mỗi lần làm. Đạt từ 80% là qua chặng.</p></section><div class="ls-box ac-quiz" id="ac-quiz"></div>`;
      const qs = t.pick();
      testBox($('#ac-quiz'), { key: `mod:${y}:${z}`, title: 'Bài kiểm tra chặng', qs, reshuffle: t.pick, show: 'acad-' + y, date: t.eps[0].date });
      foot('Kiểm tra chặng'); return;
    }
    if (x === 'test') { root.innerHTML = testsPage(idx); foot('Bài kiểm tra chuyên môn'); return; }
    if (x === 'nhap' && y) {
      let ed; try { ed = await loadDraft(y, idx); } catch { root.innerHTML = `<div class="empty">Không tìm thấy bản nháp này (có thể đã được đăng).</div>`; return; }
      if (!$('#ac-root')) return;
      D.S.cur = null; root.style.setProperty('--show', ed.podcast.color || '#1F4D5C');
      root.innerHTML = `<p class="ac-draftbar"><b>Bản nháp chờ duyệt</b> — chưa đăng cho mọi người. Hình và chữ chạy theo thời gian ước tính; giọng đọc được tạo khi bài được duyệt.</p>` + epPage(ed, idx);
      $('#ls-play').onclick = () => window.VID && VID.toggle();
      $('.ac-go').onclick = e => { e.preventDefault(); $('#ac-quiz').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      if (ed.video && window.VID) VID.mount(ed, $('#vs-host'));
      testBox($('#ac-quiz'), { key: 'draft:' + y, title: 'Bài kiểm tra chuyên môn', qs: ed.quiz, show: ed.podcast.show, date: ed.date });
      foot('Bản nháp · xem trước'); return;
    }
    const date = /^\d{4}-\d\d-\d\d$/.test(y || '') ? y : /^\d{4}-\d\d-\d\d$/.test(x || '') ? x : null;
    if (!date || !idx.eps.some(e => e.date === date)) { root.innerHTML = hub(idx); foot('Nguồn: văn bản Bộ Y tế, hướng dẫn chuyên ngành, giáo trình, tài liệu MANI'); return; }
    let ed;
    try { ed = await loadEp(date); } catch { root.innerHTML = `<div class="empty">Không tải được tập này.</div>`; return; }
    if (!$('#ac-root')) return;
    D.S.cur = ed;
    root.style.setProperty('--show', ed.podcast.color);
    root.innerHTML = epPage(ed, idx);
    $('#ls-play').onclick = () => { if (!D.setEp(ed)) return; D.audio.paused ? D.audio.play() : D.audio.pause(); };
    $('.ac-go').onclick = e => { e.preventDefault(); $('#ac-quiz').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    D.wireListen(ed);
    if (ed.video && window.VID) VID.mount(ed, $('#vs-host'));
    testBox($('#ac-quiz'), { key: 'ep:' + date, title: 'Bài kiểm tra chuyên môn', qs: ed.quiz, show: ed.podcast.show, date,
      seek: i => { const t = ed.podcast.turns[ed.quiz[i].turn]?.t; if (t != null && D.setEp(ed)) { D.audio.currentTime = t; D.audio.play(); } } });
    D.syncUi();
    if (z === 'q') setTimeout(() => $('#ac-quiz')?.scrollIntoView({ block: 'start' }), 60);   // từ trang Kiểm tra ⇒ mở thẳng bài kiểm tra
    foot(`Giọng đọc: ${ed.podcast.voice?.engine === 'eleven' ? 'ElevenLabs' : 'Microsoft neural'}`);
  }

  /* Trang Nghe (#/listen) của nhánh tiếng Anh: dải nhỏ báo có tập tiếng Việt mới (≤ 7 ngày) */
  async function promo() {
    let idx; try { idx = await loadIdx(); } catch { return; }
    const e = idx.eps?.[0]; if (!e) return;
    const age = (Date.now() + 7 * 36e5 - Date.parse(e.date + 'T00:00:00Z')) / 864e5; if (age > 7) return;
    const hero = document.querySelector('.ls > .ls-hero'); if (!hero || document.querySelector('.ac-promo')) return;
    const s = idx.series[e.series], seen = heard()['a-' + e.date];
    hero.insertAdjacentHTML('beforebegin', `<a class="ac-promo" href="${epHref(e)}" style="--show:${s.color}"><span class="ac-promo-k">Tiếng Việt · ${esc(s.short)} · ${seen ? 'đã nghe' : 'tập mới'}</span><b>${esc(e.title)}</b><em>${e.dur ? mins(e.dur) + ' phút' : ''} ›</em></a>`);
  }

  window.ACAD = { page, after(r) { if (r === 'acad') render(); else if (r === 'listen') promo(); }, loadIdx, loadEp };
})();
