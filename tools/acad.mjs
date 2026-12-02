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
  const hosts = SER[src.series].hosts.map(h => h.id);
  const turns = src.lines.map((l, i) => {
    const [sp, say] = Array.isArray(l) ? l : [l.sp, l.say];
    if (!hosts.includes(sp)) err(`lượt ${i}: người nói phải là ${hosts.join(' / ')}`);
    if (!say || !String(say).trim()) err(`lượt ${i}: trống`);
    const tags = String(say).match(/\[([a-z ,'-]+)\]/gi) || [];
    if (tags.length > 1) err(`lượt ${i}: quá 1 thẻ cảm xúc`);
    for (const t of tags) if (!TAGS.includes(t.slice(1, -1).toLowerCase())) err(`lượt ${i}: thẻ lạ ${t} (dùng: ${TAGS.join(', ')})`);
    if (syl(say) > 170) err(`lượt ${i}: dài ${syl(say)} chữ — tách lượt (≤ 170)`);
    return { sp, say: String(say).trim(), text: clean(say) };
  });
  const W = turns.reduce((a, t) => a + syl(t.text), 0);
  if (W < 1300 || W > 2600) err(`kịch bản ${W} chữ — cần 1.300–2.600 (khoảng 8–15 phút)`);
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
  return { slug: src.slug, series: src.series, order: src.order, module: m, format: src.format, title: src.title, intro: src.intro, goals: src.goals, key: src.key,
    terms, sources: srcs, next: src.next || '', words: W, turns, quiz, fictional: !!src.fictional, push: pushSum(src) };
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
    podcast: { show: 'acad-' + b.series, name: `${ACAD.name} · ${S.name}`, lang: 'vi', hosts: S.hosts, color: S.color, rate: ACAD.rate,
      title: `${S.name} — Tập ${n}: ${b.title}`, desc: S.desc, words: b.words, turns: b.turns },
  };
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
    eps: eps.map(e => ({ date: e.date, series: e.series, ep: e.ep, slug: e.slug, module: e.module, format: e.format, formatVi: e.formatVi, title: e.title, sum: e.push || '',
      words: e.podcast.words, dur: e.podcast.audio?.dur || 0, quiz: e.quiz?.length || 0 })) };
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
const next = s => bankAll().filter(b => b.series === s).sort((a, b) => a.order - b.order)[0];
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
      wr(path.join(BANK, b.slug + '.json'), b);
      console.log(`✓ ${b.series} #${b.order} ${b.slug} · ${ACAD_FORMATS[b.format].vi} · ${b.words} chữ (~${Math.round(b.words / 165)} phút) · ${b.turns.length} lượt · ${b.terms.length} thuật ngữ · ${b.quiz.length} câu hỏi · ${b.sources.length} nguồn`);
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
    if (!b) { console.log(`::warning::Giảng đường · ${SER[s].name}: hết bài trong kho data/acad/bank — cần viết thêm (ACADEMY.md)`); continue; }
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
    const b = q[s.id].shift(); console.log(d, s.dayVi.padEnd(9), s.short.padEnd(9), b ? `#${b.order} ${b.title} (${ACAD_FORMATS[b.format].vi})` : '— (kho hết bài)');
  }
} else if (cmd === 'status') {
  const o = index(); console.log(`Giảng đường: ${o.eps.length} tập đã phát`); for (const s of Object.values(o.series)) console.log(`  ${s.name} (${s.dayVi}): kho ${s.bank} bài`);
} else {
  console.log('Dùng: add <file…> | due [--force nhan|nha] [--date d] | pending | index | plan [n] | status');
}
