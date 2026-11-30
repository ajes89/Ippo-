/* ---------- module: Word Bank (all saved words and kanji, independent of any file) ---------- */
const Bank={id:'bank',name:'Word Bank',
 mount(el){this.el=el;el.innerHTML=`<div class="bk"><input id="bq" placeholder="Search words, kanji, meanings" style="flex:1;min-width:200px"><select id="bk"><option value="all">Words and kanji</option><option value="w">Words</option><option value="k">Kanji</option></select><select id="bf"><option value="all">Any level</option>${LV.map((l,i)=>`<option value="${i}">${l}</option>`).join('')}</select><button id="bx">Export CSV</button></div>
  <div class="bk"><input id="aw" placeholder="Add a word or kanji" style="width:170px"><input id="am" placeholder="Meaning" style="flex:1;min-width:160px"><button id="ab" class="pri">Add</button><button id="ik">Import known words</button></div>
  <div class="bk" id="ib" hidden><textarea id="it" placeholder="One per line: word, or word,meaning. They are saved as Known."></textarea><button id="ig" class="pri">Import as Known</button></div><p class="sub" id="bc"></p><div id="bt"></div>`;
  ['bq','bk','bf'].forEach(i=>$('#'+i).oninput=()=>this.refresh());
  $('#ab').onclick=()=>{const w=$('#aw').value.trim();if(!w)return;const k=/^[\u4e00-\u9fff々]$/.test(w)?'k':'w';st(k)[w]=Object.assign({lv:1,m:'',card:false,ctx:''},st(k)[w],{m:$('#am').value.trim()||st(k)[w]?.m||''});$('#aw').value=$('#am').value='';Core.emit()};
  $('#ik').onclick=()=>{$('#ib').hidden=!$('#ib').hidden};
  $('#ig').onclick=()=>{for(const l of $('#it').value.split('\n')){const[w,...m]=l.split(/[,\t]/);const x=(w||'').trim();if(!x)continue;const k=/^[\u4e00-\u9fff々]$/.test(x)?'k':'w',r=st(k)[x]||(st(k)[x]={lv:0,m:'',card:false,ctx:''});r.lv=4;if(m.length)r.m=m.join(',').trim()}$('#it').value='';$('#ib').hidden=true;Core.emit()};
  $('#bx').onclick=()=>{const rows=[['type','item','meaning','level','sentence']];for(const k of['w','k'])for(const x in st(k)){const r=st(k)[x];rows.push([k==='w'?'word':'kanji',x,r.m,LV[r.lv],r.ctx])}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(c=>'"'+String(c||'').replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}));a.download=APP_SLUG+'-bank.csv';a.click()};
  this.refresh()},
 show(){this.refresh()},
 refresh(){if(!this.el||!$('#bt'))return;const q=$('#bq').value.trim().toLowerCase(),kd=$('#bk').value,f=$('#bf').value,rows=[];
  for(const k of['w','k'])if(kd==='all'||kd===k)for(const x in st(k)){const r=st(k)[x];if(f!=='all'&&r.lv!=f)continue;if(q&&!(x+r.m).toLowerCase().includes(q))continue;rows.push([k,x,r])}
  rows.sort((a,b)=>a[2].lv-b[2].lv||a[1].localeCompare(b[1],'ja'));
  const nw=Object.keys(S.w).length,nk=Object.keys(S.k).length;$('#bc').textContent=`${nw} words and ${nk} kanji saved. Showing ${Math.min(rows.length,600)}.`;
  $('#bt').innerHTML=rows.length?`<table><tr><th>Item</th><th>Meaning</th><th>Sentence</th><th>Level</th></tr>${rows.slice(0,600).map(([k,x,r])=>`<tr data-k="${esc(x)}" data-kind="${k}"><td class="jp" style="font-size:20px">${esc(x)}${r.card?' <span class="sub">card</span>':''}</td><td>${esc(r.m)}</td><td class="sub"><span class="jp">${esc(r.ctx)}</span>${r.en?'<br>'+esc(r.en):''}</td><td><span class="tag l${r.lv}">${LV[r.lv]}</span></td></tr>`).join('')}</table>`:'<p class="empty">Nothing here yet. Click words while watching, add them above, or import a list you already know.</p>'}};
