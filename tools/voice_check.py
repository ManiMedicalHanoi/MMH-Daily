#!/usr/bin/env python3
"""MMH Daily — thử key ElevenLabs + từng giọng đang khai báo (KHÔNG tạo số podcast, không ghi data/).

Đọc 1 câu rất ngắn bằng đúng hàm tạo giọng của podcast (audio.py ▸ tts_eleven) cho mỗi giọng trong
tools/shows.mjs (el) + config.json (voice.presets). Giọng tiếng Việt (Giảng đường, chỉ phát tay) lỗi ⇒ chỉ nhắc, không tính là hỏng.

Chạy: Actions ▸ "Thử key + giọng ElevenLabs" ▸ Run workflow.   VOICE_IDS=id1,id2 ⇒ chỉ thử các giọng này (trước khi khai báo).
"""
import json, os, re, sys, tempfile, urllib.error, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio as A

KEY = os.environ.get('ELEVENLABS_API_KEY', '')
CFG = json.loads((A.ROOT / 'config.json').read_text())['voice']
MODEL = CFG.get('model', 'eleven_multilingual_v2')


def declared():
    """{id: (tên các nhân vật dùng giọng, có phải giọng tiếng Việt)}"""
    out = {}
    for line in (A.ROOT / 'tools/shows.mjs').read_text().splitlines():
        m = re.search(r"name: '([^']+)', voice: '([^']+)', el: '(\w{20})'", line)
        if m:
            names, vi = out.setdefault(m[3], ([], m[2].startswith('vi-')))
            if m[1] not in names:
                names.append(m[1])
    for p in CFG.get('presets', []):
        for g in 'fm':
            names, _ = out.setdefault(p[g]['id'], ([], False))
            names.append(f"bộ {p['id']}: {p[g]['name']}")
    return out


def main():
    if not KEY:
        print('::error::Chưa có secret ELEVENLABS_API_KEY'); return 1
    rows, bad = [], 0
    try:
        req = urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': KEY})
        s = json.load(urllib.request.urlopen(req, timeout=40))
        print(f"KEY OK · gói {s.get('tier')} · đã dùng {s.get('character_count'):,} / {s.get('character_limit'):,} credit")
    except urllib.error.HTTPError as e:
        print(f"KEY · không đọc được credit: HTTP {e.code} {e.read().decode(errors='ignore')[:300]}")
    want = [x for x in re.split(r'[\s,]+', os.environ.get('VOICE_IDS', '')) if re.fullmatch(r'\w{20}', x)]
    voices = {i: (['thử'], False) for i in want} or declared()
    print(f'Thử {len(voices)} giọng · model {MODEL}')
    tmp = Path(tempfile.mkdtemp())
    for vid, (names, vi) in voices.items():
        ok = A.tts_eleven('Xin chào.' if vi else 'Good morning.', vid, tmp / f'{vid}.mp3', MODEL, lang='vi' if vi else '')
        bad += (not ok and not vi)
        rows.append(f"{'OK  ' if ok else ('NHẮC' if vi else 'HỎNG')} {vid} · {', '.join(names)}")
        print(rows[-1], flush=True)
    print(f'KẾT QUẢ: {sum(r.startswith("OK") for r in rows)} / {len(rows)} giọng đọc được')
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            f.write('### Thử giọng ElevenLabs\n' + '\n'.join('- ' + r for r in rows) + '\n')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
