/* ---------- module: Library (shows, season folders, episodes) ---------- */
const DB={connection:null,opening:null,open(){if(this.connection)return Promise.resolve(this.connection);if(this.opening)return this.opening;
 this.opening=new Promise((res,rej)=>{const r=indexedDB.open(DB_NAME,2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('k'))d.createObjectStore('k');if(!d.objectStoreNames.contains('media'))d.createObjectStore('media')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}).then(d=>{d.onversionchange=()=>{d.close();this.connection=null};this.connection=d;this.opening=null;return d},e=>{this.opening=null;throw e});return this.opening},
 async get(k){const d=await this.open();return new Promise(r=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})},
 async set(k,v){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error)})}};
let persistStorage;
const MediaVault={async put(k,file){try{persistStorage??=navigator.storage?.persist?.().catch(()=>false);await persistStorage}catch(e){}
 const d=await DB.open();return new Promise((res,rej)=>{const t=d.transaction('media','readwrite');t.objectStore('media').put({blob:file,name:file.name||'media',type:file.type||'',lastModified:file.lastModified||0},k);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('Browser storage is full.'))})},
 async get(k){if(!k)return null;const d=await DB.open();return new Promise((res,rej)=>{const q=d.transaction('media').objectStore('media').get(k);q.onsuccess=()=>{const r=q.result;res(r?new File([r.blob],r.name,{type:r.type,lastModified:r.lastModified}):null)};q.onerror=()=>rej(q.error)})},
 async delete(k){if(!k)return;const d=await DB.open();return new Promise((res,rej)=>{const t=d.transaction('media','readwrite');t.objectStore('media').delete(k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}};
function mediaStatus(message){const el=$('#mediaState');if(el)el.textContent=message}
function forgetEpisodeMedia(eps){for(const ep of eps||[])if(ep.mediaKey)MediaVault.delete(ep.mediaKey).catch(()=>{})}
const Lib={d:{shows:[]},async load(){try{const v=await DB.get('lib');if(v&&v.shows)this.d=v}catch(e){}},
 save(){clearTimeout(this.t);this.t=setTimeout(()=>DB.set('lib',this.d).catch(()=>{}),600)},
 show(id){return this.d.shows.find(s=>s.id===id)},
 find(sid,seid,eid){const s=this.show(sid),se=s&&s.seasons.find(x=>x.id===seid),ep=se&&se.eps.find(x=>x.id===eid);return{s,se,ep}},
 next(c){const s=c&&this.show(c.sid);if(!s)return null;let hit=false;for(const se of s.seasons)for(const ep of se.eps){if(hit)return{sid:s.id,seid:se.id,ep};if(se.id===c.seid&&ep.id===c.eid)hit=true}return null}};
const VEXT=/\.(mkv|mp4|m4v|webm|mov|avi)$/i,SEXT=/\.(srt|vtt|ass|ssa)$/i,uid=()=>Math.random().toString(36).slice(2,9),nat=(a,b)=>a.localeCompare(b,undefined,{numeric:true});
const fm=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
const sbase=n=>n.replace(/\.[^.]+$/,'').replace(/[\s._-]*(ja|jp|jpn|japanese|en|eng|english)$/i,'').toLowerCase();
function epKey(n){const b=n.replace(/\.[^.]+$/,'');let m=b.match(/s\d{1,2}[ ._-]*e(\d{1,3})/i)||b.match(/(?:^|[\s._\-\[(])(?:ep?|episode|#)[ ._-]?(\d{1,3})(?![\dp])/i);if(m)return'e'+(+m[1]);
 const all=[...b.matchAll(/(?:^|[\s._\-\[(])(\d{1,3})(?=$|[\s._\-\])v])/g)].map(x=>+x[1]).filter(x=>x<400);return all.length?'e'+all[all.length-1]:null}
const niceTitle=n=>n.replace(/\.[^.]+$/,'').replace(/\[[^\]]*\]|\([^)]*\)/g,'').replace(/[._]/g,' ').replace(/\b(2160p|1080p|720p|480p|x26[45]|h26[45]|hevc|bluray|web-?dl|webrip|aac|flac|10bit)\b/gi,'').replace(/\s+/g,' ').trim()||n;
async function readSub(h){const f=await h.getFile(),t=await f.text(),txt=parse(t,f.name).map(c=>c.t).join('');return{t,n:f.name,ja:(txt.match(/[\u3040-\u30ff\u4e00-\u9fff]/g)||[]).length/Math.max(1,txt.length)>.25}}
async function makeEps(hs){const vs=hs.filter(h=>VEXT.test(h.name)).sort((a,b)=>nat(a.name,b.name)),used=new Set(),eps=[];
 const subs=await Promise.all(hs.filter(h=>SEXT.test(h.name)).map(async h=>({k:sbase(h.name),e:epKey(h.name),...await readSub(h)})));let storageFailures=0;
 for(const h of vs){const k=sbase(h.name),e=epKey(h.name);let m=subs.filter(x=>!used.has(x)&&x.k===k);if(!m.length&&e)m=subs.filter(x=>!used.has(x)&&x.e===e);if(!m.length&&vs.length===1)m=subs.filter(x=>!used.has(x));
  m.forEach(x=>used.add(x));const ja=m.find(x=>x.ja),en=m.find(x=>!x.ja),mediaKey='library:'+uid();let savedKey=null;
  try{mediaStatus('Saving '+h.name+' to this browser…');await MediaVault.put(mediaKey,await h.getFile());savedKey=mediaKey}catch(e){storageFailures++;mediaStatus('Could not copy '+h.name+' into browser storage; the original file handle is still available.')}
  eps.push({id:uid(),title:niceTitle(h.name),vid:h,mediaKey:savedKey,vname:h.name,ja:ja?ja.t:'',jan:ja?ja.n:'',en:en?en.t:'',enn:en?en.n:'',pos:0,done:false})}mediaStatus(storageFailures?storageFailures+' video file(s) could not be copied into browser storage; original file handles remain available.':'Episode videos and subtitles are stored in this browser.');return eps}
async function collect(dh,d=2){const o=[];for await(const[n,h]of dh.entries()){if(h.kind==='file'){if(VEXT.test(n)||SEXT.test(n))o.push(h)}else if(d>0)o.push(...await collect(h,d-1))}return o}
const pick=all=>{const acc={'text/plain':['.srt','.vtt','.ass','.ssa']};if(all)Object.assign(acc,{'video/x-matroska':['.mkv'],'video/mp4':['.mp4','.m4v'],'video/webm':['.webm'],'video/quicktime':['.mov'],'video/x-msvideo':['.avi']});return showOpenFilePicker({multiple:true,types:[{description:all?'Videos and subtitles':'Subtitles',accept:acc}]})};
const Library={id:'library',name:'Library',sel:null,
 mount(el){this.el=el;el.onclick=async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,D=Lib.d,s=Lib.show(this.sel),se=s&&s.seasons.find(x=>x.id===b.dataset.se),ep=se&&se.eps.find(x=>x.id===b.dataset.e);
   try{
    if(a==='ns'){const n=prompt('Show name');if(n&&n.trim()){const x={id:uid(),name:n.trim(),seasons:[{id:uid(),name:'Season 1',eps:[]}]};D.shows.push(x);this.sel=x.id}}
    else if(a==='nd')await this.importDir();
    else if(a==='sel')this.sel=b.dataset.id;
    else if(a==='cont'){const n=s.seasons.flatMap(q=>q.eps.map(w=>[q,w])).find(([,w])=>!w.done);if(n)return this.play(s.id,n[0].id,n[1].id)}
    else if(a==='rs'){const n=prompt('Rename show',s.name);if(n&&n.trim())s.name=n.trim()}
    else if(a==='as'){const n=prompt('Season folder name','Season '+(s.seasons.length+1));if(n&&n.trim())s.seasons.push({id:uid(),name:n.trim(),eps:[]})}
    else if(a==='ds'){if(confirm('Remove "'+s.name+'" from the library? Your original files are not deleted.')){s.seasons.forEach(q=>forgetEpisodeMedia(q.eps));D.shows=D.shows.filter(x=>x!==s);this.sel=D.shows[0]&&D.shows[0].id}}
    else if(a==='ae')se.eps.push(...await makeEps(await pick(true)));
    else if(a==='rse'){const n=prompt('Rename season',se.name);if(n&&n.trim())se.name=n.trim()}
    else if(a==='dse'){if(confirm('Remove "'+se.name+'" and its episodes from the library? Your original files are not deleted.')){forgetEpisodeMedia(se.eps);s.seasons=s.seasons.filter(x=>x!==se)}}
    else if(a==='play')return this.play(s.id,se.id,ep.id);
    else if(a==='sub'){for(const h of await pick(false)){const r=await readSub(h);if(r.ja){ep.ja=r.t;ep.jan=r.n}else{ep.en=r.t;ep.enn=r.n}}ep.em=null;ep.al=null;if(Watch.ep&&Watch.ep.eid===ep.id)Watch.applySubs(ep)}
    else if(a==='wt'){ep.done=!ep.done;if(ep.done)ep.pos=0}
    else if(a==='re'){const n=prompt('Episode title',ep.title);if(n&&n.trim())ep.title=n.trim()}
    else if(a==='de'){if(confirm('Remove this episode from the library? The original file is not deleted.')){forgetEpisodeMedia([ep]);se.eps=se.eps.filter(x=>x!==ep)}}
   }catch(err){if(err.name!=='AbortError')alert(err.message)}
   Lib.save();this.draw()};
  Lib.load().then(()=>{this.sel=Lib.d.shows[0]&&Lib.d.shows[0].id;this.draw()});this.draw()},
 show(){this.draw()},refresh(){},
 async importDir(){const root=await showDirectoryPicker(),show={id:uid(),name:root.name,seasons:[]},rf=[],dirs=[];
  for await(const[n,h]of root.entries()){if(h.kind==='file'){if(VEXT.test(n)||SEXT.test(n))rf.push(h)}else dirs.push(h)}
  for(const d of dirs.sort((a,b)=>nat(a.name,b.name))){const fs=await collect(d);if(fs.some(f=>VEXT.test(f.name)))show.seasons.push({id:uid(),name:d.name,eps:await makeEps(fs)});else rf.push(...fs)}
  if(rf.some(f=>VEXT.test(f.name)))show.seasons.unshift({id:uid(),name:'Season 1',eps:await makeEps(rf)});
  if(!show.seasons.length)return alert('No video files were found in that folder.');Lib.d.shows.push(show);this.sel=show.id},
 async play(sid,seid,eid){const{ep}=Lib.find(sid,seid,eid);if(!ep)return;
  try{let file=await MediaVault.get(ep.mediaKey);if(!file){const h=ep.vid;if(await h.queryPermission({mode:'read'})!=='granted'&&await h.requestPermission({mode:'read'})!=='granted')return alert('Permission to read the video was not granted.');file=await h.getFile()}
   Watch.loadEpisode({sid,seid,eid},file);document.querySelector('#tabs [data-t=watch]').click()}
  catch(e){alert('Could not open "'+ep.vname+'". It may have been moved or renamed. Remove the episode and add it again.')}},
 draw(){const el=this.el;if(!el)return;const D=Lib.d,cnt=s=>{const a=s.seasons.flatMap(x=>x.eps);return a.filter(e=>e.done).length+'/'+a.length};
  let h=`<div class="tools"><button class="pri" data-act="ns">New show</button><button data-act="nd">Import show folder</button>${window.showOpenFilePicker?'':'<span>Saving files needs Chrome or Edge.</span>'}</div>`;
  if(!D.shows.length)h+='<p class="empty">Your library is empty. Create a show, then add episodes to a season by choosing the video files and their subtitle files together. Or import a folder: subfolders become seasons and subtitles are matched to videos by name or episode number.</p>';
  else{h+=`<div class="row" style="justify-content:flex-start;margin:0 0 14px">${D.shows.map(s=>`<button class="pill ${s.id===this.sel?'on':''}" data-act="sel" data-id="${s.id}">${esc(s.name)} <small>${cnt(s)}</small></button>`).join('')}</div>`;
   const s=Lib.show(this.sel);if(s){const nx=s.seasons.flatMap(x=>x.eps).find(e=>!e.done);
    h+=`<div class="tools"><b style="font-size:18px;color:var(--ink)">${esc(s.name)}</b>${nx?`<button class="pri" data-act="cont">Continue: ${esc(nx.title)}</button>`:''}<button data-act="rs">Rename</button><button data-act="as">New season folder</button><button data-act="ds">Remove show</button></div>`;
    h+=s.seasons.map(se=>`<div class="seas"><div class="sh"><b style="flex:1">${esc(se.name)}</b><button class="mini" data-act="ae" data-se="${se.id}">Add episodes</button><button class="mini" data-act="rse" data-se="${se.id}">Rename</button><button class="mini" data-act="dse" data-se="${se.id}">Remove</button></div>
     ${se.eps.length?se.eps.map((e,i)=>`<div class="ep"><span class="sub">${i+1}</span><span class="t">${esc(e.title)}</span><span class="sub">${e.done?'Watched':e.pos>5?'Resume '+fm(e.pos):''}</span><span class="langs">${e.en?'<span lang="en">EN</span>':''}${e.ja?'<span lang="ja">日本語</span>':''}${e.en||e.ja?'':'<span class="sub">no subs</span>'}</span><button class="mini pri" data-act="play" data-se="${se.id}" data-e="${e.id}">Play</button><button class="mini" data-act="sub" data-se="${se.id}" data-e="${e.id}">Subtitles</button><button class="mini" data-act="wt" data-se="${se.id}" data-e="${e.id}">${e.done?'Unwatch':'Watched'}</button><button class="mini" data-act="re" data-se="${se.id}" data-e="${e.id}">Rename</button><button class="mini" data-act="de" data-se="${se.id}" data-e="${e.id}">Remove</button></div>`).join(''):'<p class="empty" style="padding:16px">No episodes yet. Press Add episodes and choose each video with its subtitle files (Japanese and English) in one go.</p>'}</div>`).join('')}}
  el.innerHTML=h}};
