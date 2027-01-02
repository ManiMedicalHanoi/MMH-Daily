#!/usr/bin/env python3
"""Kiểm kịch bản mật của một truyện: ngày, người đã chết, bí mật gieo trước khi lộ, số đếm, tên hồi, mục bắt buộc.
Dùng: kiem-kich-ban.py <truyện>            đọc <truyện>/mat/kich-ban.b64
      kiem-kich-ban.py <truyện> tep.md     kiểm bản đang sửa
Chỉ in mã và số hồi, không in nội dung truyện."""
import re,sys,gzip,base64,pathlib
G=pathlib.Path(__file__).resolve().parent.parent
def doc(t,f=None): return open(f).read() if f else gzip.decompress(base64.b64decode((G/t/'mat/kich-ban.b64').read_bytes())).decode()
MUC=['NGÀY','CÓ MẶT','CHẾT','CHÂM','LỘ','GIEO','MẮT','KẾT','MẤT','LẬT','CỜ','TRANH']
def ngay(x):
    d,m=map(int,x.split('/')); return (m if m>6 else m+12)*100+d
def main(t,f=None,dau=5,cuoi=30):
    s=doc(t,f); loi=[]; H={}
    for m in re.finditer(r'(?ms)^### Hồi (\d+) · (.+?) \| (.+?)\n(.*?)(?=^#{1,3} |\Z)',s): H[int(m[1])]=(m[2],m[3],m[4])
    if sorted(H)!=list(range(dau,cuoi+1)): loi.append(f'thiếu hồi: {sorted(set(range(dau,cuoi+1))-set(H))}')
    B={m[1]:(int(m[2]),[int(x) for x in m[3].split(',')]) for m in re.finditer(r'(?m)^(B\d+) \| H(\d+) \| ([\d,]+) \|',s)}
    chet={}; truoc=(0,0); cham=1; lo={}
    for n in sorted(H):
        a,b,x=H[n]; v=lambda k:(re.search(rf'(?m)^{k}: ?(.*)$',x) or [0,None])[1]
        for k in MUC:
            if not v(k): loi.append(f'H{n}: thiếu mục {k}')
        if 'ĐỈNH' not in x: loi.append(f'H{n}: chưa đánh dấu đỉnh')
        for c in (a,b):
            if len(c.split())!=7: loi.append(f'H{n}: tên hồi {len(c.split())} chữ')
        d=[ngay(y) for y in v('NGÀY').split('-')]; d=(d[0],d[-1])
        if d[0]>d[1] or d[0]<truoc[0] or d[1]<truoc[1]: loi.append(f'H{n}: ngày lùi')
        truoc=d
        co=[y.strip() for y in v('CÓ MẶT').split(',')]
        loi+= [f'H{n}: có mặt người đã chết ở H{chet[y]}' for y in co if y in chet]
        for y in v('CHẾT').split(','):
            if y.strip() in co: chet[y.strip()]=n
        c=int(v('CHÂM'))
        if not cham<=c<=cham+1: loi.append(f'H{n}: số đếm nhảy {cham}>{c}')
        cham=c
        for y in re.findall(r'B\d+',v('GIEO')):
            if y not in B: loi.append(f'H{n}: gieo mã lạ {y}')
            elif B[y][0]<=n: loi.append(f'H{n}: gieo {y} sau khi đã lộ')
            else: B[y][1].append(n)
        for y in re.findall(r'B\d+',v('LỘ')): lo.setdefault(y,[]).append(n)
    for y,(h,g) in B.items():
        if h>=dau and lo.get(y)!=[h]: loi.append(f'{y}: bảng ghi H{h}, trong hồi ghi {lo.get(y)}')
        if len(set(g))<3 and h>=dau: loi.append(f'{y}: mới gieo {len(set(g))} lần {sorted(set(g))}, lộ H{h}')
    print(f'{len(H)} hồi, {len(B)} bí mật, {len(s.split())} chữ,', 'không có lỗi' if not loi else f'{len(loi)} lỗi'); print('\n'.join(loi)); return not loi
if __name__=='__main__': sys.exit(0 if main(*sys.argv[1:3]) else 1)
