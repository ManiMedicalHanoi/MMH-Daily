// tạm
const MO=(()=>{const m=document.getElementById('mo-man');let ok;const het=new Promise(o=>ok=o);const xong=()=>{m.remove();ok()};return{het,bo:xong,loi(){},xemLai(){},cho(nap,san){nap.then(()=>{san();xong()}).catch(e=>{console.error(e)})}}})();
