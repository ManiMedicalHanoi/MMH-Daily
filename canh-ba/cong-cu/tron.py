# Trộn lời thoại với tranh, tiêu, trống, mưa, tiếng kiếm theo lối phim chưởng
import numpy as np, subprocess, sys, os
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from nhac import *
G=os.environ.get('GIONG_GOC','/tmp/am-goc')+'/'; OUT='/tmp/am-tron/'; os.makedirs(OUT,exist_ok=True)   # GIONG_GOC = nơi để giọng thô
def voice(n,g=1.,pitch=0):
    r=subprocess.run(['ffmpeg','-v','error','-i',G+n+'.mp3','-af','silenceremove=start_periods=1:start_threshold=-50dB,highpass=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=2','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.float32).astype(float); k=T(.03); x[-k:]*=np.linspace(1,0,k)
    a=np.sqrt((x[np.abs(x)>.02]**2).mean()); return x/a*.13*g
def bp(x,a,b): return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def lp(x,a): return sosfilt(butter(2,a/(SR/2),output='sos'),x)
def env(n,pts): return np.interp(np.arange(n)/SR,[p[0] for p in pts],[p[1] for p in pts])
def fire(d,v=.06):
    n=T(d); x=lp(R.normal(0,1,n),380)*1.3
    for _ in range(int(d*11)):
        p=R.integers(0,n-1500); k=np.arange(1200)/SR; x[p:p+1200]+=R.normal(0,1,1200)*np.exp(-k/R.uniform(.002,.010))*R.uniform(.3,2.2)
    return x*v
def wind(d,v=.06):
    n=T(d); x=bp(R.normal(0,1,n),160,900); return x*v*(1+.7*np.sin(2*np.pi*.17*np.arange(n)/SR+R.uniform(0,6)))
def heart(v=.5):
    n=T(.9); t=np.arange(n)/SR; f=lambda a:np.where(t>a,np.sin(2*np.pi*50*(t-a))*np.exp(-np.clip(t-a,0,9)/.07),0); return (f(0)+.7*f(.24))*v
def wood(v=.5,f=900):
    n=T(.25); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)*np.exp(-t/.014)+.6*np.sin(2*np.pi*f*2.3*t)*np.exp(-t/.008)+R.normal(0,.5,n)*np.exp(-t/.003))*v
def creak(v=.1,d=.7):
    n=T(d); t=np.arange(n)/SR; f=420+90*np.sin(2*np.pi*1.4*t); s=np.sign(np.sin(2*np.pi*np.cumsum(f/9)/SR)); return bp(s*R.uniform(.6,1,n),500,2600)*np.sin(np.pi*t/d)**1.5*v
def bang(v=1.):
    n=T(1.6); t=np.arange(n)/SR; x=drum(1.,44,1.6)*.9; x=x+lp(R.normal(0,1,n),2400)*np.exp(-t/.05)*1.1; x[T(.07):]+=(lp(R.normal(0,1,n),1400)*np.exp(-t/.10)*.5)[:n-T(.07)]; return np.tanh(x)*v
def frost(d=3.,v=.05):
    n=T(d); o=np.zeros(n)
    for _ in range(int(d*16)):
        p=R.integers(0,n-T(.5)); k=np.arange(T(.5))/SR; o[p:p+len(k)]+=np.sin(2*np.pi*R.choice([2093,2637,3136,3951,4699,5588])*k)*np.exp(-k/.09)*R.uniform(.2,1)
    return o*v
def hum(f,d,v=.1):
    n=T(d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.004*t)+.35*np.sin(2*np.pi*f*2.01*t)+.2*np.sin(2*np.pi*f*3.02*t))*np.sin(np.pi*t/d)**.8*v
class Mix:
    def __init__(s,D): s.D=D; s.M=np.zeros((2,T(D))); s.S=np.zeros((2,T(D)))
    def put(s,x,at,pan=.5,send=.3,g=1.):
        if x.ndim==2: L,r=x[0]*g,x[1]*g
        else: L,r=x*g*np.cos(pan*np.pi/2)*1.3,x*g*np.sin(pan*np.pi/2)*1.3
        i=T(at); e=min(s.M.shape[1],i+len(L)); k=e-i
        s.M[0,i:e]+=L[:k]; s.M[1,i:e]+=r[:k]; s.S[0,i:e]+=L[:k]*send; s.S[1,i:e]+=r[:k]*send
    def out(s,nm,tail=1.6,ir=2.6,wet=1.):
        I=room(ir); w=np.stack([fftconvolve(s.S[k],I[k])[:s.M.shape[1]] for k in(0,1)]); o=(s.M+w*wet)*env(s.M.shape[1],[(0,0),(.15,1),(s.D-tail,1),(s.D-.03,0)])
        o=sosfilt(butter(1,35/(SR/2),'high',output='sos'),o,axis=1); o=np.tanh(o*1.6)/1.6
        wavfile.write('/tmp/x.wav',SR,(np.clip(o/max(1,np.abs(o).max()),-1,1)*32767).astype(np.int16).T)
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/x.wav','-af','loudnorm=I=-16:TP=-1.2:LRA=11','-ar','44100','-b:a','112k',OUT+nm+'.mp3'],check=True); print(nm,round(s.D,1))
L=lambda n:len(n)/SR
def sea(d,v=.10):
    n=T(d); x=lp(R.normal(0,1,n),700); return x*v*(.6+.4*np.sin(2*np.pi*.23*np.arange(n)/SR))
