// MMH Daily — TƯ LIỆU cho kịch bản (06/12/2026, người dùng: "bài hay hơn, sâu hơn, tự nhiên, không lặp — chỉ dùng Haiku").
// Haiku chỉ viết hay khi có đủ tư liệu thật ⇒ trước khi viết, GitHub Actions tải:
//   • bài gốc của 2–3 tin chính (tin tức) · • Wikipedia tiếng Anh (bài kiến thức, câu chuyện self-help) · • gói sản phẩm MANI công khai (context/kb).
// Máy Claude Code bị chặn các trang này — chỉ chạy được trên GitHub. Lỗi mạng ⇒ trả rỗng, không làm hỏng số báo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const UA = 'MMH-Daily-Podcast/1.0 (+https://github.com/ManiMedicalHanoi/MMH-Daily)';
const OFF = process.env.DAILY_NO_FETCH === '1';

async function get(url, ms = 15000) {
  if (OFF) return '';
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'vi,en;q=0.8' }, redirect: 'follow', signal: AbortSignal.timeout(ms) });
    if (!r.ok) return '';
    return await r.text();
  } catch { return ''; }
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”' };
const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, k) => ENT[k.toLowerCase()] ?? m);
const clean = s => decode(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Bài gốc của một tin: lấy các đoạn <p> dài trong thân bài (bỏ menu, chân trang, quảng cáo). */
export async function fetchText(url, max = 6000) {
  if (!/^https?:\/\//.test(url || '') || /news\.google\.|youtube\.com|youtu\.be/.test(url)) return '';
  let html = await get(url);
  if (!html) return '';
  html = html.replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|figure)[\s\S]*?<\/\1>/gi, ' ');
  const art = html.match(/<article[\s\S]*?<\/article>/i)?.[0] || html;
  const ps = [...art.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m => clean(m[1]))
    .filter(t => t.length > 60 && !/(bản quyền|copyright|đăng ký nhận|subscribe|cookie|quảng cáo|theo dõi chúng tôi|follow us|liên hệ|hotline)/i.test(t));
  const seen = new Set(), out = [];
  for (const p of ps) { if (seen.has(p)) continue; seen.add(p); out.push(p); if (out.join('\n').length > max) break; }
  const txt = out.join('\n').slice(0, max);
  return txt.length > 300 ? txt : '';
}

