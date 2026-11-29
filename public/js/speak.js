/* ---------- module: Speak (shadowing, word recall, conversation questions) ---------- */
const Q=[['お名前は何ですか。','What is your name?','わたしの名前は〜です。'],['どこに住んでいますか。','Where do you live?','〜に住んでいます。'],['お仕事は何ですか。','What is your job?','〜です。／学生です。'],['趣味は何ですか。','What is your hobby?','趣味は〜です。'],['毎日何時に起きますか。','What time do you get up?','〜時に起きます。'],['昨日は何をしましたか。','What did you do yesterday?','〜をしました。'],['何を食べるのが好きですか。','What food do you like?','〜が好きです。'],['週末は何をしますか。','What do you do on weekends?','〜をします。'],['日本語はどうですか。','How is your Japanese?','まだ少しだけ話せます。'],['今日はいい天気ですね。','Nice weather today, isn\'t it?','そうですね。']];
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const norm=s=>s.replace(/[\s、。！？!?,.「」〜～]/g,'');
const Speak={id:'speak',name:'Speak',mode:'shadow',item:null,res:null,
 mount(el){this.el=el;el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
   if(b.dataset.m){this.mode=b.dataset.m;this.next()}else if(a==='next')this.next();else if(a==='listen')Watch.play(this.item.i,true);
   else if(a==='say')this.say();else if(a==='self'){this.score(+b.dataset.v);this.res.done=true;this.draw()}};this.next()},
 show(){this.draw()},refresh(){},
 next(){const m=this.mode;this.res=null;
  if(m==='shadow'){const cs=Core.cues;this.item=cs.length?{i:Math.floor(Math.random()*cs.length),t:cs[0]&&cs[Math.floor(Math.random()*cs.length)].t}:null;if(this.item){this.item.t=cs[this.item.i].t}}
  else if(m==='recall'){const ks=Object.keys(S.w).filter(k=>S.w[k].m);this.item=ks.length?{t:ks[Math.floor(Math.random()*ks.length)]}:null;if(this.item)this.item.g=S.w[this.item.t].m}
  else{const q=Q[Math.floor(Math.random()*Q.length)];this.item={t:q[0],g:q[1],a:q[2]}}this.draw()},
 score(p){S.sp.n++;S.sp.sum+=p;this.res.p=p;Core.emit()},
 say(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;this.res={listening:true};this.draw();
  if(!R){this.res={none:true};return this.draw()}
  const r=new R();r.lang='ja-JP';r.onresult=e=>{const h=e.results[0][0].transcript;this.res={h};if(this.mode!=='ask'){const a=norm(this.item.t),b=norm(h);this.score(Math.max(0,1-lev(a,b)/Math.max(a.length,1)));this.res.h=h}this.draw()};
  r.onerror=()=>{this.res={none:true};this.draw()};r.onend=()=>{if(this.res?.listening){this.res={none:true};this.draw()}};r.start()},
 draw(){const it=this.item,m=this.mode,tabs=[['shadow','Shadow lines'],['recall','Say the word'],['ask','Questions']].map(([k,n])=>`<button data-m="${k}" class="pill ${m===k?'on':''}">${n}</button>`).join('');
  let body='';const r=this.res;
  if(!it)body=`<p class="empty">${m==='shadow'?'Load subtitles in Watch first, then come back to repeat lines.':'Save a meaning for some words first (click a word, type its meaning).'}</p>`;
  else{const prompt=m==='shadow'?'Listen, then say the line':m==='recall'?'Say this in Japanese':'Answer out loud';
   const main=m==='recall'?esc(it.g):m==='ask'?`${esc(it.t)}<div class="sub" style="font-family:inherit">${esc(it.g)}</div>`:(r?.h!==undefined||r?.done?esc(it.t):'<span class="sub">Audio only. Press Listen.</span>');
   let tail='';if(r?.listening)tail='<p class="sub">Listening to you…</p>';
   else if(r?.h!==undefined){const h=norm(r.h),t=[...it.t].map(c=>`<span class="${h.includes(c)||!JP.test(c)?'hit':'miss'}">${esc(c)}</span>`).join('');
    tail=`<p class="sub">You said</p><p class="jp" style="font-size:20px">${esc(r.h)||'(nothing heard)'}</p>`+(m==='ask'?`<p class="ctx jp">Example: ${esc(it.a)}</p><div class="row"><button data-a="self" data-v="1" class="pri">Nailed it</button><button data-a="self" data-v=".6">Got through</button><button data-a="self" data-v=".2">Struggled</button></div>`:`<p class="jp" style="font-size:22px">${t}</p><div class="score">${Math.round((r.p||0)*100)}%</div>`)}
   else if(r?.none)tail='<p class="sub">Speech recognition is not available here (Chrome or Edge, online). Say it aloud, then rate yourself.</p><div class="row"><button data-a="self" data-v="1" class="pri">Nailed it</button><button data-a="self" data-v=".6">Got through</button><button data-a="self" data-v=".2">Struggled</button></div>';
   else if(r?.done)tail=`<p class="jp ctx">${m==='ask'?'Example: '+esc(it.a):esc(it.t)}</p>`;
   body=`<div class="card"><p class="sub">${prompt}</p><div class="big" style="font-size:${m==='shadow'?30:44}px">${main}</div>${tail}<div class="row">${m==='shadow'?'<button data-a="listen">Listen</button>':''}<button data-a="say" class="pri">Speak</button><button data-a="next">Next</button></div></div>`}
  this.el.innerHTML=`<div class="row" style="margin:0 0 6px">${tabs}</div>${body}`}};
