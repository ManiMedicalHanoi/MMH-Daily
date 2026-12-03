// MMH Daily Podcast — HỌC = LUYỆN TẬP THEO KỸ NĂNG (03/12/2026, người dùng: "phần học và phần nghe bị lặp lại; người dùng tự chọn nội dung học:
// từ vựng, ngữ pháp, nghe, nói, đọc, viết và câu hỏi về bài nghe").
// Trang #/learn: chọn kỹ năng (nhớ trên máy) · số câu · nguồn (số mới nhất / 7 ngày) ⇒ 1 lượt luyện trộn các kỹ năng đã chọn.
// Câu hỏi dựng từ dữ liệu có sẵn của từng số: ed.study (words · phrases · grammar · quiz), ed.vocab, lời thoại podcast (turns + giờ),
// ed.stories (tóm tắt tiếng Anh), ed.coach.lessons (câu Việt ⇄ Anh). Nghe = đúng đoạn trong file MP3 của số đó (không có ⇒ giọng đọc của máy).
// Lộ trình cũ (path.js) vẫn mở được ở #/learn/path. XP: RANK.event theo từng kỹ năng (máy chủ tự tính).
(function () {
  const D = window.DAILY, R = window.RANK; if (!D || !R) return;
  const esc = D.esc, store = D.store, L = (vi, en) => (D.S.lang === 'en' ? en : vi);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    vocab: svg('<path d="M4 5h11a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3z"/><path d="M8 9h6M8 13h4"/>'),
    grammar: svg('<path d="M4 7h7M4 12h11M4 17h6"/><path d="m15 15 2 2 4-4"/>'),
    listen: svg('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'),
    quiz: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 4"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>'),
    read: svg('<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11v17H5.5A2.5 2.5 0 0 1 3 17.5zM21 5.5A2.5 2.5 0 0 0 18.5 3H13v17h5.5a2.5 2.5 0 0 0 2.5-2.5z"/>'),
    write: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    speak: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    slow: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    ok: svg('<path d="m5 12.5 4.2 4.2L19 7"/>'),
  };
  // [khoá, VI, EN, mô tả VI, mô tả EN, loại XP gửi máy chủ]
  const SK = [
    ['vocab', 'Từ vựng', 'Vocabulary', 'Nghĩa của từ khoá trong podcast', 'Meaning of podcast keywords', 'vocab'],
    ['grammar', 'Ngữ pháp', 'Grammar', 'Xếp từ thành câu đúng cấu trúc', 'Put words in the right order', 'flash'],
    ['listen', 'Nghe', 'Listening', 'Nghe 1 câu: chọn câu đúng, điền từ', 'Hear a line: pick it, fill the gap', 'dictation'],
    ['quiz', 'Câu hỏi bài nghe', 'Listening questions', 'Câu hỏi hiểu nội dung podcast', 'Questions about the episode', 'quiz'],
    ['read', 'Đọc', 'Reading', 'Đọc tin tiếng Anh, chọn ý chính', 'Read English news, pick the gist', 'read'],
    ['write', 'Viết', 'Writing', 'Dịch câu tiếng Việt sang tiếng Anh', 'Translate Vietnamese into English', 'dictation'],
    ['speak', 'Nói', 'Speaking', 'Đọc to cụm câu, máy chấm phát âm', 'Say a line aloud, get scored', 'speak'],
  ];
  const SKM = Object.fromEntries(SK.map(s => [s[0], s]));
  const PREF = 'mmh_pr_pref', STAT = 'mmh_pr_stat';
  const pref = () => Object.assign({ sk: ['vocab', 'listen', 'quiz', 'grammar'], n: 10, src: 'new' }, store.get(PREF, {}));
  const setPref = p => store.set(PREF, p);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const short = s => { s = String(s || '').split(/\s*[;(]\s*/)[0]; return s.length > 70 ? s.slice(0, 68) + '…' : s; };
  const clean = s => String(s || '').replace(/\[\[|\]\]/g, '').replace(/\s+/g, ' ').trim();
  const words = s => norm(s).split(' ').filter(Boolean);
  function overlap(target, got) {   // tỉ lệ từ của câu mẫu có trong câu người học (thứ tự không bắt buộc)
    const t = words(target), g = words(got); if (!t.length) return 0;
    const bag = {}; g.forEach(w => { bag[w] = (bag[w] || 0) + 1; });
    let hit = 0; t.forEach(w => { if (bag[w]) { hit++; bag[w]--; } });
    return hit / t.length;
  }

  /* ── dữ liệu: các số có bài học ── */
  async function editions(src) {
    const all = (D.S.index?.editions || []).filter(e => e.study);
    const want = src === 'week' ? all.slice(0, 7) : all.slice(0, 2);   // "mới nhất" = 2 số gần nhất (đủ câu cho mọi kỹ năng)
    const got = await Promise.all(want.map(e => D.loadEd(e.date).catch(() => null)));
    return got.filter(Boolean);
  }
  const audioOf = ed => { const a = ed.podcast && ed.podcast.audio; return a && a.file ? a.file : ''; };

  /* ── dựng câu hỏi theo kỹ năng ── */
  const GEN = {
    vocab(eds) {
      const pool = [], seen = new Set();
      eds.forEach(ed => [...(ed.study?.words || []), ...(ed.vocab || [])].forEach(w => { const k = norm(w.en); if (w.en && w.vi && !seen.has(k)) { seen.add(k); pool.push({ ...w, ed }); } }));
      return pool.map(w => () => {
        const rev = Math.random() < 0.3, others = pick(pool.filter(x => x !== w), 3);
        const opts = shuffle([w, ...others]);
        return { sk: 'vocab', ed: w.ed, ask: rev ? L('Từ tiếng Anh nào có nghĩa:', 'Which English word means:') : L('Nghĩa của từ này là gì?', 'What does this word mean?'),
          big: rev ? short(w.vi) : w.en, say: rev ? '' : w.en, ex: w.ex,
          opts: opts.map(o => rev ? o.en : short(o.vi)), a: opts.indexOf(w), why: `${w.en} = ${short(w.vi)}${w.ex ? ' · ' + w.ex : ''}` };
      });
    },
    grammar(eds) {
      const pool = [];
      eds.forEach(ed => (ed.study?.grammar || []).forEach(g => { const n = String(g.ex || '').split(/\s+/).length; if (n >= 4 && n <= 15) pool.push({ ...g, ed }); }));
      eds.forEach(ed => (ed.study?.phrases || []).forEach(p => { const t = ed.podcast?.turns?.[p.turn]?.text || '', s = (t.match(/[^.!?]+[.!?]/g) || []).find(x => x.toLowerCase().includes(String(p.en).toLowerCase())); if (s && s.trim().split(/\s+/).length <= 14 && s.trim().split(/\s+/).length >= 4) pool.push({ p: '', vi: L('Nghĩa: ', 'Meaning: ') + p.vi + (p.use ? ' — ' + p.use : ''), ex: s.trim(), ed }); }));
      return pool.map(g => () => {
        const toks = g.ex.trim().split(/\s+/);
        return { sk: 'grammar', ed: g.ed, type: 'order', ask: L('Xếp các từ thành câu đúng', 'Put the words in order'), rule: g.p, ruleVi: g.vi, toks, chips: shuffle(toks.map((t, i) => ({ t, i }))), a: g.ex.trim(), say: g.ex.trim(), why: g.ex.trim() };
      });
    },
    listen(eds) {
      const pool = [];
      eds.forEach(ed => { const T = ed.podcast?.turns || []; T.forEach((t, i) => { const s = String(t.text || ''); const n = s.split(/\s+/).length; if (n >= 6 && n <= 22 && t.t != null) pool.push({ ed, i, s, vi: t.vi }); }); });
      return pool.map(x => () => {
        const nx = (x.ed.podcast.turns.slice(x.i + 1).find(t => t.t != null) || {}).t;
        const seg = { file: audioOf(x.ed), t0: x.ed.podcast.turns[x.i].t, t1: nx, text: x.s };
        if (Math.random() < 0.5) {
          const cand = x.s.split(/\s+/).map((w, k) => ({ w: w.replace(/[^A-Za-z'-]/g, ''), k })).filter(o => o.w.length >= 5 && !/^(about|their|there|which|would|could|should|these|those|where|while)$/i.test(o.w));
          if (cand.length) {
            const c = cand[Math.floor(Math.random() * cand.length)], ws = x.s.split(/\s+/);
            const shown = ws.map((w, k) => k === c.k ? w.replace(c.w, '_____') : w).join(' ');
            return { sk: 'listen', ed: x.ed, type: 'gap', ask: L('Nghe và điền từ còn thiếu', 'Listen and fill in the missing word'), seg, gapText: shown, a: c.w, why: x.s + (x.vi ? ' — ' + x.vi : '') };
          }
        }
        const others = pick(pool.filter(o => o !== x && Math.abs(o.s.length - x.s.length) < 60), 2);
        const opts = shuffle([x, ...others]);
        return { sk: 'listen', ed: x.ed, ask: L('Nghe và chọn câu bạn vừa nghe', 'Listen and pick the line you heard'), seg, opts: opts.map(o => o.s), a: opts.indexOf(x), why: x.vi || '' };
      });
    },
    quiz(eds) {
      const pool = [];
      eds.forEach(ed => (ed.study?.quiz || []).forEach(q => pool.push({ ...q, ed })));
      return pool.map(q => () => {
        const T = q.ed.podcast?.turns || [], i = q.turn != null ? q.turn : -1;
        const nx = i >= 0 ? (T.slice(i + 2).find(t => t.t != null) || {}).t : null;
        const seg = i >= 0 && T[i] ? { file: audioOf(q.ed), t0: T[i].t, t1: nx, text: [T[i]?.text, T[i + 1]?.text].filter(Boolean).join(' ') } : null;
        return { sk: 'quiz', ed: q.ed, ask: q.q, seg, opt: true, opts: q.opts, a: q.a, why: q.why || '' };
      });
    },
    read(eds) {
      const pool = [];
      eds.forEach(ed => Object.values(ed.stories || {}).forEach(s => { if (s.s_en && s.h_vi && s.s_en.length > 120) pool.push({ s, ed }); }));
      return pool.map(x => () => {
        const others = pick(pool.filter(o => o.ed === x.ed && o !== x), 3);
        if (others.length < 2) return null;
        const opts = shuffle([x, ...others]);
        return { sk: 'read', ed: x.ed, ask: L('Đọc đoạn tin và chọn tiêu đề đúng', 'Read the news and pick the right headline'), passage: x.s.s_en, opts: opts.map(o => o.s.h_vi), a: opts.indexOf(x), why: (x.s.s_vi || '') };
      });
    },
    write(eds) {
      const pool = [];
      eds.forEach(ed => Object.values(ed.coach?.lessons || {}).forEach(c => { if (c.vi && c.en) pool.push({ vi: c.vi, en: clean(c.en), ed }); }));
      eds.forEach(ed => (ed.study?.phrases || []).forEach(p => { if (p.vi && p.en) pool.push({ vi: p.vi, en: p.en, ed, hint: p.use }); }));
      return pool.map(x => () => ({ sk: 'write', ed: x.ed, type: 'type', ask: L('Viết câu này bằng tiếng Anh', 'Write this in English'), big: x.vi, hint: x.hint || '', a: x.en, say: x.en, why: x.en }));
    },
    speak(eds) {
      const pool = [];
      eds.forEach(ed => (ed.study?.phrases || []).forEach(p => p.en && pool.push({ en: p.en, vi: p.vi, ed })));
      eds.forEach(ed => (ed.study?.grammar || []).forEach(g => { const n = String(g.ex || '').split(/\s+/).length; if (n >= 4 && n <= 14) pool.push({ en: g.ex, vi: g.vi, ed }); }));
      return pool.map(x => () => ({ sk: 'speak', ed: x.ed, type: 'speak', ask: L('Đọc to câu này', 'Say this aloud'), big: x.en, sub: x.vi, say: x.en, a: x.en, why: x.en }));
    },
  };
  async function build(p) {
    const eds = await editions(p.src);
    if (!eds.length) throw new Error(L('Chưa có số podcast nào có bài học.', 'No episodes with lessons yet.'));
    const makers = {}; p.sk.forEach(k => { makers[k] = shuffle(GEN[k](eds)); });
    const out = []; let guard = 0;
    while (out.length < p.n && guard++ < p.n * 6) {
      const live = p.sk.filter(k => makers[k].length); if (!live.length) break;
      const k = live[out.length % live.length], m = makers[k].shift(), q = m && m();
      if (q) out.push(q);
    }
    if (!out.length) throw new Error(L('Các số gần đây chưa đủ dữ liệu cho kỹ năng đã chọn — thử chọn "7 ngày gần đây".', 'Not enough material for these skills — try "Last 7 days".'));
    return out;
  }

  /* ── âm thanh: 1 đoạn của MP3 (không đụng trình phát chính) ⇒ dự phòng giọng máy ── */
  const AU = new Audio(); let stopAt = null;
  AU.addEventListener('timeupdate', () => { if (stopAt != null && AU.currentTime >= stopAt) { AU.pause(); stopAt = null; } });
  function tts(text, rate = 0.92) {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate;
      const v = speechSynthesis.getVoices().filter(x => /^en[-_]US/i.test(x.lang)); const best = v.find(x => /natural|online|google|samantha|aria|jenny/i.test(x.name)) || v[0]; if (best) u.voice = best;
      speechSynthesis.speak(u); } catch { D.toast(L('Máy chưa đọc được tiếng Anh', 'This device cannot speak English')); }
  }
  async function playSeg(seg, slow) {
    if (!D.audio.paused) D.audio.pause();
    if (slow || !seg.file || seg.t0 == null) return tts(seg.text, slow ? 0.75 : 0.92);
    try {
      const src = new URL(seg.file, location.href).href;
      if (AU.src !== src) { AU.src = src; await new Promise((ok, no) => { AU.onloadedmetadata = ok; AU.onerror = no; setTimeout(no, 6000); }); }
      AU.currentTime = Math.max(0, seg.t0 - 0.05); stopAt = seg.t1 ? seg.t1 - 0.1 : seg.t0 + 12; await AU.play();
    } catch { tts(seg.text); }
  }
  const stopAll = () => { try { AU.pause(); speechSynthesis.cancel(); } catch { /* */ } stopRec(); };

  /* ── nhận diện giọng nói (Nói) ── */
  let rec = null;
  function stopRec() { try { rec && rec.abort(); } catch { /* */ } rec = null; }
  function listenMic(onText, onEnd) {
    stopRec(); rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.maxAlternatives = 3;
    let best = '';
    rec.onresult = e => { best = [...e.results].map(r => r[0].transcript).join(' '); onText(best); };
    rec.onerror = () => onEnd(best); rec.onend = () => onEnd(best);
    try { rec.start(); } catch { onEnd(''); }
  }

  /* ── trang Học ── */
  let ST = null;   // lượt đang làm
  function statLine(k) {
    const s = (store.get(STAT, {}) || {})[k]; if (!s || !s.n) return L('Chưa luyện', 'Not practised yet');
    return L(`Đúng ${Math.round(s.ok / s.n * 100)}% · ${s.n} câu`, `${Math.round(s.ok / s.n * 100)}% correct · ${s.n} items`);
  }
  function page() {
    if ((location.hash.split('/')[2] || '') === 'path' && R.pathPage) return R.pathPage();
    const p = pref(), me = R.meC(), w = (R.me() || {}).week || [], xp = w.length ? w[w.length - 1].xp : 0, goal = me ? me.goal || 50 : 50;
    const eds = (D.S.index?.editions || []).filter(e => e.study).slice(0, 7);
    const sel = p.sk.length;
    return `<div class="pr">
      <header class="pr-hd"><div><p class="pr-k">${L('Luyện tập', 'Practice')}</p><h1>${L('Hôm nay bạn muốn luyện gì?', 'What do you want to practise today?')}</h1>
        <p class="pr-sub">${L('Chọn kỹ năng — mỗi lượt trộn các kỹ năng đã chọn, lấy từ podcast và bản tin mới nhất.', 'Pick your skills — each round mixes them, using the latest podcast and news.')}</p></div>
        ${me ? `<a class="pr-me" href="#/me"><span class="pr-fl">${R.flame}${me.streak || 0}</span><span class="pr-ring" style="--p:${Math.min(100, Math.round(xp / goal * 100))}"><b>${xp}</b><i>/${goal} XP</i></span></a>`
          : `<button type="button" class="pr-login" data-rk="login">${L('Đăng nhập để lưu XP', 'Sign in to save XP')}</button>`}</header>
      <section class="pr-sk" role="group" aria-label="${L('Kỹ năng', 'Skills')}">${SK.map(([k, vi, en, dv, de]) => `<button type="button" class="pr-c${p.sk.includes(k) ? ' on' : ''}" data-pr="sk" data-k="${k}" aria-pressed="${p.sk.includes(k)}">
          <span class="pr-ic">${IC[k]}</span><span class="pr-t"><b>${esc(L(vi, en))}</b><small>${esc(L(dv, de))}</small><em>${esc(statLine(k))}</em></span><i class="pr-chk">${IC.ok}</i></button>`).join('')}</section>
      <div class="pr-bar">
        <div class="pr-opt"><span>${L('Số câu', 'Items')}</span><div class="pr-seg">${[5, 10, 15].map(n => `<button type="button" data-pr="n" data-k="${n}" class="${p.n === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div class="pr-opt pr-src"><span>${L('Nội dung', 'Content')}</span><div class="pr-seg">${[['new', L('Mới nhất', 'Latest')], ['week', L('7 ngày', '7 days')]].map(([k, t]) => `<button type="button" data-pr="src" data-k="${k}" class="${p.src === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>
        <button type="button" class="pr-go" data-pr="go"${sel ? '' : ' disabled'}>${sel ? L(`Bắt đầu · ${p.n} câu`, `Start · ${p.n} items`) : L('Chọn ít nhất 1 kỹ năng', 'Pick at least 1 skill')}</button>
      </div>
      <section class="pr-eps"><div class="pr-h2"><h2>${L('Học trọn 1 số podcast', 'Study a full episode')}</h2><span>${L('4 bước: từ khoá · nghe · kiểm tra · nói theo', '4 steps: keywords · listen · quiz · speak')}</span></div>
        <div class="pr-list">${eds.map(e => { const s = R.bestOf ? R.bestOf(e.date) : null; const pct = s && s.quizN ? Math.round(s.quiz / s.quizN * 100) : null;
          return `<button type="button" class="pr-ep" data-pr="ep" data-date="${e.date}" style="--c:${D.showColor ? D.showColor(e.show) : '#3949AB'}"><span class="pr-dot">${IC.play}</span><span class="pr-t"><b>${esc(D.showName ? D.showName(e.show) : e.show)}</b><small>${esc(D.dateL ? D.dateL(e.date) : e.date)}${e.title ? ' · ' + esc(String(e.title).replace(/^[^:]+:\s*/, '')) : ''}</small></span>${pct != null ? `<em class="${pct >= 80 ? 'ok' : ''}">${pct}%</em>` : '<em>›</em>'}</button>`; }).join('')}</div>
        <p class="pr-more"><a href="#/learn/path">${L('Lộ trình theo ngày (kiểu cũ) ›', 'Day-by-day path (classic) ›')}</a> · <a href="coach/#/words">${L('Sổ từ ›', 'Word book ›')}</a></p></section>
    </div>`;
  }
  function repaint() { const v = document.getElementById('view'); if (v && v.querySelector('.pr')) v.innerHTML = page(); }
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-pr]'); if (!t) return;
    const p = pref(), k = t.dataset.pr;
    if (k === 'sk') { const s = t.dataset.k; p.sk = p.sk.includes(s) ? p.sk.filter(x => x !== s) : [...p.sk, s]; setPref(p); return repaint(); }
    if (k === 'n') { p.n = +t.dataset.k; setPref(p); return repaint(); }
    if (k === 'src') { p.src = t.dataset.k; setPref(p); return repaint(); }
    if (k === 'ep') { try { const ed = await D.loadEd(t.dataset.date); if (window.STUDY && ed.study) STUDY.open(ed); } catch (er) { D.toast(er.message); } return; }
    if (k === 'go') {
      t.disabled = true; t.textContent = L('Đang chuẩn bị…', 'Preparing…');
      try { start(await build(p)); } catch (er) { D.toast(er.message); } finally { repaint(); }
    }
  });

  /* ── lượt luyện ── */
  function start(qs) { ST = { qs, i: 0, res: [], picked: null, built: [], checked: false, heard: '' }; open(); }
  function open() {
    let ov = document.getElementById('pq');
    if (!ov) { ov = document.createElement('div'); ov.id = 'pq'; ov.className = 'pq'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); ov.addEventListener('click', onClick); ov.addEventListener('keydown', onKey); }
    document.documentElement.classList.add('pq-on');
    paint();
  }
  function close() { stopAll(); document.getElementById('pq')?.remove(); document.documentElement.classList.remove('pq-on'); ST = null; repaint(); }
  function paint() {
    const ov = document.getElementById('pq'); if (!ov || !ST) return;
    if (ST.i >= ST.qs.length) return summary(ov);
    const q = ST.qs[ST.i], s = SKM[q.sk], pc = Math.round(ST.i / ST.qs.length * 100);
    let body = '';
    if (q.seg) body += `<div class="pq-aud"><button type="button" class="pq-play" data-q="play" aria-label="${L('Nghe', 'Play')}">${IC.play}</button><button type="button" class="pq-slow" data-q="slow">${IC.slow}<span>${L('Đọc chậm', 'Slow')}</span></button></div>`;
    if (q.passage) body += `<div class="pq-pass" lang="en">${esc(q.passage)}</div>`;
    if (q.big) body += `<div class="pq-big"${q.sk === 'vocab' && !/[ạ-ỹà-ỳ]/i.test(q.big) ? ' lang="en"' : ''}>${esc(q.big)}${q.say ? `<button type="button" class="pq-say" data-q="say" aria-label="${L('Nghe phát âm', 'Pronunciation')}">${IC.slow}</button>` : ''}</div>${q.sub ? `<p class="pq-subt">${esc(q.sub)}</p>` : ''}${q.hint ? `<p class="pq-subt">${esc(q.hint)}</p>` : ''}`;
    if (q.rule || q.ruleVi) body += `<div class="pq-rule">${q.rule ? `<b>${esc(q.rule)}</b>` : ''}<span>${esc(q.ruleVi || '')}</span></div>`;
    if (q.opts) body += `<div class="pq-opts">${q.opts.map((o, i) => `<button type="button" data-q="opt" data-i="${i}" class="${ST.picked === i ? 'sel' : ''}${ST.checked ? (i === q.a ? ' ok' : ST.picked === i ? ' no' : '') : ''}"${ST.checked ? ' disabled' : ''}><i>${i + 1}</i><span>${esc(o)}</span></button>`).join('')}</div>`;
    if (q.type === 'gap') body += `<p class="pq-gap" lang="en">${esc(q.gapText).replace('_____', `<input id="pq-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Từ còn thiếu', 'Missing word')}"${ST.checked ? ' disabled' : ''}>`)}</p>`;
    if (q.type === 'type') body += `<textarea id="pq-in" class="pq-ta" rows="3" placeholder="${L('Gõ câu tiếng Anh…', 'Type in English…')}" autocapitalize="sentences" spellcheck="false"${ST.checked ? ' disabled' : ''}></textarea>`;
    if (q.type === 'order') body += `<div class="pq-line" aria-label="${L('Câu của bạn', 'Your sentence')}">${ST.built.map((c, j) => `<button type="button" data-q="un" data-j="${j}"${ST.checked ? ' disabled' : ''}>${esc(c.t)}</button>`).join('') || `<span class="pq-ph">${L('Chạm từ bên dưới', 'Tap the words below')}</span>`}</div>
      <div class="pq-chips">${q.chips.map((c, j) => `<button type="button" data-q="chip" data-j="${j}"${ST.built.includes(c) || ST.checked ? ' disabled' : ''}>${esc(c.t)}</button>`).join('')}</div>`;
    if (q.type === 'speak') body += SR ? `<button type="button" class="pq-mic${rec ? ' rec' : ''}" data-q="mic"${ST.checked ? ' disabled' : ''}>${IC.speak}<span>${rec ? L('Đang nghe… chạm để dừng', 'Listening… tap to stop') : L('Chạm và đọc to', 'Tap and speak')}</span></button><p class="pq-heard" lang="en">${esc(ST.heard)}</p>`
      : `<p class="pq-subt">${L('Trình duyệt này chưa chấm được giọng nói — nghe mẫu, đọc theo rồi tự đánh giá.', 'This browser cannot score speech — listen, repeat, then rate yourself.')}</p><div class="pq-self"><button type="button" data-q="self" data-k="1">${L('Tôi đã đọc được', 'I said it')}</button><button type="button" data-q="self" data-k="0">${L('Chưa được', 'Not yet')}</button></div>`;
    const can = q.opts ? ST.picked != null : q.type === 'order' ? ST.built.length === q.toks.length : q.type === 'speak' ? !rec : true;
    const fb = ST.checked ? ST.res[ST.res.length - 1] : null;
    ov.innerHTML = `<div class="pq-top"><button type="button" class="pq-x" data-q="x" aria-label="${L('Thoát', 'Quit')}">${IC.x}</button><div class="pq-bar"><i style="width:${pc}%"></i></div><span class="pq-n">${ST.i + 1}/${ST.qs.length}</span></div>
      <div class="pq-body"><div class="pq-in"><p class="pq-kind">${IC[q.sk]}${esc(L(s[1], s[2]))}</p><h2 class="pq-q">${esc(q.ask)}</h2>${body}</div></div>
      <div class="pq-foot${fb ? (fb.ok ? ' ok' : ' no') : ''}"><div class="pq-fi">${fb ? `<div class="pq-fb"><b>${fb.ok ? L('Chính xác!', 'Correct!') : fb.part ? L('Gần đúng', 'Almost') : L('Chưa đúng', 'Not quite')}</b>${q.why ? `<span>${fb.ok ? '' : L('Đáp án: ', 'Answer: ')}${esc(q.type === 'gap' ? q.a + ' — ' + q.why : q.why)}</span>` : ''}</div>` : ''}
        <button type="button" class="pq-go" data-q="${fb ? 'next' : 'check'}"${fb || can ? '' : ' disabled'}>${fb ? (ST.i + 1 < ST.qs.length ? L('Tiếp tục', 'Continue') : L('Xem kết quả', 'See results')) : q.type === 'speak' && (!SR || !ST.heard) ? L('Bỏ qua câu này', 'Skip this one') : L('Kiểm tra', 'Check')}</button></div></div>`;
    const inp = ov.querySelector('#pq-in'); if (inp) { if (ST.val) inp.value = ST.val; inp.addEventListener('input', () => { ST.val = inp.value; }); if (!ST.checked) setTimeout(() => inp.focus({ preventScroll: true }), 60); }
    if (q.seg && !ST.autoplayed) { ST.autoplayed = true; setTimeout(() => playSeg(q.seg), 250); }
  }
  function check() {
    const q = ST.qs[ST.i]; let ok = false, part = false;
    if (q.opts) ok = ST.picked === q.a;
    else if (q.type === 'gap') ok = norm(ST.val) === norm(q.a);
    else if (q.type === 'order') ok = norm(ST.built.map(c => c.t).join(' ')) === norm(q.a);
    else if (q.type === 'type') { const o = overlap(q.a, ST.val || ''); ok = o >= 0.7; part = !ok && o >= 0.45; }
    else if (q.type === 'speak') { const o = overlap(q.a, ST.heard); ok = o >= 0.7; part = !ok && o >= 0.45; }
    ST.res.push({ sk: q.sk, ok, part, date: q.ed?.date });
    ST.checked = true;
    if (window.FUN) FUN.sound(ok ? 'ok' : 'no');
    paint();
  }
  function next() { stopAll(); Object.assign(ST, { i: ST.i + 1, picked: null, built: [], checked: false, heard: '', val: '', autoplayed: false }); paint(); document.querySelector('#pq .pq-body')?.scrollTo(0, 0); }
  function summary(ov) {
    const by = {}; ST.res.forEach(r => { const b = by[r.sk] = by[r.sk] || { n: 0, ok: 0, date: r.date }; b.n++; if (r.ok) b.ok++; });
    const st = store.get(STAT, {}) || {};
    Object.entries(by).forEach(([k, b]) => { const s = st[k] = st[k] || { n: 0, ok: 0 }; s.n += b.n; s.ok += b.ok; s.last = Date.now(); });
    store.set(STAT, st);
    const ok = ST.res.filter(r => r.ok).length, n = ST.res.length, pct = n ? Math.round(ok / n * 100) : 0;
    if (!ST.sent) {   // XP: mỗi kỹ năng 1 hoạt động
      ST.sent = true;
      Promise.all(Object.entries(by).map(([k, b]) => R.event(SKM[k][5], { date: b.date || '', show: 'practice', right: b.ok, n: b.n, pct: Math.round(b.ok / b.n * 100) }, { quiet: true }).catch(() => null)))
        .then(rs => { const xp = rs.reduce((a, d) => a + ((d && d.xp) || 0), 0); const el = document.getElementById('pq-xp'); if (el && xp) el.textContent = `+${xp} XP`; });
      if (window.FUN) { FUN.sound('done'); if (pct >= 80) FUN.confetti(ov); }
    }
    const me = R.meC();
    ov.innerHTML = `<div class="pq-top"><button type="button" class="pq-x" data-q="x" aria-label="${L('Đóng', 'Close')}">${IC.x}</button><div class="pq-bar"><i style="width:100%"></i></div><span class="pq-n">${n}/${n}</span></div>
      <div class="pq-body"><div class="pq-in pq-sum">${R.av ? R.av(me ? me.avatar : 'chip', 88, pct >= 80 ? 'cheer' : pct >= 50 ? 'happy' : 'think') : ''}
        <h2>${pct >= 80 ? L('Xuất sắc!', 'Excellent!') : pct >= 50 ? L('Làm tốt lắm!', 'Nice work!') : L('Cố lên, luyện thêm nhé!', 'Keep going!')}</h2>
        <p class="pq-score"><b>${ok}/${n}</b> ${L('câu đúng', 'correct')} · ${pct}% <span id="pq-xp">${R.tok && R.tok() ? '' : L('· đăng nhập để lưu XP', '· sign in to save XP')}</span></p>
        <div class="pq-by">${Object.entries(by).map(([k, b]) => `<div><span>${IC[k]}${esc(L(SKM[k][1], SKM[k][2]))}</span><b>${b.ok}/${b.n}</b><i style="--p:${Math.round(b.ok / b.n * 100)}"></i></div>`).join('')}</div></div></div>
      <div class="pq-foot"><div class="pq-fi"><button type="button" class="pq-alt" data-q="x">${L('Xong', 'Done')}</button><button type="button" class="pq-go" data-q="again">${L('Luyện lượt nữa', 'Another round')}</button></div></div>`;
  }
  async function onClick(e) {
    const t = e.target.closest('[data-q]'); if (!t || !ST) return;
    const k = t.dataset.q, q = ST.qs[ST.i];
    if (k === 'x') return close();
    if (k === 'again') { try { start(await build(pref())); } catch (er) { D.toast(er.message); } return; }
    if (k === 'play') return playSeg(q.seg);
    if (k === 'slow') return q.seg ? playSeg(q.seg, true) : tts(q.say, 0.75);
    if (k === 'say') return tts(q.say);
    if (k === 'opt') { ST.picked = +t.dataset.i; return paint(); }
    if (k === 'chip') { ST.built.push(q.chips[+t.dataset.j]); return paint(); }
    if (k === 'un') { ST.built.splice(+t.dataset.j, 1); return paint(); }
    if (k === 'mic') {
      if (rec) { try { rec.stop(); } catch { /* */ } return; }
      stopAll(); ST.heard = '';
      listenMic(txt => { ST.heard = txt; const h = document.querySelector('#pq .pq-heard'); if (h) h.textContent = txt; }, txt => { rec = null; ST.heard = txt; paint(); });
      return paint();
    }
    if (k === 'self') { ST.res.push({ sk: 'speak', ok: t.dataset.k === '1', date: q.ed?.date }); ST.checked = true; return next(); }
    if (k === 'check') { if (q.type === 'speak' && (!SR || !ST.heard)) return next(); return check(); }   // bỏ qua câu nói (không tính sai)
    if (k === 'next') return next();
  }
  function onKey(e) {
    if (!ST || e.target.matches('textarea')) return;
    const q = ST.qs[ST.i];
    if (e.key === 'Enter') { e.preventDefault(); document.querySelector('#pq .pq-go:not([disabled])')?.click(); return; }
    if (e.key === 'Escape') return close();
    if (q && q.opts && !ST.checked && /^[1-4]$/.test(e.key) && !e.target.matches('input')) { ST.picked = +e.key - 1; paint(); }
  }
  document.addEventListener('keydown', e => { if (ST && document.getElementById('pq') && !e.target.closest('#pq')) onKey(e); });

  // trang Học mới; lộ trình cũ còn ở #/learn/path
  R.pathPage = R.learnPage; const pathAfter = R.learnAfter;
  R.learnPage = page;
  R.learnAfter = () => { if ((location.hash.split('/')[2] || '') === 'path' && pathAfter) pathAfter(); };
  window.PRACTICE = { build, start, page, GEN };
})();
