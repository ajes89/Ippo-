/* ---------- shell: registry, tabs, module toggles ---------- */
[Watch,Library,Align,Words,Bank,Cards,Kanji,Speak].forEach(m=>Core.reg(m));
const active=()=>Core.mods.filter(m=>m.core||!S.off.includes(m.id));
function shell(keep){const mods=active(),cur=keep&&mods.find(m=>m.id===keep)?keep:'watch';
 $('#main').innerHTML=mods.map(m=>`<section id="sec-${m.id}" ${m.id===cur?'':'hidden'}></section>`).join('');
 mods.forEach(m=>m.mount($('#sec-'+m.id)));
 $('#tabs').innerHTML=mods.map(m=>`<button class="pill ${m.id===cur?'on':''}" data-t="${m.id}">${m.name}</button>`).join('')+'<span class="sp"></span><button id="mg">Modules</button><button id="ex">Export</button><label class="btn">Import<input type="file" id="im" accept=".json" hidden></label><button id="termsLink" type="button">Terms</button>';
 Core.emit()}
$('#tabs').addEventListener('click',e=>{const t=e.target.dataset.t;if(t){document.querySelectorAll('#tabs [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!=='sec-'+t);Core.mods.find(m=>m.id===t).show?.()}
 if(e.target.id==='mg')openSet();if(e.target.id==='ex'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=APP_SLUG+'-progress.json';a.click()}});
$('#tabs').addEventListener('change',async e=>{if(e.target.id!=='im')return;try{const d=JSON.parse(await e.target.files[0].text());Object.assign(S.w,d.w||{});Object.assign(S.k,d.k||{});if(d.ls)S.ls=d.ls;if(d.und)Object.assign(S.und,d.und);if(d.sp)S.sp=d.sp;Core.emit()}catch(x){alert('That is not a '+APP_NAME+' progress file.')}});
function openSet(){const s=$('#set');s.innerHTML='<h3 style="margin-top:0">Modules</h3><p class="sub">Turn off what you do not use. Watch is always on.</p>'+Core.mods.filter(m=>!m.core).map(m=>`<label class="chk"><input type="checkbox" data-id="${m.id}" ${S.off.includes(m.id)?'':'checked'}> ${m.name}</label>`).join('')+'<div class="row"><button class="pri" id="sx">Done</button></div>';s.showModal();
 s.onclick=e=>{if(e.target.id==='sx'){S.off=[...s.querySelectorAll('input')].filter(i=>!i.checked).map(i=>i.dataset.id);save();s.close();shell(document.querySelector('#tabs .pill.on')?.dataset.t)}}}
document.title=APP_NAME;
(()=>{const w=APP_NAME.trim().split(/\s+/),l=w.pop();$('#logo').innerHTML=(w.length?esc(w.join(' '))+' ':'')+'<span>'+esc(l)+'</span>'})();
shell();
Terms.init();
