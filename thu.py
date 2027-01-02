"""Đọc loi.json, mỗi câu một tệp am/<id>.mp3. Mục có "canh" là một cảnh nhiều người đọc nối nhau: thu "ban" bản, mỗi bản am/<id>_<k>.mp3 kèm am/<id>_<k>.json (giây bắt đầu, kết thúc từng lời). Dừng nếu credit còn lại không đủ dư. Chép lại lời để soát phát âm."""
import base64, json, os, time, urllib.request, urllib.error, uuid
from pathlib import Path
K = os.environ.get('ELEVENLABS_API_KEY', ''); B = 'https://api.elevenlabs.io/v1/'; AM = Path('am'); AM.mkdir(exist_ok=True)
def goi(path, data=None, ct='application/json'):
    r = urllib.request.Request(B + path, data=data, headers={'xi-api-key': K, 'Content-Type': ct})
    return urllib.request.urlopen(r, timeout=180).read()
def con():
    try: s = json.loads(goi('user/subscription')); return s['character_limit'] - s['character_count'], s.get('tier')
    except urllib.error.HTTPError as e: return None, f'HTTP {e.code}'
def doc(c, st):
    b = {'text': c['loi'], 'model_id': c.get('model', 'eleven_v4'), 'language_code': 'vi', 'voice_settings': {'stability': st, 'similarity_boost': .8}}
    return goi(f"text-to-speech/{c['giong']}?output_format=mp3_44100_128", json.dumps(b).encode())
def canh(c, k):
    b = {'inputs': c['canh'], 'model_id': c.get('model', 'eleven_v4'), 'language_code': 'vi', 'settings': {'stability': c.get('on', .35)}, 'seed': c.get('seed', 1000) + k}
    for bo in ((), ('language_code',)):                       # có bản API không nhận language_code ở đường này
        try: r = json.loads(goi('text-to-dialogue/with-timestamps?output_format=mp3_44100_128', json.dumps({x: y for x, y in b.items() if x not in bo}).encode())); break
        except urllib.error.HTTPError as e:
            if e.code not in (400, 422) or bo: raise
    (AM / f"{c['id']}_{k}.mp3").write_bytes(base64.b64decode(r['audio_base64'])); (AM / f"{c['id']}_{k}.json").write_text(json.dumps(r.get('voice_segments') or [])); return len(r.get('voice_segments') or [])
def chep(mp3):
    bd = uuid.uuid4().hex; p = lambda k, v: f'--{bd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    body = p('model_id', 'scribe_v1') + p('language_code', 'vi') + f'--{bd}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + mp3 + f'\r\n--{bd}--\r\n'.encode()
    return json.loads(goi('speech-to-text', body, f'multipart/form-data; boundary={bd}')).get('text')
cau = json.load(open('loi.json')); kq = {}; can = sum(sum(len(x['text']) for x in c['canh']) * c.get('ban', 1) if 'canh' in c else len(c['loi']) * 2 for c in cau); d0, goi_ = con()
print('gói', goi_, '· cần khoảng', can)
if d0 is not None and d0 < can * 3: json.dump({'loi': 'credit còn lại thấp', 'con': d0, 'can': can}, open('am/ket-qua.json', 'w'), ensure_ascii=False); raise SystemExit('dừng: credit thấp')
def thu_canh(v):
    c, k = v; i = f"{c['id']}_{k}"
    if (AM / f'{i}.mp3').exists(): return i, {'ok': True, 'cu': 1}          # chạy lại thì không trả tiền hai lần
    for lan in range(3):
        try: return i, {'ok': True, 'doan': canh(c, k)}
        except urllib.error.HTTPError as e: z = {'ok': False, 'ma': e.code, 'loi': e.read().decode(errors='ignore')[:400]}
        except Exception as e: z = {'ok': False, 'loi': str(e)[:200]}
        if z.get('ma') in (400, 401, 403, 422): break
        time.sleep(5 * (lan + 1))
    return i, z
V = [(c, k) for c in cau if 'canh' in c for k in range(c.get('ban', 1))]
if V:
    from concurrent.futures import ThreadPoolExecutor
    i, z = thu_canh(V[0]); kq[i] = z; print(i, z)                           # thử một cảnh trước, hỏng thì dừng luôn
    if z['ok']:
        with ThreadPoolExecutor(3) as P:
            for i, z in P.map(thu_canh, V[1:]): kq[i] = z; print(i, z)
for c in cau:
    if 'canh' in c: continue
    for st in (c.get('on', .4), .5):
        try:
            m = doc(c, st); (AM / f"{c['id']}.mp3").write_bytes(m); kq[c['id']] = {'ok': True, 'byte': len(m), 'on': st}
            try: pass
            except Exception as e: kq[c['id']]['nghe_loi'] = str(e)[:120]
            break
        except urllib.error.HTTPError as e: kq[c['id']] = {'ok': False, 'ma': e.code, 'loi': e.read().decode(errors='ignore')[:260]}
        except Exception as e: kq[c['id']] = {'ok': False, 'loi': str(e)[:200]}
        time.sleep(2)
    print(c['id'], kq[c['id']]['ok'])
d1, _ = con(); json.dump({'truoc': d0, 'sau': d1, 'goi': goi_, 'cau': kq}, open('am/ket-qua.json', 'w'), ensure_ascii=False, indent=1)
