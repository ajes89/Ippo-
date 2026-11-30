/* ---------- module: Align (review how Japanese and English lines are paired) ---------- */
const Align={id:'align',name:'Align',only:false,
 mount(el){this.el=el;
  el.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i,em=Core.em,n=Core.jaRaw.length;
   if(a==='auto'){Core.em=null;this.commit()}
   else if(a==='sh'){Core.al.b+=+b.dataset.d;Core.em=dpAlign(Core.jaRaw,Core.enCues,Core.al.a,Core.al.b);this.commit()}
   else if(a==='only'){this.only=!this.only;this.draw()}
   else if(a==='deep')this.deep();
   else if(a==='seek')$('#v').currentTime=Core.jaRaw[i].s+Core.off;
   else if(em&&(a==='x'||(a==='up'&&i>0)||(a==='dn'&&i<n-1))){const to=a==='x'?-1:a==='up'?i-1:i+1;em.forEach((j,k)=>{if(j===i)em[k]=to});this.commit()}};
  el.onchange=e=>{if(e.target.id==='ab')Watch.setBase(e.target.value)};this.draw()},
 async deep(){const ja=Core.jaRaw,sims=rowSims(),need=new Set(),sp=()=>$('#dp'),ws=i=>{if(i>=0&&i<ja.length)tokens(ja[i].t).forEach(x=>{if(x.w&&!MINI.has(x.s))need.add(x.s)})};
  sims.forEach((v,i)=>{if(v<.45){ws(i-1);ws(i);ws(i+1)}});const list=[...need].filter(w=>!(S.dc&&S.dc[w])).slice(0,80);
  if(!list.length){sp().textContent='Nothing more to look up.';return}
  let ok=0;for(let q=0;q<list.length;q++){sp().textContent=`Looking up ${q+1} of ${list.length}...`;if(await dictFetch(list[q]))ok++}
  save();Core.em=dpAlign(ja,Core.enCues,Core.al.a,Core.al.b);this.commit();if(sp())sp().textContent=ok?`Used ${ok} dictionary entries.`:'No dictionary results (offline?).'},
 commit(){rebuild();persistAlign();Watch.cur=Watch.last=-1;Watch.sync(true);Core.emit()},
 show(){this.draw()},
 refresh(){const s=$('#sec-align');if(s&&!s.hidden)this.draw()},
 draw(){const el=this.el;if(!el)return;const ja=Core.jaRaw,en=Core.enCues;
  let h='<div class="tools"><label>Base language <select id="ab"><option value="ja">Japanese</option><option value="en">English</option></select></label>';
  if(!ja.length||!en.length||!Core.em){el.innerHTML=h+'</div><p class="empty">Load both Japanese and English subtitles (in Watch, or through a library episode) to line them up here. The base language decides whose timing the captions follow.</p>';$('#ab').value=S.base||'ja';return}
  const{a,b}=Core.al,by=ja.map(()=>[]);Core.em.forEach((j,k)=>{if(j>=0)by[j].push(k)});const unl=Core.em.filter(j=>j<0).length;
  h+=`<span>English time = Japanese x ${a.toFixed(4)} + ${b.toFixed(2)}s</span><button data-a="auto">Re-run auto-align</button><button data-a="sh" data-d="-0.5">English -0.5s</button><button data-a="sh" data-d="0.5">English +0.5s</button><button class="sw ${this.only?'on':''}" data-a="only">Only rows to check</button><button data-a="deep">Deep check (online)</button><span class="sub" id="dp"></span></div><p class="sub">${unl} English lines are not linked to a Japanese line. Use the arrows to move a row's English up or down, or the cross to unlink it.</p>`;
  const sims=rowSims(),rows=ja.map((c,i)=>{const ks=by[i],sim=sims[i],bad=!ks.length||ks.length>2||sim<.45||Math.abs(a*c.s+b-en[ks[0]].s)>1.5;return{c,i,ks,bad,sim}}).filter(r=>!this.only||r.bad).slice(0,500);
  h+=`<table><tr><th>#</th><th>Time</th><th>Japanese</th><th>English</th><th>Context</th><th></th></tr>${rows.map(({c,i,ks,bad,sim})=>`<tr class="${bad?'bad':''}"><td>${i+1}</td><td><button class="mini" data-a="seek" data-i="${i}">${fm(c.s)}</button></td><td class="jp">${esc(c.t)}</td><td>${ks.map(k=>esc(en[k].t)).join('<br>')||'<span class="sub">none</span>'}</td><td class="sub">${sim<0?'-':sim>=.62?'good':sim>=.45?'ok':'weak'}</td><td style="white-space:nowrap"><button class="mini" data-a="up" data-i="${i}">Up</button><button class="mini" data-a="dn" data-i="${i}">Down</button><button class="mini" data-a="x" data-i="${i}">Unlink</button></td></tr>`).join('')}</table>`;
  el.innerHTML=h;$('#ab').value=S.base||'ja'}};
