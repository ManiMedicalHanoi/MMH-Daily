// Màn mở kiểu phim. MO.cho(lời hứa tải xong) chạy thanh kiếm theo tiến độ thật; chạm màn hình để bỏ qua.
const MO=(()=>{const m=document.getElementById('mo-man'),c=m.querySelector('canvas'),x=c.getContext('2d'),IT=matchMedia('(prefers-reduced-motion:reduce)').matches,G=(a,b)=>a+Math.random()*(b-a);
 let W,H,L,r,t0=performance.now(),tr=t0,p=0,noi=0,canh='lo',raf=0,nhanh=false,K=null,ngan=false;const hat=[],moc={phong:0,kho:0,mat:0,nha:0},NANG={phong:.15,kho:.2,mat:.3,nha:.35};
 try{ngan=Date.now()-(+sessionStorage.getItem('canhba.mo')||0)<18e5;sessionStorage.setItem('canhba.mo',Date.now())}catch(e){}
 const co=()=>{r=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;L=Math.min(W*.88,620);m.style.setProperty('--g',Math.atan2(-H*.28,W)+'rad')};co();addEventListener('resize',co);
 // ——— tiếng: chỉ có khi trình duyệt cho phép (app đã cài, hoặc người xem chạm màn hình)
 let a=null,bd={};const mau=(n,v)=>{if(!a||a.state!=='running')return;const u='am/'+n+'.mp3'+(K?'?v='+(K.v['am/'+n+'.mp3']||0):'');(bd[n]=bd[n]||fetch(u).then(r=>r.arrayBuffer()).then(b=>new Promise((o,k)=>a.decodeAudioData(b,o,k))).catch(()=>null)).then(b=>{if(!b||v===0)return;const s=a.createBufferSource(),g=a.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(a.destination);s.start()})};
 const moTieng=()=>{try{if(!a){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;a=new C()}if(a.state!=='running')a.resume().catch(()=>{});setTimeout(()=>['t-keng','t-trang','t-dam'].forEach(n=>mau(n,0)),60)}catch(e){}};
 // ——— vẽ thanh kiếm: hai nửa theo phương ngang, tính theo chiều dài L
 const P=(...q)=>{const d=new Path2D();q.forEach(([u,v],i)=>d[i?'lineTo':'moveTo'](u,v));d.closePath();return d};
 function kiem(hop){const h=L*.0235,X=.045*L,ho=(1-hop)*L*.038,lech=(1-hop),j=[[X,-h],[X+h*.9,-h*.35],[X-h*.5,h*.2],[X+h*.55,h]],nong=Math.pow(p,1.5);
  const thep=x.createLinearGradient(0,-h,0,h);thep.addColorStop(0,'#3d444d');thep.addColorStop(.46,'#8b96a1');thep.addColorStop(.5,'#d9e1e7');thep.addColorStop(.54,'#69737e');thep.addColorStop(1,'#23282e');
  const R0=L*(.05+.62*nong),lua=x.createRadialGradient(X,0,0,X,0,R0);lua.addColorStop(0,`rgba(255,${200+55*hop|0},${120+110*hop|0},${Math.min(1,.35+p*1.1)})`);lua.addColorStop(.28,`rgba(255,138,44,${Math.min(1,.25+p*.9)})`);lua.addColorStop(.66,`rgba(214,52,18,${.15+p*.6})`);lua.addColorStop(1,'rgba(120,12,4,0)');
  const nua=(path,dx,dy,g)=>{x.save();x.translate(dx,dy);x.translate(X,0);x.rotate(g);x.translate(-X,0);x.fillStyle=thep;x.fill(path);x.fillStyle=lua;x.fill(path);x.strokeStyle=`rgba(255,${150+60*p|0},90,${.12+.5*p})`;x.lineWidth=.8;x.stroke(path);return()=>x.restore()};
  const trai=P([-.27*L,-h],...j,[-.27*L,h]),phai=P([X,-h],[.44*L,-h*.82],[.5*L,0],[.44*L,h*.82],[X+h*.55,h],[X-h*.5,h*.2],[X+h*.9,-h*.35]);
  nua(phai,ho,lech*L*.008,lech*.045)();const het=nua(trai,-ho,-lech*L*.006,-lech*.03);
  // chắn tay, chuôi, đốc kiếm, tua
  x.fillStyle='#1b1512';x.fill(P([-.475*L,-h*.62],[-.3*L,-h*.72],[-.3*L,h*.72],[-.475*L,h*.62]));x.strokeStyle='#4a372a';x.lineWidth=L*.004;for(let i=0;i<9;i++){const u=-.462*L+i*L*.0185;x.beginPath();x.moveTo(u,-h*.66);x.lineTo(u+L*.013,h*.66);x.stroke()}
  const dong=x.createLinearGradient(0,-h*2,0,h*2);dong.addColorStop(0,'#d9a862');dong.addColorStop(.5,'#8a5d2c');dong.addColorStop(1,'#3a2413');x.fillStyle=dong;x.fill(P([-.3*L,-h*.95],[-.288*L,-h*2],[-.262*L,-h*1.75],[-.252*L,-h*.9],[-.252*L,h*.9],[-.262*L,h*1.75],[-.288*L,h*2],[-.3*L,h*.95]));x.beginPath();x.ellipse(-.487*L,0,L*.017,h*1.05,0,0,7);x.fill();
  x.strokeStyle='#8f1f13';x.lineWidth=L*.007;x.lineCap='round';x.beginPath();x.moveTo(-.5*L,0);const d=Math.sin((tr-t0)/700)*L*.012;x.bezierCurveTo(-.53*L,L*.03,-.5*L+d,L*.07,-.515*L+d*1.6,L*.13);x.stroke();het()}
 const tia=(n,q)=>{for(let i=0;i<n;i++){const g=G(0,6.283),v=G(60,q);hat.push({x:G(-6,6),y:G(-4,4),u:Math.cos(g)*v,v:Math.sin(g)*v*.75-40,s:G(.5,1.3),d:0,l:G(.5,1.5),b:G(1,2.6)})}};
 let chop=0;
 function ve(t){const dt=Math.max(0,Math.min(.05,(t-tr)/1000));tr=t;if(canh==='het')return;raf=requestAnimationFrame(ve);
  const dich=Object.keys(moc).reduce((s,k)=>s+moc[k]*NANG[k],0);if(canh==='lo'){p=Math.min(dich,p+dt*(nhanh||ngan?2.4:.62));if(p>=.999&&dich>=.999){canh='lien';t1=t}}
  if(canh==='lien'){noi=Math.min(1,(t-t1)/(ngan?170:300));if(noi>=1){canh='loe';chop=1;tia(170,620);m.classList.add('loe');mau('t-keng',.9);mau('t-trang',.75);try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}setTimeout(mat,ngan||nhanh?170:380)}}
  x.setTransform(r,0,0,r,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#0c0a0b';x.fillRect(0,0,W,H);
  const cy=H*.53,X=.045*L;x.translate(W/2,cy);x.rotate(-.16);const gan=1+.26*p*p+.05*noi;x.scale(gan,gan);
  const q=x.createRadialGradient(X,0,0,X,0,Math.max(W,H)*.62),th=.5+.5*Math.sin(t/230)*.25+G(-.03,.03);q.addColorStop(0,`rgba(255,110,36,${(.10+.42*p)*(.75+.25*th)})`);q.addColorStop(.35,`rgba(170,38,12,${(.05+.24*p)})`);q.addColorStop(1,'rgba(20,4,2,0)');x.fillStyle=q;x.fillRect(-W*1.5,-H*1.5,W*3,H*3);
  kiem(noi*noi);
  if(Math.random()<dt*(14+60*p))hat.push({x:X+G(-L*.1,L*.1)*(.3+p),y:G(-4,4),u:G(-16,16),v:-G(24,90),s:G(.3,1),d:0,l:G(.9,2.4),b:G(.7,1.9)});
  x.globalCompositeOperation='lighter';x.lineCap='round';for(let i=hat.length;i--;){const h=hat[i];h.d+=dt;if(h.d>h.l){hat.splice(i,1);continue}h.v+=dt*(h.l<1.6&&canh!=='lo'?420:-6);h.u*=1-dt*.5;h.x+=h.u*dt;h.y+=h.v*dt;const k=1-h.d/h.l;x.globalAlpha=k*h.s;x.strokeStyle=k>.6?'#ffe1a6':'#ff7a2c';x.lineWidth=h.b;x.beginPath();x.moveTo(h.x,h.y);x.lineTo(h.x-h.u*.022,h.y-h.v*.022);x.stroke()}
  if(chop>0){chop=Math.max(0,chop-dt*2.6);x.globalAlpha=chop*chop;const f=x.createRadialGradient(X,0,0,X,0,Math.max(W,H)*.9);f.addColorStop(0,'#fff');f.addColorStop(.4,'#ffd9a8');f.addColorStop(1,'rgba(255,90,20,.2)');x.fillStyle=f;x.fillRect(-W*1.5,-H*1.5,W*3,H*3)}
  x.globalAlpha=1}
 let t1=0,ANH=[];
 function mat(){if(canh==='het'||canh==='mat')return;canh='mat';const co3=!ngan&&!nhanh&&ANH.length===3;
  for(const k of'ab'){const n=document.createElement('div');n.className='nua '+k;n.innerHTML=co3?'<div class="dai3">'+ANH.map((s,i)=>`<div style="--i:${i}"><img src="${s}" alt=""></div>`).join('')+'</div>':'';m.append(n)}
  hen=setTimeout(chem,co3?1450:60)}
 let hen=0;function chem(){if(canh==='chem'||canh==='het')return;canh='chem';clearTimeout(hen);const n=document.createElement('div');n.className='nhat';m.append(n);mau('t-dam',.95);setTimeout(()=>{m.classList.add('tach');document.documentElement.classList.add('chieu');c.remove();canh='het';cancelAnimationFrame(raf);setTimeout(xong,640)},ngan?170:230)}
 function xong(){m.remove();removeEventListener('resize',co);document.documentElement.classList.add('xong');setTimeout(()=>{document.documentElement.classList.remove('chieu');a&&a.close&&a.close().catch(()=>{})},3200)}
 m.addEventListener('pointerdown',()=>{moTieng();nhanh=true;if(canh==='mat')chem()});
 const doiPhong=new Promise(o=>{const l=document.querySelector('link[href^="phong.css"]'),z=()=>(document.fonts?document.fonts.load("60px 'Grechen Fuemen'",'Canh'):Promise.resolve()).catch(()=>{}).then(o);if(l.sheet&&l.media!=='print')z();else{l.addEventListener('load',()=>setTimeout(z,0));setTimeout(o,6000)}});
 doiPhong.then(()=>{moc.phong=1;m.classList.add('chu')});moTieng();if(!IT)raf=requestAnimationFrame(ve);
 const anh=u=>new Promise(o=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>o(u));i.onerror=()=>o(null);i.src=u});
 return{tranh(t,kho){K=kho;moc.kho=1;const ds=ngan||IT?[]:t.mo.map(n=>t.id+'/anh/'+n+'.webp?v='+(t.va['anh/'+n+'.webp']||0));let k=0;if(!ds.length)moc.mat=1;Promise.all(ds.map(u=>anh(u).then(x=>{moc.mat=++k/ds.length;return x}))).then(a=>{ANH=a.filter(Boolean)})},
  cho(h){h.then(()=>{moc.nha=1;if(IT)Promise.race([doiPhong,new Promise(o=>setTimeout(o,1500))]).then(()=>{document.documentElement.classList.add('xong');m.classList.add('mo-dan');setTimeout(()=>m.remove(),420)})}).catch(()=>{if(m.querySelector('.loi-mang'))return;const e=document.createElement('div');e.className='loi-mang';e.innerHTML='Chưa tải được truyện. Kiểm tra mạng rồi thử lại.<br><button class="nut">Thử lại</button>';e.querySelector('button').onclick=()=>location.reload();m.append(e)})}}})();
