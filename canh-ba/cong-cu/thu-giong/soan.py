#!/usr/bin/env python3
"""Soạn lời thu cho một hồi, rồi cắt và gắn vào truyện (thay việc làm tay).
  python3 cong-cu/thu-giong/soan.py soan <truyện> <hồi> <câu.json> <loi.json ra>      kiểm câu có đúng trong truyện, gộp mỗi giọng một lần gọi, đếm ký tự
  python3 cong-cu/thu-giong/soan.py cat  <truyện> <hồi> <câu.json> <thư mục mp3>      tự tìm chỗ nghỉ, cắt câu, ghi loi-<hồi>.json, gắn [[g-…|…]], làm giong.py
câu.json: {"vn": [["vn-dau","[softly]","\\"Có. Đau lắm.\\""], …], …}   câu lặp hai lần trong hồi: thêm số thứ tự ở cuối ["t-goi","","\\"Tạ Vô Ngân!\\"",1]; thêm độ vang riêng bằng phần tử thứ năm."""
import sys,json,re,os,subprocess
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
V=dict(dan='618Y3IAxt3co9hC3Dbsa',vn='zDSTQdA4e9Py2eho5a26',t='now8REKMdunkilux0Fb8',hl='jdlxsPOZOHdGEfcItXVu',tm='q4pr8jxuSwaoNFLRwZqm',nh='RYFkacnR2OjGtniu0lmE',lt='sDrt8FFLqGOb0ptnVnpR',cao='QZE40o4tDPaxXPbEvMtW',cp='egUi0FET7WEx5BdXZZXq',
 me='rHgEo7QBIJi3LUb7TuFF',tb='mTMLdrFZdBqiPUW1W47D',th='ObhtJZSfI8Ps4i8lwyVx',lg='HHDwc0HT9ofFuD9X5svc',dbh='gFQc9zIiM1836PxbIjc4',nl='3IFH0asSGeaS6l7GSPkp',dck='9Hdj1kO9xMZMRloyKLF0',tnk='NMKPnK45W7M2tILG5n3u',
 bc='1pVpGyneZSgPV1ng2IFM',gm='XolLxOOJgILOYLdPPksM')   # bc = bà cụ phường dệt chiếu, gm = gã mất nón (Hồi 10)
ON=dict(vn=.8)                            # độ giữ giọng, người khác .5
CAM=('softly','whispers','elderly voice','deep voice','trembling voice','hoarse','breathless','childlike voice')   # thẻ làm giọng biến thành người khác
VG=dict(dan=.16,t=.16,hl=.16,lt=.9,cp=.16,tb=.14,th=.14,lg=.14)
noi=lambda c:re.sub(r'\s+',' ',re.sub(r'[*"…]','',c)).strip().rstrip(',')+('.' if c.rstrip('"*')[-1:]==',' else '')
def cho(s,c,k):                            # vị trí lần thứ k của câu c, không nằm trong [[…]] khác
    V_=[m.start() for m in re.finditer(re.escape(c),s) if not re.search(r'\[\[[^\]]*$',s[:m.start()])]
    if not k and len(V_)!=1: raise SystemExit(f'!! {len(V_)} chỗ: {c[:70]}')
    return V_[(k or 1)-1]
def doc(f): return {g:[(x+[None]*2)[:5] for x in ds] for g,ds in json.load(open(f)).items()}
def gan(s,C):
    for g,ds in C.items():
        for i,_,c,k,_v in sorted(ds,key=lambda x:-(x[3] or 0)):
            if f'[[g-{i}|' in s: continue
            p=cho(s,c,k); s=s[:p]+f'[[g-{i}|{c}]]'+s[p+len(c):]
    return s