def moDau():
    a=voice('h1-mo'); D=3.4+L(a)+3.6; m=Mix(D); m.put(sea(D),0,.35,.1); m.put(sea(D),0,.7,.1); m.put(fire(D,.05),0,.75,.2)
    for k,(t,v) in enumerate([(.4,.5),(1.15,.35),(1.5,.35),(2.2,.6),(3.9,.3),(5.0,.34),(6.2,.3),(7.1,.36)]): m.put(drum(v*.5,54),t,.5,.5)
    m.put(sword(1.6,.20),1.0,.2,.8); m.put(sword(1.4,.16),2.6,.85,.9); m.put(a,3.2,.5,.20)
    e=3.2+L(a); m.put(sword(2.,.55),e-.15,.5,.9); m.put(drum(1.,46,2.6),e,.5,.6); m.put(heart(.5),e+1.3,.5,.1); m.put(heart(.32),e+2.35,.5,.1); m.out('mo-dau')
def chum():
    a,b,c=voice('h1-me'),voice('h1-vn1'),voice('h1-me2'); t1=2.2; t2=t1+L(a)+1.5; t3=t2+L(b)+1.1; D=t3+L(c)+4.2; m=Mix(D); m.put(wind(D,.035),0,.4,.1)
    for i,(t,n,v) in enumerate([(.2,57,.5),(.95,64,.42),(1.5,69,.46)]): m.put(pluck(mid(n),3.,v*.5,0,18 if i==2 else 0,.35),t,.4,.5)
    for t,n in [(t1+L(a)+.25,67),(t1+L(a)+.8,64)]: m.put(pluck(mid(n),3.,.24,0,16,.35),t,.45,.55)
    q=[57,64,60,67,57,64,62,69]; k=0; t=t2+2.0
    while t<t3-.4: m.put(pluck(mid(q[k%8]),2.8,.15,0,0,.3),t,.35+.04*(k%5),.5); t+=.82; k+=1
    m.put(a,t1,.56,.14); m.put(b,t2,.46,.14); m.put(c,t3,.56,.14)
    for at,n,d,v,sl in [(0,76,2.6,.035,-2),(2.7,74,1.2,.03,0),(4.0,72,1.,.03,0),(5.1,69,3.0,.035,0),(L(c)+.2,76,2.0,.15,-2),(L(c)+2.0,69,2.0,.13,0)]: m.put(flute(mid(n),d,v,sl),t3+at,.7,.9)
    for i,(t,n) in enumerate([(L(c)+.3,57),(L(c)+.38,64),(L(c)+.46,69)]): m.put(pluck(mid(n),3.6,.3,0,0,.35),t3+t,.42,.5)
    m.out('chum-tuong',2.2)
def chim():
    a=voice('cao-tich'); D=3.0+L(a)+3.4; m=Mix(D); m.put(sea(D,.03),0,.3,.1)
    for _ in range(int(D*5)):                                  # dế đêm
        t=R.uniform(0,D-.4); k=np.arange(T(.16))/SR; m.put(np.sin(2*np.pi*4350*k)*(np.sin(2*np.pi*38*k)>0)*np.sin(np.pi*k/.16)*.012,t,R.uniform(.1,.9),.3)
    m.put(wood(.55),.5,.6,.5); m.put(pluck(mid(45),3.6,.36,0,0,.3),.9,.4,.5); m.put(creak(.10),1.7,.72,.4); m.put(creak(.07),2.35,.74,.4)
    m.put(a,2.9,.5,.16); e=2.9+L(a); m.put(wood(.7,760),e+.55,.42,.6)
    for i,n in enumerate([57,58,64]): m.put(pluck(mid(n),3.4,.34,-60 if i==1 else 0,24,.45),e+.9+i*.34,.4,.6)
    m.put(drum(.35,44,2.4),e+1.0,.5,.6); m.out('chim-ve-to',1.8)
