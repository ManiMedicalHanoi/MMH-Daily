# Bộ tiếng bám theo chữ: n-* nền lặp không vấp, t-* tiếng động một lần, g-* giọng từng câu
import sys,subprocess,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from nhac import *; import tron as TR
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
KHO=os.environ.get('AMTHAT','/tmp/am-that')+'/'; GSE=KHO+'gse/package/public/sounds/'; MO=KHO+'moodist/public/sounds/'; BL=KHO+'blanket/data/resources/sounds/'   # kho tiếng thu thật: tải theo thu-giong/HUONG-DAN.md
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/am/'
def doc(f,ss=0,t=None,mono=True,af=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f]+(['-af',af] if af else [])+['-ac','1' if mono else '2','-ar','44100','-f','f32le','-']
    x=np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).astype(float); return x if mono else x.reshape(-1,2).T
def g(n,**k): return doc(GSE+n+'.mp3',**k)
def loc(x,lo=None,hi=None):
    if lo: x=sosfilt(butter(2,lo/(SR/2),'high',output='sos'),x,axis=-1)
    if hi: x=sosfilt(butter(2,hi/(SR/2),output='sos'),x,axis=-1)
    return x
def cao(x,he):                         # đổi cao độ kiểu quay băng: he<1 là trầm, dài hơn
    n=int(len(x)/he); return np.interp(np.arange(n)*he,np.arange(len(x)),x)
def duoi(x,s=.05): x=x.copy(); k=min(len(x),T(s)); x[-k:]*=np.linspace(1,0,k); return x
def dinh(x,p=1.): return x/(np.abs(x).max()+1e-9)*p
class B:                               # bàn trộn ngắn, mono vào, hai kênh ra
    def __init__(s,D): s.M=np.zeros((2,T(D))); s.S=np.zeros((2,T(D)))
    def put(s,x,at=0,v=1.,pan=.5,vang=.25):
        L,r=(x[0],x[1]) if x.ndim==2 else (x*np.cos(pan*np.pi/2)*1.3,x*np.sin(pan*np.pi/2)*1.3); i=T(at); e=min(s.M.shape[1],i+len(L)); k=e-i
        for c,y in((0,L),(1,r)): s.M[c,i:e]+=y[:k]*v; s.S[c,i:e]+=y[:k]*v*vang
        return s
    def ra(s,ir=1.6,wet=1.):
        I=room(ir); return s.M+np.stack([fftconvolve(s.S[c],I[c])[:s.M.shape[1]] for c in(0,1)])*wet
def ghi(nm,x,br='96k',p=.89):
    x=np.atleast_2d(x); x=loc(x,32); x=dinh(x,p); wavfile.write('/tmp/g.wav',SR,(x*32767).astype(np.int16).T)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/g.wav','-b:a',br,OUT+nm+'.mp3'],check=True)
def nen(nm,x,D=24,muc=.055,br='80k'):  # nối đầu đuôi bằng chồng mờ 3 giây, rồi chừa lề để lặp không lộ
    k=T(3); n=T(D); x=x[:,:n+k]; y=x[:,:n].copy(); a=np.linspace(0,1,k); y[:,:k]=x[:,:k]*np.sqrt(a)+x[:,n:n+k]*np.sqrt(1-a)
    vong(nm,y,muc,br)
def vong(nm,y,muc=.055,br='80k'):
    y=loc(np.concatenate([y,y],1),35)[:,y.shape[1]:]; y=y/np.sqrt((y**2).mean())*muc; m=np.abs(y).max()
    if m>.9: y=np.tanh(y/.9)*.9 if m<1.6 else np.tanh(y*1.2)/1.2
    h=T(.5); z=np.concatenate([y[:,-h:],y,y[:,:h]],1); wavfile.write('/tmp/g.wav',SR,(np.clip(z,-1,1)*32767).astype(np.int16).T)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/g.wav','-b:a',br,OUT+nm+'.mp3'],check=True)
class V:                               # bàn trộn vòng: nốt ngân tràn qua cuối thì quay về đầu
    def __init__(s,D): s.n=T(D); s.M=np.zeros((2,s.n)); s.S=np.zeros((2,s.n))
    def put(s,x,at,v=1.,pan=.5,vang=.4):
        ix=(T(at)+np.arange(len(x)))%s.n
        for c,k in((0,np.cos(pan*np.pi/2)*1.3),(1,np.sin(pan*np.pi/2)*1.3)): np.add.at(s.M[c],ix,x*k*v); np.add.at(s.S[c],ix,x*k*v*vang)
    def ra(s,ir=2.8):
        I=room(ir); o=[]
        for c in(0,1): w=np.fft.irfft(np.fft.rfft(s.S[c])*np.fft.rfft(I[c],s.n),s.n); o.append(s.M[c]+w)
        return np.stack(o)
def lamNen():
    nen('n-lua',doc(MO+'nature/campfire.mp3',8,28,False),muc=.05)
    b=doc(MO+'nature/waves.mp3',30,28,False)*1.1+loc(doc(MO+'nature/howling-wind.mp3',2,28,False),None,900)*.35+loc(doc(MO+'nature/campfire.mp3',40,28,False),None,2500)*1.2
    for t,f,pan,v in[(2.1,'opengameart/clang-1',.15,.10),(4.4,'impact-sounds/impactMetal_heavy_001',.8,.13),(5.,'opengameart/clang-3',.75,.07),(8.7,'impact-sounds/impactPlank_medium_001',.3,.16),(10.2,'opengameart/clang-2',.9,.08),(13.4,'impact-sounds/impactMetal_heavy_003',.2,.12),(13.8,'opengameart/clang-1',.25,.07),(17.3,'opengameart/clang-3',.1,.08),(19.6,'impact-sounds/impactPlank_medium_003',.7,.15),(21.,'opengameart/clang-2',.45,.06)]:
        x=loc(g(f),None,3200); i=T(t); b[0,i:i+len(x)]+=x*v*np.cos(pan*np.pi/2)*1.3; b[1,i:i+len(x)]+=x*v*np.sin(pan*np.pi/2)*1.3
    nen('n-bien',b,muc=.06)
    nen('n-nuoc',doc(MO+'places/underwater.mp3',4,28,False),muc=.07); nen('n-la',doc(MO+'nature/wind-in-trees.mp3',5,28,False)[:,:],muc=.05)
    nen('n-chim',loc(doc(BL+'birds.ogg',6,28,False),300),muc=.03)
    d=loc(doc(BL+'summer-night.ogg',4,28,False),250); w=loc(doc(BL+'stream.ogg',3,28,False),300,4000); d=d/np.sqrt((d**2).mean()); w=w/np.sqrt((w**2).mean()); nen('n-de',d*.8+w*.45,muc=.035)
    nen('n-gio',doc(MO+'nature/howling-wind.mp3',3,28,False),muc=.055)
    nen('n-mua',doc(MO+'rain/rain-on-leaves.mp3',3,28,False)+doc(MO+'rain/rain-on-tent.mp3',3,28,False)*.25,muc=.05)
    # sương: tiếng băng li ti và tiếng kiếm ngân rất trầm, tự tổng hợp
    v=V(24)
    for k in range(190): f=R.choice([2093,2637,3136,3951,4699,5588]); t=np.arange(T(.5))/SR; v.put(np.sin(2*np.pi*f*t)*np.exp(-t/.09)*R.uniform(.1,.8)*.05,R.uniform(0,24),1,R.uniform(.05,.95),.9)
    for a,f in((0,110),(8,110),(16,110),(4,164.8),(12,146.8),(20,164.8)): v.put(TR.hum(f,11.,.10),a,1.,.5,.5)
    vong('n-suong',v.ra(),muc=.035)
