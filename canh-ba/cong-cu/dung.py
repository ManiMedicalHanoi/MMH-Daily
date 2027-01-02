#!/usr/bin/env python3
"""Dựng app Canh Ba.   python3 cong-cu/dung.py
Đọc mọi thư mục truyện có nguon/du-lieu.py và nguon/hoi-N.txt ⇒ ghi <truyện>/truyen.json, <truyện>/hoi-N.json, kho.json, ảnh nhỏ nho/<truyện>/, và số phiên bản trong index.html, phong.css.
Thể loại (phông, màu, chữ "Hồi" hay "Chương", kiểu bản đồ, màn mở) nằm ở the-loai.json; truyện không ghi the_loai thì là kiem-hiep.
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
    'vo-bat':-19,'mu-lan':-22,'mui-dao':-28,'buoc-giap':-24,'go-ban-le':-28,
    'mua-ten':-18,'ten-cam':-20,'bung-mai':-20,'kiem-keu':-19,'tat':-18,'rong-roc':-26,'bua-deu':-21,'sap':-16,'mai-cheo':-26,'do-dam':-17,'kiem-rit':-21,'la-lau':-28,'tum':-19,'xich':-19,'xich-dut':-17,
    'rot-ruou':-27,'hup':-25,'vo-ngua':-23,'keo-cat':-25,'keo-roi':-22,'no-ban':-20,'gio-rach':-17,'den-tat':-22,'ca-gion':-24,'to-cang':-29}
VONG=dict(buon=36,muu=30)                       # nền dài khác 24 giây
TL=json.load(open(R+'the-loai.json')); sys.dont_write_bytecode=True
CHU={chr(c) for a,b in((0xC0,0x17F),(0x1A0,0x1A1),(0x1AF,0x1B0),(0x218,0x21B),(0x1EA0,0x1EF9)) for c in range(a,b+1)}     # chữ có dấu mà phông đi kèm vẽ được
NHO=R+'cong-cu/am-do.json'; N=json.load(open(NHO)) if os.path.exists(NHO) else {}
def lufs(f):
    k=os.path.basename(f)+':'+ma(f)
    if k not in N:
        r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; N[k]=float(re.findall(r'I:\s+([-0-9.]+) LUFS',r)[-1])
    return N[k]
DEM=R+'cong-cu/.dem-giong.json'; G0=json.load(open(DEM)) if os.path.exists(DEM) else {}; G1={}    # lúc đọc tới từng chữ: đo một lần rồi nhớ (không lên kho), nhờ vậy dựng lại chỉ vài giây
def nhip(f,w):
    k=ma(f)+' '+' '.join(w)
    if k not in G0:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,np.float32)
        v=np.array([np.sqrt((c**2).mean()) for c in np.array_split(x,len(x)//160)]); on=np.convolve(v>v.max()*.07,np.ones(3),'same')>0; t=np.cumsum(on)/on.sum()
        nang=np.array([len(c)+2 for c in w],float); d=np.concatenate([[0],np.cumsum(nang)[:-1]])/nang.sum(); G0[k]=[round(float(np.searchsorted(t,q)*.02),2) for q in d]
    G1[k]=G0[k]; return G0[k]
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
        f=T+f'am/{n}.mp3'
        if not os.path.exists(f): f=R+f'am/{n}.mp3'
        assert os.path.exists(f),f'thiếu tiếng {n}.mp3 (tìm ở {T}am và {R}am)'; to[n]=round(min(2.2,10**(((-26.5 if n[0]=='n' else CA.get(n[2:],-26))-lufs(f))/20)),3)
    for g,w in cau.items():
        f=T+f'am/{g}.mp3'; assert os.path.exists(f),f'thiếu giọng {f}'
        C[g]=nhip(f,w)
    return dict(to=to,chu=C,vong={k:v for k,v in VONG.items() if 'n-'+k in can})
def hoi(T,f,KH=True):
    """KH: truyện kiếm hiệp thì đoạn in nghiêng ngắn tự thành tiếng kêu lớn; thể loại khác dùng @keu, để ý nghĩ trong đầu nhân vật không bị phóng to"""
    s=open(f).read(); nd=[];h={};dem=0;anh=0
    for b in re.split(r'\n\s*\n',s.strip()):
        for d in ([b] if not b.startswith('@') else b.split('\n')):
            d=d.strip()
            if d.startswith('@so'): h['so']=int(d[4:])
            elif d.startswith('@ten'): h['ten']=[t.strip() for t in d[5:].split('|')]
            elif d.startswith('@bia'): h['bia']=d[5:].strip()
            elif d.startswith('@kieu'): h['kieu']=d[6:].strip()       # "tranh" = truyện tranh: ảnh nối liền nhau
            elif d.startswith('@het'): h['het']=chu(d[5:])
            elif d.startswith('@truoc'): h['truoc']=(h['truoc']+'\n' if 'truoc' in h else '')+chu(d[7:])      # nhắc chuyện trước, hiện ở trang mở đầu hồi
            elif d.startswith('@fx'): nd.append(dict(k='fx',v=d[4:].strip()))
            elif d.startswith('@nen'): nd.append(dict(k='nen',v=d[5:].strip()))
            elif d.startswith('@anh'):
                n,a=[t.strip() for t in (d[5:]+'|').split('|')][:2]; w,hh=Image.open(T+f'anh/{n}.webp').size; nd.append(dict(k='anh',v=n,alt=html.escape(a),w=w,h=hh)); anh+=1
            elif d=='***': nd.append(dict(k='ngat'))
            elif d.startswith('@keu'):                                      # @keu Ầm!  /  @keu to Ầm!  : tiếng kêu lớn giữa trang
                m=re.match(r'@keu\s+(to\s+)?(.+)',d); c=m[2].strip(); k=re.sub(r'\[\[[^|\]]+\|(.+?)\]\]',r'\1',c); nd.append(dict(k='p',v=chu(c if '*' in c else re.sub(r'\|(.+?)\]\]',r'|*\1*]]',c) if '[[' in c else f'*{c}*'),vang=2 if m[1] else 1,dai=len(k)>12)); dem+=len(k.split())
            elif d.startswith('@thu'): nd.append(dict(k='p',v=chu(d[5:]),thu=1)); dem+=len(tron(d[5:]).split())      # thư, bia đá, cáo thị: khối chữ nghiêng có vạch bên
            elif d.startswith('@phan'): h['phan']=d[6:].strip()                                        # mở đầu một quyển / phần mới trong mục lục
            elif d.startswith('@'): sys.exit(f'{f}: không hiểu lệnh {d}')
            elif d:
                x=dict(k='p',v=chu(d)); m=re.fullmatch(r'\*([^*]+)\*',tron(d))
                if KH and m and len(m[1])<=18: x['vang']=2 if 'Rầm' in d else 1; x['dai']=len(m[1])>12
                nd.append(x); dem+=len(tron(d).split())
    h.setdefault('het',''); h.update(phut=max(1,round(dem/225+anh*(.25 if h.get('kieu')=='tranh' else 0))),chu=dem,nd=nd,am=amthanh(T,s)); return h
def nho(id,T,ten,cu):
    """ảnh nhỏ cho danh sách: bề ngang 360, chỉ làm lại khi ảnh gốc đổi"""
    k=f'{id}/{ten}'; g=ma(T+f'anh/{ten}.webp'); o=R+f'nho/{k}.webp'
    if cu.get(k)!=g or not os.path.exists(o):
        os.makedirs(os.path.dirname(o),exist_ok=True); i=Image.open(T+f'anh/{ten}.webp').convert('RGB'); i.resize((360,round(i.height*360/i.width)),Image.LANCZOS).save(o,quality=76,method=6); cu[k]=g
    return ma(o)
def anhsang(f):
    """màu sáng nổi nhất của bìa, để hắt sáng quanh cuốn sách ngoài trang chủ"""
    a=np.asarray(Image.open(f).convert('RGB').resize((60,90)).convert('HSV'),float).reshape(-1,3); w=(a[:,1]/255)**1.5*(a[:,2]/255)**2; h=a[:,0]/255*2*np.pi
    b=np.histogram(a[:,0],24,(0,256),weights=w)[0]; k=int(b.argmax()); c=a[(a[:,0]//(256/24)).astype(int)==k]; import colorsys
    r=colorsys.hsv_to_rgb((k+.5)/24,min(.72,float(np.median(c[:,1]))/255),.86); return '#%02x%02x%02x'%tuple(round(v*255) for v in r)
def kiem(T,dl,I):
    """thiếu ảnh, thiếu tiếng, ghi sai tên thì dừng ngay, nói rõ thiếu gì"""
    L=[]; co=lambda p:os.path.exists(T+p); id=os.path.basename(T[:-1]); nv=[n[0] for n in getattr(dl,'NV',[])]; tc=getattr(dl,'TC',[]); c0=getattr(dl,'TC0',None)
    for x in [I['bia']]+I.get('mo',[])+['nv-'+a for a in nv]+['mat-'+a for a in nv]+(['mat-'+c0[0]] if c0 else []):
        if not co(f'anh/{x}.webp'): L.append(f'thiếu ảnh anh/{x}.webp')
    if I.get('nhac') and not co(f"am/{I['nhac']}.mp3"): L.append(f"thiếu nhạc am/{I['nhac']}.mp3")
    for t in list(tc)+([c0] if c0 else []):
        L+=[f'{t[0]}: nhân vật "{a}" không có trong NV' for a in t[4] if a not in nv]
        if not all(0<=o<=8 for o in t[5]): L.append(f'{t[0]}: ô trên bản đồ phải từ 0 tới 8')
    for f in glob.glob(T+'nguon/hoi-*.txt'):
        la=sorted({c for c in tron(open(f).read()) if c.isalpha() and not ('a'<=c.lower()<='z' or c in CHU)}); 
        if la: L.append(f'{os.path.basename(f)}: phông chưa có chữ {" ".join(la)}')
    if L: sys.exit(f'{id}:\n  '+'\n  '.join(L))
def truyen(T,cu):
    sp=importlib.util.spec_from_file_location('dl_'+os.path.basename(T[:-1]).replace('-','_'),T+'nguon/du-lieu.py'); dl=importlib.util.module_from_spec(sp); sp.loader.exec_module(dl); I=dl.TRUYEN; id=os.path.basename(T[:-1]); HH=[]; loai=I.get('the_loai','kiem-hiep'); assert loai in TL,f'{id}: the_loai "{loai}" chưa có trong the-loai.json (đang có: {", ".join(TL)})'; kiem(T,dl,I)
    for f in sorted([p for p in glob.glob(T+'nguon/hoi-*.txt') if re.search(r'/hoi-\d+\.txt$',p)],key=lambda p:int(re.search(r'hoi-(\d+)',p)[1])):
        h=hoi(T,f,loai=='kiem-hiep'); h.setdefault('bia',I['bia']); v=ghi(T+f"hoi-{h['so']}.json",h); HH.append({k:h[k] for k in('so','ten','bia','phut','chu','phan') if k in h}|dict(v=v))
    KN=getattr(dl,'KHONG_NOI',{}); nv=[]
    for a,b,c,d,e in getattr(dl,'NV',[]):
        loi,nut,t=KN.get(a,(d,'Nghe giọng','nv-'+a)); nv.append(dict(id=a,ten=b,vai=c,cau=loi,nut=nut,tieng=t if os.path.exists(T+f'am/{t}.mp3') else '',ho=e))
    tc=[dict(zip(('id','ten','muon','loi','ai','o','mau'),t)) for t in getattr(dl,'TC',[])]; c0=getattr(dl,'TC0',None)
    v={p[len(T):]:ma(p) for p in sorted(glob.glob(T+'anh/*.webp')+glob.glob(T+'am/*.mp3'))}
    D=dict(id=id,**I,hoi=HH,nv=nv,tc=tc,tc0=dict(zip(('id','ten','muon','loi','ai','o'),c0)) if c0 else None,v=v)
    tv=ghi(T+'truyen.json',D); print(id,[(h['so'],h['chu'],h['phut']) for h in HH])
    nh={x:nho(id,T,x,cu) for x in dict.fromkeys([I['bia']]+[h['bia'] for h in HH]+['nv-'+n['id'] for n in nv])}
    return dict(id=id,ten=I['ten'],loi=I['loi'],loai=loai,bia=I['bia'],bia_alt=I.get('bia_alt',''),sang=I.get('sang') or anhsang(T+f"anh/{I['bia']}.webp"),mo=[m for m in I.get('mo',[]) if f'anh/{m}.webp' in v],hoi=[dict(so=h['so'],ten=h['ten'][0],bia=h['bia'],phut=h['phut']) for h in HH],nang=[sum(os.path.getsize(T+p) for p in v if p[:3]==k) for k in('anh','am/')],v=tv,nho=nh,va={k:v[k] for k in [f"anh/{x}.webp" for x in [I['bia']]+I.get('mo',[])] if k in v})
if __name__=='__main__':
    thu=json.load(open(R+'thu-tu.json')) if os.path.exists(R+'thu-tu.json') else []    # thứ tự truyện ngoài trang chủ; truyện không ghi thì xếp cuối
    L=[os.path.dirname(os.path.dirname(f))+'/' for f in glob.glob(R+'*/nguon/du-lieu.py')]; L.sort(key=lambda t:(thu.index(os.path.basename(t[:-1])) if os.path.basename(t[:-1]) in thu else 99,t))
    NH=R+'cong-cu/nho.json'; cu=json.load(open(NH)) if os.path.exists(NH) else {}
    tep={p:ma(R+p) for p in ['mo-man.js','mo-canh.js']+sorted(os.path.relpath(f,R) for m in('coi/*.*','mo/*.*') for f in glob.glob(R+m)) if os.path.exists(R+p)}    # tệp chỉ tải khi cần: cõi của từng thể loại, màn mở
    K=dict(the_loai=TL,tep=tep,truyen=[truyen(t,cu) for t in L],v={'am/'+os.path.basename(p):ma(p) for p in sorted(glob.glob(R+'am/*.mp3'))}); ghi(R+'kho.json',K); json.dump(N,open(NHO,'w'),indent=0,sort_keys=True); json.dump(G1,open(DEM,'w')); json.dump(cu,open(NH,'w'),indent=0,sort_keys=True)
    def so(p,mau):                                 # ghi số ?v= theo nội dung tệp, để máy người đọc nhận bản mới
        s=open(p).read(); s2=re.sub(mau,lambda m:f'{m[1]}{m[2]}?v={ma(R+m[2])}{m[3]}' if os.path.exists(R+m[2]) else m[0],s)
        if s2!=s: open(p,'w').write(s2)
    so(R+'phong.css',r'(url\()(phong/[\w-]+\.woff2)(?:\?v=\w+)?(\))'); so(R+'index.html',r'((?:href|src)=")((?:[a-z-]+\.(?:js|css))|(?:phong/[\w-]+\.woff2))(?:\?v=\w+)?(")')
