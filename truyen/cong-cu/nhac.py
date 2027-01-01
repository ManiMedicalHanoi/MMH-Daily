# Khúc hiệu Tàn Kiếm: tranh (Karplus-Strong), tiêu, trống lớn, mưa, tiếng kiếm. Tự soạn, không dùng mẫu có bản quyền.
import numpy as np, sys
from scipy.signal import butter, lfilter, fftconvolve, sosfilt
from scipy.io import wavfile
SR=44100; R=np.random.default_rng(12)
def T(s): return int(s*SR)
def mid(n): return 440*2**((n-69)/12)
def pluck(f,d,vel=1.,bend=0.,vib=0.,bright=.5):
    """dây gảy có nhấn, rung như đàn tranh"""
    n=T(d); N=SR/f; L=int(N)+2; fine=np.zeros(n)
    x=R.uniform(-1,1,L); b,a=butter(1,min(.95,(900+6500*bright*vel)/(SR/2))); x=lfilter(b,a,x)
    pos=int(L*.13); x=x-np.roll(x,pos)                     # gảy gần cầu đàn cho sáng tiếng
    buf=x.copy(); dec=.9978 if f<200 else (.9986 if f<420 else .9991)
    out=np.empty(n);
    Ni=int(N-.5); frac=N-.5-Ni; c=(1-frac)/(1+frac); ring=np.zeros(Ni+1); ring[:min(L,Ni+1)]=buf[:min(L,Ni+1)]; i=0; z=0; ap=0; pv=0
    for k in range(n):
        v=ring[i]; lo=dec*.5*(v+z); z=v; y=c*lo+pv-c*ap; pv=lo; ap=y; ring[i]=y; out[k]=v; i=i+1 if i<Ni-1 else 0
    t=np.arange(n)/SR
    if bend or vib:                                          # uốn cao độ bằng cách đọc lại mẫu
        cents=bend*np.clip((t-.10)/.22,0,1)+vib*np.sin(2*np.pi*5.6*t)*np.clip((t-.28)/.3,0,1)
        ph=np.cumsum(2**(cents/1200)); out=np.interp(ph,np.arange(n),out,right=0)
    out=out/(np.sqrt((out[T(.02):T(.35)]**2).mean())+1e-9)*.15
    body=sosfilt(butter(2,[180/(SR/2),480/(SR/2)],'band',output='sos'),out)*.5
    return (out+body)*vel*np.minimum(1,(n-np.arange(n))/T(.08))
def flute(f,d,vel=.5,slide=0):
    n=T(d); t=np.arange(n)/SR; env=np.clip(t/.16,0,1)**1.3*np.clip((d-t)/.28,0,1)
    vb=1+.0065*np.sin(2*np.pi*5.1*t)*np.clip((t-.45)/.5,0,1); gl=2**(slide/12*np.exp(-t/.07)); ph=2*np.pi*np.cumsum(f*vb*gl)/SR
    s=np.sin(ph)+.32*np.sin(2*ph+.4)+.13*np.sin(3*ph)+.05*np.sin(4*ph)
    nz=sosfilt(butter(2,[f*.9/(SR/2),min(.97,f*3.2/(SR/2))],'band',output='sos'),R.normal(0,1,n))*.16
    return (s*.5+nz*(1+.6*np.exp(-t/.05)))*env*vel
def drum(vel=1.,f0=58,d=1.9):
    n=T(d); t=np.arange(n)/SR; f=f0*(1+1.1*np.exp(-t/.030)); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.46)+.4*np.sin(2*np.pi*np.cumsum(f*1.59)/SR)*np.exp(-t/.16)
    sk=sosfilt(butter(2,[140/(SR/2),1500/(SR/2)],'band',output='sos'),R.normal(0,1,n))*np.exp(-t/.022)*.9
    return np.tanh((s+sk)*1.5)*vel
