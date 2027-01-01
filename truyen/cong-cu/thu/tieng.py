# Giả người đọc rồi ghi tiếng nào kêu lúc chữ nằm ở đâu trên màn hình (tốt nhất 20 tới 60%)
# python3 truyen/cong-cu/thu/tieng.py trang 90 66 2   (kiểu deu|trang|nhanh, số giây, đoạn bắt đầu, số hồi)
import sys,time,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from mo import U
from playwright.sync_api import sync_playwright
HOOK=r'''(()=>{window.__log=[];const o=AudioContext.prototype.decodeAudioData,f=window.fetch;const ten=new WeakMap(),ab=new WeakMap();
window.fetch=async(...a)=>{const r=await f(...a);const ob=r.arrayBuffer.bind(r);r.arrayBuffer=async()=>{const b=await ob();ab.set(b,String(a[0]));return b};if(!r.ok)__log.push(['LOI',a[0]]);return r};
AudioContext.prototype.decodeAudioData=function(b,ok,no){window.__ctx=this;const n=ab.get(b);return o.call(this,b,x=>{ten.set(x,n);ok(x)},no)};
const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){const n=(ten.get(this.buffer)||'?').replace(/^.*am\//,'').replace(/\.mp3.*$/,'');const e=[...document.querySelectorAll('.tg')].filter(x=>n==='t-'+x.dataset.g||n===x.dataset.g).sort((a,b)=>Math.abs(a.getBoundingClientRect().top-innerHeight*.45)-Math.abs(b.getBoundingClientRect().top-innerHeight*.45))[0];const r=e&&e.getClientRects()[0];__log.push([n,+(performance.now()/1000).toFixed(1),r?Math.round(r.top/innerHeight*100):null,this.loop?'nen':'']);return st.apply(this,a)}})()'''
kieu=sys.argv[1]; giay=float(sys.argv[2]); tu=float(sys.argv[3]) if len(sys.argv)>3 else 0; hoi=int(sys.argv[4]) if len(sys.argv)>4 else 1
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=document-user-activation-required']); c=b.new_context(viewport=dict(width=390,height=780),device_scale_factor=1,has_touch=True,is_mobile=True); g=c.new_page(); loi=[]
    g.on('pageerror',lambda e:loi.append(str(e))); g.on('console',lambda m:loi.append(m.text) if m.type=='error' else None); g.add_init_script(HOOK)
    if tu: g.add_init_script("localStorage.setItem('canhba.v1',JSON.stringify({doc:{'tan-kiem:%d':{p:%d,q:.4}}}))"%(hoi,tu))
    g.goto(U); g.wait_for_function("document.documentElement.classList.contains('xong')"); g.evaluate(f'moHoi({hoi})'); g.wait_for_selector('.mo .nut'); g.wait_for_timeout(300); g.click('.mo .nut >> nth=0'); g.wait_for_timeout(1200)
    v=g.evaluate("MAT.v"); t0=time.time(); y=g.evaluate('scrollY'); nhip=0
    while time.time()-t0<giay:
        t=time.time()-t0
        if kieu=='deu': g.evaluate(f'scrollTo(0,{y+v*max(0,t-4)})'); g.wait_for_timeout(120)
        elif kieu=='trang':
            k=int(t/(780*.62/v)); 
            if k>nhip: nhip=k; g.evaluate("(async()=>{const a=scrollY,d=780*.62;for(let i=1;i<=18;i++){scrollTo(0,a+d*(1-Math.pow(1-i/18,3)));await new Promise(r=>setTimeout(r,16))}})()")
            g.wait_for_timeout(150)
        elif kieu=='nhanh': g.evaluate('scrollBy(0,90)'); g.wait_for_timeout(30)
    L=g.evaluate('__log'); print(kieu,'v=%.1f px/giây'%v,'-> %.1f'%g.evaluate('MAT.v'),'lỗi:',loi,'ctx',g.evaluate('window.__ctx&&__ctx.state'))
    for n,t,r,k in [x if len(x)==4 else x+[None,None] for x in L]: print(f'{n}@{r}%' if not k else f'[{n}]',end='  ')
    print(); g.screenshot(path=f'/tmp/am-{kieu}-{hoi}-{int(tu)}.png'); print('ngang',g.evaluate('document.documentElement.scrollWidth')); b.close()
