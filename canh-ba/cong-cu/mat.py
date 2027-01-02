import sys,os; from PIL import Image
S=os.environ.get('GOC','/tmp/tranh')+'/'; O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+sys.argv.pop(1)+'/anh/'
C={'tong-binh': (520, 330, 200), 'cao-tich': (465, 525, 175), 'truong-phong': (452, 325, 175), 'tham-mac': (452, 430, 170), 'ngoc-lang': (455, 380, 175), 'mo-tuyet': (455, 400, 175), 'vo-ngan': (455, 350, 170), 'bat-hoi': (522, 285, 165), 'nhat': (300, 620, 185), 'lao-cam': (465, 400, 185), 'nguyen-khang': (462, 440, 165), 'huyet-le': (467, 470, 180), 'cam-phu-nhan': (462, 545, 185), 'doan-chinh-khi': (455, 430, 190), 'kiem': (470, 600, 230)}
L=[a.split(',')[0] for a in sys.argv[1:]] or list(C)      # mat.py ten  hoặc  mat.py ten,x,y,r
for a in sys.argv[1:]:
    if ',' in a: n,x,y,r=a.split(','); C[n]=(int(x),int(y),int(r))
for n in L:
    x,y,r=C[n]
    f=(S+'nv-' if n!='kiem' else S)+n+'.png'; Image.open(f).convert('RGB').crop((x-r,y-r,x+r,y+r)).resize((240,240),Image.LANCZOS).save(O+f'mat-{n}.webp',quality=84)
