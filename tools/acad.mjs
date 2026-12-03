// GIẢNG ĐƯỜNG MMH — nhánh TIẾNG VIỆT của MMH Daily Podcast, 3 series: Nhãn khoa (thứ Tư) · Sản phẩm MANI (thứ Sáu) · Nha khoa (Chủ nhật). Xem ACADEMY.md.
// Kho bài viết sẵn: data/acad/bank/<slug>.json  ⇒  phát hành: data/acad/eps/<ngày>.json (+ data/acad/index.json)  ⇒  GitHub Actions tạo giọng (tools/audio.py).
// Lịch: mỗi series 1 tập / tuần đúng thứ của series; lượt chạy bị lỡ ⇒ ngày sau bù (tối đa 3 ngày). Một ngày tối đa 1 tập Giảng đường.
//
//   node tools/acad.mjs add <nguồn.json…>        kiểm + chuẩn hoá bài ⇒ data/acad/bank/
//   node tools/acad.mjs due [--force nhan|nha|mani] [--date yyyy-mm-dd]   đến lịch ⇒ phát hành 1 tập (in RELEASED=<ngày>)
//   node tools/acad.mjs pending                   các tập chưa có giọng đọc
//   node tools/acad.mjs index                     dựng lại data/acad/index.json
//   node tools/acad.mjs plan [số tuần]            lịch phát các tuần tới + tập nào sẽ lên
//   node tools/acad.mjs status
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACAD, ACAD_FORMATS } from './shows.mjs';
import { vidTime } from './vidtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data', 'acad'), BANK = path.join(DIR, 'bank'), EPS = path.join(DIR, 'eps');
const TAGS = ['thoughtful', 'warmly', 'serious', 'curious', 'surprised', 'chuckles', 'softly', 'excited', 'calm'];
const KINDS = ['byt', 'guide', 'book', 'study', 'mmh'];   // văn bản Bộ Y tế · hướng dẫn hội chuyên ngành / WHO · giáo trình · nghiên cứu · tài liệu MMH / hãng
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const wr = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };
const ls = d => (fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).sort() : []);
const vnToday = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const addDays = (ds, n) => new Date(Date.parse(ds + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const wd = ds => new Date(ds + 'T00:00:00Z').getUTCDay();   // 0 = CN
const clean = s => String(s || '').replace(/\[[a-z ,'-]+\]\s*/gi, '').replace(/\s+/g, ' ').trim();
const norm = s => clean(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const syl = s => clean(s).split(/\s+/).filter(Boolean).length;   // tiếng Việt: 1 âm tiết ≈ 1 chữ cách nhau
const SER = ACAD.series;
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ── add: nguồn ⇒ bài trong kho ── */
function build(src, file, prevFormat) {
  const err = m => { throw new Error(`${path.basename(file)}: ${m}`); };
  for (const k of ['slug', 'series', 'order', 'module', 'format', 'title', 'intro', 'goals', 'key', 'terms', 'sources', 'lines', 'quiz']) if (src[k] == null) err('thiếu ' + k);
  if (!/^[a-z0-9-]+$/.test(src.slug)) err('slug chỉ gồm a-z 0-9 -');
  if (!SER[src.series]) err('series phải là ' + Object.keys(SER).join(' | '));
  if (!ACAD_FORMATS[src.format]) err('format phải là ' + Object.keys(ACAD_FORMATS).join(' | '));
  if (prevFormat && prevFormat === src.format) err(`format "${src.format}" trùng tập liền trước của series — đổi cách trình bày (ACADEMY.md ▸ 3)`);
  const m = src.module; if (!m.id || !m.name || !m.part) err('module cần id, name, part');
  const hosts = src.video ? ['A'] : SER[src.series].hosts.map(h => h.id);   // video bài giảng: một giảng viên trình bày
  const cues = [];
  const turns = src.lines.map((l, i) => {
    let [sp, say] = Array.isArray(l) ? l : [l.sp, l.say];
    if (src.video) { const r = marks(say, i, err); say = r.say; cues.push(...r.cues); }
    else if (/\{[s+*\-zitx]:?[^}]*\}/.test(say)) err(`lượt ${i}: có dấu cảnh {…} nhưng bài không đặt "video": true`);
    if (!hosts.includes(sp)) err(`lượt ${i}: người nói phải là ${hosts.join(' / ')}`);
    if (!say || !String(say).trim()) err(`lượt ${i}: trống`);
    const tags = String(say).match(/\[([a-z ,'-]+)\]/gi) || [];
    if (tags.length > 1) err(`lượt ${i}: quá 1 thẻ cảm xúc`);
    for (const t of tags) if (!TAGS.includes(t.slice(1, -1).toLowerCase())) err(`lượt ${i}: thẻ lạ ${t} (dùng: ${TAGS.join(', ')})`);
    if (syl(say) > 170) err(`lượt ${i}: dài ${syl(say)} chữ — tách lượt (≤ 170)`);
    return { sp, say: String(say).trim(), text: clean(say) };
  });
  const W = turns.reduce((a, t) => a + syl(t.text), 0);
  if (W < 1300 || W > (src.video ? 2800 : 2600)) err(`kịch bản ${W} chữ — cần 1.300–${src.video ? '2.800' : '2.600'} (khoảng 8–${src.video ? 16 : 15} phút)`);
  const A = turns.filter(t => t.sp === 'A').length; if (A < turns.length * 0.45) err('giảng viên (A) phải nói ≥ 45% số lượt');
  const all = norm(turns.map(t => t.text).join(' '));
  const terms = src.terms.map(t => { if (!t.vi || !t.en) err('thuật ngữ cần vi + en'); return { vi: t.vi, en: t.en, note: t.note || '', said: all.includes(norm(t.vi)) }; });
  if (terms.length < 6) err('cần ≥ 6 thuật ngữ chuẩn');
  const miss = terms.filter(t => !t.said).map(t => t.vi); if (miss.length > 2) err('thuật ngữ không có trong lời giảng: ' + miss.join(', '));
  const srcs = src.sources.map(s => { if (!KINDS.includes(s.kind) || !s.t) err('nguồn cần kind (' + KINDS.join('|') + ') + t'); return { kind: s.kind, t: s.t, url: s.url || '' }; });
  if (!srcs.some(s => s.kind === 'byt' || s.kind === 'guide')) err('cần ít nhất 1 nguồn văn bản Bộ Y tế hoặc hướng dẫn chuyên ngành');
  const find = (needle, what) => { const n = norm(needle); const i = turns.findIndex(t => norm(t.text).includes(n)); if (!n || i < 0) err(`${what}: "${needle}" không có trong lời giảng`); return i; };
  const quiz = src.quiz.map((q, k) => {
    if (!Array.isArray(q.opts) || q.opts.length !== 4 || !(q.a >= 0 && q.a < 4)) err(`câu hỏi ${k}: cần 4 lựa chọn + a 0–3`);
    // xáo vị trí đáp án đúng (ổn định theo bài + câu) — người viết luôn để đáp án đúng ở a, người học không đoán theo vị trí
    const right = q.opts[q.a], opts = q.opts.map(o => [hash(src.slug + k + o), o]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    return { q: q.q, opts, a: opts.indexOf(right), why: q.why || '', turn: find(q.at, 'câu hỏi ' + k) };
  });
  if (quiz.length < 6) err('cần ≥ 6 câu hỏi kiểm tra (nên 8)');
  if (src.key.length < 3) err('cần 3 điều cần nhớ');
  const video = src.video ? videoOf(src, cues, terms, err) : null;
  return { slug: src.slug, series: src.series, order: src.order, module: m, format: src.format, title: src.title, intro: src.intro, goals: src.goals, key: src.key,
    terms, sources: srcs, next: src.next || '', words: W, turns, quiz, fictional: !!src.fictional, push: pushSum(src), ...(video ? { video } : {}), ...(src.draft ? { draft: true } : {}), ...(src.voice === 'self' ? { voice: 'self' } : {}) };
}


/* ── VIDEO BÀI GIẢNG (vid.js) ──
   Trong lời giảng, dấu {…} điều khiển màn hình, không được đọc thành tiếng:
   {s:<cảnh>} sang cảnh · {+<id>} hiện phần hình / nhãn · {x:<id>} ẩn · {*<id>[,<id>]} làm nổi (phần khác mờ) · {-} bỏ làm nổi · {z:<khung nhìn>} phóng / thu · {i} hiện mục kế tiếp · {t:<thuật ngữ>} thẻ thuật ngữ.
   Vị trí của dấu trong câu = lúc lệnh chạy (tools/vidtime.mjs đổi ra giây theo giọng đọc). */
const MARK = /\{([s+*\-zitx])(?::([^}]*))?\}|\{([+*])([^}:]+)\}/g;
function marks(say, turn, err) {
  const ops = []; let k = 0;
  const raw = String(say).replace(MARK, (m, op, a, op2, a2) => { ops.push({ op: op || op2, a: (a ?? a2 ?? '').trim() }); return `\u0001${k++}\u0001`; });
  const sayOut = raw.replace(/\u0001\d+\u0001/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
  // vị trí ký tự trong lời sạch (text): làm sạch như clean() nhưng giữ dấu ghi chỗ
  const marked = String(raw).replace(/\[[a-z ,'-]+\]\s*/gi, '').replace(/\s+/g, ' ').trim();
  const cues = []; let out = '';
  for (let i = 0; i < marked.length; i++) {
    if (marked[i] === '\u0001') { const j = marked.indexOf('\u0001', i + 1); const o = ops[+marked.slice(i + 1, j)]; cues.push({ turn, ch: out.length, op: o.op, a: o.a }); i = j; continue; }
    out += marked[i];
  }
  const tidy = out.replace(/ {2,}/g, ' ');
  if (tidy !== out) { // khoảng trắng đôi do bỏ dấu: dời vị trí cho khớp clean()
    for (const c of cues) { const before = out.slice(0, c.ch); c.ch = before.replace(/ {2,}/g, ' ').length; }
  }
  for (const c of cues) if (!c.a && c.op !== '-' && c.op !== 'i') err(`lượt ${turn}: dấu {${c.op}} thiếu tên`);
  return { say: sayOut, cues };
}
const figCache = {};
function figIds(series, name, err) {
  const k = series + '/' + name;
  if (!figCache[k]) {
    const f = path.join(ROOT, 'media', 'fig', series, name + '.svg');
    if (!fs.existsSync(f)) err(`thiếu hình media/fig/${series}/${name}.svg`);
    const svg = fs.readFileSync(f, 'utf8');
    figCache[k] = { ids: new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])), svg };
  }
  return figCache[k];
}
function videoOf(src, cues, terms, err) {
  const sc = src.scenes; if (!Array.isArray(sc) || !sc.length) err('bài video cần "scenes"');
  const ids = new Set();
  for (const s of sc) {
    if (!s.id || ids.has(s.id)) err(`cảnh trùng / thiếu id: ${s.id}`); ids.add(s.id);
    if (!['title', 'list', 'key', 'refs', 'fig', 'cmp'].includes(s.lay)) err(`cảnh ${s.id}: lay phải là title | list | key | refs | fig | cmp`);
    if (s.lay === 'fig') figIds(src.series, s.fig, err);
    if (s.lay === 'cmp') for (const f of s.figs || []) figIds(src.series, f.fig, err);
    if (s.view && !(s.views || {})[s.view]) err(`cảnh ${s.id}: khung nhìn "${s.view}" chưa khai báo trong views`);
  }
  if (cues[0]?.op !== 's' || cues[0].turn !== 0 || cues[0].ch !== 0) err('lượt đầu phải mở bằng {s:<cảnh đầu>}');
  let cur = null, items = 0; const figsOf = s => (s.lay === 'fig' ? [s.fig] : s.lay === 'cmp' ? s.figs.map(f => f.fig) : []);
  const seen = new Set();
  for (const c of cues) {
    if (c.op === 's') { cur = sc.find(s => s.id === c.a); if (!cur) err(`{s:${c.a}}: không có cảnh này`); seen.add(cur.id); items = 0; continue; }
    if (c.op === '+' || c.op === '*' || c.op === 'x') {
      const have = new Set([...figsOf(cur).flatMap(n => [...figIds(src.series, n, err).ids]), ...((cur.figs || []).map(f => f.id))]);
      for (const a of c.a.split(',')) if (!have.has(a.trim())) err(`lượt ${c.turn}: {${c.op}${a}} — cảnh "${cur.id}" không có phần "${a}"`);
    }
    if (c.op === 'z' && !(cur.views || {})[c.a]) err(`lượt ${c.turn}: {z:${c.a}} — cảnh "${cur.id}" chưa khai báo khung nhìn này`);
    if (c.op === 't' && !terms.some(t => t.vi.toLowerCase() === c.a.toLowerCase())) err(`lượt ${c.turn}: {t:${c.a}} — thuật ngữ chưa có trong "terms"`);
    if (c.op === 'i' && ++items > (cur.items || cur.figs || []).length) err(`lượt ${c.turn}: {i} vượt số mục của cảnh "${cur.id}"`);
  }
  const unused = sc.filter(s => !seen.has(s.id)).map(s => s.id); if (unused.length) err('cảnh không được dùng: ' + unused.join(', '));
  const figv = hash(sc.flatMap(figsOf).map(n => figCache[src.series + '/' + n]?.svg || '').join('')).toString(36);
  return { scenes: sc, cues, figv };
}

/** Tóm tắt ngắn cho thông báo đẩy (≤ 150 ký tự): trường push của bài, không có thì câu đầu của intro. */
function pushSum(src) {
  let t = String(src.push || '').trim() || String(src.intro || '').split(/(?<=[.!?])\s/)[0];
  if (t.length > 150) t = t.slice(0, 147).replace(/\s+\S*$/, '') + '…';
  return t;
}
const bankAll = () => ls(BANK).map(f => rd(path.join(BANK, f)));
const epsAll = () => ls(EPS).map(f => rd(path.join(EPS, f)));

function release(b, date) {
  const S = SER[b.series], n = epsAll().filter(e => e.series === b.series).length + 1;
  const ed = {
    date, series: b.series, ep: n, slug: b.slug, module: b.module, format: b.format, formatVi: ACAD_FORMATS[b.format].vi, title: b.title, intro: b.intro,
    goals: b.goals, key: b.key, push: b.push || '', terms: b.terms, sources: b.sources, next: b.next, quiz: b.quiz, fictional: b.fictional, updated: new Date().toISOString(),
    podcast: { show: 'acad-' + b.series, name: `${ACAD.name} · ${S.name}`, lang: 'vi', hosts: b.video ? S.hosts.filter(h => h.id === 'A') : S.hosts, color: S.color, rate: ACAD.rate,
      title: `${S.name} — ${b.video ? 'Video bài' : 'Tập'} ${n}: ${b.title}`, desc: S.desc, words: b.words, turns: b.turns },
    ...(b.video ? { video: b.video } : {}),
  };
  if (b.rec?.url) {   // giọng tự đọc đã xử lý (tools/vid_rec.py): dùng luôn file trên Releases, không tạo giọng máy
    ed.podcast.audio = { file: b.rec.url, alt: b.rec.url, dur: b.rec.dur, bytes: b.rec.bytes, engine: { self: 1 } };
    ed.podcast.voice = { engine: 'self' }; ed.rec = b.rec;
  }
  if (ed.video) vidTime(ed);
  wr(path.join(EPS, date + '.json'), ed);
  fs.unlinkSync(path.join(BANK, b.slug + '.json'));
  index();
  return ed;
}

function index() {
  const eps = epsAll().sort((a, b) => b.date.localeCompare(a.date)), bank = bankAll();
  let syl = {}; try { syl = rd(path.join(DIR, 'syllabus.json')); } catch {}
  const o = { updated: new Date().toISOString(), name: ACAD.name, en: ACAD.en, color: ACAD.color, desc: ACAD.desc,
    series: Object.fromEntries(Object.values(SER).map(s => [s.id, { id: s.id, name: s.name, short: s.short, en: s.en, day: s.day, dayVi: s.dayVi, color: s.color, desc: s.desc,
      hosts: s.hosts.map(h => ({ name: h.name, role: h.role })), bank: bank.filter(b => b.series === s.id).length, syllabus: syl[s.id] || [] }])),
    drafts: bank.filter(b => b.draft).map(b => ({ slug: b.slug, series: b.series, order: b.order, title: b.title, video: b.video ? 1 : 0, words: b.words })),
    eps: eps.map(e => ({ date: e.date, series: e.series, ep: e.ep, slug: e.slug, module: e.module, format: e.format, formatVi: e.formatVi, title: e.title, sum: e.push || '',
      words: e.podcast.words, dur: e.podcast.audio?.dur || 0, quiz: e.quiz?.length || 0, ...(e.video ? { video: 1 } : {}) })) };
  wr(path.join(DIR, 'index.json'), o);
  return o;
}

/** Series đến lịch hôm nay (kể cả bù lượt lỡ ≤ 3 ngày), chưa phát từ ngày lịch đó. */
function dueSeries(today) {
  const eps = epsAll(), out = [];
  if (today < ACAD.start) return out;
  for (const s of Object.values(SER)) {
    for (let back = 0; back <= 3; back++) {
      const d = addDays(today, -back);
      if (d < ACAD.start || wd(d) !== s.day) continue;
      if (!eps.some(e => e.series === s.id && e.date >= d)) out.push({ s: s.id, slot: d });
      break;
    }
  }
  return out.sort((a, b) => a.slot.localeCompare(b.slot));   // lượt lỡ cũ hơn ra trước
}

const [cmd, ...args] = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const waiting = b => b.draft || (b.voice === 'self' && !b.rec?.url);   // bản nháp chưa duyệt / chờ người dùng gửi giọng tự đọc
const next = s => { const b = bankAll().filter(b => b.series === s).sort((a, b) => a.order - b.order)[0]; return b && waiting(b) ? null : b; };   // chưa sẵn sàng ⇒ chờ, không phát bài sau trước
if (cmd === 'add') {
  const files = args.filter(a => a.endsWith('.json'));
  if (!files.length) { console.error('Cần file nguồn .json'); process.exit(1); }
  let bad = 0;
  const srcs = files.map(f => ({ f, s: rd(f) })).sort((a, b) => (a.s.series + String(a.s.order).padStart(4, '0')).localeCompare(b.s.series + String(b.s.order).padStart(4, '0')));
  for (const { f, s } of srcs) {
    try {
      if (epsAll().some(e => e.slug === s.slug)) throw new Error(`${s.slug}: đã phát hành rồi`);
      const before = [...epsAll(), ...bankAll()].filter(x => x.series === s.series && x.slug !== s.slug && (x.order ?? 0) < s.order).sort((a, b) => b.order - a.order)[0];
      const b = build(s, f, before?.format);
      const old = fs.existsSync(path.join(BANK, b.slug + '.json')) ? rd(path.join(BANK, b.slug + '.json')) : null;
      if (old?.rec?.url) console.log(`  ⚠ ${b.slug}: bản cũ đã có giọng tự đọc — sửa lời giảng thì cần đọc lại đoạn đã sửa (mốc cũ bị bỏ)`);
      if (b.video) vidTime({ podcast: { turns: b.turns }, video: b.video });   // giây ước tính ⇒ xem trước được ngay
      wr(path.join(BANK, b.slug + '.json'), b);
      console.log(`✓ ${b.series} #${b.order} ${b.slug} · ${b.video ? `VIDEO ${b.video.scenes.length} cảnh · ${b.video.cues.length} lệnh · ` : ''}${ACAD_FORMATS[b.format].vi} · ${b.words} chữ (~${Math.round(b.words / 165)} phút) · ${b.turns.length} lượt · ${b.terms.length} thuật ngữ · ${b.quiz.length} câu hỏi · ${b.sources.length} nguồn`);
    } catch (e) { bad++; console.error('✗ ' + e.message); }
  }
  index();
  process.exit(bad ? 1 : 0);
} else if (cmd === 'due') {
  const today = opt('--date') || vnToday(), force = opt('--force');
  const say = d => { console.log('RELEASED=' + d); if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, 'ACAD_RELEASED=' + d + '\n'); };
  if (epsAll().some(e => e.date === today)) { console.log(`Giảng đường: hôm nay (${today}) đã có tập — bỏ qua (1 tập / ngày)`); process.exit(0); }
  const due = force ? [{ s: SER[force] ? force : 'nhan', slot: today }] : dueSeries(today);
  for (const { s } of due) {
    const b = next(s);
    if (!b) {
      const d = bankAll().filter(x => x.series === s && waiting(x)).sort((a, b) => a.order - b.order)[0];
      console.log(d ? `::warning::Giảng đường · ${SER[s].name}: bài #${d.order} "${d.title}" ${d.draft ? 'đang là bản nháp chờ duyệt' : 'chờ file giọng tự đọc'} — chưa phát` : `::warning::Giảng đường · ${SER[s].name}: hết bài trong kho data/acad/bank — cần viết thêm (ACADEMY.md)`);
      continue;
    }
    const ed = release(b, today);
    const left = bankAll().filter(x => x.series === s).length;
    console.log(`Giảng đường · ${SER[s].name} tập ${ed.ep}: ${ed.title} (còn ${left} bài trong kho)`);
    if (left <= 1) console.log(`::warning::Giảng đường · ${SER[s].name}: kho chỉ còn ${left} bài — nhờ Claude viết thêm (ACADEMY.md)`);
    say(today);
    break;   // tối đa 1 tập / ngày; series còn lại (nếu có) ra ngày mai
  }
  if (!due.length) console.log(`Giảng đường: hôm nay (${today}) không đến lịch`);
} else if (cmd === 'pending') {
  for (const e of epsAll()) if (!e.podcast.audio) console.log(e.date);
} else if (cmd === 'index') {
  const o = index(); console.log(`index: ${o.eps.length} tập · kho ${Object.values(o.series).map(s => s.short + ' ' + s.bank).join(' · ')}`);
} else if (cmd === 'plan') {
  const q = Object.fromEntries(Object.keys(SER).map(s => [s, bankAll().filter(b => b.series === s).sort((a, b) => a.order - b.order)]));
  let d = vnToday() < ACAD.start ? ACAD.start : vnToday();
  for (let i = 0; i < 7 * (+args[0] || 4); i++, d = addDays(d, 1)) for (const s of Object.values(SER)) if (wd(d) === s.day) {
    const b = q[s.id][0] && waiting(q[s.id][0]) ? null : q[s.id].shift();
    console.log(d, s.dayVi.padEnd(9), s.short.padEnd(9), b ? `#${b.order} ${b.title} (${b.video ? 'video · ' : ''}${ACAD_FORMATS[b.format].vi})` : q[s.id][0] ? `— chờ ${q[s.id][0].draft ? 'duyệt bản nháp' : 'giọng tự đọc'} #${q[s.id][0].order} "${q[s.id][0].title}"` : '— (kho hết bài)');
  }
} else if (cmd === 'status') {
  const o = index(); console.log(`Giảng đường: ${o.eps.length} tập đã phát`); for (const s of Object.values(o.series)) console.log(`  ${s.name} (${s.dayVi}): kho ${s.bank} bài`);
} else {
  console.log('Dùng: add <file…> | due [--force nhan|nha] [--date d] | pending | index | plan [n] | status');
}
