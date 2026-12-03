// The public asset is encrypted; the supplied password derives the decryption key.
const gate=document.querySelector('[data-resume-gate]');
const opener=document.querySelector('[data-resume-open]');
if(gate&&opener){
 const form=gate.querySelector('[data-resume-form]');
 const input=form.elements.password;
 const error=gate.querySelector('[role="alert"]');
 const submit=gate.querySelector('[data-resume-unlock]');
 const unlocked=gate.querySelector('[data-resume-unlocked]');
 const view=gate.querySelector('[data-resume-view]');
 const download=gate.querySelector('[data-resume-download]');
 let objectURL=null,attempt=0;
 function reset(){
  attempt++;form.reset();form.hidden=false;unlocked.hidden=true;
  error.textContent='';input.removeAttribute('aria-invalid');
  submit.disabled=false;submit.textContent='解锁简历';
  view.removeAttribute('href');download.removeAttribute('href');
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
 }
 opener.addEventListener('click',()=>{reset();gate.showModal();input.focus({preventScroll:true});});
 gate.querySelector('[data-resume-close]').addEventListener('click',()=>gate.close());
 gate.addEventListener('click',event=>{if(event.target===gate){const b=gate.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)gate.close();}});
 gate.addEventListener('close',()=>{reset();opener.focus({preventScroll:true});});
 input.addEventListener('input',()=>{error.textContent='';input.removeAttribute('aria-invalid');});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(submit.disabled)return;
  const password=input.value;const current=++attempt;
  error.textContent='';input.removeAttribute('aria-invalid');
  submit.disabled=true;submit.textContent='正在解锁…';
  let stage='network';
  try{
   if(!window.crypto?.subtle)throw new Error('unsupported');
   const response=await fetch(new URL('assets/resume-protected.bin?v=31',import.meta.url),{cache:'no-store'});
   if(!response.ok)throw new Error('network');
   const payload=new Uint8Array(await response.arrayBuffer());
   if(new TextDecoder().decode(payload.slice(0,8))!=='XUNPDF01')throw new Error('format');
   stage='password';
   const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
   const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:payload.slice(8,24),iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
   const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.slice(24,36),additionalData:payload.slice(0,8)},key,payload.slice(36));
   if(current!==attempt||!gate.open)return;
   objectURL=URL.createObjectURL(new Blob([plaintext],{type:'application/pdf'}));
   input.value='';view.href=objectURL;download.href=objectURL;
   form.hidden=true;unlocked.hidden=false;view.focus({preventScroll:true});
  }catch(cause){
   if(current!==attempt||!gate.open)return;
   error.textContent=stage==='password'?'密码不正确，请重新输入。':'简历暂时无法加载，请检查网络后重试。';
   if(stage==='password'){input.setAttribute('aria-invalid','true');input.focus({preventScroll:true});input.select();}
  }finally{if(current===attempt){submit.disabled=false;submit.textContent='解锁简历';}}
 });
}