def sword(d=1.7,vel=.5):
    n=T(d); t=np.arange(n)/SR; x=R.normal(0,1,n); o=np.zeros(n)
    sw=np.clip(t/.13,0,1)**2*np.exp(-np.clip(t-.13,0,9)/.09); nz=sosfilt(butter(2,[2600/(SR/2),9500/(SR/2)],'band',output='sos'),x)*sw*.55
    for k,(f,a,dc) in enumerate([(1873,1,.75),(2931,.8,.60),(4217,.62,.46),(5536,.45,.34),(7012,.3,.24),(8790,.16,.16)]):
        o+=a*np.sin(2*np.pi*f*(1+.0009*np.sin(2*np.pi*(3+k)*t))*t+k)*np.exp(-np.clip(t-.11,0,9)/dc)*(t>.11)
    return (nz+o*.20)*vel
def rain(d,vel=.05):
    n=T(d); x=R.normal(0,1,(2,n)); y=sosfilt(butter(2,[700/(SR/2),7800/(SR/2)],'band',output='sos'),x,axis=1); z=sosfilt(butter(2,260/(SR/2),output='sos'),x,axis=1)*1.6
    sl=1+.25*np.interp(np.arange(n),np.linspace(0,n,24),R.uniform(-1,1,24)); dr=np.zeros((2,n))
    for _ in range(int(d*34)):
        p=R.integers(0,n-900); f=R.uniform(1400,5200); k=np.arange(700)/SR; g=np.sin(2*np.pi*f*k*(1+2*k))*np.exp(-k/.004)*R.uniform(.3,1.6); pan=R.uniform(0,1); dr[0,p:p+700]+=g*(1-pan); dr[1,p:p+700]+=g*pan
    return (y*.55+z*.35+dr*.9)*sl*vel
def room(d=2.8):
    n=T(d); t=np.arange(n)/SR; ir=R.normal(0,1,(2,n))*np.exp(-t/.72); ir=sosfilt(butter(1,[220/(SR/2),5200/(SR/2)],'band',output='sos'),ir,axis=1); ir[:,:T(.022)]=0; return ir/np.sqrt((ir**2).sum(1,keepdims=True))
