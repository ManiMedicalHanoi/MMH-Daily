#!/usr/bin/env python3
"""Đưa chữ truyện qua ChatGPT / Codex rồi ghép về.   <truyện> = tên thư mục, vd tan-kiem
   van.py <truyện> de <hồi>            → in đề bài (đoạn đánh số, chữ có tiếng nằm trong ⟦ ⟧)
   van.py <truyện> nhan <hồi> <tệp>    → ghép câu trả lời vào nguon/hoi-N.txt, kiểm từng đoạn, in bảng đổi; bản trước ở nguon/hoi-N.truoc.txt
   van.py <truyện> lien <hồi>          → đề bài VIẾT LẠI CẢ HỒI cho liền mạch (cách chính từ 02/01/2027; ghi chú riêng từng hồi: nguon/ghi-chu-N.txt)
   van.py <truyện> moi <hồi>           → như lien nhưng cho BẢN NHÁP vừa viết (không kèm lời chê bản cũ, dài thêm ít hơn): dùng cho mọi hồi mới từ Hồi 6
   van.py <truyện> ghep <hồi> <tệp>    → ghép bản viết lại, kiểm đủ tiếng, tranh, con số
   van.py <truyện> do [hồi]            → đo nhịp câu: câu kể trung bình 12 tới 17 chữ, câu tối đa 4 chữ dưới 10%"""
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
- Câu chữ cổ mà dễ hiểu, có nhịp, hình ảnh cụ thể. Thoại sắc, mỗi người một giọng, có hóm ngầm.
- Cắt so sánh thừa (bản này dùng "như" quá nhiều), cắt câu đúc kết, câu giải thích hộ người đọc.
- Câu liền mạch, có từ nối, rõ ai làm gì; không chặt vụn. Câu cụt chỉ dành cho đỉnh điểm. Cảnh buồn để việc làm của nhân vật nói thay.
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
SO='một hai ba bốn năm sáu bảy tám chín mười mươi trăm nghìn vạn rưỡi lăm mốt linh'.split()
def conso(t):
    """cụm số viết bằng chữ từ 2 tiếng trở lên (bốn trăm mười hai, ba trăm, mười sáu...)"""
    out=[];c=[]
    for w in re.findall(r'\w+',t.lower())+['']:
        if w in SO: c.append(w)
        else:
            if len(c)>1: out.append(' '.join(c))
            c=[]
    return set(out)
def dau(h):
    """chữ trần, lệnh dàn trang thành {{n}}, chữ có tiếng thành ⟦ ⟧"""
    s=open(f'{N}hoi-{h}.txt').read().strip(); D=[];out=[]
    for l in s.split('\n'):
        if re.match(r'@(so|ten|bia|het)\b',l): D.append(l); continue
        if l.startswith('@'): D.append(l); out.append('{{%d}}'%len(D)+(' (tranh: '+l.split('|',1)[1].strip()+')' if l.startswith('@anh') else '')); continue
        out.append(M.sub(lambda m:'⟦'+m[2]+'⟧',l))
    return s,D,re.sub(r'\n{3,}','\n\n','\n'.join(out)).strip()
