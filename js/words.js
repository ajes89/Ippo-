/* ---------- module: Words ---------- */
const Words={id:'words',name:'Words',
 mount(el){el.innerHTML='<div class="tools"><select id="wf"><option value="all">All words</option><option value="0">New</option><option value="1">Seen</option><option value="2">Learning</option><option value="3">Familiar</option><option value="4">Known</option><option value="c">In flashcards</option></select></div><div id="wl"></div>';$('#wf').onchange=()=>this.refresh();this.refresh()},
 refresh(){const el=$('#wl');if(!el)return;const f=$('#wf').value;if(!Core.words.size){el.innerHTML='<p class="empty">Load subtitles to see the words in them.</p>';return}
  const rows=[...Core.words].sort((a,b)=>b[1]-a[1]).filter(([k])=>f==='all'||(f==='c'?S.w[k]?.card:lvOf('w',k)==f)).slice(0,800);
  el.innerHTML=`<table><tr><th>Word</th><th>Meaning</th><th>Count</th><th>Level</th></tr>${rows.map(([k,n])=>`<tr data-k="${esc(k)}" data-kind="w"><td class="jp" style="font-size:20px">${esc(k)}</td><td>${esc(S.w[k]?.m||'')}</td><td>${n}</td><td><span class="tag l${lvOf('w',k)}">${LV[lvOf('w',k)]}</span></td></tr>`).join('')}</table>`}};