def song():
    D=33.; M=np.zeros((2,T(D))); S=np.zeros((2,T(D)))      # khô, gửi vang
    def put(x,at,pan=.5,send=.35,g=1.):
        i=T(at); e=min(M.shape[1],i+len(x)); x=x[:e-i]*g; L=np.cos(pan*np.pi/2)*1.25; r=np.sin(pan*np.pi/2)*1.25
        M[0,i:e]+=x*L; M[1,i:e]+=x*r; S[0,i:e]+=x*L*send; S[1,i:e]+=x*r*send
    b=60/66
    # mở: kiếm rút khỏi vỏ, trống xa
    put(sword(2.0,.34),.55,.62,.8); put(drum(.50),1.75,.5,.45); put(drum(.26,50),1.75+b*.75,.5,.5)
    # đàn tranh, điệu oán trên La: La Đô Rê Mi Sol, nhấn nhá
    t0=3.0
    mel=[(0,69,1.5,.95,0,26),(1.5,72,.5,.7,0,0),(2,74,1,.85,0,0),(3,76,2,1,0,30),(5,74,.5,.65,0,0),(5.5,72,.5,.7,0,0),(6,69,1,.8,0,20),(7,67,1,.75,0,0),(8,69,3,.95,0,32),
         (11,76,.5,.7,0,0),(11.5,79,.5,.8,0,0),(12,81,2,1,0,30),(14,79,.5,.75,0,0),(14.5,76,.5,.7,0,0),(15,74,1,.85,0,24),(16,76,1.5,.9,-200,0),(17.5,72,.5,.65,0,0),(18,69,1,.85,0,0),(19,67,.5,.7,0,0),(19.5,64,.5,.7,0,0),(20,69,4,1,0,36)]
    for at,n,d,v,bd,vb in mel: put(pluck(mid(n),max(1.7,d*b+1.3),v*.62,bd,vb,.55),t0+at*b+R.normal(0,.006),.40,.42)
    for at,n in [(0,45),(0,52),(3,48),(3,55),(6,43),(6,50),(8,45),(8,52),(8,57),(11,48),(12,53),(12,60),(15,50),(15,57),(16,52),(16,59),(18,45),(18,52),(20,45),(20,52),(20,57)]: put(pluck(mid(n),3.0,.34,0,0,.3),t0+at*b+.012*(n%5),.56,.4)
    for k,n in enumerate([57,60,62,64,67,69,72,74,76,79,81]): put(pluck(mid(n),1.5,.20+.018*k,0,0,.6),t0+10.35*b+k*.052,.32+.03*k,.5)      # vuốt dây
    for k in range(9): put(pluck(mid(81),.9,.16+.03*k,0,0,.6),t0+12.9*b+k*.088,.44,.5)                                                     # vê
    # tiêu vào đoạn hai
    for at,n,d,v,sl in [(8.5,76,2.3,.30,-2),(11,74,1,.26,0),(12,76,1.9,.34,0),(14,72,1,.28,0),(15,69,.95,.28,0),(16,71,.9,.0,0),(16,67,1.8,.28,0),(18,69,1.9,.32,-1),(20,76,1.4,.26,-2),(21.4,74,.6,.24,0),(22,69,3.2,.30,0)]:
        if v: put(flute(mid(n),d*b,v*.62,sl),t0+at*b,.66,.8)
    for at,v in [(8,.55),(11.5,.35),(12,.8),(14,.3),(15,.55),(15.5,.34),(16,.62),(17,.3),(17.5,.45),(18,.8),(19.5,.4),(19.75,.5),(20,1.05)]: put(drum(v*.46,56),t0+at*b,.5,.34)
    put(sword(1.9,.40),t0+20*b-.10,.32,.9); put(drum(.34,46,2.6),t0+23*b,.5,.6)
    rn=rain(D,.030); rn*=np.interp(np.arange(rn.shape[1])/SR,[0,1.2,D-4.5,D-.3],[0,1,1,0])
    ir=room(); wet=np.stack([fftconvolve(S[k],ir[k])[:M.shape[1]] for k in(0,1)])
    o=M+wet*1.05+rn; o*=np.interp(np.arange(o.shape[1])/SR,[0,D-4,D-.05],[1,1,0]); o=sosfilt(butter(1,38/(SR/2),'high',output='sos'),o,axis=1)
    return np.tanh(o/np.abs(o).max()*1.25)*.86
def hammer():
    """ba tiếng búa của Lão Câm"""
    D=4.6; o=np.zeros((2,T(D)))
    for at,v in((.25,.8),(1.15,.9),(2.05,1.)):
        n=T(2.2); t=np.arange(n)/SR; s=sum(a*np.sin(2*np.pi*f*t+f)*np.exp(-t/dc) for f,a,dc in[(742,1,.5),(1198,.8,.62),(1876,.7,.42),(2744,.6,.34),(3921,.45,.22),(5310,.3,.13)])
        k=sosfilt(butter(2,[300/(SR/2),6000/(SR/2)],'band',output='sos'),R.normal(0,1,n))*np.exp(-t/.006); th=np.sin(2*np.pi*88*t)*np.exp(-t/.07); x=(s*.22+k*.9+th*.9)*v; o[:,T(at):T(at)+n]+=x
    ir=room(2.2); w=np.stack([fftconvolve(o[k]*.45,ir[k])[:o.shape[1]] for k in(0,1)]); f=sosfilt(butter(2,520/(SR/2),output='sos'),R.normal(0,1,(2,T(D))),axis=1)*.05
    o=(o+w+f)*np.interp(np.arange(T(D))/SR,[0,.1,D-1,D-.02],[0,1,1,0]); return np.tanh(o/np.abs(o).max()*1.1)*.8
if __name__=='__main__':
    for nm,fn in(('khuc-hieu',song),('lao-cam',hammer)): wavfile.write(f'/home/claude/truyen/{nm}.wav',SR,(fn().T*32767).astype(np.int16)); print(nm)