/** Wikipedia tiếng Anh: mỗi truy vấn ⇒ bài khớp nhất ⇒ phần chữ (bỏ References, See also…). */
export async function wiki(queries, { per = 7000, n = 3 } = {}) {
  const out = [], got = new Set();
  for (const q of (queries || []).slice(0, n + 2)) {
    if (out.length >= n) break;
    const s = await get(`https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=2&format=json&srsearch=${encodeURIComponent(q)}`);
    let hits = []; try { hits = JSON.parse(s).query.search.map(x => x.title); } catch { continue; }
    const title = hits.find(t => !got.has(t)); if (!title) continue;
    got.add(title);
    const e = await get(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(title)}`);
    let text = ''; try { text = Object.values(JSON.parse(e).query.pages)[0].extract || ''; } catch { continue; }
    text = text.split(/\n==+ ?(See also|References|External links|Further reading|Notes|Bibliography|Sources) ?==+/)[0].replace(/\n{2,}/g, '\n').trim();
    if (text.length > 400) out.push({ title, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')), text: text.slice(0, per) });
  }
  return out;
}

/* ── Tiến độ các tuyến bài (bài kiến thức theo lộ trình data/acad/syllabus.json, người kể chuyện self-help) — data/progress.json ── */
const PROG_F = path.join(ROOT, 'data', 'progress.json');
export function loadProgress() {
  const p = readJson(PROG_F, null);
  if (p) return p;
  // lần đầu: những người đã kể ở Iron Discipline cũ (bản ngắn) coi như đã dùng
  const used = [];
  const eps = path.join(ROOT, 'data', 'grit', 'eps');
  for (const f of fs.existsSync(eps) ? fs.readdirSync(eps) : []) { const g = readJson(path.join(eps, f), {}); if (g.person) used.push(g.person); }
  return { know: { nhan: [], nha: [], mani: [] }, people: used };
}
export const saveProgress = p => fs.writeFileSync(PROG_F, JSON.stringify(p, null, 1));

/* Gói tư liệu sản phẩm MANI (context/kb — trích từ trang wiki CÔNG KHAI của MMH Library: catalogue, IFU, technical sheet; không giá, không tài liệu mật).
   Bài sản phẩm KHÔNG có gói tư liệu ⇒ bỏ qua (Haiku không được tự đoán thông số sản phẩm). */
const KB = readJson(path.join(ROOT, 'context', 'kb', 'index.json'), { slugs: {} });
export function kbFor(slug) {
  const files = KB.slugs[slug] || [];
  return files.map(f => { try { return { f, text: fs.readFileSync(path.join(ROOT, 'context', 'kb', f), 'utf8') }; } catch { return null; } }).filter(Boolean);
}

/** Bài kiến thức kế tiếp của 1 tuyến (nhan · nha · mani). mani: chỉ bài có gói tư liệu. */
export function nextKnow(series, prog) {
  const syl = readJson(path.join(ROOT, 'data', 'acad', 'syllabus.json'), {})[series] || [];
  const done = new Set(prog.know?.[series] || []);
  const all = syl.flatMap(m => m.eps.map((e, i) => ({ ...e, module: m.name.replace(/^Chặng \d+ · /, ''), moduleWhy: m.why, part: i + 1, of: m.eps.length })));
  const ok = e => !done.has(e.slug) && (series !== 'mani' || kbFor(e.slug).length || e.slug === 'mani-01-mani-la-ai');
  let ep = all.find(ok);
  if (!ep) { // đi hết lộ trình ⇒ học lại từ đầu (bài viết mới, cách trình bày khác)
    prog.know[series] = []; ep = all.find(e => series !== 'mani' || kbFor(e.slug).length || e.slug === 'mani-01-mani-la-ai');
  }
  if (!ep) return null;
  const prev = all[all.indexOf(ep) - 1], next = all[all.indexOf(ep) + 1];
  return { ...ep, series, prev: prev?.t, next: next?.t };
}

/** Bài giảng tiếng Việt đã viết + kiểm (Giảng đường cũ) cùng chủ đề ⇒ tư liệu chính, đáng tin nhất. */
export function acadSource(slug) {
  const dirs = [path.join(ROOT, 'data', 'acad', 'bank'), path.join(ROOT, 'data', 'acad', 'eps')];
  for (const d of dirs) for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []) {
    const g = readJson(path.join(d, f), null); if (!g || g.slug !== slug) continue;
    const lines = (g.turns || g.podcast?.turns || []).map(t => `${t.sp}: ${t.text}`).join('\n');
    return { title: g.title, key: g.key, terms: (g.terms || []).map(t => `${t.vi} = ${t.en}${t.note ? ' (' + t.note + ')' : ''}`), text: lines.slice(0, 14000) };
  }
  return null;
}

/* Người cho câu chuyện self-help: kho Iron Discipline đã kiểm sự kiện trước (data/grit/bank), rồi danh sách dưới (sự kiện lấy từ Wikipedia lúc viết). */
const PEOPLE = [
  ['Ichiro Suzuki', 'Japanese baseball player, record hitter'], ['Jiro Ono', 'Sushi chef, Sukiyabashi Jiro'], ['Akio Morita', 'Co-founder of Sony'],
  ['Taiichi Ohno', 'Engineer behind the Toyota Production System'], ['Sakichi Toyoda', 'Inventor, founder of Toyoda Automatic Loom Works'],
  ['Phil Knight', 'Co-founder of Nike'], ['Yvon Chouinard', 'Founder of Patagonia'], ['Marie Curie', 'Physicist and chemist, two Nobel Prizes'],
  ['Florence Nightingale', 'Founder of modern nursing'], ['Abraham Lincoln', '16th President of the United States'], ['Theodore Roosevelt', '26th President of the United States'],
  ['Ernest Shackleton', 'Antarctic explorer, Endurance expedition'], ['Viktor Frankl', 'Psychiatrist, author of Man\'s Search for Meaning'],
  ['Lee Kuan Yew', 'First Prime Minister of Singapore'], ['Ratan Tata', 'Chairman of Tata Group'], ['Warren Buffett', 'Investor, Berkshire Hathaway'],
  ['Kobe Bryant', 'Basketball player, Los Angeles Lakers'], ['Shigeru Miyamoto', 'Game designer at Nintendo'], ['Ingvar Kamprad', 'Founder of IKEA'],
  ['Wilma Rudolph', 'Olympic sprinter who overcame polio'], ['Ludwig van Beethoven', 'Composer who kept writing after losing his hearing'], ['Booker T. Washington', 'Educator, founder of Tuskegee Institute'],
];
export function nextPerson(prog) {
  const used = new Set(prog.people || []);
  const bankDir = path.join(ROOT, 'data', 'grit', 'bank');
  const bank = (fs.existsSync(bankDir) ? fs.readdirSync(bankDir) : []).map(f => readJson(path.join(bankDir, f), null)).filter(Boolean).sort((a, b) => (a.order || 0) - (b.order || 0));
  const b = bank.find(g => !used.has(g.person));
  if (b) return { name: b.person, field: b.field?.en || '', years: b.years || '', facts: b.facts || [], lesson: b.lesson?.en || '', story: (b.turns || []).map(t => t.text).join(' '), src: 'bank' };
  const p = PEOPLE.find(([n]) => !used.has(n)) || PEOPLE[(prog.people || []).length % PEOPLE.length];
  return { name: p[0], field: p[1], facts: [], src: 'list' };
}
