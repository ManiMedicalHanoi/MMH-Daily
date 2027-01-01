#!/usr/bin/env python3
"""Nhờ ChatGPT (Codex, gói của người dùng) vẽ tranh cảnh, kèm tranh cũ làm mẫu để giữ nét và mặt nhân vật.
  python3 truyen/cong-cu/ve-gpt.py <truyện> <tệp cảnh .json>      tệp cảnh: {"ten-tranh": {"mau": ["nv-mo-tuyet","mua-dut"], "canh": "lời tả tiếng Anh"}, ...}
Các cảnh chạy song song, khoảng 1 tới 3 phút. Ảnh gốc 1024x1536 ghi vào $GOC (mặc định /tmp/tranh)/<ten>.png ⇒ soi ở cỡ lớn ⇒ tranh.py."""
import sys,json,os,re,glob,shutil,subprocess,tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; GOC=os.environ.get('GOC','/tmp/tranh')+'/'; os.makedirs(GOC,exist_ok=True)
DAU='''Use your built-in image generation tool to create ONE picture, portrait 2:3 (1024x1536). Do not write code, do not draw with SVG or Python.
The attached pictures belong to an illustrated wuxia novel: Chinese donghua illustration, bold black ink outlines with fine ink hatching, rich layered watercolor, dramatic lighting. Match that line work, colour depth and mood exactly. Not photorealistic, not 3D. A character who appears in an attached picture keeps exactly the same face, hair and clothes.
Scene: '''
CUOI='''
Strictly: correct hands with five fingers, natural anatomy, no text, no letters, no seal, no signature, no border, no blood.'''
def ve(truyen,ten,c):
    d=tempfile.mkdtemp(); a=[]
    for m in c['mau']:
        i=Image.open(f'{R}{truyen}/anh/{m}.webp').convert('RGB'); i.thumbnail((832,1216)); i.save(f'{d}/{m}.png'); a+=['-i',f'{d}/{m}.png']
    r=subprocess.run(['codex','exec','--ephemeral','--skip-git-repo-check','-s','read-only','--color','never','--json',*a,'-'],input=DAU+c['canh']+CUOI,capture_output=True,text=True,cwd=d,timeout=600)
    t=re.search(r'"thread_id":"([^"]+)"',r.stdout); f=sorted(glob.glob(os.path.expanduser(f'~/.codex/generated_images/{t[1]}/*.png'))) if t else []
    if not f: return f'{ten}: KHÔNG có tranh. {(r.stdout+r.stderr)[-500:]}'
    shutil.copy(f[-1],f'{GOC}{ten}.png'); return f'{ten}: {GOC}{ten}.png'
if __name__=='__main__':
    C=json.load(open(sys.argv[2]))
    with ThreadPoolExecutor(3) as x:
        for k in x.map(lambda n:ve(sys.argv[1],n,C[n]),C): print(k,flush=True)
