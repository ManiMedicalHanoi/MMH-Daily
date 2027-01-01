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
def lamGiong():
    C={'mo':('h1-mo',0,9,.12),'me':('h1-me',0,9,.12),'vn-khong':('h1-vn1',0,1.05,.12),'vn-nhanh':('h1-vn1',1.2,2.12,.12),'vn-chum':('h1-vn1',2.15,9,.12),'me-u':('h1-me2',0,9,.12),'t-nghe':('h1-tuyet1',0,9,.16),'vn-han':('h1-vn2',0,3.75,.12),'vn-mau':('h1-vn2',4.4,9,.12),'t-sang':('h1-tuyet2',0,1.55,.16),'t-gia':('h1-tuyet2',1.88,9,.16),'vn-ten':('h1-vn3',0,9,.14),'t-suong':('h1-tuyet3',0,9,.35),'tro':('h1-tro',0,9,.9),'cao':('cao-tich',0,9,.14)}
    for k,(f,a,b,v) in C.items():
        x=doc(TR.G+f+'.mp3',a,b-a,af='highpass=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=2')
        on=np.where(np.abs(x)>.012)[0]; x=x[max(0,on[0]-T(.03)):on[-1]+T(.08)]; x=duoi(x,.06); D=len(x)/SR+(2.2 if v>.5 else .9); m=B(D).put(x,0,1.,.5,v).ra(2.8 if v>.5 else 1.1)
        wavfile.write('/tmp/g.wav',SR,(dinh(m,.9)*32767).astype(np.int16).T); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/g.wav','-af','loudnorm=I=-17:TP=-1.5:LRA=11','-ar','44100','-b:a','80k',OUT+'g-'+k+'.mp3'],check=True)
if __name__=='__main__':
    for w in (sys.argv[1:] or ['lamNen','lamNhac','lamTieng','lamGiong']): globals()[w](); print('xong',w,flush=True)
