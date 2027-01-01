#!/usr/bin/env python3
"""Dựng app Canh Ba.   python3 truyen/cong-cu/dung.py
Đọc mọi thư mục truyện có nguon/du-lieu.py và nguon/hoi-N.txt ⇒ ghi <truyện>/truyen.json, <truyện>/hoi-N.json, kho.json, và số phiên bản trong index.html.
Cần: python3, numpy, Pillow, ffmpeg."""
import re,json,glob,os,subprocess,sys,html,hashlib,importlib.util
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
ma=lambda f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]
def ghi(p,o):
    s=json.dumps(o,ensure_ascii=False,separators=(',',':'))
    if not os.path.exists(p) or open(p).read()!=s: open(p,'w').write(s)
    return ma(p)
def chu(s):
    s=html.escape(s,quote=False); s=re.sub(r'(^|[\s(|])"',r'\1“',s); s=s.replace('"','”').replace("'",'’')
    s=re.sub(r'\*(.+?)\*',r'<em>\1</em>',s); return re.sub(r'\[\[([^|\]]+)\|(.+?)\]\]',r'<span class="tg" data-g="\1">\2</span>',s)
tron=lambda s:re.sub(r'\[\[[^|\]]+\|(.+?)\]\]',r'\1',s)
# độ to từng tiếng (LUFS); tiếng không có trong bảng: -26
CA={'ram':-17,'gay':-19,'dam':-19,'nuoc':-20,'chuong':-20,'trang':-18,'ket':-18,'kiem':-19,'suong':-20,'keng':-21,'keng-2':-20,'keng-3':-18,'keng-khe':-29,'gio-quat':-20,'lanh-canh':-24,'buoc':-27,'buoc-dung':-25,'huc':-22,'phung':-22,'canh-chim':-25,'roi':-33,'long':-29,'vai':-31,'tho':-26,'tho-ra':-28,'cach':-26,'co':-31,'choi':-28,'choi-cham':-27,'choi-dung':-28,'gio-qua':-23,'bua-roi':-22,'ren':-24,'nghien':-27,'tho-dai':-25,
    'dam-chan':-22,'rot-tra':-28,'gap-o':-26,'phat':-21,'rut-dao':-18,'rut-song':-20,'luc-sat':-26,'vut':-22,'vut-nhanh':-21,'keng-dao':-18,'choi-quat':-22,'vu-doan':-16,'mua-do':-18,'cam-bun':-20,'quy-bun':-22,'kim-dam':-27,'kim-roi':-31,'ham-mo':-25,'than-vao':-26,'be-lo':-24,'xeo':-22,'tim':-22,'bua-ren':-20,'vao-mong':-19,'buoc-tuyet':-25,'gay-suong':-17,'nut-go':-20,'do-nuoc':-21,
    'vo-bat':-19,'mu-lan':-22,'mui-dao':-28,'buoc-giap':-24,'go-ban-le':-28}
VONG=dict(buon=36,muu=30)                       # nền dài khác 24 giây
NHO=R+'cong-cu/am-do.json'; N=json.load(open(NHO)) if os.path.exists(NHO) else {}
def lufs(f):
    k=os.path.basename(f)+':'+ma(f)
    if k not in N:
        r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; N[k]=float(re.findall(r'I:\s+([-0-9.]+) LUFS',r)[-1])
    return N[k]