def goCua():
    a,b,c=voice('h1-tuyet1'),voice('h1-vn2'),voice('h1-tuyet2'); t1=3.6; t2=t1+L(a)+.9; t3=t2+L(b)+.8; D=t3+L(c)+3.6; m=Mix(D)
    rn=rain(D,.045); rn*=env(rn.shape[1],[(0,.45),(1.4,.45),(1.5,1),(D,.8)]); m.put(rn,0,.5,.05); w=wind(D,.10)*env(T(D),[(0,.2),(1.5,.3),(1.8,1.5),(4,.6),(D,.4)]); m.put(w,0,.5,.2); m.put(fire(D,.04),0,.3,.1)
    m.put(bang(1.),1.5,.5,.6); m.put(sword(1.8,.14),2.2,.7,.9)
    for t,v in [(t1+L(a)+.2,.4),(t2+L(b)+.15,.5)]: m.put(drum(v*.6,50),t,.5,.5)
    m.put(a,t1,.58,.15); m.put(b,t2,.42,.15); m.put(c,t3,.58,.15); e=t3+L(c)
    for i,n in enumerate([45,52,57,60,64,69]): m.put(pluck(mid(n),3.4,.32,0,0,.5),e+.25+i*.06,.3+.07*i,.5)
    m.put(drum(.95,46,2.6),e+.55,.5,.6); m.put(sword(2.,.3),e+.5,.35,.9); m.out('go-cua',1.8)
def troOi():
    a,b,c=voice('h1-vn3'),voice('h1-tuyet3'),voice('h1-tro',1.05); t1=2.4; t2=t1+L(a)+1.2; t3=t2+L(b)+3.4; D=t3+L(c)+5.; m=Mix(D); rn=rain(D,.020); rn*=env(rn.shape[1],[(0,1),(t2,1),(t3-1,.1),(D,.15)]); m.put(rn,0,.5,.05)
    m.put(frost(2.6,.05),.1,.6,.9); m.put(hum(220,4.,.05),.2,.5,.6); m.put(a,t1,.44,.16); m.put(b,t2,.58,.35); m.put(frost(2.2,.06),t2+L(b)-.1,.4,1.)
    sw=(sword(2.6,.5)[::-1])*env(T(2.6),[(0,0),(2.4,1),(2.6,0)]); m.put(sw,t3-2.55,.5,1.); m.put(heart(.45),t2+L(b)+.5,.5,.1); m.put(heart(.6),t2+L(b)+1.6,.5,.1)
    m.put(c,t3,.5,.85); m.put(hum(110,L(c)+3,.05),t3-.3,.5,.5); e=t3+L(c)
    m.put(flute(mid(69),3.8,.20,-2),e+.5,.6,1.); m.put(pluck(mid(57),4.,.34,0,20,.3),e+.4,.4,.7); m.put(pluck(mid(45),4.,.3,0,0,.3),e+.42,.45,.6); m.out('tro-oi',2.4,3.,1.15)
SIG={'tong-binh':('drum',.25),'dan':('drum',.25),'vo-ngan':('fire',.2),'mo-tuyet':('frost',.3),'huyet-le':('wing',.45),'bat-hoi':('sea',.2),'ngoc-lang':('wind',.25),'tham-mac':('fire',.2),'nhat':('none',.1),'truong-phong':('snow',.55),'doan-chinh-khi':('drum',.35),'nguyen-khang':('wind',.5),'cam-phu-nhan':('lantern',.3)}
CH={'tong-binh':[40,47,52],'dan':[45,52,57],'vo-ngan':[45,52,60],'mo-tuyet':[57,64,69],'huyet-le':[57,58,64],'bat-hoi':[43,50,55],'ngoc-lang':[55,62,67],'tham-mac':[50,57,62],'nhat':[64,67,72],'truong-phong':[45,57,64],'doan-chinh-khi':[40,47,52],'nguyen-khang':[57,60,64],'cam-phu-nhan':[52,59,64]}
def nv(k):
    a=voice(k); D=1.5+L(a)+2.3; m=Mix(D); s,w=SIG[k]
    if s in('fire',): m.put(fire(D,.045),0,.4,.1)
    if s in('wind','snow'): m.put(wind(D,.03),0,.5,.2)
    if s=='sea': m.put(sea(D,.07),0,.5,.1)
    if s=='frost': m.put(frost(1.6,.045),.1,.6,.9); m.put(wind(D,.03),0,.5,.2)
    if s=='wing':
        for t in(.1,.26,.42,.56): m.put(bp(R.normal(0,1,T(.12)),300,1800)*np.hanning(T(.12))*.18,t,.2+t,.5)
    if s=='lantern': m.put(frost(1.2,.02),.1,.5,.8)
    if s=='drum': m.put(drum(.45,50),.25,.5,.5)
    for i,n in enumerate(CH[k]): m.put(pluck(mid(n),3.,.30,0,16 if i==2 else 0,.4),.35+i*.16,.38+.06*i,.5)
    m.put(a,1.45,.5,w*.7); e=1.45+L(a)
    for i,n in enumerate(CH[k]): m.put(pluck(mid(n),3.2,.24,0,0,.4),e+.25+i*.05,.38+.06*i,.5)
    m.put(drum(.28,46,2.),e+.3,.5,.5); m.out('nv-'+k,1.4)
if __name__=='__main__':
    if os.path.exists(G+'h1-mo.mp3'):
        for f in (moDau,chum,goCua,troOi): f()
    if os.path.exists(G+'cao-tich.mp3'): chim()
    for k in SIG:
        if os.path.exists(G+k+'.mp3'): nv(k)
