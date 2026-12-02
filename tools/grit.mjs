// IRON DISCIPLINE — podcast self-help ngắn (29/11/2026, người dùng yêu cầu). Xem GRIT.md.
// Kho bài đã viết sẵn: data/grit/bank/<slug>.json  ⇒  phát hành: data/grit/eps/<ngày>.json (+ data/grit/index.json)  ⇒  GitHub Actions tạo giọng (tools/audio.py).
// Lịch: mỗi tuần (thứ Hai → Chủ nhật, giờ VN) 1 hoặc 2 tập vào ngày NGẪU NHIÊN (T2–T7); số tập + ngày rút từ mã băm của tuần ⇒ ổn định trong tuần, không ai đoán trước.
//   Lượt chạy bị lỡ ngày (GitHub trễ) ⇒ ngày sau bù. Một ngày tối đa 1 tập.
//
//   node tools/grit.mjs add <nguồn.json…>     kiểm + chuẩn hoá bài viết (định dạng: GRIT.md) ⇒ data/grit/bank/
//   node tools/grit.mjs due [--force] [--date yyyy-mm-dd]   hôm nay đến lịch ⇒ phát hành 1 bài từ kho (in RELEASED=<ngày>)
//   node tools/grit.mjs pending               các tập chưa có giọng đọc (mỗi dòng 1 ngày)
//   node tools/grit.mjs index                 dựng lại data/grit/index.json
//   node tools/grit.mjs plan [số tuần]        xem lịch các tuần tới
//   node tools/grit.mjs status
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRIT } from './shows.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data', 'grit'), BANK = path.join(DIR, 'bank'), EPS = path.join(DIR, 'eps');
const TAGS = ['serious', 'thoughtful', 'softly', 'determined', 'intense', 'warmly', 'firmly', 'slowly'];
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const wr = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };
const ls = d => (fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).sort() : []);
const vnToday = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const addDays = (ds, n) => new Date(Date.parse(ds + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = ds => { const d = new Date(ds + 'T00:00:00Z').getUTCDay(); return d === 0 ? 7 : d; };   // T2 = 1 … CN = 7
const monday = ds => addDays(ds, 1 - dow(ds));
const clean = s => String(s || '').replace(/\[[a-z ,'-]+\]\s*/gi, '').replace(/\s+/g, ' ').trim();
const norm = s => clean(s).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const words = s => clean(s).split(/\s+/).filter(Boolean).length;

function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
/** Lịch tuần có thứ Hai = mon: [các thứ phát hành (1 = T2 … 6 = T7)] — 1 tập (~55% số tuần) hoặc 2 tập (cách nhau ≥ 2 ngày). */
export function plan(mon) {
  let h = hash('iron-discipline:' + mon);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  // từ tuần 07/12/2026: chừa thứ Tư (Nhãn khoa) + thứ Sáu (Sản phẩm MANI) cho nhánh tiếng Việt (tools/acad.mjs) ⇒ ngày không có 2 podcast phụ
  const pool = mon >= '2026-12-07' ? [1, 2, 4, 6] : [1, 2, 3, 4, 5, 6], pick = () => pool[Math.floor(rnd() * pool.length)];
  const n = rnd() < 0.45 ? 2 : 1, days = [pick()];
  while (days.length < n) { const d = pick(); if (days.every(x => Math.abs(x - d) >= 2)) days.push(d); }
  return days.sort((a, b) => a - b);
}

/* ── add: nguồn ⇒ bài trong kho (lượt lời, chữ sạch, vị trí từ / câu hỏi trong kịch bản) ── */
function build(src, file) {
  const err = m => { throw new Error(`${path.basename(file)}: ${m}`); };
  for (const k of ['slug', 'person', 'field', 'title', 'intro', 'lesson', 'action', 'lines', 'study']) if (!src[k]) err('thiếu ' + k);
  if (!/^[a-z0-9-]+$/.test(src.slug)) err('slug chỉ gồm a-z 0-9 -');
  for (const k of ['title', 'intro', 'lesson', 'action']) if (!src[k].en || !src[k].vi) err(k + ' cần en + vi');
  const turns = src.lines.map((l, i) => {
    const [say, vi, rep] = Array.isArray(l) ? l : [l.say, l.vi, l.rep];
    if (!say || !vi) err(`lượt ${i}: thiếu chữ / phụ đề Việt`);
    const tags = String(say).match(/\[([a-z ,'-]+)\]/gi) || [];
    if (tags.length > 1) err(`lượt ${i}: quá 1 thẻ cảm xúc`);
    if (tags.length && rep) err(`lượt ${i}: câu nói theo không có thẻ`);
    for (const t of tags) if (!TAGS.includes(t.slice(1, -1).toLowerCase())) err(`lượt ${i}: thẻ lạ ${t} (dùng: ${TAGS.join(', ')})`);
    if (/\[/.test(vi)) err(`lượt ${i}: phụ đề Việt không có thẻ`);
    const t = { sp: 'A', say: String(say).trim(), text: clean(say), vi: String(vi).trim() };
    if (rep) t.rep = true;
    return t;
  });
  const W = turns.reduce((a, t) => a + words(t.text), 0);
  if (W < 300 || W > 800) err(`kịch bản ${W} từ — cần 300–800 (khoảng 3–5 phút)`);
  const find = (needle, what) => {
    const n = norm(needle); if (!n) err(what + ': trống');
    const i = turns.findIndex(t => norm(t.text).includes(n));
    if (i < 0) err(`${what}: "${needle}" không có trong kịch bản`);
    return i;
  };
  const st = src.study;
  const out = {
    words: (st.words || []).map(w => ({ en: w.en, vi: w.vi, ex: turns[find(w.ex || w.en, 'từ ' + w.en)].text, turn: find(w.ex || w.en, 'từ ' + w.en) })),
    phrases: (st.phrases || []).map(p => ({ en: p.en, vi: p.vi, use: p.use || '', turn: find(p.at || p.en, 'cụm ' + p.en) })),
    grammar: (st.grammar || []).map(g => ({ p: g.p, vi: g.vi, ex: turns[find(g.ex, 'ngữ pháp ' + g.p)].text, turn: find(g.ex, 'ngữ pháp ' + g.p) })),
    quiz: (st.quiz || []).map((q, k) => {
      if (!Array.isArray(q.opts) || q.opts.length !== 4 || !(q.a >= 0 && q.a < 4)) err(`câu hỏi ${k}: cần 4 lựa chọn + a 0–3`);
      // xáo vị trí đáp án đúng (ổn định theo bài + câu) để người học không đoán theo vị trí
      const right = q.opts[q.a], opts = q.opts.map((o, j) => [hash(src.slug + k + o), o]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
      return { kind: q.kind || 'detail', q: q.q, opts, a: opts.indexOf(right), why: q.why || '', turn: find(q.at, 'câu hỏi ' + k) };
    }),
  };
  if (out.words.length < 5 || out.quiz.length < 4) err('bài học cần ≥ 5 từ, ≥ 4 câu hỏi');
  return { slug: src.slug, order: src.order ?? 99, person: src.person, years: src.years || '', field: src.field, title: src.title, intro: src.intro,
    lesson: src.lesson, action: src.action, facts: src.facts || [], words: W, turns, study: out };
}

function release(b, date) {
  const eps = ls(EPS);
  const ed = {
    date, series: 'grit', ep: eps.length + 1, slug: b.slug, person: b.person, years: b.years, field: b.field,
    title: b.title, intro: b.intro, lesson: b.lesson, action: b.action, facts: b.facts, updated: new Date().toISOString(),
    podcast: { show: GRIT.id, name: GRIT.name, hosts: GRIT.hosts, color: GRIT.color, rate: GRIT.rate, title: `${GRIT.name}: ${b.title.en}`, desc: GRIT.desc, words: b.words, turns: b.turns },
    study: b.study,
  };
  wr(path.join(EPS, date + '.json'), ed);
  fs.unlinkSync(path.join(BANK, b.slug + '.json'));
  index();
  return ed;
}

function index() {
  const eps = ls(EPS).map(f => rd(path.join(EPS, f))).sort((a, b) => b.date.localeCompare(a.date));
  const o = { updated: new Date().toISOString(), series: { id: GRIT.id, name: GRIT.name, vi: GRIT.vi, color: GRIT.color, desc: GRIT.desc, host: GRIT.hosts[0].name },
    bank: ls(BANK).length,
    eps: eps.map(e => ({ date: e.date, ep: e.ep, slug: e.slug, person: e.person, years: e.years, field: e.field, title: e.title, words: e.podcast.words,
      dur: e.podcast.audio?.dur || 0, study: e.study?.quiz?.length || 0 })) };
  wr(path.join(DIR, 'index.json'), o);
  return o;
}

const [cmd, ...args] = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (cmd === 'add') {
  const files = args.filter(a => a.endsWith('.json'));
  if (!files.length) { console.error('Cần file nguồn .json'); process.exit(1); }
  let bad = 0;
  for (const f of files) {
    try {
      const b = build(rd(f), f);
      if (fs.existsSync(path.join(EPS)) && ls(EPS).some(x => rd(path.join(EPS, x)).slug === b.slug)) throw new Error(`${b.slug}: đã phát hành rồi`);
      wr(path.join(BANK, b.slug + '.json'), b);
      console.log(`✓ ${b.slug} · ${b.person} · ${b.words} từ · ${b.turns.length} lượt · ${b.study.words.length} từ khoá · ${b.study.quiz.length} câu hỏi`);
    } catch (e) { bad++; console.error('✗ ' + e.message); }
  }
  index();
  process.exit(bad ? 1 : 0);
} else if (cmd === 'due') {
  const today = opt('--date') || vnToday(), force = args.includes('--force');
  const eps = ls(EPS).map(f => f.slice(0, 10));
  const say = d => { console.log('RELEASED=' + d); if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, 'GRIT_RELEASED=' + d + '\n'); };
  if (eps.includes(today)) { console.log(`Iron Discipline: hôm nay (${today}) đã có tập — bỏ qua`); process.exit(0); }
  const mon = monday(today), days = plan(mon), d = dow(today);
  const dueN = days.filter(x => x <= d).length, doneN = eps.filter(x => x >= mon && x <= addDays(mon, 6)).length;
  if (!force && dueN <= doneN) { console.log(`Iron Discipline: tuần ${mon} lịch T${days.map(x => x + 1).join(', T')} · đã phát ${doneN} — hôm nay không phát`); process.exit(0); }
  const bank = ls(BANK).map(f => rd(path.join(BANK, f))).sort((a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug));
  if (!bank.length) { console.log('::warning::Iron Discipline: hết bài trong kho data/grit/bank — cần viết thêm (GRIT.md)'); process.exit(0); }
  const ed = release(bank[0], today);
  console.log(`Iron Discipline tập ${ed.ep}: ${ed.person} — ${ed.title.en} (còn ${bank.length - 1} bài trong kho)`);
  if (bank.length - 1 <= 2) console.log('::warning::Iron Discipline: kho chỉ còn ' + (bank.length - 1) + ' bài — nhờ Claude viết thêm (GRIT.md)');
  say(today);
} else if (cmd === 'pending') {
  for (const f of ls(EPS)) if (!rd(path.join(EPS, f)).podcast.audio) console.log(f.slice(0, 10));
} else if (cmd === 'index') {
  const o = index(); console.log(`index: ${o.eps.length} tập · kho ${o.bank} bài`);
} else if (cmd === 'plan') {
  let mon = monday(vnToday());
  const T = ['', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  for (let i = 0; i < (+args[0] || 8); i++, mon = addDays(mon, 7)) console.log(mon, plan(mon).map(x => `${T[x]} ${addDays(mon, x - 1).slice(5)}`).join(' · '));
} else if (cmd === 'status') {
  const o = index(); console.log(`Iron Discipline: ${o.eps.length} tập đã phát · ${o.bank} bài trong kho`); o.eps.slice(0, 5).forEach(e => console.log(' ', e.date, e.person, '—', e.title.en, e.dur ? Math.round(e.dur) + 's' : '(chưa có giọng)'));
} else {
  console.log('Dùng: add <file…> | due [--force] [--date d] | pending | index | plan [n] | status');
}
