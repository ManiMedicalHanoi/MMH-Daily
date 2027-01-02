"""Đọc loi.json, mỗi câu một tệp am/<id>.mp3. Dừng nếu credit còn lại không đủ dư. Chép lại lời để soát phát âm."""
import json, os, time, urllib.request, urllib.error, uuid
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
def chep(mp3):
    bd = uuid.uuid4().hex; p = lambda k, v: f'--{bd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    body = p('model_id', 'scribe_v1') + p('language_code', 'vi') + f'--{bd}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + mp3 + f'\r\n--{bd}--\r\n'.encode()
    return json.loads(goi('speech-to-text', body, f'multipart/form-data; boundary={bd}')).get('text')
cau = json.load(open('loi.json')); kq = {}; can = sum(len(c['loi']) for c in cau) * 2; d0, goi_ = con()
print('gói', goi_, '· cần khoảng', can)
if d0 is not None and d0 < can * .35 + 900: json.dump({'loi': 'credit còn lại thấp', 'con': d0, 'can': can}, open('am/ket-qua.json', 'w'), ensure_ascii=False); raise SystemExit('dừng: credit thấp')
for c in cau:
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
    if d0 - (con()[0] or d0) > 1300: print('dừng: quá 1300 credit'); break
d1, _ = con(); json.dump({'truoc': d0, 'sau': d1, 'goi': goi_, 'cau': kq}, open('am/ket-qua.json', 'w'), ensure_ascii=False, indent=1)

G={}
for v in ('q4pr8jxuSwaoNFLRwZqm','RYFkacnR2OjGtniu0lmE','wME9Fbf4tEfBeXbTu2k3','RdUmmy'):
    try: x=json.loads(goi('voices/'+v)); G[v]=[x.get('name'),x.get('labels'),(x.get('description') or '')[:400]]
    except Exception as e: G[v]=str(e)[:100]
json.dump(G,open('am/giong.json','w'),ensure_ascii=False,indent=1)