if __name__=='__main__':
    viec,t,h,f,x=sys.argv[1:6]; C=doc(f); p=f'{R}{t}/nguon/hoi-{h}.txt'; s=open(p).read(); co={a[2:-4] for a in os.listdir(f'{R}{t}/am') if a.startswith('g-')}
    if viec=='soan':
        gan(s,C); T=[i for ds in C.values() for i,*_ in ds]; assert len(T)==len(set(T)),'trùng tên trong hồi'
        for ds in C.values():
            for i,th,*_ in ds:
                if any(c in th for c in CAM): raise SystemExit(f'!! {i}: thẻ {th} làm lệch giọng, dùng thẻ cảm xúc: [serious] [sad] [amused] [firmly] [tired] …')
        if set(T)&co: print('!! đã có tệp',set(T)&co)
        L=[dict(id=f'h{h}-{g}',giong=V[g],on=ON.get(g,.5),loi=' [long pause] '.join((a+' '+noi(c)).strip() for _,a,c,*_ in ds)) for g,ds in C.items()]
        json.dump(L,open(x,'w'),ensure_ascii=False,indent=1); n=sum(len(l['loi']) for l in L); print(len(T),'câu,',n,f'ký tự gửi, khoảng {n*.55:.0f} credit')
    else:
        L=[]; xau=0
        for g,ds in C.items():
            m=f'{x}/h{h}-{g}.mp3'; D=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',m],capture_output=True,text=True).stdout); n=len(ds)
            e=subprocess.run(['ffmpeg','-hide_banner','-i',m,'-af','silencedetect=noise=-38dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
            a=[float(v) for v in re.findall(r'silence_start: (-?[\d.]+)',e)]; b=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',e)]; b+=[D]*(len(a)-len(b))
            K=[(u,w) for u,w in zip(a,b) if u>.25 and w<D-.25]; W=[len(noi(c)) for _,_,c,*_ in ds]; tong=sum(W)
            from itertools import combinations
            dau=b[0] if a and a[0]<.25 else 0; cuoi=a[-1] if a and b[-1]>D-.25 else D
            K=sorted(sorted(K,key=lambda z:z[0]-z[1])[:max(n+5,n-1)])
            if len(K)<n-1: print('!! thiếu chỗ nghỉ',g,len(K),n); xau+=1; continue
            def diem(q):                   # chỗ nghỉ dài, và độ dài mỗi khúc khớp số chữ
                X=[dau]+[z for u,w in q for z in(u,w)]+[cuoi]; S=[X[2*i+1]-X[2*i] for i in range(n)]; v=sum(S)/tong
                return sum(min(w-u,1.5) for u,w in q)*1.2-sum(abs(S[i]-W[i]*v)/(W[i]*v+.6) for i in range(n)),S,X
            d,Sg,X=max((diem(q) for q in combinations(K,n-1)),key=lambda z:z[0]); v=sum(Sg)/tong
            for i,(ten,_,c,*_r) in enumerate(ds): r=Sg[i]/(W[i]*v); print(f'{ten:16}{X[2*i]:7.2f} {X[2*i+1]:7.2f}  x{r:.2f}{"  <<< soi lại" if r<.5 or r>2 else ""}')
            l=dict(id=f'h{h}-{g}',giong=V[g],loi=' [long pause] '.join((z[1]+' '+noi(z[2])).strip() for z in ds)); l['cat']=[[z[0],round(max(0,X[2*i]-.06),2),round(min(D,X[2*i+1]+.12),2),z[4] or VG.get(g,.12)] for i,z in enumerate(ds)]; L.append(l)
        if xau: raise SystemExit('chưa cắt')
        q=f'{R}{t}/nguon/loi-{h}.json'; cu=[z for z in json.load(open(q)) if z['id'] not in {l['id'] for l in L}] if os.path.exists(q) else []
        open(q,'w').write('[\n'+',\n'.join(' '+json.dumps(z,ensure_ascii=False) for z in cu+L)+'\n]\n'); open(p,'w').write(gan(s,C))
        subprocess.run([sys.executable,R+'cong-cu/giong.py',t,h,x],check=True)
