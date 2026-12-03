/* MMH Daily Podcast — VIDEO BÀI GIẢNG (03/12/2026, người dùng yêu cầu: bài chuyên môn dạng video thay vì chỉ nghe, dễ hình dung hơn).
   Không phải file MP4: app tự vẽ từng cảnh (hình giải phẫu SVG, chữ, mũi tên) theo đúng giây của giọng đọc ⇒ nét ở mọi màn hình, ~5 MB / bài,
   sửa 1 câu không phải dựng lại video. Âm thanh = đúng file MP3 của tập podcast (D.audio) ⇒ rời trang / tắt màn hình vẫn nghe tiếp như podcast.
   Dữ liệu: ed.video = { scenes:[…], cues:[{t, op, a}], sent:[[t, câu]] } (tools/acad.mjs dựng từ dấu {…} trong lời giảng, tools/vidtime.mjs gắn giây).
   Cảnh (scene): lay = title | list | fig | cmp | key | refs · fig = tên hình trong media/fig/<series>/<fig>.svg · views {tên:[x,y,w,h]} · show = id hiện sẵn.
   Lệnh (cue.op): s = sang cảnh a · + hiện id a · x ẩn id a · * làm nổi id a (các phần khác mờ đi) · - bỏ làm nổi · z = đổi khung nhìn a · i = hiện mục kế tiếp · t = thẻ thuật ngữ a.
   Chưa có giọng đọc ⇒ "Xem trước" chạy bằng đồng hồ riêng theo thời gian ước tính (15 ký tự / giây). */
