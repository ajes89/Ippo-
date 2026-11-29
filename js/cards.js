/* ---------- module: Flashcards ---------- */
const Cards={id:'cards',name:'Flashcards',deck:[],ci:0,flip:false,
 build(){this.deck=[];for(const kind of['w','k'])for(const k in st(kind))if(st(kind)[k].card&&st(kind)[k].lv<4)this.deck.push({kind,k});this.deck.sort((a,b)=>lvOf(a.kind,a.k)-lvOf(b.kind,b.k)||Math.random()-.5);this.ci=0;this.flip=false},
 mount(el){this.el=el;el.onclick=e=>{const g=e.target.dataset.g;if(!g)return;if(g==='show'){this.flip=true;return this.draw()}
   const d=this.deck[this.ci],r=st(d.kind)[d.k];r.lv=g==='again'?Math.max(1,r.lv-1):g==='good'?Math.min(4,r.lv+1):4;this.ci++;this.flip=false;if(this.ci>=this.deck.length)this.build();Core.emit();this.draw()};this.build();this.draw()},
 show(){this.build();this.draw()},refresh(){},
 draw(){if(!this.el)return;if(!this.deck.length){this.el.innerHTML='<p class="empty">No cards to review. Click a word or kanji and choose "Add to flashcards". Cards marked Known leave the deck.</p>';return}
  const d=this.deck[this.ci],r=st(d.kind)[d.k];this.el.innerHTML=`<div class="card"><p class="sub">${this.ci+1} of ${this.deck.length}, ${LV[r.lv]}</p><div class="big">${esc(d.k)}</div>${this.flip?`<p>${esc(r.m)||'No meaning saved yet.'}</p>${r.ctx?`<p class="ctx jp">${esc(r.ctx)}</p>`:''}${r.en?`<p class="ctx">${esc(r.en)}</p>`:''}<div class="row"><button data-g="again">Again</button><button data-g="good" class="pri">Good</button><button data-g="easy">Easy</button></div>`:'<div class="row"><button class="pri" data-g="show">Show answer</button></div>'}</div>`}};
