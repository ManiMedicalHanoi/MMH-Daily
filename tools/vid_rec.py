#!/usr/bin/env python3
"""VIDEO BÀI GIẢNG — dùng GIỌNG TỰ ĐỌC của người dùng thay cho ElevenLabs.

Người dùng đọc kịch bản (docs/video/<slug>-kich-ban.*) bằng điện thoại, gửi 1 hoặc nhiều file ghi âm (theo thứ tự).
Công cụ này (chạy trên GitHub Actions — workflow "Video bài giảng — giọng tự đọc"):
  1. ghép các file, lọc tạp âm, cắt khoảng lặng đầu / cuối;
  2. nhận dạng giọng nói (faster-whisper, tiếng Việt) lấy giờ từng từ;
  3. khớp với lời giảng trong kịch bản: từ khớp ⇒ mốc thời gian (turns[i].t / d / w) cho tools/vidtime.mjs;
     đoạn đọc vấp / đọc lặp (≥ 3 từ không có trong kịch bản, giữa 2 đoạn khớp) ⇒ cắt khỏi âm thanh;
     đoạn kịch bản không thấy trong bản ghi ⇒ liệt kê để đọc bổ sung hoặc sửa phụ đề;
  4. thêm nhạc hiệu mở / kết như podcast, chuẩn âm lượng -16 LUFS, MP3 mono 64 kbps.

Chạy: python3 tools/vid_rec.py --ed data/acad/bank/<slug>.json --rec a.m4a [b.m4a …] --out audio/acad/rec-<slug>.mp3 [--model medium]
Ghi lại file bài (turns[i].t/d/w + rec{dur, bytes, miss}) — URL bản phát do workflow điền.
"""
import argparse, difflib, json, re, subprocess, sys, tempfile, unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio as A   # dùng chung nhạc hiệu, đo độ dài, chạy ffmpeg

GAP_CUT = 3          # ≥ 3 từ thừa liên tiếp (đọc vấp / đọc lại) ⇒ cắt
PAD = 0.12           # giữ lề khi cắt (giây)


def norm(w):
    w = unicodedata.normalize('NFC', w.lower())
    return re.sub(r'[^\w]+', '', w)


def script_tokens(turns):
    """[(lượt, vị trí ký tự, từ chuẩn hoá)] theo thứ tự lời giảng."""
    out = []
    for ti, t in enumerate(turns):
        for m in re.finditer(r'\S+', t.get('text', '')):
            n = norm(m.group())
            if n:
                out.append((ti, m.start(), n))
    return out


def transcribe(wav, model_name):
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device='cpu', compute_type='int8')
    segs, info = model.transcribe(str(wav), language='vi', word_timestamps=True, vad_filter=True, beam_size=5)
    words = []
    for s in segs:
        for w in s.words or []:
            n = norm(w.word)
            if n:
                words.append((n, w.start, w.end))
    print(f'Nhận dạng: {len(words)} từ · {info.duration / 60:.1f} phút')
    return words


