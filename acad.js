/* MMH Daily Podcast — GIẢNG ĐƯỜNG MMH (02/12/2026, người dùng yêu cầu): podcast học thuật TIẾNG VIỆT, 2 series riêng —
   Nhãn khoa chuyên sâu (thứ Tư) · Nha khoa chuyên sâu (Chủ nhật). Giảng theo chuỗi: giải phẫu → bệnh học → chẩn đoán → thủ thuật → kỹ thuật mới,
   nguồn Bộ Y tế + hướng dẫn chuyên ngành + nghiên cứu; mỗi tập một cách trình bày (ACADEMY.md).
   #/acad = trang chung (2 series, lộ trình) · #/acad/<ngày> = một tập. Dữ liệu: data/acad/index.json + data/acad/eps/<ngày>.json
   (ed.date trong app = 'a-<ngày>' để tách khỏi số báo cùng ngày). Dùng lại trình phát của app (app.js ▸ setEp / wireListen). */
(function () {
  const D = window.DAILY; if (!D) return;
  const esc = D.esc, $ = s => document.querySelector(s);
  const A = { idx: null, at: 0, eds: {} };
  const day = d => String(d).replace(/^a-/, '');
  const mins = s => (s ? Math.max(1, Math.round(s / 60)) : 0);
  const KIND = { byt: 'Văn bản Bộ Y tế', guide: 'Hướng dẫn chuyên ngành', book: 'Giáo trình', study: 'Nghiên cứu', mmh: 'Tài liệu MMH / nhà sản xuất' };
  const dateVi = d => { const x = new Date(day(d) + 'T00:00:00Z'); return `${x.getUTCDate()}/${x.getUTCMonth() + 1}/${x.getUTCFullYear()}`; };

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
  const heard = () => D.store.get('mmh_dy_lis', {}) || {};
  const page = () => `<div class="ls ac" id="ac-root" style="--show:#1F4D5C"><div class="skel" style="height:220px;border-radius:14px"></div><div class="skel" style="width:70%"></div></div>`;

  /* ── trang chung: 2 series + lộ trình ── */
  function hub(idx) {
    const h = heard();
    const ser = Object.values(idx.series);
    const card = s => {
      const eps = idx.eps.filter(e => e.series === s.id);
      return `<a class="ac-ser" href="${eps[0] ? '#/acad/' + eps[0].date : '#/acad'}" style="--show:${s.color}">
        <div class="cv">${D.cover({ name: s.name, color: s.color })}</div>
        <div><span class="ac-k">${esc(s.dayVi)} hằng tuần</span><b>${esc(s.name)}</b><p>${esc(s.desc)}</p>
        <span class="ac-hosts">${s.hosts.map(x => `${esc(x.name)} <i>${esc(x.role)}</i>`).join(' · ')}</span>
        <span class="ac-cnt">${eps.length ? `${eps.length} tập đã phát` : 'Tập đầu sắp ra'}</span></div></a>`;
    };
    const road = s => {
      const eps = idx.eps.filter(e => e.series === s.id), syl = s.syllabus || [];
      if (!syl.length) return '';
      return `<div class="ls-box ac-road" style="--show:${s.color}"><h3>Lộ trình · ${esc(s.short)}<small>${eps.length}/${syl.reduce((a, m) => a + m.eps.length, 0)} tập</small></h3>
        ${syl.map(m => `<div class="ac-mod"><div class="ac-mh"><b>${esc(m.name)}</b><span>${esc(m.why || '')}</span></div><ol>${m.eps.map(t => {
          const e = eps.find(x => x.slug === t.slug);
          return `<li class="${e ? 'on' : ''}">${e ? `<a href="#/acad/${e.date}">${esc(t.t)}</a>` : `<span>${esc(t.t)}</span>`}<em>${esc(t.f || '')}${e && h['a-' + e.date] ? ' · đã nghe' : ''}</em></li>`;
        }).join('')}</ol></div>`).join('')}</div>`;
    };
    return `<section class="ac-top"><span class="ac-k">MMH Daily Podcast · tiếng Việt</span><h1>${esc(idx.name)}</h1>
        <p>${esc(idx.desc)}</p><p class="ac-note">Mỗi tuần 2 tập: <b>Nhãn khoa</b> thứ Tư, <b>Nha khoa</b> Chủ nhật. Mỗi tập 8–15 phút, kèm thuật ngữ chuẩn, nguồn tham khảo và câu hỏi ôn tập.</p></section>
      <div class="ac-sers">${ser.map(card).join('')}</div>
      ${idx.eps.length ? `<div class="ls-box"><h3>Tập mới<small>${idx.eps.length} tập</small></h3><div class="eps">${idx.eps.slice(0, 8).map(e => epRow(e, idx)).join('')}</div></div>` : ''}
      <div class="ac-roads">${ser.map(road).join('')}</div>`;
  }
  const epRow = (e, idx, cur) => { const s = idx.series[e.series], h = heard();
    return `<a class="ep${e.date === cur ? ' on' : ''}" href="#/acad/${e.date}"><div class="cv">${D.cover({ name: s.name, color: s.color }, e.date)}</div><div><b>${esc(e.title)}</b><span>${esc(s.short)} · Tập ${e.ep} · ${esc(e.formatVi || '')} · ${dateVi(e.date)}${h['a-' + e.date] ? ' · đã nghe' : ''}</span></div><em>${e.dur ? mins(e.dur) + ' ph' : ''}</em></a>`; };

  /* ── một tập ── */
  function epPage(ed, idx) {
    const p = ed.podcast, a = p.audio, s = idx.series[ed.series], turns = (p.turns || []).filter(t => t.text), hosts = Object.fromEntries(p.hosts.map(h => [h.id, h]));
    const d = day(ed.date), q = D.store.get('mmh_acad_quiz:' + d, {});
    const same = idx.eps.filter(e => e.series === ed.series);
    return `<section class="ls-hero"><div class="cv">${D.cover({ name: s.name, color: s.color }, d, true)}</div><div>
        <div class="ls-k">${esc(s.name)} · Tập ${ed.ep} · ${esc(ed.module.name)}${ed.module.of ? ` (phần ${ed.module.part}/${ed.module.of})` : ''}</div>
        <h1 class="ls-t ac-t">${esc(ed.title)}</h1>
        <p class="ls-d">${esc(ed.intro)}</p>
        <div class="ls-meta"><span>${p.hosts.map(x => `${esc(x.name)} (${esc(x.role.toLowerCase())})`).join(' · ')}</span>${a ? `<span>${mins(a.dur)} phút</span>` : ''}<span>Cách trình bày: ${esc(ed.formatVi)}</span><span>${dateVi(d)}</span></div>
      </div></section>
      <div class="ls-ctl">
        <button class="bigplay" id="ls-play" type="button" aria-label="Phát">${D.ICON.play}</button>
        <button class="ibtn" id="ls-back" type="button" aria-label="Lùi 15 giây">${$('#mini-back').innerHTML}</button>
        <button class="ibtn" id="ls-fwd" type="button" aria-label="Tới 15 giây">${$('#mini-fwd').innerHTML}</button>
        <button class="spd" id="ls-spd" type="button" title="Tốc độ đọc">${(D.store.get('mmh_daily_rate', 1)).toFixed(2).replace(/0$/, '')}×</button>
        ${a ? `<a class="dl" href="${esc(a.file + '?v=' + (a.bytes || ''))}" download>Tải MP3</a>` : `<span class="dl">Giọng đọc đang được tạo — mở lại sau ít phút</span>`}
      </div>
      <div class="nowsub" id="nowsub" aria-live="off"><span class="en"></span><span class="vi"></span></div>
      <div class="seek"><span id="ls-cur">0:00</span><div class="tr" id="ls-tr"><i id="ls-prog" style="width:0"></i></div><span id="ls-dur">${a ? D.mmss(a.dur) : '--:--'}</span></div>
      <div class="ac-cards">
        <div class="ac-card"><span class="ac-lb">Mục tiêu bài học</span><ul>${ed.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
        <div class="ac-card ac-key"><span class="ac-lb">3 điều cần nhớ</span><ol>${ed.key.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>
      </div>
      <div class="ls-grid">
        <div>
          <div class="ls-box"><h3>Lời giảng<small>chạm một câu để nghe lại từ đó</small></h3>
            <div class="tx ac-tx" id="tx">${turns.map(t => `<p data-t="${t.t ?? ''}" class="sp-${t.sp}"><b>${esc(hosts[t.sp]?.name || t.sp)}</b><span class="vt">${esc(t.text)}</span></p>`).join('')}</div></div>
          ${quizHtml(ed, q)}
        </div>
        <div>
          <div class="ls-box ac-terms"><h3>Thuật ngữ chuẩn<small>${ed.terms.length} thuật ngữ</small></h3>
            <dl>${ed.terms.map(t => `<dt>${esc(t.vi)}<i>${esc(t.en)}</i></dt>${t.note ? `<dd>${esc(t.note)}</dd>` : ''}`).join('')}</dl></div>
          <div class="ls-box ac-src"><h3>Nguồn tham khảo</h3><ul>${ed.sources.map(x => `<li><span>${esc(KIND[x.kind] || x.kind)}</span>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t)}</li>`).join('')}</ul>
            ${ed.fictional ? '<p class="ac-fic">Ca bệnh trong tập là tình huống giả định để minh hoạ, không phải người bệnh thật.</p>' : ''}
            <p class="ac-fic">Nội dung phục vụ đào tạo nội bộ; chẩn đoán và điều trị cụ thể do bác sĩ quyết định theo người bệnh.</p></div>
          ${ed.next ? `<div class="ls-box ac-next"><h3>Tập sau</h3><p>${esc(ed.next)}</p></div>` : ''}
          <div class="ls-box"><h3>${esc(s.name)}<small>${same.length} tập · <a href="#/acad">lộ trình</a></small></h3><div class="eps">${same.map(e => epRow(e, idx, d)).join('')}</div></div>
        </div>
      </div>`;
  }

  function quizHtml(ed, q) {
    const n = ed.quiz.length, done = Object.keys(q).length, right = ed.quiz.filter((x, i) => q[i] === x.a).length;
    return `<div class="ls-box ac-quiz" id="ac-quiz"><h3>Câu hỏi ôn tập<small>${done ? `${right}/${n} đúng` : n + ' câu'}</small></h3>
      ${ed.quiz.map((x, i) => { const ans = q[i];
        return `<div class="ac-q${ans != null ? ' done' : ''}" data-q="${i}"><p><b>${i + 1}.</b> ${esc(x.q)}</p><div class="ac-opts">${x.opts.map((o, j) => {
          const cls = ans == null ? '' : j === x.a ? ' ok' : j === ans ? ' no' : '';
          return `<button type="button" data-o="${j}" class="${cls}"${ans != null ? ' disabled' : ''}>${'ABCD'[j]}. ${esc(o)}</button>`; }).join('')}</div>
          ${ans != null ? `<p class="ac-why">${ans === x.a ? 'Đúng.' : 'Chưa đúng.'} ${esc(x.why)} <a href="#" data-seek="${x.turn}">Nghe lại đoạn này</a></p>` : ''}</div>`; }).join('')}
      ${done ? `<button type="button" class="ac-redo" data-redo="1">Làm lại</button>` : ''}</div>`;
  }

  function wireQuiz(ed) {
    const d = day(ed.date), box = $('#ac-quiz'); if (!box) return;
    box.onclick = e => {
      const sk = e.target.closest('[data-seek]');
      if (sk) { e.preventDefault(); const t = ed.podcast.turns[+sk.dataset.seek]?.t; if (t != null && D.setEp(ed)) { D.audio.currentTime = t; D.audio.play(); } return; }
      if (e.target.closest('[data-redo]')) { D.store.set('mmh_acad_quiz:' + d, {}); box.outerHTML = quizHtml(ed, {}); wireQuiz(ed); return; }
      const b = e.target.closest('[data-o]'), qq = e.target.closest('[data-q]'); if (!b || !qq) return;
      const q = D.store.get('mmh_acad_quiz:' + d, {}); if (q[qq.dataset.q] != null) return;
      q[qq.dataset.q] = +b.dataset.o; D.store.set('mmh_acad_quiz:' + d, q);
      box.outerHTML = quizHtml(ed, q); wireQuiz(ed);
      const n = ed.quiz.length;
      if (Object.keys(q).length === n && window.RANK && RANK.event) {   // làm xong ⇒ tính XP như bài kiểm tra nghe (1 lần / tập)
        const right = ed.quiz.filter((x, i) => q[i] === x.a).length;
        RANK.event('quiz', { date: d, show: ed.podcast.show, right, n }, { key: ed.date + '|quiz' });
        D.toast(`Ôn tập xong: ${right}/${n} câu đúng`);
      }
    };
  }

  async function render(a) {
    const root = $('#ac-root'); if (!root) return;
    let idx;
    try { idx = await loadIdx(); } catch { root.innerHTML = `<div class="empty">Chưa tải được Giảng đường MMH. Thử lại sau ít phút.</div>`; return; }
    if (!$('#ac-root')) return;
    if (!a || !idx.eps.some(e => e.date === a)) { root.innerHTML = hub(idx); D.S.cur = null; $('#foot').innerHTML = `<span><b>Giảng đường MMH</b> · podcast học thuật tiếng Việt của MMH Daily Podcast</span><span>Nguồn: văn bản Bộ Y tế, hướng dẫn chuyên ngành, giáo trình, nghiên cứu đã công bố</span>`; return; }
    let ed;
    try { ed = await loadEp(a); } catch { root.innerHTML = `<div class="empty">Không tải được tập này.</div>`; return; }
    if (!$('#ac-root')) return;
    D.S.cur = ed;
    root.style.setProperty('--show', ed.podcast.color);
    root.innerHTML = epPage(ed, idx);
    $('#ls-play').onclick = () => { if (!D.setEp(ed)) return; D.audio.paused ? D.audio.play() : D.audio.pause(); };
    D.wireListen(ed);
    wireQuiz(ed);
    D.syncUi();
    $('#foot').innerHTML = `<span><b>Giảng đường MMH</b> · podcast học thuật tiếng Việt của MMH Daily Podcast</span><span>Giọng đọc: ${ed.podcast.voice?.engine === 'eleven' ? 'ElevenLabs' : 'Microsoft neural'}</span>`;
  }

  /* Trang Nghe (#/listen): dải nhỏ báo tập Giảng đường mới (≤ 7 ngày) */
  async function promo() {
    let idx; try { idx = await loadIdx(); } catch { return; }
    const e = idx.eps?.[0]; if (!e) return;
    const age = (Date.now() + 7 * 36e5 - Date.parse(e.date + 'T00:00:00Z')) / 864e5; if (age > 7) return;
    const hero = document.querySelector('.ls > .ls-hero'); if (!hero || document.querySelector('.ac-promo')) return;
    const s = idx.series[e.series], seen = heard()['a-' + e.date];
    hero.insertAdjacentHTML('beforebegin', `<a class="ac-promo" href="#/acad/${e.date}" style="--show:${s.color}"><span class="ac-promo-k">Giảng đường · ${esc(s.short)} · ${seen ? 'đã nghe' : 'tập mới'}</span><b>${esc(e.title)}</b><em>${e.dur ? mins(e.dur) + ' phút' : ''} ›</em></a>`);
  }

  window.ACAD = { page, after(r, a) { if (r === 'acad') render(a); else if (r === 'listen') promo(); }, loadIdx, loadEp };
})();
