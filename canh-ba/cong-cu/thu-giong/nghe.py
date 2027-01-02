"""Cho máy nghe lại từng câu giọng đã cắt rồi so với chữ trong truyện. BẮT BUỘC chạy trước khi đăng hồi có giọng.
  python3 cong-cu/thu-giong/nghe.py <truyện> <hồi …> [-v]
Cần: pip install sherpa-onnx numpy; giải nén vào thư mục MAY (mặc định /tmp/asr):
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-vi-2025-04-20.tar.bz2
Câu một, hai chữ hoặc giọng thì thầm máy hay nghe sai: xem tay, đừng thu lại vội. Câu dài mà lệch là sai thật."""
import sherpa_onnx,os,glob,json,re,subprocess,sys,unicodedata,difflib,numpy as np
M=glob.glob(os.environ.get('MAY','/tmp/asr')+'/sherpa-onnx-zipformer-vi*')[0]+'/'; f=lambda p:sorted(x for x in glob.glob(M+p) if 'int8' not in x)[0]
R=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f('encoder*.onnx'),decoder=f('decoder*.onnx'),joiner=f('joiner*.onnx'),tokens=M+'tokens.txt',num_threads=3,decoding_method='modified_beam_search')
def nghe(p,a=None,b=None):
    c=['ffmpeg','-v','error']+(['-ss',str(a),'-t',str(b-a)] if a is not None else [])+['-i',p,'-af','apad=pad_dur=0.3','-ac','1','-ar','16000','-f','f32le','-']
    x=np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32); s=R.create_stream(); s.accept_waveform(16000,x); R.decode_stream(s); return s.result.text.lower()
ch=lambda s:re.findall(r'\w+',unicodedata.normalize('NFC',s.lower()))
bo=lambda w:''.join(c for c in unicodedata.normalize('NFD',w.replace('đ','d')) if not unicodedata.combining(c))
if __name__=='__main__':
    T=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'+sys.argv[1]+'/'; xau=0; tong=0
    for h in [int(a) for a in sys.argv[2:] if a!='-v']:
        s=open(T+f'nguon/hoi-{h}.txt').read()
        for m in re.finditer(r'\[\[g-([\w-]+)\|(.*?)\]\]',s,re.S):
            t,c=m[1],m[2]; n=nghe(T+f'am/g-{t}.mp3'); a=[bo(w) for w in ch(c)]; b=[bo(w) for w in ch(n)]; r=difflib.SequenceMatcher(None,a,b,autojunk=False).ratio(); tong+=1
            dau='  ' if r>=.8 else '!!'; xau+=r<.8
            if r<.999 or '-v' in sys.argv: print(f'{dau} H{h} {r:.2f} {t:16} CHỮ: {" ".join(ch(c))}  | NGHE: {n}')
    print(tong,'câu,',xau,'câu lệch')
