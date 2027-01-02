import sys,time; sys.path.insert(0,sys.argv[1]+'/cong-cu/thu'); from mo import U
from playwright.sync_api import sync_playwright
O=sys.argv[2]; import os; os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(); L=[]
    for w,h in((390,844),(1280,800)):
        c=b.new_context(viewport=dict(width=w,height=h),has_touch=w<700,is_mobile=w<700); g=c.new_page(); g.on('pageerror',lambda e:L.append('ERR '+str(e)+str(e.stack)[:300])); g.on('console',lambda m:L.append(m.text) if m.type=='error' else None)
        t=time.time(); g.goto(U+'?'+'x'); g.wait_for_selector('body.san',timeout=15000); print('san',round(time.time()-t,2)); g.wait_for_timeout(700); s=f'{O}/{w}-'
        g.screenshot(path=s+'1nha.png'); g.screenshot(path=s+'1nha-dai.png',full_page=True)
        g.evaluate("moTruyen(M.truyen)"); g.wait_for_timeout(1200); g.screenshot(path=s+'2truyen.png'); g.screenshot(path=s+'2truyen-dai.png',full_page=True)
        g.evaluate("moHoi(1)"); g.wait_for_selector('.mo .hai .nut'); g.wait_for_timeout(700); g.screenshot(path=s+'3bia.png'); g.click('.mo .hai .nut'); g.wait_for_timeout(1500); g.screenshot(path=s+'4doc.png'); g.evaluate("document.body.classList.remove('an')"); g.wait_for_timeout(500); g.screenshot(path=s+'5thanh.png')
        for i,f in enumerate(("moMucLuc()","moAa()","moAa('am')","moThe(0)","moNV(0)")):
            g.evaluate(f); g.wait_for_timeout(500); g.screenshot(path=s+f'6{i}.png'); g.evaluate("raLop()"); g.wait_for_timeout(400)
        g.evaluate("scrollTo(0,document.body.scrollHeight)"); g.wait_for_timeout(500); g.screenshot(path=s+'7het.png'); g.evaluate("raLop()"); g.wait_for_timeout(500); g.evaluate("raLop()"); g.wait_for_timeout(500)
        g.evaluate("moTab('so')"); g.wait_for_timeout(500); g.screenshot(path=s+'8so.png',full_page=True); g.evaluate("moTab('tim')"); g.fill('#tim input','kiem'); g.wait_for_timeout(900); g.screenshot(path=s+'9tim.png')
        print(w,'ngang',g.evaluate("[document.documentElement.scrollWidth,LOP.length,location.hash,document.body.dataset.trang]")); c.close()
    print('\n'.join(L) or 'không lỗi'); b.close()