def lien(h):
    gc=f'{N}ghi-chu-{h}.txt'; gc=open(gc).read().strip() if os.path.exists(gc) else ''
    return f"""Bạn là nhà văn kiếm hiệp người Việt, văn kể chuyện liền mạch, ấm và cuốn. Hãy VIẾT LẠI câu chữ Hồi {h} của truyện dài kỳ dưới đây. Cốt truyện giữ nguyên, chỉ viết lại cách kể. Chỉ trả lời bằng chữ, không chạy lệnh, không tạo tệp.

NGƯỜI ĐỌC VỪA CHÊ: "nối hành văn bị cụt, không hay, hơi khó hiểu, dồn dập mà cụt quá." Chê đúng: câu kể trung bình 8 chữ, một phần tư số câu chưa tới 5 chữ, nhiều câu mất chủ ngữ, đoạn nào cũng một hai câu, chuyển cảnh không dẫn, thoại trơ không biết ai nói. Bản mới phải chữa dứt điểm các lỗi này.

{BC}
{gc}

CÁCH KỂ MỚI
- Kể như người kể chuyện giỏi đang ngồi kể cho bạn nghe: câu trước gọi câu sau, có từ nối tự nhiên (lúc ấy, vừa… đã, nhưng, thế mà, vì vậy, bấy giờ, hóa ra, còn…). Câu kể trung bình 13 tới 16 chữ, dài ngắn xen nhau, có những câu dài 20 tới 30 chữ tả trọn một động tác hay một ý nghĩ.
- Câu nào cũng rõ ai làm gì. Nối các mẩu câu rời thành câu trọn. Gộp đoạn một câu thành đoạn 3 tới 6 câu, mỗi đoạn một ý.
- Câu cụt dưới 5 chữ chỉ dành cho khoảnh khắc đỉnh điểm, cả hồi không quá 8 chỗ.
- Đầu mỗi cảnh có một hai câu dẫn: đang ở đâu, lúc nào, có ai, nối với cảnh trước ra sao.
- Thoại: người đọc luôn biết ai đang nói. Xen động tác, nét mặt, giọng điệu vào giữa các lượt lời; không để quá ba câu thoại trơ liền nhau. Giữ nguyên ý và cái hóm của lời thoại, được sửa chữ cho tròn câu, mỗi người một giọng.
- Chỗ nào người đọc phải dừng lại đoán mới hiểu (ám chỉ, mẹo, luật nghề, mưu kế) thì thêm nửa câu hay một câu cho sáng, qua mắt nhân vật, không giảng bài.
- Cảnh đánh: vẫn gấp, nhưng người đọc thấy rõ ai đứng đâu, đòn từ đâu tới, trúng vào đâu.
- Vẫn là văn cổ trang, hình ảnh cụ thể, buồn thì để việc làm nói thay. Không sến, không từ kêu, không văn dịch ("bổn toạ", "hảo hán", "tiểu tử"), không lạm dụng "như", không dấu gạch dài.
- Được thêm cho hấp dẫn: đoạn dẫn chuyện của người kể, tả cảnh, tả không khí, ý nghĩ và cảm giác của nhân vật, vài lượt đối đáp mới đúng tính từng người (dí dỏm, đe doạ ngầm, ngập ngừng). Phần thêm phải làm người đọc thấy rõ hơn, lo hơn hoặc thương hơn; không thêm cho dài.
- Dài hơn bản cũ khoảng 35 tới 60%.

VÍ DỤ
Bản cũ: Hắn đứng nghe. / Ba bước nhẹ, một bước nặng. Qua hiên. Ba bước nhẹ, một bước nặng. Xuống sân. Bên cạnh hắn, lão Câm buông thõng tay búa. / Ba bước nhẹ. / Hắn đợi bước nặng. / Không có.
Bản mới: Hắn đứng yên giữa lều, nghe tiếng chân nàng đi qua hiên rồi bước xuống sân, cứ ba bước nhẹ lại đến một bước nặng của bên chân đau. Lão Câm cũng buông thõng tay búa, đứng nghe cùng hắn. / Ra tới giữa sân, tiếng chân ấy lại nhịp thêm ba bước nhẹ. Vô Ngân đợi bước thứ tư, nhưng chờ mãi vẫn chỉ nghe tiếng mưa. Bước nặng ấy không đặt xuống nữa.

KHÔNG ĐƯỢC ĐỔI
- Chữ trong ⟦ ⟧ đã gắn âm thanh: giữ nguyên từng chữ, đủ số lượng, đúng thứ tự, giữ cả dấu ⟦ ⟧. Câu chứa nó được viết lại tự do xung quanh.
- Các dòng {{{{số}}}} là lệnh nhạc và tranh: giữ đủ, đúng thứ tự, đứng riêng một dòng, đúng chỗ chuyển không khí như bản cũ (chỉ chép {{{{số}}}}, bỏ phần chú thích tranh). Dòng *** giữ nguyên.
- Tên người, tên đất, mọi con số, thứ tự sự việc, đồ vật, ai đứng đâu, ai biết gì. Dấu * quanh chữ in nghiêng.
- Lời thoại và đoạn dẫn thêm vào không được tạo ra sự việc, nhân vật, đồ vật, con số hay quá khứ mới, không để ai biết điều họ chưa biết. Chi tiết lạ, cử chỉ lạ, câu nói bỏ lửng là cố ý gieo cho hồi sau: kể lại cho rõ là nó đã xảy ra, nhưng KHÔNG giải thích, không đoán, không tô đậm thêm.

CÁCH TRẢ LỜI
Trả lời đúng một khối, mở đầu bằng dòng BẢN MỚI, rồi trọn vẹn cả hồi từ đầu tới cuối, các đoạn cách nhau một dòng trống. Không tóm tắt, không bỏ cảnh, không thêm lời bình.

NGUYÊN VĂN HỒI {h}

"""+dau(h)[2]+'\n'
def moi(h):
    """đề bài cho bản nháp mới: bỏ lời chê bản cũ, chỉ cho dài thêm 5 tới 20%"""
    t=lien(h); a=t.index('NGƯỜI ĐỌC VỪA CHÊ'); b=t.index('\n\n',a)
    t=t[:a]+'NGƯỜI ĐỌC TỪNG CHÊ các hồi trước: "nối hành văn bị cụt, khó hiểu, dồn dập mà cụt quá." Bản nháp dưới đây đã liền hơn, việc của bạn là gọt cho thành văn hay: câu nào còn gượng, còn dịch, còn khó hiểu thì viết lại; nhịp nào còn vụn thì nối lại; câu nào đã hay thì giữ nguyên, đừng viết lại cho khác.'+t[b:]
    return t.replace('- Dài hơn bản cũ khoảng 35 tới 60%.','- Dài hơn bản nháp khoảng 5 tới 20%, chỗ nào đáng dừng lâu hơn (đỉnh của hồi, khoảnh khắc giữa hai người) thì cho thêm.\n- Dấu hai chấm chỉ đứng trước lời nói mở đầu bằng lời dẫn. Sau "…," X đáp mà còn nói tiếp thì dùng dấu chấm.')
