// Pide la contrasena y descifra el archivo en el navegador
async function abrir(archivo){
const r=await fetch(archivo+'?'+Date.now());
if(!r.ok)throw Error('No encuentro '+archivo);
const d=Uint8Array.from(atob((await r.text()).trim()),c=>c.charCodeAt(0));
async function probar(clave){
const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(clave),'PBKDF2',false,['deriveKey']);
const llave=await crypto.subtle.deriveKey({name:'PBKDF2',salt:d.slice(0,16),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
return crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(16,28)},llave,d.slice(28))}
const guardada=sessionStorage.getItem('clave');
if(guardada){try{return await probar(guardada)}catch(e){sessionStorage.removeItem('clave')}}
const capa=document.createElement('div');
capa.style.cssText='position:fixed;inset:0;background:var(--bg);display:grid;place-items:center;z-index:9';
capa.innerHTML='<form class="box" style="width:min(320px,85vw)"><h2>Acceso privado</h2><input type="password" aria-label="Contrase\u00f1a" placeholder="Contrase\u00f1a" required style="width:100%;box-sizing:border-box;padding:10px;font:inherit;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px"><button style="width:100%;margin-top:10px;padding:10px;font:inherit;background:var(--acc);border:0;border-radius:8px">Entrar</button><p role="alert"></p></form>';
document.body.append(capa);
return new Promise(ok=>{capa.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=capa.querySelector('input').value;
try{const x=await probar(v);sessionStorage.setItem('clave',v);capa.remove();ok(x)}catch(err){capa.querySelector('p').textContent='Contrase\u00f1a incorrecta'}}})}
