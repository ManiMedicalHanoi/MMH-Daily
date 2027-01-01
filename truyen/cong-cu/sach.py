# dọn ảnh vừa chụp từ trang vẽ: cắt viền, xoá dấu triện giả, nâng sáng chỗ quá tối
import os,sys,cv2,numpy as np
S=os.environ.get('GOC','/tmp/tranh')+'/'
def sach(n,trien=(),sang=0):
    a=cv2.imread(S+n+'.png')[3:-3,3:-3]
    for x0,y0,x1,y1 in trien:
        m=np.zeros(a.shape[:2],np.uint8); m[y0:y1,x0:x1]=255; h,w=y1-y0,x1-x0; a=cv2.inpaint(a,m,7,cv2.INPAINT_TELEA); g=np.random.default_rng(3).normal(0,2.2,(h,w,1)); a[y0:y1,x0:x1]=np.clip(a[y0:y1,x0:x1]+g,0,255)
    if sang: l=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(np.float32); L=l[...,0]/255; l[...,0]=255*(L**(1/(1+sang))); a=cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
    cv2.imwrite(S+n+'.png',a); print(n,a.shape)
