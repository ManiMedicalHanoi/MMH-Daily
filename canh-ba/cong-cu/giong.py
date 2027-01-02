#!/usr/bin/env python3
"""Giọng thô từ ElevenLabs → giọng dùng trong truyện (cắt câu, làm ấm, thêm vang, cân độ to).
   python3 cong-cu/giong.py <truyện> <hồi> <thư mục mp3 thô> [tên câu …]
Đọc <truyện>/nguon/loi-<hồi>.json. Mỗi mục: {"id","giong","loi","cat":[[tên, từ giây, tới giây, vang], …]}
   vang: .12 người nói gần · .16 giọng nữ, phòng trống · .35 một câu cần ngân · .9 hồn kiếm, ký ức.  Ghi <truyện>/am/g-<tên>.mp3"""
import sys,os,json,subprocess,tempfile,numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from nhac import room,T,SR
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
LOC='highpass=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=2'
def lam(tho,ra,a,b,v):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',tho,'-af',LOC,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    on=np.where(np.abs(x)>.012)[0]; x=x[max(0,on[0]-T(.03)):on[-1]+T(.08)].copy(); k=min(len(x),T(.06)); x[-k:]*=np.linspace(1,0,k)
    D=len(x)/SR+(2.2 if v>.5 else .9); I=room(2.8 if v>.5 else 1.1); m=np.zeros((2,T(D))); m[:,:len(x)]=x*np.cos(np.pi/4)*1.3; vv=m*v
    m=m+np.stack([fftconvolve(vv[c],I[c])[:m.shape[1]] for c in(0,1)]); m=m/np.abs(m).max()*.9; fd,w=tempfile.mkstemp('.wav'); os.close(fd); wavfile.write(w,SR,(m*32767).astype(np.int16).T)   # tệp tạm riêng từng câu: chạy song song không chép đè nhau
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af','loudnorm=I=-17:TP=-1.5:LRA=11','-ar','44100','-b:a','80k',ra],check=True); os.unlink(w); return len(x)/SR
if __name__=='__main__':
    t,h,tho=sys.argv[1:4]; chi=set(sys.argv[4:]); ra=os.environ.get('RA') or G+t+'/am'
    for c in json.load(open(f'{G}{t}/nguon/loi-{h}.json')):
        for ten,a,b,v in c.get('cat') or [[c['id'],0,60,.12]]:
            if not chi or ten in chi: print('g-'+ten,'%.2f giây'%lam(f"{tho}/{c['id']}.mp3",f'{ra}/g-{ten}.mp3',a,b,v))