(function () {
  const D = window.DAILY; if (!D) return;
  const esc = D.esc, $ = s => document.querySelector(s);
  const W = { L: [1280, 720], P: [720, 960] };       // khung vẽ: ngang (máy tính, xoay ngang) · dọc (điện thoại cầm dọc)
  const FIG = {};                                    // đệm SVG đã tải
  const TERM_SHOW = 5;                               // giây hiện thẻ thuật ngữ
  let V = null;                                      // bài đang mở

  const svgIc = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    full: svgIc('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    unfull: svgIc('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    cc: svgIc('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 10.2a2 2 0 1 0 0 3.6M16.5 10.2a2 2 0 1 0 0 3.6"/>'),
    back: svgIc('<path d="M11 7 6 12l5 5M18 7l-5 5 5 5"/>'),
  };

  /* ── dữ liệu ── */
  function prep(ed) {
    const v = ed.video; if (!v || !v.scenes || !v.cues) return null;
    const cues = v.cues.slice().sort((a, b) => a.t - b.t);
    const sIx = Object.fromEntries(v.scenes.map((s, i) => [s.id, i]));
    // mốc bắt đầu từng cảnh + chương
    const starts = cues.filter(c => c.op === 's').map(c => ({ t: c.t, i: sIx[c.a] })).filter(x => x.i != null);
    if (!starts.length || starts[0].t > 0) starts.unshift({ t: 0, i: 0 });
    const chapters = [];
    for (const s of starts) { const sc = v.scenes[s.i]; if (sc.ch && (!chapters.length || chapters[chapters.length - 1].ch !== sc.ch)) chapters.push({ t: s.t, ch: sc.ch }); }
    const dur = ed.podcast?.audio?.dur || v.dur || (cues.length ? cues[cues.length - 1].t + 20 : 60);
    return { ed, v, cues, sIx, starts, chapters, sent: (v.sent || []).slice().sort((a, b) => a[0] - b[0]), dur, preview: !ed.podcast?.audio };
  }
  const lastLE = (arr, t, key) => { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (key(arr[m]) <= t + 1e-3) { r = m; lo = m + 1; } else hi = m - 1; } return r; };

  async function loadFig(series, name) {
    const k = series + '/' + name;
    if (!FIG[k]) FIG[k] = fetch(`media/fig/${series}/${name}.svg?v=${encodeURIComponent((V && V.ed.video.figv) || '1')}`).then(r => (r.ok ? r.text() : '')).catch(() => '');
    return FIG[k];
  }

  /* ── đồng hồ: giọng đọc thật (D.audio) hoặc đồng hồ xem trước ── */
  const clock = {
    own: { t: 0, playing: false, at: 0, rate: 1 },
    mine() { return V && !V.preview && D.S.ep && D.S.ep.date === V.ed.date; },
    now() {
      if (!V) return 0;
      if (!V.preview) return this.mine() ? D.audio.currentTime : (D.store.get('mmh_daily_pos', {})[V.ed.date] || 0);
      const o = this.own; return o.playing ? Math.min(V.dur, o.t + (performance.now() - o.at) / 1000 * o.rate) : o.t;
    },
    playing() { return V && (V.preview ? this.own.playing : this.mine() && !D.audio.paused); },
    toggle() {
      if (!V) return;
      if (V.preview) { const o = this.own; o.t = this.now(); o.at = performance.now(); o.playing = !o.playing; if (o.t >= V.dur - 0.2) o.t = 0; tick(); return; }
      if (!D.setEp(V.ed)) return;
      D.audio.paused ? D.audio.play() : D.audio.pause();
    },
    seek(t) {
      if (!V) return; t = Math.max(0, Math.min(V.dur - 0.1, t));
      if (V.preview) { this.own.t = t; this.own.at = performance.now(); }
      else { if (!D.setEp(V.ed)) return; D.audio.currentTime = t; }
      V.jump = true; tick();
    },
  };

  /* ── khung ── */
  function shell(pv) {
    const ed = pv.ed;
    return `<div class="vs" id="vs" style="--show:${esc(ed.podcast.color || '#1F6F78')}">
      <div class="vs-box" id="vs-box"><div class="vs-cv" id="vs-cv"><div class="vs-hd"><span class="vs-ch" id="vs-ch"></span><span class="vs-br">${esc(ed.podcast.name.replace(/^.*·\s*/, ''))} · Tập ${ed.ep}</span></div>
          <div class="vs-sc" id="vs-sc"></div><div class="vs-term" id="vs-term" hidden></div><div class="vs-sub" id="vs-sub"></div></div>
        <button class="vs-big" id="vs-big" type="button" aria-label="Phát">${IC.play}<span>${pv.preview ? 'Xem trước' : 'Phát bài giảng'}</span></button>
        <div class="vs-bar" id="vs-bar"><button type="button" class="vs-b" id="vs-pp" aria-label="Phát / tạm dừng">${IC.play}</button>
          <span class="vs-time" id="vs-time">0:00</span><div class="vs-tr" id="vs-tr">${pv.chapters.slice(1).map(c => `<i class="vs-tick" style="left:${(c.t / pv.dur * 100).toFixed(2)}%"></i>`).join('')}<b id="vs-prog"></b></div>
          <span class="vs-time">${D.mmss(pv.dur)}</span>
          <button type="button" class="vs-b" id="vs-cc" aria-label="Phụ đề" aria-pressed="true">${IC.cc}</button>
          <button type="button" class="vs-b" id="vs-fs" aria-label="Toàn màn hình">${IC.full}</button></div>
      </div>
      ${pv.preview ? '<p class="vs-pv">Bản xem trước — chưa có giọng đọc, chữ chạy theo thời gian ước tính.</p>' : ''}
      ${pv.chapters.length > 1 ? `<div class="vs-chs" id="vs-chs">${pv.chapters.map((c, i) => `<button type="button" data-vt="${c.t}"><b>${i + 1}</b>${esc(c.ch)}<em>${D.mmss(c.t)}</em></button>`).join('')}</div>` : ''}
    </div>`;
  }

  function fit() {
    if (!V) return;
    const box = $('#vs-box'), cv = $('#vs-cv'); if (!box || !cv) return;
    const full = $('#vs').classList.contains('full');
    const bw = box.clientWidth, bh = full ? box.clientHeight : 0;
    const port = full ? bh > bw * 1.05 : bw < 600;
    const [w, h] = port ? W.P : W.L;
    cv.classList.toggle('port', port);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    let k = bw / w; if (full && h * k > bh) k = bh / h;
    cv.style.transform = `translate(${full ? (bw - w * k) / 2 : 0}px,${full ? (bh - h * k) / 2 : 0}px) scale(${k})`;
    if (!full) box.style.height = Math.round(h * k) + 'px'; else box.style.height = '';
    if (V.port !== port) { V.port = port; V.scene = -1; tick(); }
  }

  /* ── vẽ một cảnh ── */
  async function buildScene(i) {
    const sc = V.v.scenes[i], host = $('#vs-sc'); if (!host) return;
    const series = V.ed.series;
    let body = '';
    const hd = `${sc.title ? `<h2 class="vs-t">${esc(sc.title)}</h2>` : ''}${sc.sub ? `<p class="vs-s">${esc(sc.sub)}</p>` : ''}`;
    const items = (sc.items || []).map((x, k) => `<li data-it="${k}">${typeof x === 'string' ? esc(x) : `<b>${esc(x.t)}</b>${x.s ? `<span>${esc(x.s)}</span>` : ''}`}</li>`).join('');
    if (sc.lay === 'title') body = `<div class="vl-title"><span class="vs-k">${esc(sc.kicker || '')}</span><h1>${esc(sc.title)}</h1>${sc.sub ? `<p>${esc(sc.sub)}</p>` : ''}</div>`;
    else if (sc.lay === 'list' || sc.lay === 'key') body = `<div class="vl-list ${sc.lay} ${esc(sc.cls || '')}">${hd}<${sc.lay === 'key' ? 'ol' : 'ul'}>${items}</${sc.lay === 'key' ? 'ol' : 'ul'}></div>`;
    else if (sc.lay === 'refs') body = `<div class="vl-list refs">${hd}<ul>${items}</ul></div>`;
    else if (sc.lay === 'cmp') {
      const svgs = await Promise.all((sc.figs || []).map(f => loadFig(series, f.fig)));
      body = `<div class="vl-cmp">${hd}<div class="vl-cmpg" style="--n:${(sc.figs || []).length}">${(sc.figs || []).map((f, k) => `<figure data-it="${k}" data-fid="${esc(f.id || '')}"><div class="vf">${svgs[k]}</div><figcaption>${esc(f.cap || '')}</figcaption></figure>`).join('')}</div></div>`;
    } else {   // fig
      const svg = await loadFig(series, sc.fig);
      body = `<div class="vl-fig${items ? ' has-side' : ''}"><div class="vf" id="vf">${svg || '<p class="vs-miss">Thiếu hình ' + esc(sc.fig) + '</p>'}</div>${items || hd ? `<aside class="vl-side">${hd}<ul>${items}</ul></aside>` : ''}</div>`;
    }
    if (V.scene !== i) return;   // người dùng đã tua sang cảnh khác trong lúc tải hình
    const old = host.firstElementChild;
    const el = document.createElement('div'); el.className = 'vs-scn in ' + (sc.lay || 'fig'); el.innerHTML = body;
    host.appendChild(el);
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 450); }
    requestAnimationFrame(() => el.classList.remove('in'));
    // id được bật / tắt trong cảnh: mọi id có trong show hoặc lệnh "+" của cảnh này
    // id được bật / tắt trong cảnh: lớp tuỳ chọn của hình (.opt, nhãn .lbl) + mọi id có trong show / lệnh "+" của cảnh
    const ids = new Set([...(sc.show || []), ...V.cues.filter(c => (c.op === '+' || c.op === 'x') && sceneAt(c.t) === i).map(c => c.a)]);
    el.querySelectorAll('.opt[id],.lbl[id]').forEach(n => ids.add(n.id));
    V.el = el; V.managed = ids; V.st = { vis: null, hi: null, view: null, items: -2 };
    V.stepItems = V.cues.some(c => c.op === 'i' && sceneAt(c.t) === i);
    el.querySelectorAll('svg').forEach(s => { s.removeAttribute('width'); s.removeAttribute('height'); s.setAttribute('preserveAspectRatio', 'xMidYMid meet'); s.classList.add('vsvg'); });
    V.base = {};
    el.querySelectorAll('.vf > svg').forEach(s => { V.base[s.closest('figure')?.dataset.it ?? 'main'] = s.getAttribute('viewBox'); });
    apply(clock.now(), true);
  }
  const sceneAt = t => { const k = lastLE(V.starts, t, x => x.t); return k < 0 ? 0 : V.starts[k].i; };
  const sceneStart = t => { const k = lastLE(V.starts, t, x => x.t); return k < 0 ? 0 : V.starts[k].t; };

  /* ── trạng thái tại giây t ── */
  function apply(t, instant) {
    if (!V || !V.el) return;
    const sc = V.v.scenes[V.scene], t0 = sceneStart(t), el = V.el;
    const mine = V.cues.filter(c => c.t >= t0 - 1e-3 && c.t <= t + 1e-3 && c.op !== 's');
    const vis = new Set(sc.show || []); let hi = null, view = null, items = V.stepItems ? -1 : 999;
    for (const c of mine) {
      if (c.op === '+') vis.add(c.a);
      else if (c.op === 'x') vis.delete(c.a);
      else if (c.op === '*') hi = String(c.a).split(',');
      else if (c.op === '-') hi = null;
      else if (c.op === 'z') view = c.a;
      else if (c.op === 'i') items++;
    }
    const key = [...vis].sort().join('|');
    if (V.st.vis !== key) {
      V.st.vis = key;
      for (const id of V.managed) el.querySelectorAll(`[id="${CSS.escape(id)}"],[data-fid="${CSS.escape(id)}"]`).forEach(n => n.classList.toggle('v-off', !vis.has(id)));
      for (const id of vis) el.querySelectorAll(`[id="${CSS.escape(id)}"] animateMotion[begin="indefinite"],[id="${CSS.escape(id)}"] animate[begin="indefinite"]`).forEach(a => { try { if (!a.dataset.go) { a.dataset.go = 1; a.beginElement(); } } catch {} });
    }
    const hk = hi ? hi.join('|') : '';
    if (V.st.hi !== hk) {
      V.st.hi = hk;
      el.classList.toggle('has-hi', !!hi);
      el.querySelectorAll('.v-hi').forEach(n => n.classList.remove('v-hi'));
      if (hi) for (const id of hi) el.querySelectorAll(`[id="${CSS.escape(id)}"],[data-fid="${CSS.escape(id)}"]`).forEach(n => n.classList.add('v-hi'));
    }
    const vk = view || sc.view || '';
    if (V.st.view !== vk) { setView(vk, instant || V.st.view == null); V.st.view = vk; }
    if (V.st.items !== items) {
      V.st.items = items;
      el.querySelectorAll('[data-it]').forEach(n => n.classList.toggle('v-off', +n.dataset.it > items));
      const now = sc.mark != null ? sc.mark : V.stepItems ? items : -1;
      el.querySelectorAll('.v-now').forEach(n => n.classList.remove('v-now'));
      const last = now >= 0 && el.querySelector(`[data-it="${now}"]`); if (last) last.classList.add('v-now');
    }
  }
  function setView(name, instant) {
    const sc = V.v.scenes[V.scene], svg = V.el?.querySelector('.vl-fig .vf > svg'); if (!svg) return;
    const box = (sc.views && sc.views[name]) || (Array.isArray(name) ? name : null) || (V.base.main || '').split(/[\s,]+/).map(Number);
    const port = V.port && sc.pviews && sc.pviews[name];   // khung dọc có thể đặt khung nhìn riêng
    const to = (port || box).map(Number); if (to.length !== 4 || to.some(isNaN)) return;
    cancelAnimationFrame(V.vraf);
    if (instant) { svg.setAttribute('viewBox', to.join(' ')); return; }
    const from = (svg.getAttribute('viewBox') || to.join(' ')).split(/[\s,]+/).map(Number), t0 = performance.now(), ms = 1100;
    const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const step = now => { const k = ease(Math.min(1, (now - t0) / ms)); svg.setAttribute('viewBox', from.map((f, j) => (f + (to[j] - f) * k).toFixed(1)).join(' ')); if (k < 1) V.vraf = requestAnimationFrame(step); };
    V.vraf = requestAnimationFrame(step);
  }

  /* ── vòng lặp ── */
  function tick() {
    if (!V || !$('#vs')) { V = null; return; }
    const t = clock.now(), playing = clock.playing();
    const i = sceneAt(t);
    if (i !== V.scene) { V.scene = i; V.el = null; buildScene(i); }
    else apply(t, V.jump);
    V.jump = false;
    // phụ đề
    const s = lastLE(V.sent, t, x => x[0]), sub = $('#vs-sub');
    if (sub) { const txt = s >= 0 && (s + 1 >= V.sent.length || t < V.sent[s + 1][0] + 0.2) ? V.sent[s][1] : ''; if (sub.dataset.k !== String(s)) { sub.dataset.k = s; sub.innerHTML = txt ? `<span>${esc(txt)}</span>` : ''; } }
    // thẻ thuật ngữ
    const tc = lastLE(V.cues, t, c => c.t); let term = null;
    for (let k = tc; k >= 0 && t - V.cues[k].t < TERM_SHOW; k--) if (V.cues[k].op === 't') { term = V.cues[k]; break; }
    const tb = $('#vs-term');
    if (tb) { const k = term ? term.t + '' : ''; if (tb.dataset.k !== k) { tb.dataset.k = k; const x = term && (V.ed.terms || []).find(z => z.vi.toLowerCase() === String(term.a).toLowerCase());
      tb.hidden = !term; if (term) tb.innerHTML = `<b>${esc(x ? x.vi : term.a)}</b>${x?.en ? `<i>${esc(x.en)}</i>` : ''}`; } }
    // chương + thanh tiến độ
    const ck = lastLE(V.chapters, t, c => c.t), ch = $('#vs-ch');
    if (ch && ck >= 0 && ch.dataset.k !== String(ck)) { ch.dataset.k = ck; ch.innerHTML = `<b>${ck + 1}</b>${esc(V.chapters[ck].ch)}`; document.querySelectorAll('#vs-chs button').forEach((b, j) => b.classList.toggle('on', j === ck)); }
    const pr = $('#vs-prog'); if (pr) pr.style.width = (t / V.dur * 100).toFixed(2) + '%';
    const tm = $('#vs-time'); if (tm) tm.textContent = D.mmss(t);
    const vs = $('#vs'); vs.classList.toggle('playing', playing); vs.classList.toggle('started', t > 0.5 || playing);
    const pp = $('#vs-pp'); if (pp && pp.dataset.p !== String(playing)) { pp.dataset.p = playing; pp.innerHTML = playing ? IC.pause : IC.play; }
    cancelAnimationFrame(V.raf);
    if (playing) V.raf = requestAnimationFrame(tick);
    else if (V.preview && clock.own.playing === false) { /* dừng */ }
    if (V.preview && clock.own.playing && t >= V.dur - 0.05) { clock.own.playing = false; clock.own.t = V.dur; }
  }

  /* ── gắn vào trang tập (acad.js) ── */
  function mount(ed, host) {
    const pv = prep(ed); if (!pv || !host) return false;
    if (V) cancelAnimationFrame(V.raf);
    V = { ...pv, scene: -1, el: null, jump: true };
    clock.own = { t: 0, playing: false, at: 0, rate: D.store.get('mmh_daily_rate', 1) };
    host.innerHTML = shell(pv);
    const cc = D.store.get('mmh_vs_cc', true); $('#vs').classList.toggle('nocc', !cc); $('#vs-cc').setAttribute('aria-pressed', String(cc));
    $('#vs-big').onclick = () => clock.toggle();
    $('#vs-pp').onclick = () => clock.toggle();
    $('#vs-cv').onclick = () => {
      if (matchMedia('(hover: none)').matches && clock.playing()) { const vs = $('#vs'); vs.classList.add('ui'); clearTimeout(V.uiT); V.uiT = setTimeout(() => vs.classList.remove('ui'), 3000); return; }
      clock.toggle();
    };
    $('#vs-cc').onclick = () => { const on = $('#vs').classList.toggle('nocc'); D.store.set('mmh_vs_cc', !on); $('#vs-cc').setAttribute('aria-pressed', String(!on)); };
    $('#vs-fs').onclick = () => full(!$('#vs').classList.contains('full'));
    const tr = $('#vs-tr');
    const seekAt = e => { const r = tr.getBoundingClientRect(); clock.seek((Math.min(Math.max(e.clientX - r.left, 0), r.width) / r.width) * V.dur); };
    tr.onpointerdown = e => { tr.setPointerCapture(e.pointerId); seekAt(e); tr.onpointermove = seekAt; };
    tr.onpointerup = () => { tr.onpointermove = null; };
    $('#vs-chs')?.addEventListener('click', e => { const b = e.target.closest('[data-vt]'); if (b) { clock.seek(+b.dataset.vt + 0.05); if (!clock.playing()) clock.toggle(); } });
    fit();
    tick();
    return true;
  }
  function full(on) {
    const vs = $('#vs'); if (!vs) return;
    vs.classList.toggle('full', on); document.documentElement.classList.toggle('vs-lock', on);
    $('#vs-fs').innerHTML = on ? IC.unfull : IC.full;
    try { if (on && vs.requestFullscreen) vs.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch {}
    setTimeout(fit, 60);
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && $('#vs')?.classList.contains('full')) full(false); });
  document.addEventListener('keydown', e => {
    if (!V || !$('#vs') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'Escape' && $('#vs').classList.contains('full')) full(false);
    if (e.key === 'f' || e.key === 'F') full(!$('#vs').classList.contains('full'));
  });
  window.addEventListener('resize', () => fit());
  // giọng đọc thật: đồng bộ khi phát / tua / dừng (kể cả bấm nút ở thanh dưới hay màn hình khoá)
  ['play', 'pause', 'seeked', 'ratechange'].forEach(ev => D.audio.addEventListener(ev, () => { if (V && clock.mine()) { if (ev === 'seeked') V.jump = true; tick(); } }));

  window.VID = { mount, prep, seek: t => clock.seek(t), toggle: () => clock.toggle(), now: () => clock.now(), get cur() { return V; } };
})();