def align(stoks, words):
    """Khớp chuỗi từ kịch bản với chuỗi từ nhận dạng. Trả về: ánh xạ chỉ số từ kịch bản ⇒ chỉ số từ ghi âm, các đoạn ghi âm thừa, các đoạn kịch bản thiếu."""
    a, b = [x[2] for x in stoks], [x[0] for x in words]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    match, extra, miss = {}, [], []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1):
                match[i1 + k] = j1 + k
        elif tag == 'replace':                      # đọc khác chữ (sai chính tả nhận dạng, đọc số…) ⇒ ghép vị trí theo tỉ lệ
            for k in range(i2 - i1):
                match[i1 + k] = j1 + min(j2 - j1 - 1, round(k * (j2 - j1) / max(1, i2 - i1)))
            if (j2 - j1) - (i2 - i1) >= GAP_CUT:
                extra.append((j1 + (i2 - i1), j2))
        elif tag == 'insert' and j2 - j1 >= GAP_CUT:
            extra.append((j1, j2))
        elif tag == 'delete' and i2 - i1 >= 2:
            miss.append((i1, i2))
    return match, extra, miss


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ed', required=True)
    ap.add_argument('--rec', nargs='+', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--model', default='medium')
    ap.add_argument('--words', help='(thử nghiệm) file JSON [[từ, bắt đầu, kết thúc], …] thay cho bước nhận dạng')
    o = ap.parse_args()
    ed_path = Path(o.ed)
    ed = json.loads(ed_path.read_text())
    turns = ed['podcast']['turns'] if 'podcast' in ed else ed['turns']
    tmp = Path(tempfile.mkdtemp())

    # 1. ghép + lọc tạp âm + cắt lặng đầu / cuối
    raw = tmp / 'raw.wav'
    inputs = sum([['-i', r] for r in o.rec], [])
    A.run(['ffmpeg', '-y', *inputs, '-filter_complex', f"{''.join(f'[{i}:a]' for i in range(len(o.rec)))}concat=n={len(o.rec)}:v=0:a=1[a]", '-map', '[a]',
           '-ar', str(A.SR), '-ac', '1', str(raw)])
    clean = tmp / 'clean.wav'
    A.run(['ffmpeg', '-y', '-i', str(raw), '-af',
           'highpass=f=80,afftdn=nf=-25,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.2,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.3,areverse',
           str(clean)])

    # 2. nhận dạng
    words = json.loads(Path(o.words).read_text()) if o.words else transcribe(clean, o.model)
    words = [(norm(w[0]), float(w[1]), float(w[2])) for w in words if norm(w[0])]

    # 3. khớp kịch bản
    stoks = script_tokens(turns)
    match, extra, miss = align(stoks, words)
    cover = len(match) / max(1, len(stoks))
    print(f'Khớp {len(match)}/{len(stoks)} từ ({cover:.0%}) · đoạn thừa cắt bỏ: {len(extra)} · đoạn thiếu: {len(miss)}')
    if cover < 0.6:
        sys.exit('Bản ghi khớp quá ít với kịch bản (< 60%) — kiểm tra lại file ghi âm có đúng bài không.')

    # đoạn cắt (giây) + hàm đổi giờ sau khi cắt
    cuts = []
    for j1, j2 in extra:
        s, e = words[j1][1] - PAD, words[j2 - 1][2] + PAD
        if j2 < len(words): e = min(e, words[j2][1] - 0.05)
        if e - s > 0.3: cuts.append((max(0, s), e))
    cuts.sort()
    def shift(t):
        return t - sum(min(e, t) - s for s, e in cuts if s < t)

    # 4. âm thanh cuối: bỏ đoạn cắt, nhạc hiệu mở / kết, chuẩn âm lượng
    body = tmp / 'body.wav'
    if cuts:
        keep, last = [], 0.0
        for s, e in cuts:
            if s > last: keep.append((last, s))
            last = e
        keep.append((last, None))
        parts = ''.join(f"[0:a]atrim=start={a:.3f}{f':end={b:.3f}' if b else ''},asetpts=PTS-STARTPTS[k{i}];" for i, (a, b) in enumerate(keep))
        A.run(['ffmpeg', '-y', '-i', str(clean), '-filter_complex', parts + ''.join(f'[k{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1[a]', '-map', '[a]', str(body)])
    else:
        body = clean
    show = ed.get('podcast', {}).get('show') or ('acad-' + ed.get('series', 'nhan'))
    notes = A.CHORDS.get(show, A.CHORDS['briefing'])
    intro, outro, gap = tmp / 'intro.wav', tmp / 'outro.wav', tmp / 'gap.wav'
    A.jingle(intro, notes, 3.2); A.jingle(outro, notes, 2.6, rev=True); A.silence(gap, 0.7)
    off = A.dur(intro)
    lst = tmp / 'list.txt'
    lst.write_text(''.join(f"file '{p}'\n" for p in [intro, body, gap, outro]))
    cat = tmp / 'cat.wav'
    A.run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(cat)])
    mp3 = Path(o.out); mp3.parent.mkdir(parents=True, exist_ok=True)
    A.run(['ffmpeg', '-y', '-i', str(cat), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(A.SR), '-ac', '1', '-b:a', '64k', '-metadata', f"title={ed.get('title', '')}", str(mp3)])

    # 5. mốc thời gian cho vidtime: đầu từng từ khớp
    per = {}
    for si, (ti, ch, _) in enumerate(stoks):
        if si in match:
            per.setdefault(ti, []).append([ch, round(off + shift(words[match[si]][1]), 2)])
    starts = {ti: w[0][1] for ti, w in per.items()}
    for ti, t in enumerate(turns):
        w = per.get(ti)
        if w:
            t['t'] = w[0][1]; t['w'] = w
            nxt = next((starts[k] for k in range(ti + 1, len(turns)) if k in starts), None)
            t['d'] = round((nxt - 0.4 if nxt else w[-1][1] + 0.8) - t['t'], 2)
        else:
            t.pop('w', None)
    missing = [' '.join(turns[stoks[i][0]]['text'][stoks[i][1]:].split()[:12]) for i1, i2 in miss for i in [i1]]
    total = round(A.dur(mp3), 1)
    rec = {'dur': total, 'bytes': mp3.stat().st_size, 'cover': round(cover, 3), 'cuts': len(cuts), 'miss': missing[:20]}
    if 'podcast' in ed:
        ed['podcast']['audio'] = {'file': str(mp3), 'dur': total, 'bytes': rec['bytes'], 'engine': {'self': 1}}
        ed['podcast']['voice'] = {'engine': 'self'}
    ed['rec'] = rec
    ed_path.write_text(json.dumps(ed, ensure_ascii=False, indent=1) + '\n')
    print(f'Âm thanh: {total / 60:.1f} phút · {rec["bytes"] / 1e6:.1f} MB · cắt {len(cuts)} đoạn đọc vấp / lặp')
    for m in missing:
        print('  Chưa thấy trong bản ghi:', m, '…')


if __name__ == '__main__':
    main()
