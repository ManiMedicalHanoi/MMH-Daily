// Canh Ba, phần ĐỌC: dữ liệu chung, ghi nhớ, lớp màn hình, âm thanh, trình đọc. Trang chủ, trang truyện, tìm, sổ tay, mở app: app.js.
// Dữ liệu do cong-cu/dung.py dựng; cách làm ghi ở CLAUDE.md cùng thư mục.
let KHO=null,D=null,AMH={to:{},chu:{},vong:{}};          // kho truyện, truyện đang chọn, bảng tiếng của hồi đang đọc
const TT=id=>KHO.truyen.find(t=>t.id===id),TLOAI=t=>KHO.the_loai[(t||D).loai||TT((t||D).id).loai];   // mục kho của một truyện, bảng thể loại của nó
const T=p=>D.id+'/'+p+'?v='+(D.v[p]||0),TA=n=>T('anh/'+n+'.webp'),TM=n=>/^[tn]-/.test(n)&&!D.v['am/'+n+'.mp3']?'am/'+n+'.mp3?v='+(KHO.v['am/'+n+'.mp3']||0):T('am/'+n+'.mp3');
const NHO=(t,n)=>t.nho&&t.nho[n]?'nho/'+t.id+'/'+n+'.webp?v='+t.nho[n]:t.id+'/anh/'+n+'.webp?v='+(t.va['anh/'+n+'.webp']||t.v);   // ảnh nhỏ cho danh sách
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const IT=matchMedia('(prefers-reduced-motion:reduce)').matches,kep=(v,a,b)=>Math.min(b,Math.max(a,v));
const layJSON=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
// ——— hình nét dùng chung ———
const HI={lui:'<path d="M15 5l-7 7 7 7"/>',dong:'<path d="M5 5l14 14M19 5 5 19"/>',muc:'<path d="M5 7h14M5 12h14M5 17h9"/>',dau:'<path d="M7 4h10v16l-5-4-5 4z"/>',cuon:'<path d="M12 4v12m0 0-4.5-4.5M12 16l4.5-4.5M6 20h12"/>',chay:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',nghi:'<path d="M8.5 6v12M15.5 6v12" stroke-width="2.6"/>',loa:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',loaTat:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',nhac:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',tai:'<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>',phim:'<path d="M4 6.5h16v11H4zM8 6.5v11M16 6.5v11M4 12h4m8 0h4"/>',xoa:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>',xong:'<path d="M5 12.5l4.5 4.5L19 7"/>',mui:'<path d="M9 5l7 7-7 7"/>',chia:'<path d="M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2"/>'};
const hinh=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${HI[n]}</svg>`;
// ——— ghi nhớ trên máy này ———
const K='canhba.v1';let M={};try{M=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
if(M.nenTo!=null&&!M.am)M.am={nen:M.nenTo,tieng:1,giong:M.giong===false?0:1};        // bản cũ: tiếng nền 3 mức, giọng bật tắt
M=Object.assign({co:19,gian:1.72,font:'serif',nen:'tu',sang:100,tieng:true,khuya:false,hieu:true,toc:1,moApp:'du',doc:{},cuoi:{},dau:[],thay:{},tai:{}},M);M.am=Object.assign({nen:1,tieng:1,giong:1},M.am);delete M.nenTo;delete M.giong;
const luu=()=>{M.t=Date.now();try{localStorage.setItem(K,JSON.stringify(M))}catch(e){}};
const KH=(id,so)=>id+':'+so,DD=(id,so)=>M.doc[KH(id,so)]||{q:0};
// ——— màu, chữ ———
const toiRoi=()=>{const h=new Date().getHours();return matchMedia('(prefers-color-scheme:dark)').matches||h>=21||h<6},nenThat=()=>M.nen==='tu'?toiRoi()?'dem':'giay':M.nen;
const laDem=()=>/dem|dau/.test(nenThat());
function apDung(){const r=document.documentElement,s=r.style;r.dataset.nen=nenThat();r.dataset.font=M.font;s.setProperty('--co',M.co+'px');s.setProperty('--gian',M.gian);s.setProperty('--sang',M.sang/100);$('#toi').hidden=M.sang>=100;mauThanh()}
// "cõi": dáng vẻ riêng của từng thể loại (coi/<loại>.css và .js). Trình đọc chạy được cả khi chưa tải xong cõi.
const COI={},coi=()=>(D&&COI[TLOAI.ma(D)])||{},goiCoi=(f,...a)=>{const h=coi()[f];if(!h)return;try{return h(...a)}catch(e){console.error(e)}};
TLOAI.ma=t=>t.loai||TT(t.id).loai;const TEP=f=>f+'?v='+((KHO.tep||{})[f]||'');
const napTep=f=>napTep[f]||(napTep[f]=new Promise((o,k)=>{const css=f.endsWith('.css'),e=document.createElement(css?'link':'script');if(css)e.rel='stylesheet';e[css?'href':'src']=TEP(f);e.onload=()=>o();e.onerror=()=>{delete napTep[f];e.remove();k(Error(f))};document.head.append(e)}));
const napCoi=(l,chiCSS)=>Promise.race([Promise.all([napTep(`coi/${l}.css`),chiCSS?0:napTep(`coi/${l}.js`)]),new Promise(o=>setTimeout(o,2500))]).catch(()=>{});
// thể loại: phông tên truyện, màu nhấn. Truyện có `mau` riêng trong du-lieu.py thì đè lên
function apLoai(el,t){const l=TLOAI(t),m=Object.assign({},l,t.mau),s=el.style;s.setProperty('--ten',`'${l.phong}',Charm,serif`);s.setProperty('--son-s',m.son[0]);s.setProperty('--son-d',m.son[1]);s.setProperty('--nhan',m.nhan);el.dataset.loai=t.loai}
function mauThanh(){const m=$('meta[name=theme-color]'),t=document.body.dataset.trang;m.content=t==='doc'&&$('.mo')&&scrollY<innerHeight*.6?'#0c0a0b':t==='doc'||t==='truyen'&&scrollY>innerHeight*.6?getComputedStyle(document.body).getPropertyValue('--giay').trim():'#0d1424'}
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>apDung());
// ——— lớp màn hình: mỗi lớp mở ra (trang truyện, hồi, bảng, thẻ) là một bước lùi của nút Quay lại ———
const LOP=[];let sauLui=null;
function vaoLop(f,duong){LOP.push(f);history.pushState({lop:LOP.length},'',duong||location.href)}
function raLop(sau){sau=typeof sau==='function'?sau:null;if(!LOP.length){sau&&sau();return}sauLui=sau;history.back()}
const doiDuong=d=>history.replaceState({lop:LOP.length},'',d);
addEventListener('popstate',e=>{const n=(e.state&&e.state.lop)||0;if(n>LOP.length){history.go(LOP.length-n);return}while(LOP.length>n){const f=LOP.pop();try{f()}catch(x){console.error(x)}}const s=sauLui;sauLui=null;s&&s()});
history.scrollRestoration='manual';
// bảng trượt từ dưới lên: #aa (chữ, tiếng), #ml (mục lục), #the (nhân vật), #cai-hop (cài app), #hop (hỏi)
function moBang(d,focus){d.showModal();vaoLop(()=>d.close());(focus||$('.dong-bang',d))?.focus({preventScroll:true})}
$$('dialog.bang').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.dong-bang'))raLop()});d.addEventListener('cancel',e=>{e.preventDefault();raLop()})});
const dauBang=t=>`<div class="dau-bang"><h2>${t}</h2><button class="tron dong-bang" aria-label="Đóng">${hinh('dong')}</button></div>`;
let hBao=0;function bao(t,nut,lam,lau){const b=$('#bao');b.textContent=t;if(nut){const n=E('button','',nut);n.onclick=()=>{b.hidden=true;lam()};b.append(n)}b.hidden=false;clearTimeout(hBao);hBao=setTimeout(()=>b.hidden=true,lau||(nut?8000:3600));return()=>{b.hidden=true}}
// ——— một máy phát cho nhạc hiệu và câu nói mẫu ———
const A=new Audio();A.preload='none';let dang=null;
function phat(src,ve){if(dang&&dang.src===src){dung();return}dung();dang={src,ve};A.src=src;const p=A.play();if(p)p.catch(()=>dung());ve&&ve(true)}
function dung(){if(!dang)return;const d=dang;dang=null;A.pause();d.ve&&d.ve(false)}
A.onended=dung;document.addEventListener('visibilitychange',()=>{if(document.hidden)dung()});
// ——— tiếng theo chữ: nền, tiếng động, giọng. Mỗi tiếng gắn vào đúng mấy chữ trong truyện ———
const AM=(()=>{let x=null,ra,nen,tieng,giong,nenNen,kho={},lop={},muon='',hang=[],noiDang=null;
 const tai=n=>kho[n]||(kho[n]=fetch(TM(n)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((a,k)=>x.decodeAudioData(b,a,k))).catch(()=>{delete kho[n];return null}));
 const g=(v,d)=>{const e=x.createGain();e.gain.value=v;e.connect(d);return e},keo=(e,v,s)=>{e.gain.cancelScheduledValues(x.currentTime);e.gain.setTargetAtTime(v,x.currentTime,s)};
 const mNen=()=>M.am.nen*(M.khuya?.6:1)*(noiDang?.42:1),mTieng=()=>M.am.tieng*(M.khuya?.45:1);
 function mo(){if(!x){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;try{x=new C()}catch(e){return false}nenNen=x.createDynamicsCompressor();nenNen.ratio.value=12;nenNen.attack.value=.004;nenNen.release.value=.22;nenNen.connect(x.destination);ra=g(.9,nenNen);nen=g(mNen(),ra);tieng=g(mTieng(),ra);giong=g(M.am.giong,ra);chinh();try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch(e){}}
  if(x.state!=='running')x.resume().catch(()=>{});keo(ra,.9,.05);return true}
 const nhe=()=>keo(nen,mNen(),noiDang?.18:.7);
 function chinh(){if(!x)return;nenNen.threshold.value=M.khuya?-24:-13;keo(nen,mNen(),.1);keo(tieng,mTieng(),.1);keo(giong,M.am.giong,.1);if(!M.am.giong)ngung()}
 // nền: nhiều lớp lặp, chuyển cảnh thì lớp cũ tan dần trong lúc lớp mới dâng lên
 function datNen(k){if(!x||k===muon)return;muon=k;const d={};k.split('+').forEach(t=>{const m=/^([a-z-]+)([\d.]+)$/.exec(t);if(m)d[m[1]]=+m[2]});
  for(const n in lop){if(!(n in d)){const l=lop[n];delete lop[n];if(l.g){keo(l.g,0,.9);setTimeout(()=>{try{l.s.stop()}catch(e){}l.g.disconnect()},5200)}}}
  for(const n in d){const v=d[n]*(AMH.to['n-'+n]||.3);if(lop[n]){lop[n].v=v;lop[n].g&&keo(lop[n].g,v,1);continue}const l=lop[n]={v};tai('n-'+n).then(b=>{if(!b||lop[n]!==l){if(lop[n]===l)delete lop[n];return}const s=l.s=x.createBufferSource(),p=AMH.vong[n]||24;s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+p;l.g=g(0,nen);s.connect(l.g);s.start(0,.3+Math.random()*p*.5*(AMH.vong[n]?0:1));keo(l.g,l.v,.8)})}}
 function keu(id,tre){if(!x||x.state!=='running'||!M.am.tieng)return;const t=x.currentTime+(tre||0);tai('t-'+id).then(b=>{if(!b||x.currentTime>t+1.3)return;const s=x.createBufferSource();s.buffer=b;s.connect(g(AMH.to['t-'+id]||.4,tieng));s.start(Math.max(t,x.currentTime))})}
 // giọng: xếp hàng, đọc tới đâu chữ đỏ tới đó
 function noi(e){if(!x||x.state!=='running'||!M.am.giong)return;if(hang.length>2)hang.shift();hang.push(e);if(!noiDang)keTiep()}
 function keTiep(){const e=hang.shift();if(!e){noiDang=null;nhe();return}const r=e.getBoundingClientRect();if(!e.isConnected||r.bottom<-innerHeight*.25||r.top>innerHeight*1.1){keTiep();return}
  const id=e.dataset.g,d=noiDang={e};nhe();tai(id).then(b=>{if(noiDang!==d)return;if(!b){noiDang=null;keTiep();return}const s=d.s=x.createBufferSource();s.buffer=b;d.g=g(.95,giong);s.connect(d.g);const w=tach(e),T=AMH.chu[id]||[],t0=x.currentTime+.06;s.start(t0);e.classList.add('noi');document.body.classList.add('co-giong');
   const b2=()=>{if(noiDang!==d)return;const t=x.currentTime-t0;w.forEach((k,i)=>{if(t>=(T[i]??0))k.classList.add('q')});requestAnimationFrame(b2)};b2();s.onended=()=>{if(noiDang!==d)return;tat(d);noiDang=null;setTimeout(keTiep,140)}})}
 // đọc xong thì trả câu về nguyên vẹn, để máy đọc màn hình và lúc bôi chọn không gặp chữ bị xé vụn
 const tat=d=>{const e=d.e;e.classList.remove('noi');if(e.goc!=null){e.innerHTML=e.goc;e.goc=null}document.body.classList.remove('co-giong')};
 function tach(e){e.goc=e.innerHTML;const o=[],tw=document.createTreeWalker(e,4),l=[];while(tw.nextNode())l.push(tw.currentNode);l.forEach(n=>{const f=document.createDocumentFragment();n.nodeValue.split(/(\s+)/).forEach(c=>{if(!c)return;if(/^\s+$/.test(c))f.append(c);else{const i=E('i','w');i.textContent=c;o.push(i);f.append(i)}});n.replaceWith(f)});return o}
 function ngung(nhanh){hang=[];if(noiDang){const d=noiDang;noiDang=null;tat(d);try{d.g&&keo(d.g,0,.06);d.s&&d.s.stop(x.currentTime+(nhanh||.25))}catch(e){}}if(x)nhe()}
 function im(s){if(!x)return;ngung(.4);datNen('');keo(ra,0,s||.35)}
 function giu(ds){if(!x)return;ds.forEach(tai);const c=new Set(ds);for(const n in kho)if(!c.has(n)&&!(n[0]==='n'&&lop[n.slice(2)]))delete kho[n]}
 document.addEventListener('visibilitychange',()=>{if(x)document.hidden?x.suspend():H&&x.resume()});
 for(const s of['touchend','pointerup','keydown'])addEventListener(s,()=>{if(x&&H&&M.tieng&&x.state!=='running')x.resume().catch(()=>{})},{passive:true});
 return{mo,datNen,keu,quen(){kho={}},noi,im,giu,chinh,ngung,lai(e){ngung();noi(e)},get noiDang(){return!!noiDang},get cau(){return noiDang&&noiDang.e},get chay(){return!!x},get song(){return!!x&&x.state==='running'}}})();
// Mắt đọc: ước đoán dòng đang đọc. Trôi theo tốc độ đọc, luôn nằm trong khoảng giữa màn hình, và học theo nhịp vuốt của người đọc.
const MAT=(()=>{let ds=[],nn=[],i=0,y=null,moi=true,v0=18,v=18,t0=0,sy=0,nhanh=0,mau=[],giay=0,ghi='',tranh=false,ca=0;
 const cho=e=>{const r=e.getClientRects()[0]||e.getBoundingClientRect(),c=$('.truyen').getBoundingClientRect();return{y:r.top+scrollY+Math.max(0,(r.left-c.left)/c.width)*r.height*.9,d:e.getBoundingClientRect().bottom}};
 function dat(t,fresh){ds=$$('.tg',t);nn=cacP.map(p=>p.dataset.nen||'');i=0;y=null;moi=fresh;ghi='';mau=[];nhanh=0;sy=scrollY;const ps=$$('p',t),h=ps.reduce((a,p)=>a+p.offsetHeight,0);v=v0=h/(H.chu/3.9);nap(0)}
 function nap(k){if(!AM.chay)return;const c=new Set();ds.slice(Math.max(0,k-2),k+9).forEach(e=>{const g=e.dataset.g;if(g.startsWith('n:'))return;c.add(g.startsWith('g-')?g:'t-'+g)});let p=ds[k]?cacP.indexOf(ds[k].closest('.truyen>*')):cacP.length-1;nn.slice(Math.max(0,p-4),p+7).forEach(s=>s.split('+').forEach(a=>{const m=/^[a-z-]+/.exec(a);if(m)c.add('n-'+m[0])}));AM.giu([...c])}
 function ban(e,tre){const g=e.dataset.g;if(g.startsWith('n:')){ghi=g.slice(2);e.closest('.truyen>*').dataset.ghi=ghi;return}if(g.startsWith('g-')){AM.noi(e);return}
  setTimeout(()=>{if(!H||!e.isConnected)return;e.classList.add('keu');setTimeout(()=>e.classList.remove('keu'),1000);const m=$('em',e);if(e.parentNode.classList.contains('vang')&&m&&!IT){m.style.animation='none';m.offsetWidth;m.style.animation='dap .5s cubic-bezier(.2,1.6,.4,1) both'}if(g==='ram'&&!IT&&AM.song){const t=$('.truyen');t.classList.add('rung');setTimeout(()=>t.classList.remove('rung'),520);if(!M.khuya)try{navigator.vibrate&&navigator.vibrate([70,40,30])}catch(x){}}},tre*1000);AM.keu(g,tre)}
 function buoc(t,c0){if(!H||c0!==ca)return;requestAnimationFrame(t=>buoc(t,c0));if(t-t0<90)return;const dt=Math.min(.5,(t-t0)/1000);t0=t;const T=$('.truyen');if(!T||khoaLuu||!M.tieng||document.hidden){sy=scrollY;return}
  const s=scrollY,h=innerHeight,r=T.getBoundingClientRect();if(Math.abs(s-sy)/dt>h*2.4)nhanh=t;sy=s;if(r.top>h*.55){AM.datNen('');return}if(r.bottom<h*.25){AM.datNen('');return}if(t-nhanh<260)return;
  if(t-giay>1000){giay=t;mau.push(s);if(mau.length>36)mau.shift();if(mau.length>14&&!TU.on){const q=(s-mau[0])/(mau.length-1);if(q>0)v+=(Math.min(v0*2,Math.max(v0*.6,q))-v)*.05}}
  const lo=s+h*.16,hi=s+h*.7;if(y===null){y=moi?r.top+s:s+h*.33;if(!moi)while(i<ds.length&&cho(ds[i]).y<y){ds[i].da=1;i++}nap(i)}
  if(lo-y>h*.95){while(i<ds.length&&cho(ds[i]).y<lo){ds[i].da=1;i++}y=lo;nap(i)}else y=Math.max(y+v*(TU.on?M.toc:1)*dt*(AM.noiDang?.45:1)*(1+.6*(.4-(y-s)/h))*(tranh?5:1),lo);
  if(y>hi){y=hi;let k=i;while(k>0&&cho(ds[k-1]).y>y)k--;if(k<i){for(let j=k;j<i;j++)if(cho(ds[j]).y>y+h*.3)ds[j].da=0;i=k}}
  let n=0,doi=false;while(i<ds.length){const c=cho(ds[i]);if(c.y>y)break;if(!ds[i].da&&c.d>-8){ban(ds[i],n*.5);n++}ds[i].da=1;i++;doi=true}if(doi)nap(i);
  let a=0,b=cacP.length-1;while(a<b){const c=(a+b+1)>>1;if(cacP[c].getBoundingClientRect().top+s<=y)a=c;else b=c-1}tranh=cacP[a].classList.contains('tranh');AM.datNen(cacP[a].dataset.ghi||nn[a]||'')}
 return{dat,chay(){t0=0;const c0=++ca;requestAnimationFrame(t=>buoc(t,c0))},get y(){return y},get v(){return v}}})();
// ——— tự cuộn: chữ trôi theo nhịp đọc, chậm lại khi có giọng; chạm vào là nghỉ, thả ra chạy tiếp ———
const TU=(()=>{let on=false,y=0,t0=0,nghi=0,v=18,giuTay=false;const thanh=$('#tu');
 function buoc(t){if(!on)return;requestAnimationFrame(buoc);const dt=Math.min(.1,(t-t0)/1000);t0=t;if(!H||document.hidden||giuTay||t<nghi||$('dialog[open]')){y=scrollY;return}
  if(Math.abs(scrollY-y)>4)y=scrollY;const c=document.elementFromPoint(innerWidth/2,innerHeight*.42);y+=v*M.toc*dt*(AM.noiDang?.45:1)*(c&&c.closest('.tranh')?2.4:1);scrollTo(0,y);if(tienDo()>=1){tat();hetTu()}}
 function hetTu(){const s=D.hoi.find(x=>x.so>H.so);if(!s)return;let h=setTimeout(()=>{dong();sangSau(true)},8000);const dong=bao(`Sang ${DV()} ${s.so} sau 8 giây`,'Dừng',()=>clearTimeout(h),8000);huySang=()=>{clearTimeout(h);dong()}}
 const ve=()=>{$('span',thanh).textContent=M.toc.toFixed(1).replace('.',',')+'×';$$('button',thanh)[2].innerHTML=hinh(on?'nghi':'chay');$$('button',thanh)[2].setAttribute('aria-label',on?'Dừng cuộn':'Cuộn tiếp')};
 function bat(){if(!H)return;if(khoaLuu)vao();const ps=$$('.truyen p'),h=ps.reduce((a,p)=>a+p.offsetHeight,0);v=h/(H.chu/3.9);on=true;thanh.hidden=false;t0=performance.now();nghi=t0+500;ve();document.body.classList.add('an');requestAnimationFrame(buoc)}
 function tat(){on=false;ve()}
 const doi=k=>{M.toc=kep(Math.round((M.toc+k)*10)/10,.4,3);luu();ve()};const[g,l,p]=$$('button',thanh);g.onclick=()=>doi(-.1);l.onclick=()=>doi(.1);p.onclick=()=>on?tat():bat();$('.thoi',thanh).onclick=()=>{tat();thanh.hidden=true};
 addEventListener('touchstart',e=>{if(on&&!e.target.closest('#tu'))giuTay=true},{passive:true});for(const s of['touchend','touchcancel'])addEventListener(s,()=>{giuTay=false;nghi=performance.now()+1300},{passive:true});addEventListener('wheel',()=>{nghi=performance.now()+1300},{passive:true});
 return{bat,tat,dong(){tat();thanh.hidden=true},get on(){return on}}})();
let huySang=()=>{};
// ——— hẹn giờ ngủ: tới giờ thì ngừng cuộn, tiếng nhỏ dần, màn hình được tắt ———
const NGU=(()=>{let h=0,phut=0;return{dat(p){clearTimeout(h);phut=p;if(p)h=setTimeout(()=>{phut=0;TU.dong();AM.im(4);M.ngu=1;MAN.tha();ghiVT()},p*6e4)},get phut(){return phut}}})();
// ——— đọc truyện ———
const DV=t=>TLOAI(t).muc;                                // "Hồi" hay "Chương"
let H=null,cacP=[],cuonCu=0,trangCu='nha',khoaLuu=true,luot=0,tamNghi=0,nvHoi=[];
const NGAT={kiem:'<svg viewBox="0 0 118 22"><path d="M3 11h9m0-4v8m0-6h36l5 2-5 2H12M64 8l46 1 5 2-5 2-43 1 3-3z"/></svg>',vuong:'<svg viewBox="0 0 118 22"><path d="M4 11h32m46 0h32M46 15V7l5 4 8-7 8 7 5-4v8zM46 18h26"/></svg>',sao:'<svg viewBox="0 0 118 22"><path d="M59 2l2.2 6.8L68 11l-6.8 2.2L59 20l-2.2-6.8L50 11l6.8-2.2zM32 7l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM86 7l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg>',neo:'<svg viewBox="0 0 118 22"><path d="M4 12q7-6 14 0t14 0 14 0M72 12q7-6 14 0t14 0 14 0M59 6v13m-7-6q1 6 7 6t7-6M55 9h8"/><circle cx="59" cy="4" r="2"/></svg>'};
const trang=t=>{document.body.dataset.trang=t;mauThanh()};
// tên nhân vật trong chữ bấm được: mở thẻ nhắc người ấy là ai. Không đụng vào câu có giọng (ở đó bấm là nghe lại)
function mauTen(){if(D.mauTen!==undefined)return D.mauTen;const m=new Map();D.nv.forEach((n,i)=>{const w=n.ten.split(' '),them=s=>{if(!m.has(s))m.set(s,i)};them(n.ten);if(w.length>2)them(w.slice(-2).join(' '));((D.goi||{})[n.id]||[]).forEach(them);if(/^Quan |^Lão |^Thằng /.test(n.ten))them(n.ten[0].toLowerCase()+n.ten.slice(1))});
 try{const q=[...m.keys()].filter(s=>/\p{Lu}/u.test(s)).sort((a,b)=>b.length-a.length),thoat=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),hai=q.filter(s=>s.includes(' ')).map(thoat),mot=q.filter(s=>!s.includes(' ')).map(thoat);if(!q.length)return D.mauTen=null;
  return D.mauTen={r:new RegExp(`(?<!\\p{L})(?:${[...hai,...(mot.length?[`(?<=\\p{Ll},? )(?:${mot.join('|')})`]:[])].join('|')})(?!\\p{L})`,'gu'),m}}catch(e){return D.mauTen=null}}
function ganTen(v,gap){const k=mauTen();if(!k)return v;let giong=0;return v.split(/(<[^>]+>)/).map(s=>{if(s[0]==='<'){if(/^<span/.test(s))giong=giong?giong+1:/data-g="g-/.test(s)?1:0;else if(s==='</span>'&&giong)giong--;return s}if(giong)return s;return s.replace(k.r,t=>{const i=k.m.get(t);if(i==null)return t;const dau=!gap.has(i);gap.set(i,(gap.get(i)||0)+1);return`<a class="ai${dau?' dau-tien':''}" data-nv="${i}">${t}</a>`})}).join('')}
// tìm lại đoạn đã lưu, kể cả khi hồi đó được viết lại và số đoạn bị xê dịch
const neoP=e=>e.textContent.trim().slice(0,28);function timP(p,neo){if(p==null)return null;if(!neo||cacP[p]&&neoP(cacP[p])===neo)return Math.min(p,cacP.length-1);for(let d=1;d<cacP.length;d++)for(const k of[p-d,p+d])if(cacP[k]&&neoP(cacP[k])===neo)return k;return Math.min(p,cacP.length-1)}
function toiCho(c,soi){const k=timP(c.p,c.neo),e=cacP[k];if(!e)return;const r=e.getBoundingClientRect();scrollTo(0,r.top+scrollY+(c.off||0)*r.height-innerHeight*(c.off==null?.3:.42));if(soi){e.classList.remove('soi');e.offsetWidth;e.classList.add('soi');setTimeout(()=>e.classList.remove('soi'),2400)}}
const cho1=()=>{const p=giua(),r=cacP[p].getBoundingClientRect();return{p,off:+kep((innerHeight*.42-r.top)/r.height,0,1).toFixed(3),neo:neoP(cacP[p])}};
// mở một hồi. y: {p,neo,off} tới thẳng một chỗ; {tiep:1} đọc tiếp, không dừng ở trang đầu; {tu:1} tự cuộn luôn
async function moHoi(so,y={}){const k=D.hoi.find(h=>h.so===so);if(!k)return;const lan=++luot,d=$('#doc'),doi=!d.hidden;dung();huySang();
 if(doi){ghiVT();AM.im(.25);TU.tat();H=null;doiDuong('#'+D.id+'/'+so)}else{cuonCu=scrollY;trangCu=document.body.dataset.trang;vaoLop(dongHoi,'#'+D.id+'/'+so)}
 if(M.tieng&&navigator.userActivation?.hasBeenActive!==false)AM.mo();                  // bấm mở hồi chính là cú chạm mà máy đòi để cho phát tiếng
 khoaLuu=true;cacP=[];const c=DD(D.id,so);if(!c.xong)M.cuoi[D.id]=so;M.truyen=D.id;M.dang={id:D.id,so};luu();
 apLoai(document.body,Object.assign({},TT(D.id),{mau:D.mau}));d.textContent='';d.dataset.so=so;const thang=y.p!=null||y.tiep&&c.p>2&&!c.xong,cu=c.xong?c.lai&&c.lai.p>2&&c.lai.q<.97?c.lai:null:c.p>2?c:null;
 const b1=E('header','bar t',`<button class="tron" aria-label="Quay lại">${hinh('lui')}</button><button class="ten-hoi" aria-label="Mục lục"><b></b><small></small></button><button class="tron loa"></button>`);$('b',b1).textContent=D.ten;$('small',b1).textContent=DV()+' '+so;
 const m=E('section','mo',`<img class="mo-nho" src="${NHO(TT(D.id),k.bia)}" alt=""><img class="mo-to" src="${TA(k.bia)}" alt=""><button class="tron mo-lui" aria-label="Quay lại">${hinh('lui')}</button><div><p class="so">${DV()} ${so}</p><h1>${k.ten.map(t=>`<span>${t}</span>`).join('')}</h1><div class="cho-tai" role="status">Đang tải…</div></div>`),to=$('.mo-to',m);to.onload=()=>to.classList.add('ro');if(to.complete&&to.naturalWidth)to.classList.add('ro');$('.mo-lui',m).onclick=()=>raLop();d.append(b1,m);goiCoi('biaHoi',m,{so,k,t:TT(D.id)});
 $$('.trang').forEach(e=>e.hidden=true);$('#tab').hidden=true;d.hidden=false;trang('doc');document.title=`${DV()} ${so}, ${D.ten}`;document.body.classList.add('an');d.classList.toggle('thang',thang);scrollTo(0,0);yTruoc=0;
 const[x1,x2,xl]=$$('button',b1);x1.onclick=()=>raLop();x2.onclick=()=>moMucLuc();xl.onclick=()=>datTieng(!M.tieng);veLoa();
 let h;try{h=await layJSON(D.id+'/hoi-'+so+'.json?v='+k.v)}catch(e){if(lan!==luot||d.hidden)return;const e2=$('.cho-tai',m);d.classList.remove('thang');e2.innerHTML=`${navigator.onLine===false?'Đang mất mạng, hồi này chưa có trong máy.':'Chưa tải được. Kiểm tra mạng rồi thử lại.'}<button class="nut">Thử lại</button>`.replace('hồi này',DV().toLowerCase()+' này');$('button',e2).onclick=()=>moHoi(so,y);return}
 if(lan!==luot||d.hidden)return;H=h;AMH=h.am;tamNghi=0;
 const t=E('article','truyen'+(H.kieu==='tranh'?' lien':''));t.lang='vi';t.tabIndex=-1;let fx='',nen='',dau=true,sNgat=0;const gap=new Map();H.nd.forEach(x=>{let e;if(x.k==='fx'){fx=x.v==='-'?'':x.v;return}if(x.k==='nen'){nen=x.v;return}
  if(x.k==='p'){e=E('p',x.vang?'vang'+(x.vang>1?' to':'')+(x.dai?' dai':''):x.thu?'thu':dau?'dau':'',x.vang?x.v:ganTen(x.v,gap));if(dau&&!x.vang&&!x.thu)hoaDau(e);if(!x.thu)dau=false}
  else if(x.k==='ngat'){e=E('div','ngat',goiCoi('ngat',++sNgat)||NGAT[TLOAI().ngat]||NGAT.sao);e.setAttribute('role','separator');e.setAttribute('aria-label','Chuyển cảnh')}
  else if(x.k==='anh'){e=E('figure','tranh',`<img loading="lazy" decoding="async" src="${TA(x.v)}" width="${x.w}" height="${x.h}" alt="${x.alt}">`)}
  e.dataset.fx=fx;e.dataset.nen=nen;t.append(e)});nvHoi=[...gap.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);d.append(t);cacP=[...t.children];
 const ket=cuoiHoi(k);d.append(ket);goiCoi('doc',t,{H,k});goiCoi('hetHoi',ket,{k});const b2=E('footer','bar d',`<div class="keo-doc"><span class="pt">0%</span><div class="ray-doc"><div class="moc" aria-hidden="true"></div><input type="range" min="0" max="1000" value="0" aria-label="Vị trí trong ${DV().toLowerCase()}"></div><span class="con"></span></div><div class="nut-doc"><button data-a="muc">${hinh('muc')}Mục lục</button><button data-a="dau">${hinh('dau')}Đánh dấu</button><button data-a="tu">${hinh('cuon')}Tự cuộn</button><button data-a="aa"><b class="i">Aa</b>Hiển thị</button></div>`);d.append(b2);
 b2.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='muc')moMucLuc();else if(a==='dau')danhDau();else if(a==='tu')TU.on?TU.dong():TU.bat();else if(a==='aa')moAa()};
 for(const b of[b1,b2])b.addEventListener('focusin',()=>document.body.classList.remove('an'));keoDoc(b2);veDau();
 // nút trên trang đầu: nhớ lựa chọn có tiếng hay yên lặng, không hỏi lại
 const o=$('.cho-tai',m);o.className='hai';o.removeAttribute('role');o.innerHTML=(H.truoc?`<details class="truoc"><summary>Chuyện trước</summary>${H.truoc.split('\n').map(s=>`<p>${s}</p>`).join('')}</details>`:'')+`<button class="nut">${cu?`Đọc tiếp, ${Math.round(cu.q*100)}%`:c.xong?'Đọc lại':'Đọc'}</button>${cu?'<button class="nut p">Đọc từ đầu</button>':''}<div class="chon" role="group" aria-label="Tiếng"><button data-t="1">Có tiếng</button><button data-t="0">Yên lặng</button></div>`;
 const veChon=()=>$$('.chon button',o).forEach(b=>b.setAttribute('aria-pressed',!!+b.dataset.t===M.tieng));veChon();$$('.chon button',o).forEach(b=>b.onclick=()=>{M.tieng=!!+b.dataset.t;luu();veLoa();veChon()});const[n1,n2]=$$('.nut',o);n1.onclick=()=>vao(cu||{dau:1});if(n2)n2.onclick=()=>vao({dau:1});
 t.onclick=chamChu;cuon();FX.bat();MAT.chay();if(y.p!=null)vao(y,true);else if(thang)vao(c,true);d.classList.remove('thang');if(y.tu)TU.bat()}
// bắt đầu đọc: c.dau = từ đầu; c.p = tới chỗ đã lưu; không có gì = người đọc tự vuốt qua trang đầu
function vao(c,ngay){if(!H)return;if(M.tieng)AM.mo();khoaLuu=false;luu();MAN.giu();const t=$('.truyen'),m=$('.mo');if(c&&c.p!=null)toiCho(c,true);else if(c&&c.dau){const y=m.offsetHeight,toi=()=>scrollTo(0,y);if(IT||ngay)toi();else if(!goiCoi('vao',m,toi))scrollTo({top:y,behavior:'smooth'})}t.focus({preventScroll:true});MAT.dat(t,!(c&&c.p!=null))}
// chữ cái đầu hồi: Ở, Ô đứng một mình thì chừa khoảng trắng; Ư, Ơ có móc thì lùi ra; mở đầu bằng thoại thì không phóng to
function hoaDau(e){const s=e.textContent.trim();if(!/^\p{L}/u.test(s)){e.classList.remove('dau');e.classList.add('dau-tron');return}if(/^\p{L}\s/u.test(s))e.classList.add('mot');else if(/^[ƯỪỨỬỮỰƠỜỚỞỠỢ]/.test(s))e.classList.add('rau')}
function cuoiHoi(k){const sau=D.hoi.find(x=>x.so>k.so),truoc=[...D.hoi].reverse().find(x=>x.so<k.so),dv=DV(),t=TT(D.id),z=E('section','het',`<p class="c">${H.het||''}</p><p class="sau">Hết ${dv} ${k.so}</p>${sau?`<button class="ke-tiep"><img loading="lazy" src="${NHO(t,sau.bia)}" alt=""><span><small>${dv} ${sau.so}, ${sau.phut} phút</small><b>${sau.ten[0]}</b><em class="nut">Đọc ${dv} ${sau.so}</em></span></button>`:`<p class="sau">${D.tinh_trang==='xong'?'Hết truyện.':`${dv} ${k.so+1} chưa ra.`}</p><button class="nut ve-nha">Về trang chủ</button>`}<div class="phu">${truoc?`<button data-v="truoc">${dv} trước</button>`:''}<button data-v="muc">Mục lục</button><button data-v="dau">Đọc lại từ đầu</button></div>`);
 z.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('ke-tiep'))sangSau();else if(b.classList.contains('ve-nha')){xongHoi();veGoc()}else if(b.dataset.v==='truoc')moHoi(truoc.so);else if(b.dataset.v==='muc')moMucLuc();else if(b.dataset.v==='dau'){tamNghi=Date.now()+4000;vao({dau:1})}};return z}
const xongHoi=()=>{if(!H)return;const k=KH(D.id,H.so),c=M.doc[k]||{p:0,q:1};M.doc[k]={...c,q:1,xong:true,t:Date.now()};luu()};
function sangSau(tu){if(!H)return;const s=D.hoi.find(x=>x.so>H.so);if(!s)return;xongHoi();khoaLuu=true;moHoi(s.so,tu?{tu:1}:{})}
const veLoa=()=>{const b=$('.loa');if(!b)return;b.setAttribute('aria-pressed',M.tieng);b.setAttribute('aria-label',M.tieng?'Tắt tiếng':'Bật tiếng');b.innerHTML=hinh(M.tieng?'loa':'loaTat')};
function datTieng(v){M.tieng=v;luu();if(v){AM.mo();if(H&&!khoaLuu)MAT.dat($('.truyen'),false)}else AM.im();veLoa()}
function dongHoi(){const d=$('#doc');luot++;ghiVT(1);AM.im(.25);TU.dong();huySang();NGU.dat(0);MAN.tha();FX.tat();H=null;cacP=[];d.hidden=true;d.textContent='';delete M.dang;luu();document.body.classList.remove('an');document.title='Canh Ba';veSau(trangCu,cuonCu)}
let yTruoc=0,hVT=0;function giua(){const y=innerHeight*.42;let a=0,b=cacP.length-1;while(a<b){const c=(a+b+1)>>1;if(cacP[c].getBoundingClientRect().top<=y)a=c;else b=c-1}return a}
function tienDo(){const t=$('.truyen');if(!t)return 0;const r=t.getBoundingClientRect();return kep((innerHeight*.42-r.top)/r.height,0,1)}
// "đã đọc xong" là mãi mãi: lật lại hồi cũ chỉ ghi chỗ đang đọc lại (lai), không kéo nút Đọc tiếp về hồi cũ
function ghiVT(){if(!H||khoaLuu||Date.now()<tamNghi)return;const q=tienDo();if(q<=0)return;const k=KH(D.id,H.so),c=M.doc[k]||{},v={...cho1(),q:+q.toFixed(4),t:Date.now()};M.doc[k]=c.xong?{...c,lai:v}:{...v,xong:q>.985};luu()}
let napSau=0;function cuon(){if(!H)return;const r=$('.truyen').getBoundingClientRect(),h=innerHeight,q=kep((h*.42-r.top)/r.height,0,1),y=scrollY,g=giua(),B=document.body.classList;
 if(khoaLuu&&y>h*.6)vao();                                              // vuốt qua trang đầu cũng là bắt đầu đọc
 const d=$('.bar.d');if(d&&!d.keo){$('.pt',d).textContent=Math.round(q*100)+'%';const i=$('input',d);i.value=q*1000;i.style.setProperty('--q',q*100+'%');$('.con',d).textContent=q>=1?'Hết':'còn '+Math.max(1,Math.round(H.phut*(1-q)))+' phút'}
 if(B.contains('an')){yTruoc=Math.max(yTruoc,y);if(y<yTruoc-90&&!khoaLuu&&!TU.on){B.remove('an');yTruoc=y}}else{yTruoc=Math.min(yTruoc,y);if(y>yTruoc+14&&y>h*.9){B.add('an');yTruoc=y}}
 FX.dat(r.top<h*.5&&r.bottom>h*.4?cacP[g].dataset.fx:'');
 if(!M.tieng&&!IT)for(const v of $$('.vang:not(.da-hien)')){const b=v.getBoundingClientRect();if(b.top<h*.8&&b.bottom>0){v.classList.add('da-hien');$('em',v)&&($('em',v).style.animation='dap .5s cubic-bezier(.2,1.6,.4,1) both')}}
 if(q>.6&&napSau!==D.id+H.so){napSau=D.id+H.so;const s=D.hoi.find(x=>x.so>H.so);if(s){fetch(D.id+'/hoi-'+s.so+'.json?v='+s.v).catch(()=>{});new Image().src=TA(s.bia)}}
 mauThanh();clearTimeout(hVT);hVT=setTimeout(ghiVT,500)}
let cho=0;addEventListener('scroll',()=>{if(!cho){cho=1;requestAnimationFrame(()=>{cho=0;H?cuon():cuonNgoai()})}},{passive:true});addEventListener('resize',()=>{H&&cuon();FX.co()});for(const s of['visibilitychange','pagehide'])addEventListener(s,()=>{if(document.hidden||s==='pagehide')ghiVT()},true);
// xoay máy: giữ nguyên dòng đang đọc
let huongCu=innerWidth;addEventListener('resize',()=>{if(H&&!khoaLuu&&innerWidth!==huongCu&&M.doc[KH(D.id,H.so)]){const c=M.doc[KH(D.id,H.so)],v=c.xong?c.lai:c;v&&requestAnimationFrame(()=>toiCho(v))}huongCu=innerWidth});
// ——— thanh kéo trong hồi: thả tay ra vẫn còn đường về chỗ cũ ———
function keoDoc(d){const i=$('input',d),t=$('.truyen');let cu=null;requestAnimationFrame(()=>{if(!t.isConnected)return;const H0=t.offsetHeight,y0=t.offsetTop;$('.moc',d).innerHTML=cacP.filter(e=>/ngat|tranh/.test(e.className)).map(e=>`<i${e.classList.contains('tranh')?' class="a"':''} style="left:${((e.offsetTop-y0)/H0*100).toFixed(2)}%"></i>`).join('')});
 i.oninput=()=>{if(khoaLuu)vao();if(!cu){ghiVT();cu={...cho1(),y:scrollY};d.keo=true;TU.tat()}const q=i.value/1000,r=t.getBoundingClientRect();i.style.setProperty('--q',q*100+'%');$('.pt',d).textContent=Math.round(q*100)+'%';$('.con',d).textContent='còn '+Math.max(1,Math.round(H.phut*(1-q)))+' phút';tamNghi=Date.now()+12e3;scrollTo(0,r.top+scrollY+q*r.height-innerHeight*.42);document.body.classList.remove('an');yTruoc=scrollY};
 i.onchange=()=>{d.keo=false;const c=cu;cu=null;if(c&&Math.abs(scrollY-c.y)>innerHeight*1.5)bao('Đã chuyển chỗ','Về chỗ cũ',()=>{tamNghi=0;toiCho(c,true)})}}
// ——— chạm vào chữ ———
function chamChu(e){const g=e.target.closest('.tg[data-g^="g-"]'),a=e.target.closest('.ai'),r=e.target.closest('.co-dau');if(getSelection().toString())return;
 if(a){moThe(+a.dataset.nv);return}if(g&&M.tieng&&M.am.giong&&!khoaLuu){AM.mo();AM.cau===g?AM.ngung():AM.lai(g);return}
 if(r&&e.clientX<r.getBoundingClientRect().left+4){danhDau(cacP.indexOf(r));return}if(TU.on){TU.tat();document.body.classList.remove('an');yTruoc=scrollY;return}document.body.classList.toggle('an');yTruoc=scrollY}
// ——— dấu trang ———
const dauHoi=()=>H?M.dau.filter(x=>x.t===D.id&&x.h===H.so):[];
function veDau(){$$('.co-dau').forEach(e=>e.classList.remove('co-dau'));dauHoi().forEach(x=>{const k=timP(x.p,x.neo);cacP[k]&&cacP[k].classList.add('co-dau')})}
function danhDau(p,cau){if(!H)return;if(khoaLuu)vao();let k=p??giua();while(k>0&&!cacP[k].textContent.trim())k--;const neo=neoP(cacP[k]),co=M.dau.findIndex(x=>x.t===D.id&&x.h===H.so&&x.neo===neo&&!cau);if(co>=0){const x=M.dau.splice(co,1)[0];luu();veDau();bao('Đã bỏ dấu','Hoàn lại',()=>{M.dau.unshift(x);luu();veDau()})}
 else{const c=(cau||cacP[k].textContent).trim().replace(/\s+/g,' ');M.dau.unshift({t:D.id,h:H.so,p:k,neo,c:c.length>150&&!cau?c.slice(0,c.lastIndexOf(' ',150))+'…':c.slice(0,600),l:Date.now()});luu();veDau();bao(cau?'Đã lưu câu':'Đã đánh dấu')}}
// bôi chọn một câu thì hiện nút lưu câu
document.addEventListener('selectionchange',()=>{const s=getSelection(),t=H&&$('.truyen'),n=$('#luu-cau'),c=s.toString().trim();if(!t||!c||c.length<4||!t.contains(s.anchorNode)){n.hidden=true;return}n.hidden=false;n.onclick=()=>{const e=(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement)?.closest('.truyen>*'),k=cacP.indexOf(e);danhDau(k<0?undefined:k,c);s.removeAllRanges();n.hidden=true}});
// ——— mục lục khi đang đọc ———
function moMucLuc(the='hoi'){const d=$('#ml'),dv=DV(),tt=TT(D.id),so=+$('#doc').dataset.so;d.innerHTML=dauBang(D.ten)+`<div class="tab3" role="tablist"><button role="tab" data-k="hoi">${dv}</button><button role="tab" data-k="nv"${D.nv.length?'':' hidden'}>Nhân vật</button><button role="tab" data-k="dau">Dấu trang</button></div><div class="than"></div>`;const th=$('.than',d);
 const ve=k=>{$$('.tab3 button',d).forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));th.textContent='';let phan='';
  if(k==='hoi')D.hoi.forEach(h=>{if(h.phan&&h.phan!==phan)th.append(E('h3','',phan=h.phan));const c=DD(D.id,h.so),b=E('button','dong-hoi'+(h.so===so?' day':''),`<span class="n">${h.so}</span><span><b>${h.ten[0]}</b><small>${h.so===so?'Đang đọc':trangThai(c,h)}</small></span>${c.xong?hinh('xong'):''}`);b.onclick=()=>raLop(()=>{if(h.so!==so)moHoi(h.so,{tiep:1})});th.append(b)});
  else if(k==='nv'){const nhom=(t,ds)=>{if(!ds.length)return;th.append(E('h3','',t));const l=E('div','luoi-mat');ds.forEach(i=>{const n=D.nv[i],b=E('button','',`<img loading="lazy" src="${TA('mat-'+n.id)}" alt=""><span>${n.ten}</span>`);b.onclick=()=>raLop(()=>moThe(i));l.append(b)});th.append(l)};nhom(`Trong ${dv.toLowerCase()} này`,nvHoi);nhom('Người khác',D.nv.map((_,i)=>i).filter(i=>!nvHoi.includes(i)))}
  else veDsDau(th,M.dau.filter(x=>x.t===D.id),x=>raLop(()=>{if(x.h===so&&H){tamNghi=Date.now()+8000;const c=cho1();if(khoaLuu)vao();toiCho({p:x.p,neo:x.neo},true);bao('Đã tới dấu trang','Về chỗ cũ',()=>{tamNghi=0;toiCho(c,true)})}else moHoi(x.h,{p:x.p,neo:x.neo})}))};
 $$('.tab3 button',d).forEach(b=>b.onclick=()=>ve(b.dataset.k));moBang(d);ve(the);$('.day',d)?.scrollIntoView({block:'center'})}
const trangThai=(c,h)=>c.xong?'Đã đọc':c.q>.01?`Đang đọc ${Math.round(c.q*100)}%`:`${h.phut} phút`;
function veDsDau(o,ds,mo,tenTruyen){if(!ds.length){o.append(E('p','trong','Chưa có dấu trang. Trong lúc đọc, bấm Đánh dấu ở thanh dưới, hoặc bôi chọn một câu rồi bấm Lưu câu.'));return}
 ds.forEach(x=>{const t=TT(x.t);if(!t)return;const r=E('div','dong-dau'),b=E('button','',`<q></q><small>${tenTruyen?t.ten+', ':''}${TLOAI(t).muc} ${x.h}</small>`),z=E('button','tron',hinh('xoa'));$('q',b).textContent=x.c;b.onclick=()=>mo(x);z.setAttribute('aria-label','Xoá dấu trang');z.onclick=()=>{const i=M.dau.indexOf(x);M.dau.splice(i,1);luu();r.remove();veDau();bao('Đã xoá dấu trang','Hoàn lại',()=>{M.dau.splice(i,0,x);luu();o.textContent='';veDsDau(o,ds,mo,tenTruyen);veDau()})};r.append(b,z);o.append(r)})}
// ——— thẻ nhân vật: nhắc nhanh người này là ai, không rời chỗ đang đọc ———
function moThe(i){const n=D.nv[i],d=$('#the'),t=TT(D.id);TU.tat();d.innerHTML=`<div class="the-nv"><img src="${NHO(t,'nv-'+n.id)}" alt=""><div><h2 class="ten">${n.ten}</h2><p class="v">${n.vai}</p></div><button class="tron dong-bang" aria-label="Đóng">${hinh('dong')}</button></div>${n.cau?`<blockquote>${n.cau}</blockquote>`:''}<p class="mot-doan">${n.ho[0]?n.ho[0][1]:''}</p><div class="hn">${n.tieng?`<button class="nut nghe">${hinh('chay')}<span>${n.nut}</span></button>`:''}<button class="nut p xem">Xem hồ sơ</button></div>`;
 const p=$('.nghe',d);if(p)p.onclick=()=>phat(TM(n.tieng),on=>{$('span',p).textContent=on?'Dừng':n.nut});$('.xem',d).onclick=()=>{dung();raLop(()=>moNV(i))};moBang(d,$('.dong-bang',d));d.onclose=dung}
// ——— bảng hiển thị và âm thanh ———
function moAa(the='chu'){const a=$('#aa');a.innerHTML=dauBang('Hiển thị và tiếng')+'<div class="tab3 hai2" role="tablist"><button role="tab" data-k="chu">Chữ và màu</button><button role="tab" data-k="am">Âm thanh</button></div><div class="than"></div>';const th=$('.than',a);
 const giuCho=f=>{const c=H&&!khoaLuu?cho1():null;f();apDung();luu();if(c)toiCho(c)};
 const o=(ten,ds,lay,dat)=>{const r=E('div','o',`<b>${ten}</b><div class="ng" role="group" aria-label="${ten}"></div>`),ve=()=>$$('button',r).forEach((b,i)=>b.setAttribute('aria-pressed',ds[i][1]===lay()));ds.forEach(x=>{const b=E('button',x[2]?'mau':'',x[0]);if(x[2])b.style.cssText=x[2];b.onclick=()=>{giuCho(()=>dat(x[1]));ve()};$('.ng',r).append(b)});ve();th.append(r)};
 const k=(ten,min,max,b,lay,dat,doc)=>{const r=E('label','o keo2',`<b>${ten}</b><input type="range" min="${min}" max="${max}" step="${b}"><output></output>`),i=$('input',r),s=$('output',r),ve=()=>{s.textContent=doc(+i.value);i.style.setProperty('--q',(i.value-min)/(max-min)*100+'%')};i.value=lay();ve();i.oninput=()=>{dat(+i.value);ve()};i.onchange=luu;th.append(r)},pt=v=>v?v+'%':'Tắt';
 const ve=x=>{$$('.tab3 button',a).forEach(b=>b.setAttribute('aria-selected',b.dataset.k===x));th.textContent='';
  if(x==='chu'){const c=E('div','o','<b>Cỡ chữ</b><div class="ng"><button aria-label="Chữ nhỏ hơn">A−</button><output aria-live="polite"></output><button aria-label="Chữ to hơn">A+</button></div>'),[g,l]=$$('button',c),s=$('output',c),dc=v=>{giuCho(()=>{M.co=kep(M.co+v,15,30)});s.textContent=M.co};s.textContent=M.co;g.onclick=()=>dc(-1);l.onclick=()=>dc(1);th.append(c);
   o('Giãn dòng',[['Khít',1.55],['Vừa',1.72],['Thoáng',1.95]],()=>M.gian,v=>M.gian=v);o('Kiểu chữ',[['Có chân','serif'],['Không chân','sans']],()=>M.font,v=>M.font=v);
   o('Màu nền',[['Tự động','tu','background:linear-gradient(100deg,#f4ecde 50%,#12100f 50%);color:transparent'],['Giấy','giay','background:#f4ecde;color:#1f1a16'],['Sương','suong','background:#e8eeec;color:#18211f'],['Đêm','dem','background:#12100f;color:#cfc5b6'],['Đèn dầu','dau','background:#0e0906;color:#c79a6a']],()=>M.nen,v=>M.nen=v);
   k('Độ sáng',40,100,5,()=>M.sang,v=>{M.sang=v;apDung()},pt);o('Hiệu ứng cảnh',[['Bật',true],['Tắt',false]],()=>M.hieu,v=>{M.hieu=v;if(!v)FX.dat('')})}
  else{o('Tiếng',[['Bật',true],['Tắt',false]],()=>M.tieng,v=>{H?datTieng(v):M.tieng=v});for(const[t,n]of[['Tiếng nền','nen'],['Tiếng động','tieng'],['Giọng nhân vật','giong']])k(t,0,150,10,()=>Math.round(M.am[n]*100),v=>{M.am[n]=v/100;AM.chinh()},pt);
   o('Nghe khuya',[['Bật',true],['Tắt',false]],()=>M.khuya,v=>{M.khuya=v;AM.chinh()});th.append(E('p','ghi','Nghe khuya: tiếng động nhỏ lại, không rung máy.'));if(H)o('Hẹn giờ tắt',[['Không',0],['15 phút',15],['30 phút',30],['60 phút',60]],()=>NGU.phut,v=>NGU.dat(v))}};
 $$('.tab3 button',a).forEach(b=>b.onclick=()=>ve(b.dataset.k));moBang(a);ve(the)}
// ——— phím tắt trên máy tính ———
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;if($('dialog[open]')||$('#man-truyen'))return;if(e.key==='Escape'&&LOP.length){raLop();return}if(!H)return;const f={a:()=>moAa(),m:()=>datTieng(!M.tieng),l:()=>moMucLuc(),d:()=>danhDau(),c:()=>TU.on?TU.dong():TU.bat(),'+':()=>phim(1),'=':()=>phim(1),'-':()=>phim(-1)}[e.key.toLowerCase()],phim=v=>{const c=cho1();M.co=kep(M.co+v,15,30);apDung();luu();toiCho(c)};if(f){e.preventDefault();f()}});
// ——— hiệu ứng theo cảnh ———
const FX=(()=>{const c=$('#fx'),x=c.getContext('2d');let W,Hh,r,on=false,loai='',muc={},hat=[],raf=0,tr=0,bang=null;const ng=(a,b)=>a+Math.random()*(b-a),L=['lua','la','long','mua','suong','tuyet','sao','dom'],SO={lua:26,la:9,long:8,mua:74,tuyet:60,sao:34,dom:16};
 const co=()=>{r=Math.min(2,devicePixelRatio||1);W=innerWidth;Hh=innerHeight;c.width=W*r;c.height=Hh*r;bang=null};
 const veBang=()=>{const dem=laDem(),b=document.createElement('canvas');b.width=W*r;b.height=Hh*r;const g=b.getContext('2d');g.scale(r,r);g.lineCap='round';const nh=(a,b0,g0,l,n)=>{if(n<=0||l<2)return;const a2=a+Math.cos(g0)*l,b2=b0+Math.sin(g0)*l;g.lineWidth=n*.42;g.globalAlpha=(dem?.2:.15)+.085*n;g.beginPath();g.moveTo(a,b0);g.lineTo(a2,b2);g.stroke();for(const d of[-1.05,1.05]){for(const k of[.45,.8]){const m=l*ng(.34,.5);if(n>1)nh(a+Math.cos(g0)*l*k,b0+Math.sin(g0)*l*k,g0+d,m,n-1.4)}}nh(a2,b2,g0+ng(-.13,.13),l*.84,n-.55)};
  g.strokeStyle=dem?'#bfe3f2':'#4f8fae';const ch=Math.round((W+Hh)/20);for(let i=0;i<ch;i++){const k=ng(0,2*(W+Hh));let a,b0,d;if(k<W){a=k;b0=0;d=Math.PI/2}else if(k<W+Hh){a=W;b0=k-W;d=Math.PI}else if(k<2*W+Hh){a=k-W-Hh;b0=Hh;d=-Math.PI/2}else{a=0;b0=k-2*W-Hh;d=0}const goc=Math.min(Math.hypot(a,b0),Math.hypot(W-a,b0),Math.hypot(a,Hh-b0),Math.hypot(W-a,Hh-b0));nh(a,b0,d+ng(-.5,.5),ng(2.6,4.6)+Math.max(0,8-goc/16),4)}return b};
 const them=(k,n)=>{for(let i=0;i<n;i++)hat.push({k,x:ng(0,W),y:ng(-Hh*.3,Hh),z:ng(.5,1),a:ng(0,6.3),w:ng(-1,1),p:ng(0,6.3)})};
 const buoc=t=>{raf=0;if(!on||document.hidden)return;const kh=document.body.dataset.loai==='kiem-hiep';const dt=Math.min(.05,(t-tr)/1000||.016);tr=t;let con=false;x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,Hh);
  for(const k of L){const d=loai.split('+').includes(k)?1:0,dich=k==='long'&&loai==='mua'&&kh?.5:k==='mua'&&loai==='suong'?.35:d;muc[k]=(muc[k]||0)+(dich-(muc[k]||0))*Math.min(1,dt*(k==='suong'?.35:1.1));if(muc[k]>.012||dich)con=true;if(dich&&SO[k]&&!hat.some(h=>h.k===k))them(k,SO[k])}
  const dem=laDem();for(const h of hat){const m=muc[h.k];if(m<.02)continue;
   if(h.k==='mua'){h.y+=dt*(620+380*h.z);h.x-=dt*120*h.z;if(h.y>Hh+30){h.y=-40;h.x=ng(0,W*1.2)}x.globalAlpha=m*(dem?.20:.17)*h.z;x.strokeStyle=dem?'#b9cfdc':'#33505f';x.lineWidth=h.z;x.beginPath();x.moveTo(h.x,h.y);x.lineTo(h.x+5,h.y-26*h.z);x.stroke()}
   else if(h.k==='lua'){h.y-=dt*(34+46*h.z);h.p+=dt*2;h.x+=Math.sin(h.p)*dt*14;if(h.y<-10){h.y=Hh+10;h.x=ng(0,W)}x.globalAlpha=m*.55*h.z*(.6+.4*Math.sin(h.p*3));x.fillStyle=dem?'#ff9a55':'#c9531c';x.beginPath();x.arc(h.x,h.y,1.5*h.z,0,7);x.fill()}
   else if(h.k==='tuyet'){h.y+=dt*(26+44*h.z);h.p+=dt*1.1;h.x+=Math.sin(h.p)*dt*18-dt*9*h.z;if(h.y>Hh+8){h.y=-8;h.x=ng(0,W*1.1)}x.globalAlpha=m*(dem?.62:.5)*h.z;x.fillStyle=dem?'#e6f0f6':'#8fb0c2';x.beginPath();x.arc(h.x,h.y,(dem?2.3:2.1)*h.z*h.z+.5,0,7);x.fill()}
   else if(h.k==='sao'){h.p+=dt*(.7+h.z);h.y-=dt*7*h.z;if(h.y<-10){h.y=Hh+10;h.x=ng(0,W)}const s=Math.max(0,Math.sin(h.p)),d=4.6*h.z*s;if(d<.2)continue;x.globalAlpha=m*s*(dem?.85:.6);x.strokeStyle=dem?'#ffe7a8':'#a9772a';x.lineWidth=.9;x.beginPath();x.moveTo(h.x-d,h.y);x.lineTo(h.x+d,h.y);x.moveTo(h.x,h.y-d);x.lineTo(h.x,h.y+d);x.stroke()}
   else if(h.k==='dom'){h.p+=dt*.8;h.a+=dt*h.w;h.x+=Math.cos(h.a)*dt*16;h.y+=Math.sin(h.a*1.3)*dt*13;if(h.x<-20)h.x=W+20;if(h.x>W+20)h.x=-20;const s=Math.pow(Math.max(0,Math.sin(h.p*1.7)),2);if(s<.02)continue;x.globalAlpha=m*s*.24;x.fillStyle=dem?'#d8f08a':'#7c9a25';x.beginPath();x.arc(h.x,h.y,8*h.z,0,7);x.fill();x.globalAlpha=m*s*.9;x.beginPath();x.arc(h.x,h.y,1.7*h.z,0,7);x.fill()}
   else{const la=h.k==='la';h.p+=dt*(la?1.3:1);h.a+=dt*h.w*(la?1.5:.9);h.y+=dt*(la?34:46)*(.5+h.z*.6);h.x+=Math.sin(h.p)*dt*(la?34:44);if(h.y>Hh+40){h.y=-40;h.x=ng(0,W)}const s=(la?8:23)*h.z;x.save();x.translate(h.x,h.y);x.rotate(h.a);x.scale(1,Math.max(.25,Math.abs(Math.cos(h.p*.8))));x.globalAlpha=m*(la?.45:dem?.6:.3);
     if(la){x.fillStyle='#c2622a';x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.75,s,0);x.quadraticCurveTo(0,s*.75,-s,0);x.fill()}
     else{x.fillStyle=dem?'#4a4450':'#1a1518';x.beginPath();x.moveTo(-s,1);x.bezierCurveTo(-s*.4,-s*.36,s*.6,-s*.32,s,-s*.05);x.bezierCurveTo(s*.55,s*.2,-s*.3,s*.26,-s,1);x.fill();x.strokeStyle=dem?'#857c8c':'#5a5158';x.lineWidth=.7;x.beginPath();x.moveTo(-s*1.25,2);x.quadraticCurveTo(0,-s*.1,s*.95,-s*.04);x.stroke()}x.restore()}}
  if(muc.suong>.02){if(!bang||bang.dem!==dem){bang=veBang();bang.dem=dem}x.globalAlpha=Math.min(1,muc.suong);x.setTransform(1,0,0,1,0,0);x.drawImage(bang,0,0)}
  x.globalAlpha=1;if(con)raf=requestAnimationFrame(buoc);else x.clearRect(0,0,W*2,Hh*2)};
 const day=()=>{if(!raf&&on){tr=performance.now();raf=requestAnimationFrame(buoc)}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&loai)day()});
 return{co(){if(on)co()},bat(){on=true;c.hidden=false;co();muc={};hat=[];loai=''},tat(){on=false;c.hidden=true;loai='';$('#do').style.opacity=0},dat(k){if(!M.hieu||IT)k='';k=k||'';if(k===loai)return;loai=k;$('#do').style.opacity=k==='trang'||k==='long'?1:k==='mua'?.7:k==='suong'?.18:0;day()}}})();
// ——— giữ màn hình sáng lúc đọc, tự thả sau 6 phút không chạm ———
const MAN=(()=>{let k=null,h=0,on=false;const xin=()=>{if(on&&!k&&!document.hidden&&navigator.wakeLock)navigator.wakeLock.request('screen').then(x=>{k=x;x.addEventListener('release',()=>{k=null});if(!on)x.release()}).catch(()=>{})},tha=()=>{k&&k.release().catch(()=>{});k=null},cham=()=>{if(!on)return;xin();clearTimeout(h);h=setTimeout(tha,36e4)};
 for(const e of['scroll','touchstart','pointerdown'])addEventListener(e,cham,{passive:true});document.addEventListener('visibilitychange',cham);return{giu(){on=true;cham()},tha(){on=false;clearTimeout(h);tha()}}})();
