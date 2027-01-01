#!/usr/bin/env python3
"""Đưa chữ truyện qua ChatGPT / Codex rồi ghép về.   <truyện> = tên thư mục, vd tan-kiem
   van.py <truyện> de <hồi>            → in đề bài (đoạn đánh số, chữ có tiếng nằm trong ⟦ ⟧)
   van.py <truyện> nhan <hồi> <tệp>    → ghép câu trả lời vào nguon/hoi-N.txt, kiểm từng đoạn, in bảng đổi; bản trước ở nguon/hoi-N.truoc.txt"""
import re,sys,shutil
import os; TR=sys.argv.pop(1); N=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+TR+'/nguon/'; BC=open(N+'boi-canh.txt').read().strip(); M=re.compile(r'\[\[([^|\]]+)\|(.+?)\]\]')
def khoi(h): return re.split(r'\n\s*\n',open(f'{N}hoi-{h}.txt').read().strip())
la_chu=lambda b:not b.startswith('@') and b.strip()!='***'
def de(h):
    L=[];n=0
    for b in khoi(h):
        if b.strip()=='***': L.append('*** (chuyển cảnh)')
        elif la_chu(b): n+=1; L.append(f'{n}. '+M.sub(lambda m:'⟦'+m[2]+'⟧',b))
    return f"""Bạn là biên tập viên kiêm nhà văn kiếm hiệp, đọc nhiều Kim Dung, Cổ Long và văn xuôi Việt Nam hay. Hãy biên tập Hồi {h} của truyện dài kỳ dưới đây cho cuốn hơn, hay hơn. Chỉ trả lời bằng chữ, không chạy lệnh, không tạo tệp.

{BC}

CẦN SỬA
- Câu chữ cổ mà gọn, có nhịp, hình ảnh cụ thể. Thoại sắc, mỗi người một giọng, có hóm ngầm.
- Cắt so sánh thừa (bản này dùng "như" quá nhiều), cắt câu đúc kết, câu giải thích hộ người đọc.
- Cảnh gay cấn: câu ngắn, dồn nhịp. Cảnh buồn: nói ít, để việc làm của nhân vật nói thay.
- Tiếng Việt tự nhiên. Không văn dịch ("bổn toạ", "hảo hán", "tiểu tử"), không từ kêu, không dấu gạch dài.

KHÔNG ĐƯỢC ĐỔI
- Chữ nằm trong ⟦ ⟧: giữ nguyên từng chữ và giữ cả dấu ⟦ ⟧, vì đã gắn âm thanh vào đó. Chữ xung quanh được sửa.
- Tên người, tên đất, mọi con số, thứ tự sự việc, dấu * quanh chữ in nghiêng.
- Không thêm tình tiết, nhân vật mới; không đoán hay gợi ý chuyện hồi sau.

CÁCH TRẢ LỜI
- Phần 1, mở đầu bằng dòng NHẬN XÉT: tối đa 5 gạch đầu dòng, nói thẳng chỗ yếu nhất của hồi này.
- Phần 2, mở đầu bằng dòng BẢN SỬA: chỉ ghi các đoạn có sửa, mỗi đoạn một dòng theo dạng: số đoạn, dấu chấm, rồi cả đoạn mới. Ví dụ: 12. Lò vẫn đỏ...
- Muốn bỏ hẳn một đoạn thì ghi: số đoạn, dấu chấm, rồi chữ BỎ (không bỏ đoạn có ⟦ ⟧). Đoạn đã ổn thì không ghi lại.

NGUYÊN VĂN HỒI {h}

"""+'\n\n'.join(L)+'\n'
def nhan(h,f):
    t=open(f,encoding='utf-8').read(); t=t.split('BẢN SỬA',1)[-1]; S={}
    for m in re.finditer(r'(?ms)^\s*(?:\*\*)?(\d+)[.)](?:\*\*)?\s+(.+?)(?=^\s*(?:\*\*)?\d+[.)](?:\*\*)?\s|\Z)',t): S[int(m[1])]=' '.join(m[2].split())
    K=khoi(h); n=doi=bo=0; loi=[]; out=[]
    so=lambda s:sorted(re.findall(r'\d+',s))
    for b in K:
        if not la_chu(b): out.append(b); continue
        n+=1; x=S.pop(n,None)
        if x is None: out.append(b); continue
        g=M.findall(b); x=x.replace('“','"').replace('”','"').replace('’',"'")
        if x.strip(' .').upper()=='BỎ':
            if g: loi.append((n,'đòi bỏ đoạn có tiếng')); out.append(b)
            else: bo+=1
            continue
        y=re.findall(r'⟦(.+?)⟧',x)
        if [a for _,a in g]!=y:
            # tự chữa: thiếu ngoặc nhưng còn nguyên chữ thì gắn lại
            z=re.sub('[⟦⟧]','',x); ok=True; p=0
            for _,a in g:
                i=z.find(a,p)
                if i<0: ok=False;break
                z=z[:i]+'⟦'+a+'⟧'+z[i+len(a):]; p=i+len(a)+2
            if not ok: loi.append((n,'mất chữ có tiếng: '+' / '.join(a for _,a in g if a not in x))); out.append(b); continue
            x=z
        it=iter(g); x=re.sub(r'⟦(.+?)⟧',lambda m:f'[[{next(it)[0]}|{m[1]}]]',x)
        if so(M.sub(r'\2',x))!=so(M.sub(r'\2',b)) or '—' in x: loi.append((n,'lệch số hoặc có gạch dài')); out.append(b); continue
        doi+=x!=b; out.append(x)
    shutil.copy(f'{N}hoi-{h}.txt',f'{N}hoi-{h}.truoc.txt'); open(f'{N}hoi-{h}.txt','w').write('\n\n'.join(out)+'\n')
    print('đổi',doi,'bỏ',bo,'giữ bản cũ vì lỗi',loi,'số đoạn lạ',sorted(S))
if sys.argv[1]=='de': print(de(sys.argv[2]),end='')
else: nhan(sys.argv[2],sys.argv[3])
