# ảnh gốc → phóng nét anime → webp; tranh trong truyện có mép cọ trong suốt
import sys,os,numpy as np,cv2
from PIL import Image
from realesrgan_ncnn_py import Realesrgan
import os; S=os.environ.get('GOC','/tmp/tranh')+'/'; O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+sys.argv.pop(1)+'/anh/'; TR=type('T',(),{'__contains__':lambda s,n:n!='go-cua' and not n.startswith(('nv-','bia','mo-'))})()   # tranh trong truyện (có mép cọ) = mọi ảnh trừ nv-*, bia*, mo-*
m=None
def up(n):
    global m
    h=S+'hi/'+n+'.png'; r=S+n+'.png'; os.makedirs(S+'hi',exist_ok=True)
    if not os.path.exists(h) or os.path.getmtime(h)<os.path.getmtime(r):
        m=m or Realesrgan(gpuid=-1,model=0); m.process_pil(Image.open(r).convert('RGB')).save(h)
    return Image.open(h).convert('RGB')
def co(w,h,seed):
    R=np.random.default_rng(seed); a=np.ones((h,w),np.float32)
    def mep(): 
        x=np.zeros(w)
        for k,am in((3,15),(9,9),(40,7),(160,5)): x+=np.interp(np.arange(w),np.linspace(0,w,k+1),R.uniform(-1,1,k+1))*am
        return x
    y=np.arange(h)[:,None]; t=28+mep(); b=h-28+mep(); a*=np.clip((y-t)/2.2,0,1)*np.clip((b-y)/2.2,0,1)
    soi=cv2.resize(R.random((h//3,w//90)).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)   # thớ cọ ngang
    d=np.minimum(y-t,b-y); a*=np.where(d<46,np.clip((soi-.55+d/46*.8)*6,0,1),1); return a
for n in sys.argv[1:]:
    im=up(n); W=1120; im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)
    if n in TR or n+'-tranh' in TR:
        t=im.convert('RGBA'); t.putalpha(Image.fromarray((co(*im.size,hash(n)%999)*255).astype(np.uint8))); t.save(O+(n if n in TR else n+'-tranh')+'.webp',quality=82,method=6)
    if n not in TR: im.save(O+n+'.webp',quality=82,method=6)
    print(n,im.size,os.path.getsize(O+n+'.webp')//1024 if os.path.exists(O+n+'.webp') else '')
