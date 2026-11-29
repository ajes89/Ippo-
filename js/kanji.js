/* ---------- module: Kanji ---------- */
const Kanji={id:'kanji',name:'Kanji',
 mount(el){el.innerHTML='<div id="kl" class="grid"></div>';this.refresh()},
 refresh(){const el=$('#kl');if(!el)return;el.innerHTML=Core.kanji.size?[...Core.kanji].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="tile l${lvOf('k',k)}" data-k="${esc(k)}" data-kind="k"><b>${esc(k)}</b><small>${n}x ${esc(S.k[k]?.m||'')}</small></div>`).join(''):'<p class="empty">Load subtitles to see the kanji in them.</p>'}};