def ghep(h,f):
    s,D,cu=dau(h); x=open(f,encoding='utf-8').read().split('BẢN MỚI',1)[-1].strip(' \n*:#'); loi=[]
    x=x.replace('“','"').replace('”','"').replace('’',"'").replace('—',','); x=re.sub(r'(\{\{\d+\}\})[^\n]*',r'\1',x)
    can=[i+1 for i,l in enumerate(D) if not re.match(r'@(so|ten|bia|het)\b',l)]; co=[int(n) for n in re.findall(r'\{\{(\d+)\}\}',x)]
    if co!=can: loi.append(('lệnh nhạc, tranh lệch',[n for n in can if n not in co],co))
    g=M.findall(s); y=re.findall(r'⟦(.+?)⟧',x)
    if len(y)==len(g): y=[a if not t.startswith('g-') and a.lower()==b.lower() else b for (t,a),b in zip(g,y)]   # chỉ khác hoa thường thì bỏ qua
    if [a for _,a in g]!=y: loi.append(('tiếng lệch',[a for _,a in g if a not in y],[a for a in y if a not in [b for _,b in g]],len(g),len(y)))
    if x.count('***')!=s.count('***'): loi.append(('số cảnh lệch',x.count('***'),s.count('***')))
    if conso(cu)-conso(x): print('số cũ không thấy lại:',conso(cu)-conso(x))
    if conso(x)-conso(cu): print('số mới lạ:',conso(x)-conso(cu))
    if loi: print('CHƯA GHÉP',*loi,sep='\n'); sys.exit(1)
    it=iter(g); x=re.sub(r'⟦(.+?)⟧',lambda m:f'[[{next(it)[0]}|{m[1]}]]',x); x=re.sub(r'\{\{(\d+)\}\}',lambda m:'\n\n'+D[int(m[1])-1]+'\n\n',x)
    d=[l for l in D if re.match(r'@(so|ten|bia)\b',l)]; c=[l for l in D if l.startswith('@het')]
    shutil.copy(f'{N}hoi-{h}.txt',f'{N}hoi-{h}.truoc.txt'); open(f'{N}hoi-{h}.txt','w').write('\n'.join(d)+'\n\n'+re.sub(r'\n\s*\n+','\n\n',x).strip()+'\n\n'+'\n'.join(c)+'\n'); print('đã ghép'); do(h)
def do(h):
    s=dau(h)[2]; s=re.sub(r'(?m)^\{\{.*$','',s).replace('***','').replace('*',''); s=re.sub('[⟦⟧]','',s)
    P=[p.strip() for p in re.split(r'\n\s*\n',s) if p.strip()]; K=[p for p in P if not p.startswith('"')]; C=[len(c.split()) for p in K for c in re.split(r'(?<=[.!?…])\s+',p) if c.strip()]; n=len(C)
    print(f'hồi {h}: {len(s.split())} chữ, {len(P)} đoạn, câu kể trung bình {sum(C)/n:.1f} chữ, tối đa 4 chữ {100*sum(c<5 for c in C)/n:.0f}%, từ 18 chữ {100*sum(c>17 for c in C)/n:.0f}%')
L=sys.argv[1]
if L=='de': print(de(sys.argv[2]),end='')
elif L=='lien': print(lien(sys.argv[2]),end='')
elif L=='moi': print(moi(sys.argv[2]),end='')
elif L=='ghep': ghep(sys.argv[2],sys.argv[3])
elif L=='do':
    for h in sys.argv[2:] or [str(i) for i in range(1,99) if os.path.exists(f'{N}hoi-{i}.txt')]: do(h)
else: nhan(sys.argv[2],sys.argv[3])
