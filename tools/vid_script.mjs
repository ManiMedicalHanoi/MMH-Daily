// VIDEO BÀI GIẢNG — xuất KỊCH BẢN ĐỌC (HTML → PDF A4) cho người dùng tự ghi âm, và để duyệt nội dung.
//   node tools/vid_script.mjs <data/acad/bank/<slug>.json> [thư mục ra]   ⇒ <slug>-kich-ban.html + .pdf (cần Playwright)
// Mỗi đoạn = 1 lượt lời; đầu mỗi cảnh có nhãn cảnh + chương (để người đọc ngắt nghỉ đúng chỗ đổi hình). Dấu {…} không in ra.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const SAY = {   // cách đọc tên riêng / thuật ngữ nước ngoài hay gặp trong bài giảng (bổ sung dần)
  Schwalbe: 'sơ-van-bơ', Schlemm: 'sơ-lem', Descemet: 'đơ-xơ-mê', 'pars plana': 'pác-xơ pla-na', Zinn: 'din',
  'carbonic anhydrase': 'các-bô-níc an-hi-đra-dơ', prostaglandin: 'pờ-rốt-ta-glan-đin', pilocarpine: 'pi-lô-các-pin', beta: 'bê-ta',
  MANI: 'ma-ni', Phaco: 'pha-cô', MIGS: 'mích', laser: 'la-de', OCT: 'ô xê tê',
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function scriptHtml(b) {
  const sc = Object.fromEntries((b.video?.scenes || []).map(s => [s.id, s]));
  const starts = {};
  for (const c of b.video?.cues || []) if (c.op === 's') (starts[c.turn] = starts[c.turn] || []).push({ ch: c.ch, s: sc[c.a] });
  const used = Object.keys(SAY).filter(k => b.turns.some(t => t.text.toLowerCase().includes(k.toLowerCase())));
  let n = 0, lastCh = '';
  const paras = b.turns.map((t, i) => {
    const marks = (starts[i] || []).sort((x, y) => x.ch - y.ch);
    let txt = '', at = 0;
    for (const m of marks) {
      txt += esc(t.text.slice(at, m.ch));
      const chap = m.s.ch && m.s.ch !== lastCh ? m.s.ch : ''; if (chap) lastCh = chap;
      txt += `${at || m.ch ? '<br>' : ''}<span class="cue">${chap ? `<b>${++n}. ${esc(chap)}</b> · ` : ''}${m.s.title ? 'hình: ' + esc(m.s.title) : 'đổi hình'}</span>`;
      at = m.ch;
    }
    txt += esc(t.text.slice(at));
    for (const k of used) txt = txt.replace(new RegExp(`(${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<u>$1</u>');
    return `<p><i>${i + 1}</i>${txt}</p>`;
  }).join('');
  const words = b.turns.reduce((a, t) => a + t.text.split(/\s+/).filter(Boolean).length, 0);
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Kịch bản đọc — ${esc(b.title)}</title><style>
  @page{size:A4;margin:16mm 16mm 18mm}
  body{font:12.5pt/1.62 "Aptos","Segoe UI",Inter,Arial,sans-serif;color:#14232B;margin:0}
  h1{font-size:19pt;line-height:1.25;margin:0 0 4pt;color:#1F4D5C} .k{font:600 9pt Inter,Arial;letter-spacing:1.5pt;text-transform:uppercase;color:#1F6F78}
  .meta{color:#4A5B66;font-size:10pt;margin:2pt 0 10pt}
  .box{border:1px solid #BCD4E6;border-radius:6pt;padding:8pt 11pt;margin:8pt 0;font-size:10.5pt;line-height:1.5;break-inside:avoid}
  .box b{color:#1F4D5C} .box ul{margin:4pt 0 0 14pt;padding:0}
  p{margin:0 0 9pt;padding-left:22pt;position:relative} p i{position:absolute;left:0;top:2pt;font:600 8.5pt Inter,Arial;color:#8A99A3;font-style:normal}
  .cue{display:inline-block;margin:2pt 0 3pt;padding:1pt 7pt;border-radius:4pt;background:#EEF5F7;color:#1F6F78;font:500 9pt Inter,Arial}
  .cue b{color:#14232B} u{text-decoration:none;border-bottom:1.5px dotted #1F6F78}
  </style></head><body>
  <div class="k">Kịch bản đọc · Video bài giảng</div><h1>${esc(b.title)}</h1>
  <div class="meta">Nhãn khoa chuyên sâu · ${esc(b.module?.name || '')} · bài ${b.order} · ${words.toLocaleString('vi-VN')} chữ · khoảng ${Math.round(words / 165)} phút đọc</div>
  <div class="box"><b>Cách ghi âm</b><ul>
    <li>Phòng yên tĩnh, điện thoại cách miệng khoảng 30 cm, giọng rõ, nhịp đều như giảng bài. Ghi cả bài hoặc chia theo các mục đánh số.</li>
    <li>Đọc vấp: dừng khoảng 2 giây rồi đọc lại <b>cả câu</b> đó — hệ thống tự cắt đoạn vấp.</li>
    <li>Ô màu xanh <span class="cue">hình: …</span> là chỗ đổi hình trên video — ngừng nửa nhịp. Không đọc chữ trong ô.</li>
    <li>Gửi file (m4a / mp3) vào phiên Claude; hệ thống tự khớp hình theo giọng của bạn.</li></ul></div>
  ${used.length ? `<div class="box"><b>Cách đọc</b> (từ gạch chân trong bài): ${used.map(k => `${esc(k)} — <i>${esc(SAY[k])}</i>`).join(' · ')}</div>` : ''}
  ${paras}</body></html>`;
}

if (process.argv[1] && process.argv[1].endsWith('vid_script.mjs')) {
  const f = process.argv[2], out = process.argv[3] || path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'docs', 'video');
  const b = JSON.parse(fs.readFileSync(f, 'utf8'));
  fs.mkdirSync(out, { recursive: true });
  const html = path.join(out, `${b.slug}-kich-ban.html`);
  fs.writeFileSync(html, scriptHtml(b));
  let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {}
  if (chromium) {
    const br = await chromium.launch(); const p = await br.newPage();
    await p.goto('file://' + path.resolve(html)); await p.pdf({ path: html.replace(/\.html$/, '.pdf'), format: 'A4', printBackground: true });
    await br.close(); console.log('✓', html.replace(/\.html$/, '.pdf'));
  } else console.log('✓', html, '(không có Playwright — chưa xuất PDF)');
}
