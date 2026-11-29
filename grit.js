/* MMH Daily Podcast — IRON DISCIPLINE (Kỷ luật thép, 29/11/2026, người dùng yêu cầu): podcast self-help NGẮN (3–5 phút), giọng mạnh mẽ (Adam),
   mỗi tập = câu chuyện có thật về kỷ luật thép của một doanh nhân / người nổi tiếng + bài học + "việc của bạn hôm nay" + 2 câu nói theo.
   Mỗi tuần 1–2 tập vào ngày ngẫu nhiên (tools/grit.mjs). #/grit = tập mới nhất · #/grit/<ngày> = một tập.
   Dữ liệu: data/grit/index.json + data/grit/eps/<ngày>.json (ed.date trong app = 'g-<ngày>' để tách khỏi số báo cùng ngày).
   Dùng lại trình phát, phụ đề, bài học (study.js), XP của app (app.js ▸ wireListen / setEp). */
(function () {
  const D = window.DAILY; if (!D) return;
  const esc = D.esc, L = (vi, en) => D.L(vi, en), EN = () => D.S.lang === 'en', $ = s => document.querySelector(s);
  const G = { idx: null, at: 0, eds: {} };
  const tx = o => (o ? (EN() ? o.en : o.vi) || o.en || '' : '');
  const day = d => d.replace(/^g-/, '');

  async function loadIdx(force) {
    if (G.idx && !force && Date.now() - G.at < 5 * 60e3) return G.idx;
    const r = await fetch('data/grit/index.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-cache' });
    if (!r.ok) throw new Error('grit ' + r.status);
    G.idx = await r.json(); G.at = Date.now(); return G.idx;
  }
  async function loadEp(date) {
    if (G.eds[date]) return G.eds[date];
    const r = await fetch(`data/grit/eps/${date}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error('episode ' + r.status);
    const ed = await r.json();
    ed.date = 'g-' + ed.date;
    return (G.eds[date] = ed);
  }
  const heard = () => D.store.get('mmh_dy_lis', {}) || {};
  const mins = s => (s ? Math.max(1, Math.round(s / 60)) : 0);

  function page() {
    return `<div class="ls gr" id="gr-root" style="--show:#8A2B12"><div class="skel" style="height:220px;border-radius:14px"></div><div class="skel" style="width:70%"></div></div>`;
  }

  function epPage(ed, idx) {
    const p = ed.podcast, a = p.audio, turns = (p.turns || []).filter(t => t.text), hosts = Object.fromEntries(p.hosts.map(h => [h.id, h]));
    const h = heard(), d = day(ed.date);
    return `<section class="ls-hero"><div class="cv">${D.cover({ name: p.name, color: p.color }, d, true)}</div><div>
        <div class="ls-k">Iron Discipline · ${L('Tập', 'Episode')} ${ed.ep} · ${esc(D.dateL(d))}</div>
        <h1 class="ls-t gr-t">${esc(tx(ed.title))}</h1>
        <p class="gr-who"><b>${esc(ed.person)}</b>${ed.years ? ` · ${esc(ed.years)}` : ''} · ${esc(tx(ed.field))}</p>
        <p class="ls-d">${esc(tx(ed.intro))}</p>
        <div class="ls-meta"><span>${esc(p.hosts.map(x => x.name).join(''))} (${L('người kể', 'storyteller')})</span>${a ? `<span>${mins(a.dur)} ${L('phút', 'min')}</span>` : ''}<span>${L('Tiếng Anh · phụ đề Việt bên dưới', 'In English · Vietnamese subtitles below')}</span></div>
      </div></section>
      <div class="ls-ctl">
        <button class="bigplay" id="ls-play" type="button" data-inplay="1" aria-label="${L('Phát', 'Play')}">${D.ICON.play}</button>
        <button class="ibtn" id="ls-back" type="button" aria-label="${L('Lùi 15 giây', 'Back 15 seconds')}">${$('#mini-back').innerHTML}</button>
        <button class="ibtn" id="ls-fwd" type="button" aria-label="${L('Tới 15 giây', 'Forward 15 seconds')}">${$('#mini-fwd').innerHTML}</button>
        <button class="spd" id="ls-spd" type="button" title="${L('Tốc độ đọc', 'Speed')}">${(D.store.get('mmh_daily_rate', 1)).toFixed(2).replace(/0$/, '')}×</button>
        ${a ? `<a class="dl" href="${esc(a.file + '?v=' + (a.bytes || ''))}" download>${L('Tải MP3', 'Download MP3')}</a>` : `<span class="dl">${L('Giọng đọc đang được tạo — mở lại sau ít phút', 'Audio is being made — check back in a few minutes')}</span>`}
      </div>
      <div class="nowsub" id="nowsub" aria-live="off"><span class="en"></span><span class="vi"></span></div>
      <div class="seek"><span id="ls-cur">0:00</span><div class="tr" id="ls-tr"><i id="ls-prog" style="width:0"></i></div><span id="ls-dur">${a ? D.mmss(a.dur) : '--:--'}</span></div>
      <div class="gr-cards">
        <div class="gr-card"><span class="gr-lb">${L('Bài học', 'The lesson')}</span><p>${esc(tx(ed.lesson))}</p></div>
        <div class="gr-card gr-act"><span class="gr-lb">${L('Việc của bạn hôm nay', 'Your move today')}</span><p>${esc(tx(ed.action))}</p></div>
      </div>
      ${window.STUDY ? STUDY.html(ed) : ''}
      <div class="ls-grid">
        <div class="ls-box"><h3>${L('Lời kể', 'Transcript')}<small>${L('chạm câu: nghe lại + xem nghĩa · chạm từ: tra nhanh', 'tap a line: replay + meaning · tap a word: look it up')}</small></h3>
          <div class="tx-bar" id="tx-bar"><div class="subsel" id="subsel" role="group">${[['en', L('Tiếng Anh', 'English')], ['both', L('Anh + Việt', 'EN + VI')], ['vi', L('Tiếng Việt', 'Vietnamese')]].map(([k, l]) => `<button type="button" data-sub="${k}" class="${D.S.sub === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
          <div class="tx sub-${D.S.sub}" id="tx">${turns.map((t, i) => `<p data-i="${i}" data-t="${t.t ?? ''}"${t.rep ? ' class="gr-rep"' : ''}><b>${esc(hosts[t.sp]?.name || t.sp)}</b><span class="en">${window.TX ? TX.mark(t.text, ed) : esc(t.text)}</span>${t.vi ? `<span class="vi">${esc(t.vi)}</span>` : ''}</p>`).join('')}</div></div>
        <div>
          <div class="ls-box"><h3>${L('Các tập', 'Episodes')}<small>${idx.eps.length} ${L('câu chuyện', 'stories')}</small></h3><div class="eps">${idx.eps.map(e => `<a class="ep${e.date === d ? ' on' : ''}" href="#/grit/${e.date}"><div class="cv">${D.cover({ name: 'Iron Discipline', color: idx.series.color }, e.date)}</div><div><b>${esc(e.person)}</b><span>${L('Tập', 'Ep.')} ${e.ep} · ${esc(D.dateL(e.date))}${h['g-' + e.date] ? ' · ' + L('đã nghe', 'played') : ''}</span></div><em>${e.dur ? mins(e.dur) + L(' ph', ' min') : ''}</em></a>`).join('')}</div></div>
          ${ed.facts?.length ? `<details class="ls-box gr-facts"><summary>${L('Sự kiện có thật trong câu chuyện', 'The facts behind the story')}</summary><ul>${ed.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></details>` : ''}
          <div class="ls-box gr-about"><h3>Iron Discipline</h3><p>${L('Podcast ngắn 3–5 phút, giọng kể mạnh mẽ: câu chuyện có thật về kỷ luật thép của doanh nhân và vĩ nhân — họ làm gì mỗi ngày để thành công. Mỗi tuần 1–2 tập, ra vào ngày ngẫu nhiên.', 'Short 3–5 minute episodes in a strong voice: true stories of iron discipline from founders and great people — what they did every day to succeed. One or two episodes a week, on random days.')}</p></div>
        </div>
      </div>`;
  }

  async function render(a) {
    const root = $('#gr-root'); if (!root) return;
    let idx;
    try { idx = await loadIdx(); } catch { root.innerHTML = `<div class="empty">${L('Chưa tải được Iron Discipline. Thử lại sau ít phút.', 'Could not load Iron Discipline. Try again in a few minutes.')}</div>`; return; }
    if (!idx.eps?.length) { root.innerHTML = `<div class="empty">${L('Tập đầu tiên của Iron Discipline sắp ra. Mỗi tuần 1–2 tập vào ngày ngẫu nhiên.', 'The first Iron Discipline episode is coming soon. One or two episodes a week, on random days.')}</div>`; return; }
    const want = a && idx.eps.some(e => e.date === a) ? a : idx.eps[0].date;
    let ed;
    try { ed = await loadEp(want); } catch { root.innerHTML = `<div class="empty">${L('Không tải được tập này.', 'Could not load this episode.')}</div>`; return; }
    if (!$('#gr-root')) return;   // đã chuyển trang
    D.S.cur = ed;
    root.style.setProperty('--show', ed.podcast.color || '#8A2B12');
    root.innerHTML = epPage(ed, idx);
    $('#ls-play').onclick = () => { if (!D.setEp(ed)) return; D.audio.paused ? D.audio.play() : D.audio.pause(); };
    D.wireListen(ed);
    D.syncUi();
    $('#foot').innerHTML = `<span><b>Iron Discipline</b> · ${L('podcast self-help ngắn của MMH Daily Podcast', 'short self-help podcast by MMH Daily Podcast')}</span><span>${L('Giọng đọc', 'Voice')}: ${ed.podcast.voice?.engine === 'eleven' ? 'ElevenLabs' : 'Microsoft neural'}</span>`;
  }

  /* Trang Nghe (#/listen): dải nhỏ báo tập Iron Discipline mới (≤ 10 ngày) */
  async function promo() {
    let idx; try { idx = await loadIdx(); } catch { return; }
    const e = idx.eps?.[0]; if (!e) return;
    const age = (Date.now() + 7 * 36e5 - Date.parse(e.date + 'T00:00:00Z')) / 864e5; if (age > 10) return;
    const hero = document.querySelector('.ls > .ls-hero'); if (!hero || document.querySelector('.gr-promo')) return;
    const seen = (D.store.get('mmh_dy_lis', {}) || {})['g-' + e.date];
    hero.insertAdjacentHTML('beforebegin', `<a class="gr-promo" href="#/grit/${e.date}"><span class="gr-promo-k">Iron Discipline · ${seen ? L('đã nghe', 'played') : L('tập mới', 'new episode')}</span><b>${esc(e.person)}: ${esc(tx(e.title).replace(/^[^:]+:\s*/, ''))}</b><em>${e.dur ? mins(e.dur) + L(' phút', ' min') : ''} ›</em></a>`);
  }

  window.GRIT = {
    page,
    after(r, a) { if (r === 'grit') render(a); else if (r === 'listen') promo(); },
    loadIdx, loadEp,
  };
})();
