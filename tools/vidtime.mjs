// VIDEO BÀI GIẢNG — gắn giây cho từng lệnh cảnh (ed.video.cues) và từng câu phụ đề (ed.video.sent).
//   Có giọng đọc: dùng mốc đầu lượt turns[i].t + độ dài turns[i].d (tools/audio.py ghi); có mốc từng từ turns[i].w = [[vị trí ký tự, giây], …] thì nội suy theo từ.
//   Chưa có giọng: ước tính 15 ký tự / giây (đo trên giọng tiếng Việt ElevenLabs, 03/12/2026), dấu câu tính thêm thời gian ngừng.
//   node tools/vidtime.mjs <ed.json…>   (ghi đè file, in tóm tắt)
import fs from 'node:fs';

const CPS = 15, GAP = 0.45, INTRO = 3.2;
const weightOf = ch => (/[.!?…]/.test(ch) ? 9 : /[,;:–]/.test(ch) ? 4 : 1);   // dấu câu = người đọc ngừng lại

/** giây tại vị trí ký tự `ch` của lượt `turn` */
function at(turn, ch, start, len) {
  const txt = turn.text || '';
  if (Array.isArray(turn.w) && turn.w.length > 1) {          // mốc từng từ (ElevenLabs có giờ từng ký tự / nhận dạng giọng)
    const w = turn.w; let k = 0;
    while (k < w.length - 1 && w[k + 1][0] <= ch) k++;
    const [c0, t0] = w[k], [c1, t1] = w[Math.min(k + 1, w.length - 1)];
    return +(c1 > c0 ? t0 + (t1 - t0) * Math.min(1, (ch - c0) / (c1 - c0)) : t0).toFixed(2);
  }
  let tot = 0, upto = 0;
  for (let i = 0; i < txt.length; i++) { const w = weightOf(txt[i]); tot += w; if (i < ch) upto += w; }
  return +(start + (tot ? upto / tot : 0) * len).toFixed(2);
}

/** chia câu cho phụ đề: theo dấu kết câu; câu dài > 110 ký tự tách thêm ở ; : */
function sentences(text) {
  const out = []; const re = /[^.!?…]+[.!?…]*\s*/g; let m;
  while ((m = re.exec(text))) {
    const s = m[0], base = m.index;
    if (s.trim().length <= 110) { if (s.trim()) out.push([base + s.length - s.trimStart().length, s.trim()]); continue; }
    let i = 0; const parts = s.split(/(?<=[;:])\s+/);
    for (const p of parts) { const off = s.indexOf(p, i); if (p.trim()) out.push([base + off, p.trim()]); i = off + p.length; }
  }
  return out;
}

export function vidTime(ed) {
  const v = ed.video, turns = ed.podcast?.turns || []; if (!v) return ed;
  const real = turns.some(t => t.t != null);
  const total = ed.podcast?.audio?.dur || 0;
  let clock = INTRO;
  const span = turns.map((t, i) => {
    if (real && t.t != null) {
      const nxt = turns.slice(i + 1).find(x => x.t != null);
      const len = t.d || (nxt ? nxt.t - t.t - GAP : Math.max(1, (total - 2.6) - t.t));
      return [t.t, len];
    }
    const len = Math.max(1, (t.text || '').length / CPS);
    const r = [clock, len]; clock += len + GAP; return r;
  });
  for (const c of v.cues) { const sp = span[c.turn]; if (sp) c.t = at(turns[c.turn], c.ch, sp[0], sp[1]); }
  v.sent = [];
  turns.forEach((t, i) => { for (const [ch, s] of sentences(t.text || '')) v.sent.push([at(t, ch, span[i][0], span[i][1]), s]); });
  v.timing = real ? (turns.some(t => Array.isArray(t.w)) ? 'words' : 'turns') : 'estimate';
  if (!real) v.dur = +(clock + 2.6).toFixed(1);
  return ed;
}

if (process.argv[1] && process.argv[1].endsWith('vidtime.mjs')) {
  for (const f of process.argv.slice(2)) {
    const ed = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!ed.video) { console.log(`${f}: không phải bài video — bỏ qua`); continue; }
    vidTime(ed);
    fs.writeFileSync(f, JSON.stringify(ed, null, 1) + '\n');
    console.log(`${f}: ${ed.video.cues.length} lệnh cảnh · ${ed.video.sent.length} câu phụ đề · mốc ${ed.video.timing}`);
  }
}
