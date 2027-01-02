# Quay lại màn mở: python3 cong-cu/thu/mo.py [rộng cao] ⇒ phim ở /tmp/chup/vid
import threading,functools,http.server,sys,time
from playwright.sync_api import sync_playwright
from PIL import Image
G=__import__('os').path.abspath(__file__+'/../../..')   # thư mục app; phục vụ từ thư mục cha để đường dẫn giống trang thật (/canh-ba/)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json','.js':'text/javascript'}
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=__import__('os').path.abspath(G+'/..'))); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/{__import__("os").path.basename(G)}/'
if __name__=='__main__':
    W_,H_=(390,844) if len(sys.argv)<2 else (int(sys.argv[1]),int(sys.argv[2]))
    with sync_playwright() as p:
        b=p.chromium.launch(); c=b.new_context(viewport=dict(width=W_,height=H_),device_scale_factor=1,has_touch=True,is_mobile=W_<700,record_video_dir='/tmp/chup/vid',record_video_size=dict(width=W_,height=H_)); g=c.new_page(); L=[]; g.on('pageerror',lambda e:L.append(str(e))); g.on('console',lambda m:L.append(m.text) if m.type=='error' else None)
        t0=time.time(); g.goto(U,wait_until='commit'); g.wait_for_function("document.documentElement.classList.contains('xong')",timeout=20000); print('mở xong sau %.1f giây'%(time.time()-t0),L); g.wait_for_timeout(2600); v=g.video.path(); print(g.evaluate("[document.documentElement.scrollWidth,document.querySelector('#ke .nut').textContent,!!document.getElementById('mo-man')]")); c.close(); b.close(); print(v)
