/* ---------- module: Watch (video, blind mode, loop, listening score) ---------- */
const Watch={id:'watch',name:'Watch',core:true,cur:-1,last:-1,peek:-1,ep:null,revealed:false,rated:new Set(),blind:false,loop:false,stopAt:null,
 html:`<div class="tools"><label class="btn">Video<input type="file" id="vf" accept="video/*" hidden></label><label class="btn">Japanese subs<input type="file" id="sf" accept=".srt,.vtt,.ass,.ssa" hidden></label><label class="btn">English subs<input type="file" id="ef" accept=".srt,.vtt,.ass,.ssa" hidden></label>
 <button class="sw" id="bl" title="Hide captions to practice listening">Blind mode</button><button class="sw" id="lp" title="Repeat the current line (L)">Loop line</button><button id="rp">Replay (R)</button><button id="rv">Reveal (H)</button>
 <label>Delay <input type="number" id="off" step="0.1" value="0" style="width:72px;padding:4px 10px"> s</label></div>
 <div class="tools"><button id="ia">Mark intro start</button><button id="ib">Mark intro end</button><button class="sw" id="as">Auto-skip intro</button><button id="ic">Clear intro</button><label>Base <select id="bs"><option value="ja">Japanese</option><option value="en">English</option></select></label><label class="btn">Chapters file<input type="file" id="cf" accept=".txt,.xml,.ffmeta,.chapters" hidden></label><button id="fs">Fullscreen (F)</button><span id="iv"></span><span id="et" style="color:var(--ac)"></span></div>
 <div class="tools"><span id="mediaState" class="sub" role="status" aria-live="polite">Watch files are saved in this browser.</span><button id="clearWatchFiles" type="button">Forget saved Watch files</button></div>
 <div class="stage" id="stage"><div class="frame" id="frame"><div class="vbox"><video id="v" controls controlsList="nofullscreen"></video><button id="sk" hidden>Skip intro (S)</button><button id="nx" hidden>Next episode (N)</button><div id="cap" class="cap"></div></div><div id="rate" class="rate"></div></div><ol id="tr"></ol></div>`,
 mount(el){el.innerHTML=this.html;const v=$('#v');
  $('#vf').onchange=e=>{const f=e.target.files[0];if(f){if(this.url)URL.revokeObjectURL(this.url);this.url=URL.createObjectURL(f);v.src=this.url;this.ep=null;$('#et').textContent='';$('#nx').hidden=true;this.saveUpload('watch.video',f)}e.target.value=''};
  $('#sf').onchange=async e=>{const f=e.target.files[0];if(f){this.setJa(await f.text(),f.name);this.saveUpload('watch.ja',f)}e.target.value=''};
  $('#ef').onchange=async e=>{const f=e.target.files[0];if(!f)return;Core.enCues=parse(await f.text(),f.name);Core.em=null;this.afterLoad();this.saveUpload('watch.en',f);e.target.value=''};
  $('#tr').onclick=e=>{const li=e.target.closest('li');if(li)this.play(+li.dataset.i,false)};
  $('#off').onchange=e=>{Core.off=+e.target.value||0;this.sync(true)};
  v.ontimeupdate=v.onseeked=()=>this.sync();
  v.onerror=()=>{$('#cap').innerHTML='<span class="hint">This browser cannot play that video (Firefox cannot play MKV at all). Try Chrome or Edge, or convert it:<br><code>ffmpeg -i show.mkv -c:v copy -c:a aac show.mp4</code></span>'};
  $('#bl').onclick=()=>this.setBlind(!this.blind);$('#lp').onclick=()=>this.setLoop(!this.loop);$('#rp').onclick=()=>this.replay();$('#rv').onclick=()=>this.reveal();
  $('#rate').onclick=e=>{const r=e.target.dataset.r;if(r)this.rate(r)};
  $('#ia').onclick=()=>{S.intro=Object.assign(S.intro||{a:0,b:0},{a:v.currentTime});if(S.intro.b<=S.intro.a)S.intro.b=S.intro.a+90;save();this.introUI()};
  $('#ib').onclick=()=>{S.intro=S.intro||{a:0,b:0};S.intro.b=v.currentTime;save();this.introUI()};
  $('#as').onclick=()=>{S.as=!S.as;save();this.introUI()};$('#ic').onclick=()=>{delete S.intro;save();this.introUI()};
  $('#cf').onchange=async e=>{const f=e.target.files[0];if(!f)return;const c=parseChapters(await f.text()).find(c=>/^\s*(op\d*\b|opening|intro|オープニング|主題歌|title sequence)/i.test(c.t)&&c.e>c.s);Core.chap=c?{a:c.s,b:c.e}:null;this.introUI();if(!c)$('#iv').textContent='No Opening or Intro chapter found in that file.';this.saveUpload('watch.chapters',f);e.target.value=''};
  $('#clearWatchFiles').onclick=()=>this.clearSavedUploads();
  $('#bs').value=S.base||'ja';$('#bs').onchange=e=>this.setBase(e.target.value);$('#nx').onclick=()=>this.next();v.onplay=()=>{$('#nx').hidden=true};
  v.onended=()=>{if(!this.ep)return;const{ep}=Lib.find(this.ep.sid,this.ep.seid,this.ep.eid);if(ep){ep.done=true;ep.pos=0;Lib.save()}const n=Lib.next(this.ep);if(n){$('#nx').textContent='Next: '+n.ep.title+' (N)';$('#nx').hidden=false}};
  $('#sk').onclick=()=>this.skip();$('#fs').onclick=()=>this.fs();this.introUI();this.draw();this.restoreUploads()},
 async saveUpload(key,file){try{await MediaVault.put(key,file);mediaStatus(file.name+' saved in this browser.')}catch(e){mediaStatus(file.name+' is available this session, but browser storage could not save it.')}} ,
 async restoreUploads(){try{const[video,ja,en,chapters]=await Promise.all(['watch.video','watch.ja','watch.en','watch.chapters'].map(k=>MediaVault.get(k)));
  if(video){this.url=URL.createObjectURL(video);$('#v').src=this.url}if(ja)Core.jaRaw=parse(await ja.text(),ja.name);if(en)Core.enCues=parse(await en.text(),en.name);
  if(chapters){const c=parseChapters(await chapters.text()).find(c=>/^\s*(op\d*\b|opening|intro|オープニング|主題歌|title sequence)/i.test(c.t)&&c.e>c.s);Core.chap=c?{a:c.s,b:c.e}:null}
  if(ja||en){Core.em=null;this.afterLoad()}else if(chapters)this.introUI();const count=[video,ja,en,chapters].filter(Boolean).length;
  mediaStatus(count?'Restored '+count+' saved upload'+(count===1?'':'s')+' from this browser.':'Watch uploads are saved in this browser only.')
 }catch(e){mediaStatus('Could not restore saved Watch uploads. You can select the files again.') }},
 async clearSavedUploads(){if(!confirm('Forget saved Watch uploads from this browser? This does not remove files from your device.'))return;
  await Promise.all(['watch.video','watch.ja','watch.en','watch.chapters'].map(k=>MediaVault.delete(k)));
  if(this.url)URL.revokeObjectURL(this.url);this.url=null;this.ep=null;const v=$('#v');v.pause();v.removeAttribute('src');v.load();Core.jaRaw=[];Core.enCues=[];Core.chap=null;Core.em=null;this.afterLoad();mediaStatus('Saved Watch uploads removed from this browser.')},
 afterLoad(){this.cur=this.last=-1;this.stopAt=null;rebuild();this.introUI();Core.emit();this.sync(true)},
 setJa(text,name){Core.jaRaw=parse(text,name);Core.em=null;this.afterLoad()},
 applySubs(ep){Core.enCues=ep.en?parse(ep.en,ep.enn||'e.srt'):[];Core.jaRaw=ep.ja?parse(ep.ja,ep.jan||'j.srt'):[];Core.em=ep.em&&ep.em.length===Core.enCues.length?ep.em:null;Core.al=ep.al||{a:1,b:0};this.afterLoad()},
 setBase(b){S.base=b;save();rebuild();this.cur=this.last=-1;this.sync(true);Core.emit();['bs','ab'].forEach(i=>{const x=$('#'+i);if(x)x.value=b})},
 loadEpisode(c,file){const{s,se,ep}=Lib.find(c.sid,c.seid,c.eid),v=$('#v');this.ep=c;if(this.url)URL.revokeObjectURL(this.url);this.url=URL.createObjectURL(file);v.src=this.url;Core.chap=null;this.rated.clear();$('#nx').hidden=true;
  this.applySubs(ep);$('#et').textContent=`${s.name} / ${se.name} / ${ep.title}`;
  v.addEventListener('loadedmetadata',()=>{if(ep.pos>5&&!ep.done&&ep.pos<v.duration-15)v.currentTime=ep.pos},{once:true});v.play().catch(()=>{})},
 track(v){if(!this.ep||!v.duration||(this.pt&&Date.now()-this.pt<5000))return;this.pt=Date.now();const{ep}=Lib.find(this.ep.sid,this.ep.seid,this.ep.eid);if(!ep)return;ep.pos=v.currentTime;if(v.currentTime>v.duration*.93)ep.done=true;Lib.save()},
 next(){const n=Lib.next(this.ep);if(n)Library.play(n.sid,n.seid,n.ep.id)},
 intro(){if(S.intro&&S.intro.b>S.intro.a)return{...S.intro,src:'saved'};if(Core.chap)return{...Core.chap,src:'from chapters'};const a=Core.auto;return a?{a:a.a+Core.off,b:a.b+Core.off,src:a.est?'estimated from an Opening label, mark the end to be exact':'detected from subtitles'}:null},
 skip(){const I=this.intro();if(I)$('#v').currentTime=I.b},
 fs(){document.fullscreenElement?document.exitFullscreen():$('#frame').requestFullscreen?.()},
 introUI(){const I=this.intro(),f=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');$('#as').classList.toggle('on',!!S.as);
  $('#iv').textContent=I?`Intro ${f(I.a)} to ${f(I.b)} (${I.src})`:'No intro set. Play to where it starts, press Mark intro start, then Mark intro end.'},
 skipIntro(v){const I=this.intro(),ct=v.currentTime,inn=!!I&&ct>=I.a&&ct<I.b-.5;if(inn&&S.as)v.currentTime=I.b;const k=$('#sk');if(k)k.hidden=!(inn&&!S.as)},
 play(i,stop){const v=$('#v');v.currentTime=Core.cues[i].s+Core.off+.01;this.stopAt=stop?Core.cues[i].e:null;v.play()},
 replay(){const i=this.cur>=0?this.cur:this.last;if(i>=0)this.play(i,false)},
 setBlind(b){this.blind=b;$('#bl').classList.toggle('on',b);$('#stage').classList.toggle('blind',b);this.draw()},
 setLoop(b){this.loop=b;$('#lp').classList.toggle('on',b)},
 reveal(){this.revealed=true;this.draw()},
 rate(r){const c=Core.cues[this.cur>=0?this.cur:this.last];
  if(r==='y'||r==='x'){if(c){r==='y'?S.und[ukey(c)]=1:delete S.und[ukey(c)];this.peek=-1;Core.emit()}return}
  if(r==='e'){this.peek=this.cur;return this.draw()}
  if(this.rated.has(this.last))return;this.rated.add(this.last);S.ls[r]++;if(r==='u'&&Core.cues[this.last])S.und[ukey(Core.cues[this.last])]=1;Core.emit();this.draw()},
 sync(force){const v=$('#v');if(!v)return;this.skipIntro(v);this.track(v);const t=v.currentTime-Core.off,cs=Core.cues;
  if(this.stopAt!=null&&t>=this.stopAt){v.pause();this.stopAt=null}
  if(this.loop&&this.last>=0&&cs[this.last]&&t>=cs[this.last].e){v.currentTime=cs[this.last].s+Core.off+.01;return}
  const i=cs.findIndex(c=>t>=c.s&&t<c.e);if(i===this.cur&&!force)return;this.cur=i;if(i>=0){this.last=i;this.revealed=false;this.peek=-1}
  document.querySelectorAll('#tr li').forEach((li,j)=>li.classList.toggle('on',j===i));if(i>=0)$('#tr').children[i]?.scrollIntoView({block:'nearest'});this.draw()},
 info(c){const ws=c.k.filter(x=>x.w),kn=ws.filter(x=>lvOf('w',x.s)>=3).length;return{ws:ws.length,kn,maj:ws.length>0&&kn/ws.length>.5,und:!!S.und[ukey(c)]}},
 draw(){const el=$('#cap');if(!el)return;const c=Core.cues[this.cur],hide=this.blind&&!this.revealed;
  if(!Core.cues.length){el.innerHTML='<span class="hint">Choose a video and Japanese subtitles to begin. English subtitles are optional. Blind mode hides captions so you can listen first.</span>';$('#rate').innerHTML='';return}
  if(!c)el.innerHTML='';
  else if(hide)el.innerHTML='<span class="hint">Listening. Press H to reveal this line.</span>';
  else{const f=this.info(c);let en='';
   if(c.en){const cover=c.t&&(f.und||f.maj);en=!cover||this.peek===this.cur?`<div class="en">${esc(c.en)}</div>`:`<div class="hint">English hidden: ${f.und?'you marked this as understood':`you know ${f.kn} of ${f.ws} words here`}.</div>`}
   el.innerHTML=capHTML(c)+en}
  let b='';if(this.blind&&this.revealed&&this.last>=0&&!this.rated.has(this.last))b+='<button data-r="u" class="pri">Got it (1)</button><button data-r="p">Partly (2)</button><button data-r="m">Missed (3)</button>';
  if(c&&!hide){const f=this.info(c);b+=f.und?'<button data-r="x">Not understood</button>':'<button data-r="y">Understood (U)</button>';if(c.en&&(f.und||f.maj))b+='<button data-r="e">Peek English (E)</button>'}
  $('#rate').innerHTML=b},
 refresh(){this.draw()}};
document.addEventListener('keydown',e=>{if(e.target!==document.body||dlg.open||!$('#v'))return;const v=$('#v'),t=v.currentTime-Core.off,cs=Core.cues;
 if(e.code==='Space'){e.preventDefault();v.paused?v.play():v.pause()}
 else if(e.key==='h')Watch.reveal();else if(e.key==='n')Watch.next();else if(e.key==='s')Watch.skip();else if(e.key==='f')Watch.fs();else if(e.key==='u')Watch.rate('y');else if(e.key==='e')Watch.rate('e');else if(e.key==='l')Watch.setLoop(!Watch.loop);else if(e.key==='r')Watch.replay();
 else if('123'.includes(e.key)&&Watch.revealed)Watch.rate(['u','p','m'][e.key-1]);
 else if(e.code==='ArrowRight'){const c=cs.find(c=>c.s>t+.05);if(c)v.currentTime=c.s+Core.off+.01}
 else if(e.code==='ArrowLeft'){const p=cs.filter(c=>c.s<=t-.3).pop();if(p)v.currentTime=p.s+Core.off+.01}});