def amthanh(T,s):
    """⇒ độ to từng tiếng, lúc nào đọc tới chữ nào"""
    can=set(); cau={}
    for g,c in re.findall(r'\[\[([^|\]]+)\|(.+?)\]\]',s):
        if g.startswith('n:'): can|={'n-'+m for m in re.findall(r'([a-z]+)[\d.]+',g[2:])}
        elif g.startswith('g-'): cau[g]=c.replace('*','').split()
        else: can.add('t-'+g)
    for l in re.findall(r'@nen (.+)',s): can|={'n-'+m for m in re.findall(r'([a-z]+)[\d.]+',l)}
    to={}; C={}
    for n in sorted(can):
        f=R+f'am/{n}.mp3'; assert os.path.exists(f),f'thiếu tiếng {f}'; to[n]=round(min(2.2,10**(((-26.5 if n[0]=='n' else CA.get(n[2:],-26))-lufs(f))/20)),3)
    for g,w in cau.items():
        f=T+f'am/{g}.mp3'; assert os.path.exists(f),f'thiếu giọng {f}'
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,np.float32)
        v=np.array([np.sqrt((c**2).mean()) for c in np.array_split(x,len(x)//160)]); on=np.convolve(v>v.max()*.07,np.ones(3),'same')>0; t=np.cumsum(on)/on.sum()
        nang=np.array([len(c)+2 for c in w],float); d=np.concatenate([[0],np.cumsum(nang)[:-1]])/nang.sum(); C[g]=[round(float(np.searchsorted(t,q)*.02),2) for q in d]
    return dict(to=to,chu=C,vong={k:v for k,v in VONG.items() if 'n-'+k in can})
def hoi(T,f):
    s=open(f).read(); nd=[];h={};dem=0;anh=0
    for b in re.split(r'\n\s*\n',s.strip()):
        for d in ([b] if not b.startswith('@') else b.split('\n')):
            d=d.strip()
            if d.startswith('@so'): h['so']=int(d[4:])
            elif d.startswith('@ten'): h['ten']=[t.strip() for t in d[5:].split('|')]
            elif d.startswith('@bia'): h['bia']=d[5:].strip()
            elif d.startswith('@kieu'): h['kieu']=d[6:].strip()       # "tranh" = truyện tranh: ảnh nối liền nhau
            elif d.startswith('@het'): h['het']=chu(d[5:])
            elif d.startswith('@fx'): nd.append(dict(k='fx',v=d[4:].strip()))
            elif d.startswith('@nen'): nd.append(dict(k='nen',v=d[5:].strip()))
            elif d.startswith('@anh'):
                n,a=[t.strip() for t in (d[5:]+'|').split('|')][:2]; w,hh=Image.open(T+f'anh/{n}.webp').size; nd.append(dict(k='anh',v=n,alt=html.escape(a),w=w,h=hh)); anh+=1
            elif d=='***': nd.append(dict(k='ngat'))
            elif d.startswith('@'): sys.exit(f'{f}: không hiểu lệnh {d}')
            elif d:
                x=dict(k='p',v=chu(d)); m=re.fullmatch(r'\*([^*]+)\*',tron(d))
                if m and len(m[1])<=18: x['vang']=2 if 'Rầm' in d else 1; x['dai']=len(m[1])>12
                nd.append(x); dem+=len(tron(d).split())
    h.setdefault('het',''); h.update(phut=max(1,round(dem/225+anh*(.25 if h.get('kieu')=='tranh' else 0))),chu=dem,nd=nd,am=amthanh(T,s)); return h
def truyen(T):
    sp=importlib.util.spec_from_file_location('dl_'+os.path.basename(T[:-1]).replace('-','_'),T+'nguon/du-lieu.py'); dl=importlib.util.module_from_spec(sp); sp.loader.exec_module(dl); I=dl.TRUYEN; id=os.path.basename(T[:-1]); HH=[]
    for f in sorted([p for p in glob.glob(T+'nguon/hoi-*.txt') if re.search(r'/hoi-\d+\.txt$',p)],key=lambda p:int(re.search(r'hoi-(\d+)',p)[1])):
        h=hoi(T,f); h.setdefault('bia',I['bia']); v=ghi(T+f"hoi-{h['so']}.json",h); HH.append({k:h[k] for k in('so','ten','bia','phut','chu')}|dict(v=v))
    KN=getattr(dl,'KHONG_NOI',{}); nv=[]
    for a,b,c,d,e in getattr(dl,'NV',[]):
        loi,nut,t=KN.get(a,(d,'Nghe giọng','nv-'+a)); nv.append(dict(id=a,ten=b,vai=c,cau=loi,nut=nut,tieng=t if os.path.exists(T+f'am/{t}.mp3') else '',ho=e))
    tc=[dict(zip(('id','ten','muon','loi','ai','o','mau'),t)) for t in getattr(dl,'TC',[])]; c0=getattr(dl,'TC0',None)
    v={p[len(T):]:ma(p) for p in sorted(glob.glob(T+'anh/*.webp')+glob.glob(T+'am/*.mp3'))}
    D=dict(id=id,**I,hoi=HH,nv=nv,tc=tc,tc0=dict(zip(('id','ten','muon','loi','ai','o'),c0)) if c0 else None,v=v)
    tv=ghi(T+'truyen.json',D); print(id,[(h['so'],h['chu'],h['phut']) for h in HH])
    return dict(id=id,ten=I['ten'],loi=I['loi'],bia=I['bia'],bia_alt=I.get('bia_alt',''),mo=[m for m in I.get('mo',[]) if f'anh/{m}.webp' in v],hoi=[dict(so=h['so'],ten=h['ten'][0]) for h in HH],v=tv,va={k:v[k] for k in [f"anh/{x}.webp" for x in [I['bia']]+I.get('mo',[])] if k in v})
if __name__=='__main__':
    thu=json.load(open(R+'thu-tu.json')) if os.path.exists(R+'thu-tu.json') else []    # thứ tự truyện ngoài trang chủ; truyện không ghi thì xếp cuối
    L=[os.path.dirname(os.path.dirname(f))+'/' for f in glob.glob(R+'*/nguon/du-lieu.py')]; L.sort(key=lambda t:(thu.index(os.path.basename(t[:-1])) if os.path.basename(t[:-1]) in thu else 99,t))
    K=dict(truyen=[truyen(t) for t in L],v={'am/'+os.path.basename(p):ma(p) for p in sorted(glob.glob(R+'am/*.mp3'))}); ghi(R+'kho.json',K); json.dump(N,open(NHO,'w'),indent=0,sort_keys=True)
    p=R+'index.html'; s=open(p).read(); s2=re.sub(r'((?:href|src)=")(app\.css|app\.js|phong\.css|mo-man\.js)(\?v=\w+)?"',lambda m:f'{m[1]}{m[2]}?v={ma(R+m[2])}"',s)
    if s2!=s: open(p,'w').write(s2)