def lamNhac():
    v=V(36)                            # buồn: tranh thưa, tiêu xa
    for t,n,a,vb in[(0,57,.5,0),(1.1,64,.4,0),(2.2,69,.45,20),(4.6,67,.36,0),(5.5,64,.4,18),(8,55,.45,0),(9.1,62,.36,0),(10.2,67,.4,22),(12.8,64,.34,0),(13.6,62,.34,0),(14.4,60,.4,20),(17.,57,.46,0),(18.1,64,.36,0),(19.2,72,.42,24),(21.8,69,.36,0),(22.7,67,.36,0),(23.6,64,.4,20),(26.4,52,.42,0),(27.4,59,.34,0),(28.5,64,.4,18),(31.2,62,.34,0),(32.4,60,.34,0),(33.5,57,.42,16)]: v.put(pluck(mid(n),3.6,a,0,vb,.35),t,1,.34+.012*(n-52),.55)
    for t,n,d,a in[(6.6,76,3.,.055),(9.8,74,1.8,.05),(11.7,72,1.5,.05),(15.6,69,3.4,.055),(24.6,76,1.6,.05),(26.3,79,2.4,.05),(28.8,76,1.6,.05),(30.5,72,3.6,.055)]: v.put(flute(mid(n),d,a,-1),t,1,.7,1.)
    vong('n-buon',v.ra(3.2),muc=.05)
    v=V(24)                            # căng: trống dồn trầm, dây rung thấp
    for b in range(8):
        for o,a,f in((0,.55,46),(.75,.24,52),(1.5,.36,48),(2.25,.18,54),(2.62,.22,54)): v.put(drum(a,f,1.9),b*3+o,1,.5,.35)
    for a in range(0,24,6): v.put(TR.hum([55,55,58.3,51.9][a//6],9.,.16),a,1,.5,.4)
    for t,n in[(4.5,69),(10.5,70),(16.5,69),(22.5,64)]:
        for k in range(7): v.put(pluck(mid(n),1.1,.05+.035*k,0,0,.3),t+k*.14,1,.3+.06*k,.6)
    vong('n-cang',v.ra(2.4),muc=.055)
    v=V(30)                            # mưu: vài nốt trầm, khoảng lặng dài, một nốt lệch
    for t,n,a,bd in[(0,45,.5,0),(1.6,57,.3,0),(2.5,58,.34,-60),(7.5,52,.42,0),(9.2,64,.26,0),(10,63,.3,0),(15,45,.5,0),(16.4,55,.3,0),(17.5,58,.34,-60),(22.5,50,.42,0),(24.,57,.28,0),(25.2,61,.32,-40)]: v.put(pluck(mid(n),4.,a,bd,14,.3),t,1,.35+.01*(n-45),.6)
    for t in(5.4,12.9,20.2,27.6): v.put(TR.wood(.09,620),t,1,.7,.9)
    vong('n-muu',v.ra(3.),muc=.04)
BUA=None
def bua(v=1.):                         # một tiếng búa trên đe: thép thật, ngân thêm vài âm riêng
    a=g('opengameart/clang-1'); b=g('impact-sounds/impactMetal_heavy_001'); n=T(2.6); o=np.zeros(n); o[:len(a)]+=dinh(a)*.55*np.linspace(1,.0,len(a)); o[:len(b)]+=dinh(b)*.5; t=np.arange(n)/SR
    for f,p,d in((1318,.30,.7),(2480,.34,.9),(3320,.20,.55),(5210,.12,.35)): o+=p*np.sin(2*np.pi*f*t)*np.exp(-t/d)*np.minimum(1,t/.0015)
    return duoi(o,.3)*v
def nhat_choi(d=.55,v=1.):             # một nhát chổi tre trên sân đất
    n=T(d); t=np.arange(n)/SR; e=np.sin(np.pi*np.clip(t/d,0,1))**.8*(.55+.45*np.sin(np.pi*t/d*1.0)); x=TR.bp(R.normal(0,1,n),1700,8200)*.8+TR.bp(R.normal(0,1,n),500,1500)*.25
    gr=np.repeat(R.uniform(.35,1.3,n//130+1),130)[:n]; return x*e*gr*v
def lamTieng():
    im=lambda k,i:g(f'impact-sounds/{k}_{i:03d}'); og=lambda k:g('opengameart/'+k); rp=lambda k:g('rpg-audio/'+k)
    B1=lambda D:B(D)
    ghi('t-dam',B1(1.6).put(dinh(rp('knifeSlice')),0,.55).put(dinh(im('impactSoft_heavy',0)),.16,1.).put(dinh(cao(im('impactPunch_heavy',1),.7)),.17,.8).ra())
    b=B1(2.4)
    for t,i,h,v in((0,0,.55,1.),(.05,2,.7,.8),(.42,3,.6,.45)): b.put(cao(dinh(im('impactPlank_medium',i)),h),t,v,.4+.1*i)
    b.put(cao(dinh(rp('creak2')),.6),.5,.35,.6); ghi('t-huc',b.ra(2.))
    ghi('t-phut',B1(1.2).put(dinh(og('whip-1')),0,1.,.6).put(dinh(rp('beltHandle1')),.02,.4).ra())
    f=doc(MO+'nature/campfire.mp3',20,3.2); k=np.arange(len(f))/SR; w=loc(R.normal(0,1,len(f)),60,1300)*.25; ghi('t-phung',B1(3.2).put((dinh(f)*.7+w)*np.minimum(1,k/.35)*np.exp(-np.clip(k-.5,0,9)/.8)).ra())
    ghi('t-gay',B1(2.6).put(bua(.7),0).put(dinh(og('twig_snap-1')),0,.8).put(dinh(im('impactMetal_medium',2)),.02,.6).put(cao(dinh(og('clang-3')),1.25),.30,.25,.75).ra(2.))
    ghi('t-nuoc',B1(5.2).put(dinh(loc(og('splash-3'),None,5200)),0,.9).put(dinh(og('bubbles-1')),.9,.55,.4).put(dinh(cao(og('bubbles-1'),.7)),1.6,.3,.65).ra(2.4))
    gs=doc(GSE+'freesound/gasp-3.mp3',2.22,.55); ghi('t-tho',B1(1.).put(duoi(dinh(loc(gs,160)),.08)).ra(.8,.4)); th=doc(GSE+'opengameart/breath-3.mp3',.08,.62); ghi('t-tho-ra',B1(1.1).put(duoi(dinh(loc(th,300)),.15)).ra(.8,.4))
    ghi('t-keng',B1(3.).put(bua()).ra(2.2)); ghi('t-keng-2',B1(3.7).put(bua()).put(bua(1.05),.72).ra(2.2)); ghi('t-keng-3',B1(5.).put(bua()).put(bua(.95),.95).put(bua(1.15),1.9).ra(2.4)); ghi('t-keng-khe',B1(2.4).put(loc(bua(),None,4200)).ra(2.2,1.4))
    b=B1(2.); 
    for i in range(9): b.put(dinh(im('footstep_concrete',i%5)),i*.175+R.uniform(0,.02),.35+.07*i,.25+.03*i)
    ghi('t-chay',b.ra(.9))
    b=B1(2.).put(dinh(im('impactSoft_heavy',2)),0,1.).put(dinh(rp('cloth1')),.02,.5)
    for i,(t,n) in enumerate(((.03,'impactMetal_light_000'),(.09,'impactMetal_medium_001'),(.15,'impactMetal_light_002'),(.23,'impactTin_medium_001'),(.33,'impactMetal_light_003'),(.5,'impactMetal_light_004'),(.72,'impactTin_medium_003'))): b.put(dinh(g('impact-sounds/'+n)),t,.6-.07*i,.3+.07*i)
    ghi('t-gui',b.ra(1.))
    b=B1(2.6)
    for i,t in enumerate((0,.42,.8,1.15,1.62)): b.put(dinh(og(f'eat-{i%5+1}')),t,.55,.45+.03*i)
    ghi('t-an',b.ra(.7,.5))
    def choi(nm,ts,v=1.,d=.6):
        b=B1(ts[-1]+1.2)
        for i,t in enumerate(ts): b.put(nhat_choi(d*R.uniform(.9,1.12),v*R.uniform(.85,1.05)),t,1,.38 if i%2 else .62,.10)
        ghi(nm,b.ra(.8))
    choi('t-choi',(0,.72,1.42)); choi('t-choi-cham',(0,1.25,2.5,3.75),d=.85); choi('t-choi-dung',(0,.7))
    ghi('t-vai',B1(1.2).put(dinh(rp('cloth1')),0,.9).put(dinh(rp('cloth3')),.42,.7,.6).ra(.7,.5))
    w=og('wind-4')[:T(6)]; k=np.arange(len(w))/SR; ghi('t-gio-qua',B1(6.).put(dinh(loc(w,90))*np.sin(np.pi*np.clip(k/6,0,1))**1.2,0,.9).put(dinh(doc(MO+'nature/wind-in-trees.mp3',20,6.))*np.sin(np.pi*np.clip(k/6,0,1))**2,0,.5,.7).ra())
    b=B1(5.)                            # bốn trăm lưỡi kiếm treo chạm nhau
    for i in range(26):
        t=R.uniform(0,3.2)*(.5+.5*R.uniform(0,1)); f0=R.choice([1180,1460,1735,2090,2630,3080]); n=T(R.uniform(.5,1.3)); k=np.arange(n)/SR; d=R.uniform(.12,.38); b.put((np.sin(2*np.pi*f0*k)+.55*np.sin(2*np.pi*f0*2.76*k)+.25*np.sin(2*np.pi*f0*5.4*k))*np.exp(-k/d)*np.minimum(1,k/.0008),t,R.uniform(.06,.32),R.uniform(.05,.95),.6)
    for t in(.2,.9,1.7): b.put(dinh(im('impactMetal_light',int(t*3)%5)),t,.10,R.uniform(.2,.8),.5)
    ghi('t-lanh-canh',b.ra(2.4))
    ghi('t-xe',B1(1.1).put(dinh(loc(doc(MO+'things/paper.mp3',3.6,.9),350))*np.sin(np.pi*np.linspace(0,1,T(.9))[:len(doc(MO+'things/paper.mp3',3.6,.9))])**.5,0,1.).ra(.7,.4))
    f=doc(MO+'nature/campfire.mp3',55,1.8); k=np.arange(len(f))/SR; ghi('t-bung',B1(2.).put((dinh(f)*.8+loc(R.normal(0,1,len(f)),90,2200)*.18)*np.minimum(1,k/.12)*np.exp(-np.clip(k-.15,0,9)/.5)).ra(1.))
    ghi('t-co',B1(.9).put(TR.wood(.8,1180)).put(dinh(im('impactWood_light',1)),0,.5).put(dinh(im('impactPlate_light',1)),0,.28).ra(1.1)); ghi('t-cach',B1(1.5).put(TR.wood(1.,980)).put(dinh(im('impactWood_medium',1)),0,.8).put(dinh(im('impactPlate_light',0)),0,.35).ra(1.8,1.3))
    ghi('t-keo-ket',B1(3.2).put(dinh(rp('creak2')),0,.9,.7).put(cao(dinh(rp('creak1')),.9),1.05,.7,.72).put(dinh(rp('creak2')),2.,.45,.7).ra(1.))
    c=dinh(og('wing_flap-2')); b=B1(2.6)
    for i in range(11): b.put(cao(c,R.uniform(.95,1.5)),.05+i*.17+R.uniform(0,.05),.75-.05*i,.15+.07*i)
    ghi('t-canh-chim',b.ra(1.2)); b=B1(1.6)
    for i in range(5): b.put(cao(c,1.5),i*.16,.4-.06*i,.4+.06*i)
    ghi('t-long',b.ra(1.4,1.3)); ghi('t-roi',B1(1.1).put(loc(dinh(og('leaves-1')),600),0,.6).put(dinh(im('footstep_grass',1)),.05,.25).ra(1.))
    def chuong(d,bop=None):             # chuông chùa: nhiều âm lệch, ngân ù; bop = giây bị áp tay lên
        n=T(d); t=np.arange(n)/SR; o=np.zeros(n); f0=128
        for r,a,dc in((.5,.5,4.5),(1.,1.,3.6),(1.19,.55,2.6),(1.5,.35,2.),(2.,.5,1.7),(2.52,.3,1.1),(3.01,.25,.8),(4.1,.16,.5),(5.3,.1,.3)): o+=a*np.sin(2*np.pi*f0*r*t)*np.exp(-t/dc)*(1+.16*np.sin(2*np.pi*(1.1+r*.3)*t))
        o+=sosfilt(butter(2,900/(SR/2),output='sos'),R.normal(0,1,n))*np.exp(-t/.02)*.8
        if bop: o*=np.where(t<bop,1,np.exp(-(t-bop)/.045))
        return o*np.minimum(1,t/.002)*.5
    b=B1(11.)
    for i in range(3): b.put(chuong(4.5),i*2.5,.8,.42,.5)
    x=b.M; cut=T(7.5)+T(.42); b.put(chuong(3.,.42),7.5,.85,.42,.12); e=np.where(np.arange(T(11))<cut,1,np.exp(-(np.arange(T(11))-cut)/SR/.06)); b.M*=e; b.S*=e; ghi('t-chuong',b.ra(1.6)[:,:T(9.2)])
    ghi('t-trang',B1(5.).put(drum(.9,42,2.8),0,1,.5,.6).put(TR.hum(55,4.8,.30),.1,1,.5,.6).put(TR.hum(58.3,4.,.14),.9,1,.5,.6).put(pluck(mid(58),3.6,.3,-60,0,.35),.55,1,.4,.7).ra(3.))
    ghi('t-bat',B1(.9).put(dinh(im('impactPlate_medium',1)),0,.5).put(dinh(im('impactWood_light',3)),.01,.5).ra(.8))
    fr=loc(R.normal(0,1,T(1.1)),300,2600); k=np.arange(len(fr))/SR; fr=fr*np.sin(np.pi*k/1.1)*np.repeat(R.uniform(.3,1.3,len(fr)//400+1),400)[:len(fr)]
    ghi('t-ham',B1(3.).put(cao(dinh(rp('doorClose_4')),.75),0,1.).put(dinh(im('impactWood_heavy',1)),.12,.7).put(dinh(fr),.95,.28,.6).put(dinh(im('impactMetal_heavy',2)),2.05,.55,.6).put(cao(dinh(im('impactWood_heavy',0)),.7),2.05,.8).ra(1.))
    x=loc(R.normal(0,1,T(.5)),500,3800); k=np.arange(len(x))/SR; ghi('t-thoi',B1(.9).put(x*np.minimum(1,k/.04)*np.exp(-k/.13)).ra(.7,.5))
    b=B1(3.4)
    for i,t in enumerate((0,.55,.95,1.5,1.8,2.15,2.4,2.62,2.85)): b.put(dinh(loc(im('footstep_grass',i%5),700)),t,.30+.05*i,R.uniform(.1,.9),.2).put(dinh(im('impactWood_light',i%5)),t,.13,R.uniform(.1,.9),.3)
    ghi('t-giot',b.ra(.9))
    b=B1(6.6)                           # hai bước nhẹ một bước nặng, lại gần dần
    for i in range(9):
        nang=i%3==2; x=dinh(im('footstep_grass',i%5)); y=dinh(im('footstep_wood',i%5)); b.put(x,i*.62,(.75 if nang else .32)*(.45+.07*i),.3+.02*i,.25).put(cao(y,.8),i*.62+.01,(.85 if nang else .16)*(.45+.07*i),.3+.02*i,.3)
    ghi('t-buoc',b.ra(1.2)); ghi('t-buoc-dung',B1(2.2).put(cao(dinh(im('footstep_wood',2)),.75),0,.8).put(cao(dinh(im('footstep_wood',4)),.8),.55,.35).put(dinh(rp('creak3')),1.0,.3).ra(1.2))
    ghi('t-ram',B1(3.6).put(TR.bang(1.),0,1.).put(cao(dinh(im('impactPlank_medium',0)),.6),.0,.9).put(dinh(im('impactWood_heavy',3)),.06,.7).put(cao(dinh(og('wood_chop-3')),.6),.02,.6).put(cao(dinh(rp('creak1')),.7),.5,.3).ra(2.2))
    w=og('wind-4')[T(4):T(10)]; k=np.arange(len(w))/SR; f=doc(MO+'nature/campfire.mp3',70,6.)[:len(w)]; ghi('t-gio-quat',B1(6.).put(dinh(w)*np.minimum(1,k/.25)*np.exp(-np.clip(k-1.3,0,9)/1.4),0,1.).put(dinh(f)*np.minimum(1,k/1.6)*np.exp(-np.clip(k-2,0,9)/1.),0,.4).ra())
    ghi('t-khep',B1(2.4).put(cao(dinh(rp('creak2')),.85),0,.7).put(cao(dinh(rp('doorClose_1')),.85),.95,.9).ra(1.)); ghi('t-dat',B1(1.5).put(loc(bua(.5),None,2600),0,.5).put(dinh(rp('cloth2')),0,.7).ra(1.))
    # ba thứ tiếng của kiếm gãy, tự tổng hợp: rên, nghiến, thở dài
    n=T(2.); t=np.arange(n)/SR; f=196*2**((-3*t/2+.4*np.sin(2*np.pi*2.2*t))/12); ph=2*np.pi*np.cumsum(f)/SR; x=sum(a*np.sin(r*ph) for r,a in((1,1),(2.01,.6),(2.98,.5),(4.2,.3),(5.4,.2)))*np.sin(np.pi*t/2)**1.2; ghi('t-ren',B1(3.2).put(x,0,.6,.4,.8).ra(2.8))
    n=T(1.3); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*t*(1+.01*np.sin(2*np.pi*7*t))) for f in(1310,1985,2760,3480))*np.repeat(R.uniform(0,1,n//260+1),260)[:n]*np.sin(np.pi*t/1.3)**.6+TR.bp(R.normal(0,1,n),2500,7000)*.5*np.sin(np.pi*t/1.3); ghi('t-nghien',B1(2.4).put(x,0,.5,.6,.5).ra(2.))
    n=T(2.); t=np.arange(n)/SR; x=TR.bp(R.normal(0,1,n),380,1700)*np.sin(np.pi*np.clip(t/2,0,1)**.55)**1.4+.10*np.sin(2*np.pi*659*t)*np.sin(np.pi*t/2)**2; ghi('t-tho-dai',B1(3.2).put(x,0,.8,.5,.8).ra(2.8))
    ghi('t-suong',B1(5.).put(TR.frost(3.6,.5),0,.8,.5,.8).put(TR.bp(R.normal(0,1,T(3.)),1500,7000)*np.sin(np.pi*np.linspace(0,1,T(3.)))**2*.10,0,1.,.5,.6).put(dinh(og('ice-1')),.5,.22,.3,.6).put(dinh(og('ice-3')),1.7,.16,.7,.6).ra(2.8))
    ghi('t-bua-roi',B1(2.4).put(cao(dinh(im('impactWood_heavy',2)),.75),0,.9).put(bua(.4),.02).put(dinh(im('impactMetal_medium',3)),.34,.4,.6).put(dinh(im('impactMetal_light',1)),.52,.2,.65).ra(1.2))
    s=sword(3.2,.5)[::-1]*np.interp(np.arange(T(3.2))/SR,[0,2.9,3.2],[0,1,0]); ghi('t-kiem',B1(5.).put(s,0,1.,.5,.9).put(TR.hum(220,3.6,.16),1.2,1,.5,.8).put(TR.heart(.5),.6,1,.5,.1).put(TR.heart(.6),1.7,1,.5,.1).ra(3.))
    b=B1(9.)
    for t,n,a,vb in((0,45,.5,0),(.08,57,.5,0),(.9,64,.42,0),(1.7,69,.5,26),(4.,67,.36,0),(4.7,64,.4,22)): b.put(pluck(mid(n),4.,a,0,vb,.35),t,1,.4,.6)
    for t,n,d,a in((1.9,76,2.4,.16),(4.2,74,.9,.13),(5.,72,.9,.13),(5.8,69,3.,.16)): b.put(flute(mid(n),d,a,-1),t,1,.62,1.)
    ghi('t-ket',b.ra(3.2)*np.interp(np.arange(T(9.))/SR,[0,7.4,9],[1,1,0]))
def lamTieng2():                        # tiếng thêm từ Hồi 2 tới Hồi 4: chỉ cần kho gse (npm pack game-sound-effects)
    im=lambda k,i:g(f'impact-sounds/{k}_{i:03d}'); og=lambda k:g('opengameart/'+k); rp=lambda k:g('rpg-audio/'+k); fs=lambda k:g('freesound/'+k); B1=lambda D:B(D)
    def gio(d,a=900,b=6500,dinh_=.35,v=1.):  # lưỡi đao xé gió: dải tiếng gió quét lên rồi tắt
        n=T(d); t=np.arange(n)/SR/d; x=TR.bp(R.normal(0,1,n),a,b)*np.exp(-((t-dinh_)/.16)**2)+TR.bp(R.normal(0,1,n),a*2.2,min(15000,b*1.8))*np.exp(-((t-dinh_-.06)/.09)**2)*.7; return dinh(x)*v
    def ngan(f0,d=1.,v=1.):                 # thép ngân
        t=np.arange(T(d))/SR; return sum(a*np.sin(2*np.pi*f0*r*t+r)*np.exp(-t/(d*q)) for r,a,q in((1,1,.34),(1.57,.7,.27),(2.26,.5,.2),(3.1,.35,.14),(4.4,.2,.09)))*np.minimum(1,t/.0008)*v*.3
    ghi('t-dam-chan',B1(1.6).put(cao(dinh(im('impactWood_heavy',1)),.62),0,1.).put(cao(dinh(im('impactSoft_heavy',1)),.7),.01,.7).put(cao(dinh(im('impactWood_heavy',3)),.7),.34,.6).ra(1.1))
    x=og('pour-1'); ghi('t-rot-tra',B1(2.6).put(duoi(dinh(loc(x[:T(1.7)],350)),.4),0,.8,.55).put(dinh(fs('porcelain-2'))[:T(.6)],1.75,.25,.6).ra(1.))
    ghi('t-gap-o',B1(1.5).put(dinh(rp('clothBelt')),0,.8).put(dinh(og('wing_flap-1')),.05,.6).put(dinh(im('impactWood_light',2)),.34,.5).put(dinh(loc(im('footstep_grass',1),None,3000)),.75,.3).ra(.9))
    ghi('t-phat',B1(1.5).put(gio(.28),0,1.,.4).put(dinh(rp('knifeSlice')),.10,.45).put(ngan(2900,.7,.5),.12,.5,.6,.5).put(cao(dinh(im('impactSoft_medium',1)),.9),.72,.5,.6).ra(1.3))
    b=B1(3.4)
    for i in range(7): t=.03+i*.085+R.uniform(0,.03); b.put(cao(dinh(rp(f'drawKnife{i%3+1}')),R.uniform(.86,1.12)),t,.62,.1+.13*i,.4).put(ngan(R.uniform(2100,3600),1.6,.4),t+.17,.5,.1+.13*i,.7)
    ghi('t-rut-dao',b.ra(2.4))
    ghi('t-rut-song',B1(2.4).put(cao(dinh(rp('drawKnife1')),1.1),0,.8,.3,.4).put(cao(dinh(rp('drawKnife3')),1.22),.16,.8,.7,.4).put(ngan(3300,1.5,.5),.22,.6,.35,.7).put(ngan(3720,1.5,.45),.36,.6,.65,.7).ra(2.2))
    b=B1(2.)
    for i,(k,t) in enumerate((('impactMetal_light_001',0),('impactTin_medium_002',.13),('impactMetal_light_004',.25),('impactMetal_medium_003',.42),('impactMetal_light_002',.58),('impactTin_medium_000',.83),('impactMetal_light_000',1.02))): b.put(loc(dinh(g('impact-sounds/'+k)),200),t,.55-.03*i,.35+.05*i,.2)
    ghi('t-luc-sat',b.ra(.8))
    ghi('t-vut',B1(1.).put(gio(.34,700,5200),0,1.,.35).put(duoi(dinh(og('whoosh-1'))[:T(.5)],.25),0,.35,.6).ra(.9)); b=B1(1.9)
    for i,t in enumerate((0,.17,.31,.52,.63)): b.put(gio(.22,1100+150*i,7800),t,.6+.1*(i%3),.2+.15*i)
    ghi('t-vut-nhanh',b.put(ngan(3900,.9,.3),.66,.5,.7,.6).ra(1.2))
    ghi('t-keng-dao',B1(2.4).put(dinh(og('clang-2')),0,.8).put(dinh(im('impactMetal_medium',1)),0,.6).put(ngan(2450,1.5,.9),.0,.8,.45,.6).put(gio(.2,1500,8000),.10,.25,.7).ra(1.8))
    ghi('t-choi-quat',B1(1.5).put(gio(.26,500,4200),0,.7).put(nhat_choi(.3,1.1),.12,.8).put(cao(dinh(im('impactSoft_medium',0)),1.1),.18,.6).put(dinh(og('splash-1'))[:T(.8)],.55,.4,.7).ra(.9))
    # mưa đứt: một nhát quét rất ngắn, một tiếng trầm, rồi lặng hẳn
    k=np.arange(T(2.6))/SR; tr=np.sin(2*np.pi*(46+30*np.exp(-k/.05))*k)*np.exp(-k/.5); ghi('t-vu-doan',B1(3.2).put(gio(.42,420,9000,.45),0,1.,.5,.25).put(tr,.17,.95,.5,.1).put(ngan(1870,2.4,.55),.20,.7,.5,.9).ra(2.6))
    r=og('rain-2'); r=r[:T(3.)] if len(r)>T(3.) else np.tile(r,4)[:T(3.)]; k=np.arange(len(r))/SR; ghi('t-mua-do',B1(3.4).put(dinh(loc(r,120))*np.minimum(1,k/.03)*np.exp(-np.clip(k-.35,0,9)/.8),.02,.9).put(dinh(og('splash-4')),0,.9).put(cao(dinh(im('impactSoft_heavy',3)),.6),0,.6).ra(1.4))
    b=B1(2.2)
    for i in range(5): t=i*.11+R.uniform(0,.03); b.put(cao(dinh(im('impactSoft_medium',i%5)),R.uniform(.75,1.)),t,.7,.15+.17*i,.15).put(ngan(R.uniform(1500,2300),.7,.35),t,.5,.15+.17*i,.3).put(dinh(og(f'squish-{i%5+1}'))[:T(.3)],t,.22,.15+.17*i,.1)
    ghi('t-cam-bun',b.ra(1.)); ghi('t-quy-bun',B1(1.6).put(cao(dinh(im('impactSoft_heavy',4)),.75),0,.9).put(dinh(og('splash-2'))[:T(.7)],.02,.35).put(dinh(rp('cloth4')),.12,.5).ra(.9))
    ghi('t-kim-dam',B1(1.8).put(dinh(loc(im('impactGeneric_light',1),1500)),0,.35).put(ngan(4700,1.2,.35),.02,.6,.5,.9).ra(2.)); ghi('t-kim-roi',B1(2.).put(ngan(5600,.7,.4),0,.7,.55,.9).put(ngan(6100,.5,.25),.19,.5,.6,.9).put(ngan(5900,.4,.15),.30,.4,.6,.9).ra(2.2))
    ghi('t-ham-mo',B1(2.2).put(cao(dinh(rp('creak3')),.8),0,.7).put(cao(dinh(rp('doorOpen_1')),.75),.35,.8).ra(1.)); b=B1(2.4)
    for i,t in enumerate((0,.22,.5,.71,1.1)): b.put(cao(dinh(im('impactMining',i%5)),1.15),t,.38,.4+.05*i,.15)
    f=og('campfire-2'); f=f[:T(1.8)]; k=np.arange(len(f))/SR; ghi('t-than-vao',b.put(dinh(f)*np.minimum(1,k/.5)*np.exp(-np.clip(k-.8,0,9)/.5),.5,.6).ra(.9))
    b=B1(4.)
    for i in range(3):                   # ống bễ: hút vào, đẩy ra, lửa rộ theo
        n=T(.55); t=np.arange(n)/SR/.55; hut=TR.bp(R.normal(0,1,n),260,1100)*np.sin(np.pi*t)**1.5; n2=T(.6); t2=np.arange(n2)/SR/.6; day=TR.bp(R.normal(0,1,n2),150,1900)*np.sin(np.pi*t2**.6)**1.3; b.put(dinh(hut),i*1.25,.35,.4).put(dinh(day),i*1.25+.56,.75,.5).put(cao(dinh(rp('creak1')),1.3)[:T(.3)],i*1.25+.5,.16,.35)
    ghi('t-be-lo',b.ra(.9)); x=fs('frying_sizzle-1'); x=x[:T(2.2)]; k=np.arange(len(x))/SR; h=TR.bp(R.normal(0,1,len(x)),2500,11000)*.5; ghi('t-xeo',B1(2.8).put((dinh(x)*.7+dinh(h)*.6)*np.minimum(1,k/.02)*np.exp(-k/.75),0,1.).ra(1.))
    ghi('t-tim',B1(2.).put(TR.heart(.8),0,1,.5,.1).put(TR.heart(.9),.85,1,.5,.1).ra(.6)); b=B1(4.2)
    for i in range(4): b.put(bua(.85+.1*(i%2)),i*.68,1.,.5,.2)
    for i in range(14): b.put(dinh(loc(im('impactGlass_light',i%5),2500)),.1+R.uniform(0,2.4),R.uniform(.04,.14),R.uniform(.1,.9),.4)
    ghi('t-bua-ren',b.ra(1.8))
    k=np.arange(T(3.))/SR; w=TR.bp(R.normal(0,1,len(k)),200,2400)*np.interp(k,[0,1.5,1.62,3],[0,1,0,0])**2; ghi('t-vao-mong',B1(5.).put(dinh(w),0,.7,.5,.7).put(TR.frost(3.2,.5),1.3,.7,.5,.8).put(TR.hum(98,3.2,.3),1.5,1,.5,.7).ra(3.))
    b=B1(5.)
    for i in range(6): b.put(dinh(im('footstep_snow',i%5)),i*.72,.35+.09*i,.38+.04*i,.25)
    ghi('t-buoc-tuyet',b.ra(1.6)); ghi('t-gay-suong',B1(5.).put(bua(.5),0).put(dinh(og('twig_snap-2')),0,.7).put(dinh(og('ice-2')),.01,.9).put(dinh(im('impactGlass_heavy',1)),.02,.5).put(ngan(2093,3.6,.8),.02,.8,.5,1.).put(TR.frost(3.,.4),.2,.5,.5,.9).ra(3.))
    ghi('t-nut-go',B1(2.2).put(dinh(og('twig_snap-1')),0,.8).put(cao(dinh(rp('creak2')),1.5),.12,.35).put(dinh(og('twig_snap-2')),.55,.6,.55).put(loc(dinh(im('footstep_snow',2)),None,2500),1.15,.5,.45).ra(1.6))
    ghi('t-do-nuoc',B1(2.2).put(dinh(og('splash-5')),0,.9).put(dinh(im('impactPlate_heavy',1)),.75,.3,.6).ra(.9))
def lamTieng3():                        # tiếng thêm ở Hồi 5: bát vỡ, mũ giáp lăn bậc đá, mũi đao gõ đá
    im=lambda k,i:g(f'impact-sounds/{k}_{i:03d}'); fs=lambda k:g('freesound/'+k); R=np.random.default_rng(5); B1=lambda D:B(D)
    b=B1(2.).put(dinh(im('impactPlate_heavy',2)),0,.9).put(dinh(im('impactGlass_heavy',3)),.01,.5).put(dinh(fs('porcelain-4')),.03,.5)
    for i,t in enumerate((.09,.16,.21,.33,.47,.62)): b.put(cao(dinh(im('impactPlate_light',i%5)),R.uniform(1.2,1.7)),t,.5-.06*i,R.uniform(.2,.8),.3)
    ghi('t-vo-bat',b.ra(.8)); b=B1(7.6); t=.1     # mười một bậc: nảy đều, chậm dần, tới bậc cuối thì xoay tròn rồi nằm
    for i in range(11):
        v=.95-.055*i; b.put(loc(cao(dinh(im('impactMetal_medium',i%5)),.78+R.uniform(-.05,.05)),110),t,v,.3+.04*i,.35).put(cao(dinh(im('impactMining',i%5)),.9),t,.3*v,.3+.04*i,.2).put(loc(dinh(im('impactTin_medium',(i+2)%5)),300),t+.05,.28*v,.3+.04*i,.3); t+=.40+.018*i
    for i in range(7): b.put(loc(cao(dinh(im('impactMetal_light',i%5)),.85),200),t+.14*i*(1-.05*i),.30-.035*i,.72,.3)
    ghi('t-mu-lan',b.ra(1.5)); b=B1(5.6); t=.05    # mũi đao run trên đá: nhỏ, không đều, không dứt
    while t<4.9: k=int(R.integers(0,5)); b.put(loc(cao(dinh(im('impactMetal_light',k)),R.uniform(1.25,1.5)),900)[:T(.16)],t,R.uniform(.3,.8)*min(1,(5.3-t)/1.4),.45+R.uniform(-.05,.05),.45).put(loc(dinh(im('impactMining',k)),1200)[:T(.08)],t,.2,.5,.2); t+=float(R.choice([.13,.16,.21,.34]))
    ghi('t-mui-dao',b.ra(1.1))
    b=B1(4.6)                            # giáp sắt leo bậc đá: gót nện, rồi mảnh giáp xô nhau
    for i in range(6): t=.05+i*.68; b.put(cao(dinh(im('impactMining',i%5)),.62),t,.8,.35+.05*i,.25).put(cao(dinh(im('impactSoft_heavy',i%5)),.8),t,.6,.35+.05*i,.2).put(loc(cao(dinh(im('impactTin_medium',i%5)),R.uniform(.85,1.05)),500)[:T(.3)],t+.07,.28,.35+.05*i,.25).put(loc(dinh(im('impactMetal_light',(i+1)%5)),900)[:T(.25)],t+.13,.14,.4+.05*i,.3)
    ghi('t-buoc-giap',b.ra(1.2)); b=B1(2.6)   # gõ bản lề: bốn nhát nhỏ, nhát cuối chệch
    for i,t in enumerate((0,.42,.85,1.45)): b.put(loc(cao(dinh(im('impactMetal_medium',i)),[1.5,1.52,1.48,1.2][i]),500)[:T(.35)],t+.03,[.6,.65,.7,.5][i],.55,.25).put(dinh(im('impactWood_light',i)),t+.03,.35,.55,.2)
    ghi('t-go-ban-le',b.ra(.8))
def lamTieng4():                        # tiếng thêm ở Hồi 6 và Hồi 7: mưa tên, lửa lớn, mái sập, đò trên sông
    im=lambda k,i:g(f'impact-sounds/{k}_{i:03d}'); og=lambda k:g('opengameart/'+k); rp=lambda k:g('rpg-audio/'+k); R=np.random.default_rng(6); B1=lambda D:B(D)
    def gio(d,a=900,b=6500,dd=.35,rong=.16): n=T(d); t=np.arange(n)/SR/d; return dinh(TR.bp(R.normal(0,1,n),a,b)*np.exp(-((t-dd)/rong)**2))
    def ngan(f0,d=1.): t=np.arange(T(d))/SR; return sum(a*np.sin(2*np.pi*f0*r*t+r)*np.exp(-t/(d*q)) for r,a,q in((1,1,.34),(1.57,.7,.27),(2.26,.5,.2),(3.1,.35,.14),(4.4,.2,.09)))*np.minimum(1,t/.0008)*.3
    def bo(x,len_,vao=.3,ra_=.6): x=np.tile(x,int(T(len_)/len(x))+1)[:T(len_)]; k=np.arange(len(x))/SR; return x*np.minimum(1,k/vao)*np.minimum(1,(len_-k)/ra_)
    lua=loc(og('campfire-1'),60); phut=lambda d,v=1.:dinh(TR.bp(R.normal(0,1,T(d)),70,900)*np.sin(np.pi*(np.arange(T(d))/T(d))**.5)**1.4)*v
    b=B1(4.2)                            # ba trăm mũi tên cùng bay: dây cung bật rải, rồi gió rít dày dần tới sát tai
    for i in range(34): b.put(loc(cao(dinh(im('impactSoft_medium',i%5)),R.uniform(1.3,1.9)),200)[:T(.12)],R.uniform(0,.5),R.uniform(.08,.2),R.uniform(.05,.95),.5)
    for i in range(70): d=R.uniform(.5,.95); b.put(gio(d,R.uniform(700,1500),R.uniform(4200,8200),.55,.2),min(3.,.5+abs(R.normal(1.25,.55))),R.uniform(.12,.34),R.uniform(.02,.98),.35)
    ghi('t-mua-ten',b.put(phut(2.6),.9,.35).ra(1.4)); b=B1(3.)
    for i,t in enumerate((0,.17,.28,.52,.60,.74,1.05,1.14,1.42)): b.put(loc(cao(dinh(im('impactWood_medium',i%5)),R.uniform(.9,1.25)),120)[:T(.3)],t,R.uniform(.5,.95),R.uniform(.1,.9),.25).put(gio(.14,1400,7000,.4),max(0,t-.06),.3,R.uniform(.1,.9)).put(loc(cao(dinh(im('impactPlank_medium',i%5)),1.35),300)[:T(.25)],t+.01,.3,R.uniform(.1,.9),.2)
    ghi('t-ten-cam',b.ra(.9)); k=np.arange(T(2.8))/SR; ghi('t-bung-mai',B1(3.).put(phut(.9),0,1.,.5,.3).put(bo(dinh(lua),2.8,.25,1.5),.12,.95,.5,.2).put(dinh(og('twig_snap-1')),.5,.4,.3).put(dinh(og('twig_snap-2')),1.05,.35,.7).ra(1.))
    b=B1(6.); F=[1318,1480,1661,1760,1976,2217,2349,2637,2960,3322]   # bốn trăm lưỡi kiếm trên vách cùng ngân, mỗi lưỡi một tiếng
    for i in range(64): t=float(np.sqrt(R.uniform(0,1))*3.1); b.put(ngan(R.choice(F)*R.uniform(.985,1.015),2.4),t,R.uniform(.06,.2),R.uniform(.02,.98),.9)
    for i in range(12): b.put(loc(dinh(im('impactMetal_light',i%5)),900)[:T(.2)],R.uniform(.2,3.),.10,R.uniform(.05,.95),.5)
    ghi('t-kiem-keu',b.put(TR.hum(110,5.,.14),0,.3,.5,.6).ra(3.)); ghi('t-tat',B1(1.2).put(dinh(og('slap-1')),0,1.,.5,.35).put(loc(cao(dinh(im('impactSoft_medium',2)),1.3),150),0,.35).ra(1.1))
    b=B1(3.6)                            # ròng rọc gỗ: nghiến theo từng quãng thả
    for i in range(4): b.put(cao(dinh(loc(rp(f'creak{i%3+1}'),250)),1.05+.07*(i%2))[:T(.72)],i*.82,.75,.45+.05*(i%2),.3).put(loc(dinh(rp('cloth2')),800)[:T(.5)],i*.82+.1,.18,.5,.1)
    ghi('t-rong-roc',b.ra(1.2)); b=B1(6.2)   # rèn đinh: hai nặng một nhẹ, ba lượt, có lửa quanh
    for n in range(3):
        for j,(t,v,h) in enumerate(((0,1.,1.),(.5,.92,.97),(.94,.42,1.12))): b.put(bua(h)*v,.05+n*1.9+t,1.,.5,.35)
    ghi('t-bua-deu',b.put(bo(dinh(lua),6.,.5,1.2),0,.13,.5,.2).ra(2.)); b=B1(6.)   # mái sập: xà gãy, mái đổ, rồi chỉ còn lửa
    b.put(dinh(og('wood_chop-1')),0,.5,.4).put(cao(dinh(rp('creak3')),.6),0,.7,.45).put(cao(dinh(im('impactPlank_medium',1)),.55),.55,.9,.4)
    for i in range(26): t=.75+abs(R.normal(0,.42)); b.put(cao(dinh(im(('impactWood_heavy','impactPlank_medium','impactMining')[i%3],i%5)),R.uniform(.45,.85)),t,R.uniform(.35,.95),R.uniform(.1,.9),.4)
    for i in range(18): b.put(loc(dinh(im('impactMetal_medium',i%5)),400)[:T(.5)],.9+abs(R.normal(0,.6)),R.uniform(.05,.16),R.uniform(.05,.95),.5)
    b.put(cao(dinh(im('impactSoft_heavy',1)),.42),.8,1.,.5,.5).put(phut(2.2),.8,1.,.5,.4).put(bo(dinh(lua),4.8,.3,2.6),1.1,.55,.5,.2); ghi('t-sap',b.ra(2.2))
    nuoc=og('water_flow-2'); b=B1(2.6)    # một nhát chèo: cọc chèo cọt kẹt, lưỡi chèo vào nước, nước rỏ
    b.put(cao(dinh(loc(rp('creak2'),200)),.9)[:T(.5)],0,.35,.4,.2).put(loc(cao(dinh(og('splash-5')),.8),None,3600),.28,.8,.55,.2).put(bo(dinh(loc(nuoc,150,3000)),1.5,.3,.9),.36,.5,.55,.2)
    for i in range(5): b.put(dinh(g(f'freesound/drip-{i%4+1}'))[:T(.25)],1.5+i*.15+R.uniform(0,.05),.16,.6,.4)
    ghi('t-mai-cheo',b.ra(1.)); b=B1(3.2)   # đò húc vào khe đá
    for i in range(7): b.put(cao(dinh(im(('impactWood_heavy','impactPlank_medium')[i%2],i%5)),R.uniform(.45,.75)),.04+abs(R.normal(0,.13)),R.uniform(.5,1.),R.uniform(.25,.75),.4)
    ghi('t-do-dam',b.put(cao(dinh(og('ground_slam-1')),.7),0,1.,.5,.4).put(cao(dinh(rp('creak3')),.55),.3,.6).put(dinh(og('splash-3'))[:T(1.6)],.1,.6).ra(1.6))
    ghi('t-kiem-rit',B1(2.).put(gio(.3,1600,9500,.4),0,.55).put(dinh(TR.bp(R.normal(0,1,T(.42)),3900,4300)*np.exp(-((np.arange(T(.42))/T(.42)-.45)/.2)**2)),0,.85,.55,.6).put(ngan(3520,1.3),.2,.5,.5,.9).ra(1.8)); la=og('leaves-5'); b=B1(4.)
    for i,t in enumerate((0,.7,1.3,2.1)): b.put(duoi(dinh(loc(cao(og(f'leaves-{i%5+1}'),.8),300,5200)),.3),t,[.5,.75,.6,.45][i],.25+.17*i,.2)
    ghi('t-la-lau',b.put(gio(3.6,250,1500,.5,.3),0,.4).ra(.9)); ghi('t-tum',B1(2.8).put(dinh(og('splash-3')),0,1.,.5,.25).put(loc(cao(dinh(og('splash-1')),.6),None,2600),0,.9).put(cao(dinh(im('impactSoft_heavy',2)),.6),0,.5).ra(1.1))
    ghi('t-xich',B1(2.2).put(dinh(og('clang-2')),0,.8).put(cao(dinh(im('impactMetal_heavy',2)),.8),0,.8).put(dinh(og('chain-1')),.12,.6,.6,.3).put(ngan(1450,1.6),0,.6,.45,.6).ra(1.7)); b=B1(3.6)   # xích lạnh giòn gãy, hai đầu quật vào vách rồi trượt xuống nước
    b.put(dinh(og('twig_snap-2')),0,.8).put(dinh(og('ice-2')),0,.7).put(cao(dinh(im('impactMetal_heavy',4)),1.1),.01,1.,.5,.4).put(ngan(2200,1.5),.01,.7,.5,.8)
    for i in range(3): b.put(cao(dinh(og('chain-1')),.8+.1*i),.25+.35*i,.6,.15+.35*i,.4)
    ghi('t-xich-dut',b.put(loc(dinh(og('splash-3')),None,4000),1.25,.55,.2).put(loc(dinh(og('splash-1')),None,4000),1.5,.5,.85).ra(1.8))
def lamTieng5():                        # tiếng thêm từ Hồi 8 tới Hồi 10: chén rượu, vó ngựa, kéo, nỏ, gió rách, tơ
    im=lambda k,i:g(f'impact-sounds/{k}_{i:03d}'); og=lambda k:g('opengameart/'+k); rp=lambda k:g('rpg-audio/'+k); fs=lambda k:g('freesound/'+k); R=np.random.default_rng(8); B1=lambda D:B(D)
    def gio(d,a=900,b=6500,dd=.35,rong=.16): n=T(d); t=np.arange(n)/SR/d; return dinh(TR.bp(R.normal(0,1,n),a,b)*np.exp(-((t-dd)/rong)**2))
    def ngan(f0,d=1.): t=np.arange(T(d))/SR; return sum(a*np.sin(2*np.pi*f0*r*t+r)*np.exp(-t/(d*q)) for r,a,q in((1,1,.34),(1.57,.7,.27),(2.26,.5,.2),(3.1,.35,.14),(4.4,.2,.09)))*np.minimum(1,t/.0008)*.3
    x=og('pour-2')[:T(2.4)]; ghi('t-rot-ruou',B1(3.4).put(dinh(loc(cao(x,1.18),420)),0,.8,.5,.3).put(dinh(fs('porcelain-2'))[:T(.5)],2.3,.16,.6).ra(1.1))
    ghi('t-hup',B1(1.5).put(dinh(loc(og('drink-1')[:T(.9)],200)),0,1.,.45,.2).ra(.7)); b=B1(4.2)
    for i in range(7):                   # ngựa chạy nước kiệu: ba nhịp dồn rồi nghỉ
        for j,(t,v) in enumerate(((0,.6),(.11,.75),(.25,1.))): b.put(loc(cao(dinh(im('impactWood_heavy',(i+j)%5)),R.uniform(.72,.86)),None,2400)[:T(.16)],.02+i*.52+t,v*(.45+.55*np.sin(np.pi*(i+1)/8)),.15+.1*i,.25).put(loc(dinh(im('footstep_grass',(i+j)%5)),None,2600),.02+i*.52+t,.3*v,.15+.1*i,.15)
    ghi('t-vo-ngua',b.ra(1.2)); ghi('t-keo-cat',B1(1.6).put(dinh(og('scissors-1'))[:T(.6)],0,.9,.5,.25).put(ngan(5200,.6),.12,.2,.5,.6).ra(1.1))
    b=B1(2.2).put(dinh(im('impactMetal_light',1)),0,.8).put(dinh(im('impactWood_light',2)),0,.6)
    for i,t in enumerate((.16,.27,.35,.41)): b.put(dinh(im('impactMetal_light',(i+2)%5)),t,.5-.1*i,.5+.05*i,.3)
    ghi('t-keo-roi',b.ra(1.)); b=B1(2.4)   # nỏ: dây bật gắt, tên xuyên ván
    for i,t in enumerate((0,.13,.3,.52,.6,.84)): b.put(cao(dinh(im('impactWood_medium',i%5)),1.5)[:T(.14)],t,.75,.2+.12*i,.2).put(ngan(310+20*i,.35),t,.8,.2+.12*i,.2).put(gio(.15,1800,8000,.4),t+.03,.35,.3+.1*i).put(loc(dinh(im('impactPlank_medium',i%5)),200)[:T(.25)],t+.17,.6,.75-.1*i,.3)
    ghi('t-no-ban',b.ra(.9)); n=T(3.2); t=np.arange(n)/SR    # gió rách: gió dồn, ngưng một thoáng, xé đôi sang hai tai, rồi hút ngược
    g1=TR.bp(R.normal(0,1,n),180,1500)*np.interp(t,[0,.55,.74,.78,3.2],[.25,1,1,0,0]); xe=dinh(og('paper-2'))[:T(.5)]
    b=B1(5.).put(dinh(g1),0,.55).put(cao(xe,.62),.95,.9,.5,.5).put(gio(.5,1200,9500,.25,.2),.93,1.,.5,.4)
    for ben in (0,1): b.put(gio(1.5,300,3600,.25,.22),1.02+.03*ben,.95,.04+.92*ben,.5)
    k=np.arange(T(2.6))/SR; b.put(np.sin(2*np.pi*(52+36*np.exp(-k/.06))*k)*np.exp(-k/.55),.95,.9,.5,.1); hut=gio(1.5,120,900,.75,.25); ghi('t-gio-rach',b.put(hut,2.1,.6).put(ngan(1570,2.4),.96,.5,.5,.9).ra(2.8))
    b=B1(3.6)                            # tám tầng đèn tắt: tám tiếng phụt nhỏ leo dần lên
    for i in range(8): b.put(gio(.28,220+45*i,1700+260*i,.3,.2),i*.27,.95-.05*i,.35+.04*i,.35).put(loc(dinh(im('impactSoft_medium',i%5)),None,900),i*.27+.06,.35,.35+.04*i,.2)
    ghi('t-den-tat',b.ra(1.6)); ghi('t-ca-gion',B1(1.3).put(dinh(loc(og('eat-1')[:T(.5)],300)),0,.9,.5,.12).put(cao(dinh(og('twig_snap-1')),1.3)[:T(.2)],.02,.5,.5,.1).ra(.5))
    k=np.arange(T(3.))/SR; day=sum(a*np.sin(2*np.pi*6270*r*k)*np.exp(-k/(q)) for r,a,q in((1,1,1.1),(1.503,.5,.7),(2.01,.25,.4)))*np.minimum(1,k/.35); ghi('t-to-cang',B1(4.).put(dinh(day),0,.5,.5,1.).put(loc(dinh(rp('cloth1')),1500)[:T(.4)],.0,.14,.5,.2).put(ngan(4180,1.6),.42,.3,.5,1.).ra(2.8))
def lamNen4():                          # nền thêm: lửa cháy cả mái nhà; nước vỗ mạn đò
    im=lambda k,i:g(f'impact-sounds/{k}_{i:03d}'); R=np.random.default_rng(7); N=28
    def lap(x,d):                        # nối nhiều lượt chồng mờ cho đủ dài
        k=T(.7); y=x.copy(); a=np.linspace(0,1,k)
        while len(y)<T(d): y=np.concatenate([y[:-k],y[-k:]*np.sqrt(1-a)+x[:k]*np.sqrt(a),x[k:]])
        return y[:T(d)]
    lua=lap(dinh(loc(g('opengameart/campfire-1'),50)),N); lua2=lap(dinh(loc(g('opengameart/campfire-1')[T(5.):],50)),N); k=np.arange(T(N))/SR
    gam=dinh(TR.bp(R.normal(0,1,T(N)),45,420))*(.55+.25*np.sin(2*np.pi*k/5.3)+.2*np.sin(2*np.pi*k/2.9+1)); b=np.stack([lua+gam*1.1,lua2+np.roll(gam,T(.4))*1.1])
    for i in range(26): x=cao(dinh(im(('impactWood_light','impactPlank_medium')[i%2],i%5)),R.uniform(.7,1.3)); j=T(R.uniform(0,N-1)); v=R.uniform(.05,.22); q=R.uniform(.1,.9); b[0,j:j+len(x)]+=x*v*(1-q); b[1,j:j+len(x)]+=x*v*q
    nen('n-chay',b,muc=.055); w=lap(dinh(loc(g('opengameart/water_flow-3'),120,2600)),N); w2=lap(dinh(loc(g('opengameart/water_flow-2'),120,2600)),N); b=np.stack([w+.5*w2,w2+.5*w])*.5
    for i in range(20): x=loc(cao(dinh(g(f'opengameart/splash-{(1,5)[i%2]}')),R.uniform(.5,.75)),None,1100); j=T(.4+i*1.35+R.uniform(-.2,.2)); v=R.uniform(.18,.4); q=R.uniform(.3,.7); n=min(len(x),b.shape[1]-j); b[0,j:j+n]+=x[:n]*v*(1-q); b[1,j:j+n]+=x[:n]*v*q
    for i in range(7): x=loc(cao(dinh(g(f'rpg-audio/creak{i%3+1}')),.7),150,2200); j=T(1.5+i*3.7); n=min(len(x),b.shape[1]-j); b[:,j:j+n]+=x[:n]*.07
    nen('n-song',b,muc=.045)
def lamGiong():
    C={'mo':('h1-mo',0,9,.12),'me':('h1-me',0,9,.12),'vn-khong':('h1-vn1',0,1.05,.12),'vn-nhanh':('h1-vn1',1.2,2.12,.12),'vn-chum':('h1-vn1',2.15,9,.12),'me-u':('h1-me2',0,9,.12),'t-nghe':('h1-tuyet1',0,9,.16),'vn-han':('h1-vn2',0,3.75,.12),'vn-mau':('h1-vn2',4.4,9,.12),'t-sang':('h1-tuyet2',0,1.55,.16),'t-gia':('h1-tuyet2',1.88,9,.16),'vn-ten':('h1-vn3',0,9,.14),'t-suong':('h1-tuyet3',0,9,.35),'tro':('h1-tro',0,9,.9),'cao':('cao-tich',0,9,.14)}
    for k,(f,a,b,v) in C.items():
        x=doc(TR.G+f+'.mp3',a,b-a,af='highpass=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=2')
        on=np.where(np.abs(x)>.012)[0]; x=x[max(0,on[0]-T(.03)):on[-1]+T(.08)]; x=duoi(x,.06); D=len(x)/SR+(2.2 if v>.5 else .9); m=B(D).put(x,0,1.,.5,v).ra(2.8 if v>.5 else 1.1)
        wavfile.write('/tmp/g.wav',SR,(dinh(m,.9)*32767).astype(np.int16).T); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/g.wav','-af','loudnorm=I=-17:TP=-1.5:LRA=11','-ar','44100','-b:a','80k',OUT+'g-'+k+'.mp3'],check=True)
if __name__=='__main__':
    for w in (sys.argv[1:] or ['lamNen','lamNhac','lamTieng','lamGiong']): globals()[w](); print('xong',w,flush=True)
