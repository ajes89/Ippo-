/* ---------- core ---------- */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LV=['New','Seen','Learning','Familiar','Known'];
const freshState=()=>({w:{},k:{},ls:{u:0,p:0,m:0},sp:{n:0,sum:0},off:[],und:{}});
let S=freshState(),localUserId=null,stateStorageKey=STORE_KEY;
try{S=Object.assign(S,JSON.parse(localStorage.getItem(stateStorageKey)||'null')||{})}catch(e){}
const save=()=>{try{localStorage.setItem(stateStorageKey,JSON.stringify(S))}catch(e){}};
function setLocalAccountUser(userId){const nextId=typeof userId==='string'&&userId?userId:null;if(nextId===localUserId)return;try{localStorage.setItem(stateStorageKey,JSON.stringify(S));if(!localUserId&&nextId){const nextKey=STORE_KEY+':user:'+encodeURIComponent(nextId),seedKey=STORE_KEY+':account-seeded';if(localStorage.getItem(nextKey)===null){if(localStorage.getItem(seedKey)!=='1'){const anonymous=localStorage.getItem(STORE_KEY);localStorage.setItem(nextKey,anonymous||JSON.stringify(freshState()));localStorage.setItem(seedKey,'1')}else localStorage.setItem(nextKey,JSON.stringify(freshState()))}localStorage.removeItem(STORE_KEY)}localUserId=nextId;stateStorageKey=nextId?STORE_KEY+':user:'+encodeURIComponent(nextId):STORE_KEY;S=Object.assign(freshState(),JSON.parse(localStorage.getItem(stateStorageKey)||'null')||{})}catch(e){}Core.emit()}
window.addEventListener('learner-auth-change',e=>setLocalAccountUser(e.detail?.user?.id||null));
window.addEventListener('legacy-ready',()=>setLocalAccountUser(window.__ippoUser?.id||null));
const st=k=>k==='w'?S.w:S.k,lvOf=(k,x)=>st(k)[x]?.lv||0;
const Core={cues:[],words:new Map(),kanji:new Map(),off:0,mods:[],reg(m){this.mods.push(m)},
 emit(){save();meters();this.mods.forEach(m=>m.refresh&&m.refresh())}};
const seg=new Intl.Segmenter('ja',{granularity:'word'}),JP=/[\u3040-\u30ff\u4e00-\u9fff々]/,H1=/^[\u3040-\u309f]$/;
const TAG=/[（(]([^）)]{1,14})[）)]/g;
const tokens=t=>{const R=[...t.matchAll(TAG)].map(m=>({a:m.index,b:m.index+m[0].length,n:m[1]})),whole=/^\s*[（(][^）)]*[）)]\s*$/.test(t);
 return[...seg.segment(t)].map(x=>{const r=whole?null:R.find(r=>x.index>=r.a&&x.index<r.b);return{s:x.segment,w:x.isWordLike&&JP.test(x.segment)&&!H1.test(x.segment)&&!r,r:r||null,sfx:whole}})};
const hue=n=>[...n].reduce((h,ch)=>(h*31+ch.charCodeAt(0))%360,7);
function capHTML(c){let last=null;const inner=c.k.map(x=>{if(x.r){if(x.r===last)return'';last=x.r;return`<span class="spk w l${lvOf('w',x.r.n)}" role="button" tabindex="0" aria-label="Look up ${esc(x.r.n)}" data-k="${esc(x.r.n)}" style="--h:${hue(x.r.n)}">${esc(x.r.n)}</span> `}
 return x.w?`<span class="w l${lvOf('w',x.s)}" role="button" tabindex="0" aria-label="Look up ${esc(x.s)}" data-k="${esc(x.s)}">${esc(x.s)}</span>`:esc(x.s)}).join('');return c.k.length&&c.k[0].sfx?`<span class="sfx">${inner}</span>`:inner}
const clean=t=>t.replace(/\{[^}]*\}/g,'').replace(/([\u4e00-\u9fff々]+)\([\u3040-\u30ffー・]+\)/g,'$1').replace(/<[^>]+>/g,'').replace(/\\N/gi,' ').replace(/\s+/g,' ').trim();
const tm=s=>{const m=s.match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/);return m?(+(m[1]||0))*3600+ +m[2]*60+ +m[3]+ +('0.'+m[4]):0};
const SONG=/^(op|ed)([\W_\d]|$)|opening|ending|karaoke|song|lyric|insert/i;
const NOTE=/[♪♬♫♩🎵🎶〽]/,NOPEN=/[♪♬♫🎵🎶〽]\s*[~〜～∼]/,NCLOSE=/[~〜～∼]\s*[♪♬♫🎵🎶〽]/;
const LOP=/[\[\(（【《〈]\s*(op\d*|opening[^\]\)）】》〉]*|オープニング[^\]\)）】》〉]*|主題歌)\s*[\]\)）】》〉]|^\s*(op\d*|opening)\s*[:：]/i;
const LED=/[\[\(（【《〈]\s*(ed\d*|ending[^\]\)）】》〉]*|エンディング[^\]\)）】》〉]*)\s*[\]\)）】》〉]|^\s*(ed\d*|ending)\s*[:：]/i;
const LMU=/^\s*[\[\(（【《〈]\s*(music|song|theme song|insert song|音楽|歌|挿入歌)\s*[\]\)）】》〉]/i;
function markSongs(cs){let inS=false,st=0,rg=0;for(const c of cs){const o=NOPEN.test(c.t),x=NCLOSE.test(c.t);if(o&&!x){inS=true;st=c.s;rg++}if(inS&&c.s-st>300)inS=false;
 if(LOP.test(c.t)){c.song=true;c.lbl='op'}else if(LED.test(c.t)){c.song=true;c.lbl='ed'}else if(LMU.test(c.t))c.song=true;
 if(inS||NOTE.test(c.t))c.song=true;if(inS)c.reg=rg;if(x)inS=false}return cs}
function detectIntro(){const g=[];let cur=null;for(const c of Core.cues.filter(c=>c.song)){if(cur&&((c.reg&&c.reg===cur.reg)||c.s-cur.b<=30)){cur.b=Math.max(cur.b,c.e);cur.reg=c.reg||cur.reg}else{cur={a:c.s,b:c.e,reg:c.reg};g.push(cur)}}
 const l=Core.cues.find(c=>c.lbl==='op'&&c.s<600);Core.auto=g.find(x=>x.a<600&&x.b-x.a>=20)||(l?{a:l.s,b:l.s+90,est:true}:null)}
function parseChapters(t){const out=[];
 if(/<ChapterAtom/i.test(t)){for(const m of t.matchAll(/<ChapterAtom>([\s\S]*?)<\/ChapterAtom>/gi)){const a=m[1].match(/<ChapterTimeStart>([^<]+)</i),b=m[1].match(/<ChapterTimeEnd>([^<]+)</i),n=m[1].match(/<ChapterString>([^<]*)</i);if(a)out.push({s:tm(a[1]),e:b?tm(b[1]):null,t:n?n[1]:''})}}
 else if(/\[CHAPTER\]/i.test(t)){for(const b of t.split(/\[CHAPTER\]/i).slice(1)){const tb=b.match(/TIMEBASE=(\d+)\/(\d+)/i)||[0,1,1000],k=tb[1]/tb[2],a=b.match(/START=(\d+)/i),e=b.match(/END=(\d+)/i),n=b.match(/title=(.*)/i);if(a)out.push({s:a[1]*k,e:e?e[1]*k:null,t:n?n[1].trim():''})}}
 else{const m={};for(const l of t.split('\n')){const x=l.trim().match(/^CHAPTER(\d+)(NAME)?=(.*)$/i);if(x)(m[x[1]]=m[x[1]]||{})[x[2]?'t':'s']=x[2]?x[3].trim():tm(x[3])}Object.values(m).forEach(c=>c.s!=null&&out.push({s:c.s,e:null,t:c.t||''}))}
 out.sort((a,b)=>a.s-b.s);out.forEach((c,i)=>{if(c.e==null)c.e=out[i+1]?out[i+1].s:c.s});return out}
function parse(txt,name){txt=txt.replace(/^\uFEFF/,'').replace(/\r/g,'');const o=[];
 if(/\.(ass|ssa)$/i.test(name)){for(const l of txt.split('\n')){if(!l.startsWith('Dialogue:'))continue;const p=l.slice(9).split(','),raw=p.slice(9).join(','),t=clean(raw);if(t)o.push({s:tm(p[1]),e:tm(p[2]),t,song:SONG.test(p[3]||'')||SONG.test(p[4]||'')||/karaoke/i.test(p[8]||'')||/\\k[fo]?\d/.test(raw)})}}
 else for(const b of txt.split(/\n\n+/)){const ls=b.split('\n'),i=ls.findIndex(l=>l.includes('-->'));if(i<0)continue;const[a,c]=ls[i].split('-->'),t=clean(ls.slice(i+1).join(' '));if(t)o.push({s:tm(a),e:tm(c),t})}
 return markSongs(o.filter(c=>c.e>c.s).sort((a,b)=>a.s-b.s))}
Core.enCues=[];
Core.jaRaw=[];Core.em=null;Core.al={a:1,b:0};
const ukey=c=>c.t||('~'+c.en);
const SFX=/^\s*[（(][^）)]*[）)]\s*$/;
function estimate(ja0,en){const ja=ja0.filter(c=>!c.song&&!SFX.test(c.t)),en2=en.filter(c=>!c.song&&c.e>c.s),pts=[];
 if(ja.length<30||en2.length<20)return estimateOld(ja0,en);
 for(let i=0;i<ja.length;i+=30){const ch=ja.slice(i,i+40);if(ch.length<15)break;const bins=new Map();
  for(const c of ch)for(const e of en2){const d=e.s-c.s;if(Math.abs(d)<=240){const k=Math.round(d*4);bins.set(k,(bins.get(k)||0)+1)}}
  let bk=0,bv=0;for(const[k]of bins){const w=(bins.get(k-1)||0)+bins.get(k)+(bins.get(k+1)||0);if(w>bv){bv=w;bk=k}}
  let sec=0;for(const[k]of bins){if(Math.abs(k-bk)>12){const w=(bins.get(k-1)||0)+bins.get(k)+(bins.get(k+1)||0);if(w>sec)sec=w}}
  if(bv>=6&&bv>=1.4*sec){let sx=0,n=0;for(const c of ch){for(const e of en2){const d=e.s-c.s;if(Math.abs(d-bk/4)<=.5){sx+=d;n++}}}pts.push({t:ch.reduce((q,c)=>q+c.s,0)/ch.length,o:n?sx/n:bk/4,w:bv})}}
 if(pts.length<2)return estimateOld(ja0,en);
 let best=null;const fit=(sl,o0,t0)=>{let sc=0;for(const p of pts)if(Math.abs(p.o-(o0+sl*(p.t-t0)))<.75)sc+=p.w;return sc};
 const ws=pts.reduce((q,p)=>q+p.w,0),mo=[...pts].sort((x,y)=>x.o-y.o)[pts.length>>1].o;
 best={sl:0,o0:mo,t0:0,sc:fit(0,mo,0)};
 for(const p of pts)for(const q of pts){if(q.t-p.t<100)continue;const sl=(q.o-p.o)/(q.t-p.t);if(Math.abs(sl)>.1)continue;const sc=fit(sl,p.o,p.t)-Math.abs(sl)*50;if(sc>best.sc)best={sl,o0:p.o,t0:p.t,sc}}
 const inl=pts.filter(p=>Math.abs(p.o-(best.o0+best.sl*(p.t-best.t0)))<.75);let sl=best.sl,b0=best.o0-best.sl*best.t0;
 if(inl.length>=3){const W=inl.reduce((q,p)=>q+p.w,0),mt=inl.reduce((q,p)=>q+p.w*p.t,0)/W,mo2=inl.reduce((q,p)=>q+p.w*p.o,0)/W,den=inl.reduce((q,p)=>q+p.w*(p.t-mt)*(p.t-mt),0);if(den>1){sl=inl.reduce((q,p)=>q+p.w*(p.t-mt)*(p.o-mo2),0)/den;if(Math.abs(sl)>.1)sl=best.sl;b0=mo2-sl*mt}}
 else b0=mo-0;
 return{a:1+sl,b:b0}}
function track(ja,en,b0){let off=b0;const P=[];let tight=0;for(const c of ja){let bd=1e9,bs=0;for(const e of en){const d=Math.abs(e.s-(c.s+off));if(d<bd){bd=d;bs=e.s}}if(bd<=2.5){if(bd<=.8)tight++;P.push([c.s,bs]);off=bs-c.s}}return{P,tight}}
function estimateOld(ja,en){if(!ja.length||!en.length)return{a:1,b:0};
 const bins=new Map();for(const c of ja.slice(0,8))for(const e of en){const d=e.s-c.s;if(Math.abs(d)<=300){const k=Math.round(d*2);bins.set(k,(bins.get(k)||0)+1)}}
 const sc=[...bins.keys()].map(k=>{let w=0;for(let q=-2;q<=2;q++)w+=bins.get(k+q)||0;return[k,w]}).sort((x,y)=>y[1]-x[1]);
 const cand=[];for(const[k]of sc){if(cand.length>=14)break;if(cand.every(c=>Math.abs(c-k)>4))cand.push(k)}
 let best=null;for(const k of cand){const r=track(ja,en,k/2);r.b0=k/2;if(!best||r.tight+r.P.length>best.tight+best.P.length)best=r}
 if(!best||best.P.length<8)return{a:1,b:cand.length?cand[0]/2:0};const P=best.P;
 let a=1,b=best.b0;for(let it=0;it<3;it++){const Q=it?P.filter(p=>Math.abs(a*p[0]+b-p[1])<1):P;if(Q.length<8)break;
  const n=Q.length,sx=Q.reduce((q,p)=>q+p[0],0),sy=Q.reduce((q,p)=>q+p[1],0),sxx=Q.reduce((q,p)=>q+p[0]*p[0],0),sxy=Q.reduce((q,p)=>q+p[0]*p[1],0),den=n*sxx-sx*sx;
  if(!den)break;const a2=(n*sxy-sx*sy)/den,b2=(sy-a2*sx)/n;if(a2<.9||a2>1.1)break;a=a2;b=b2}
 return{a,b}}
function assignEn(ja,en,a,b){const em=new Array(en.length).fill(-1);
 en.forEach((e,k)=>{let best=-1,bo=.05,bd=1e9,bj=-1;ja.forEach((c,j)=>{const s=a*c.s+b,f=a*c.e+b,o=Math.min(f,e.e)-Math.max(s,e.s);if(o>bo){bo=o;best=j}else if(best<0){const d=Math.abs((s+f)/2-(e.s+e.e)/2);if(d<bd){bd=d;bj=j}}});em[k]=best>=0?best:(bd<=1.2?bj:-1)});return em}
const MINI=new Map();`私:i;僕:i;あなた:you;君:you;彼:he;彼女:she,girlfriend;私達:we;皆:everyone,everybody;誰:who,someone;何:what,something;どこ:where;いつ:when;なぜ:why;どう:how;これ:this;それ:that;ここ:here;そこ:there;今日:today;明日:tomorrow;昨日:yesterday;今:now;毎日:every,day,daily;朝:morning;昼:noon,afternoon,lunch;夜:night,evening;時間:time,hour;年:year;月:month,moon;日:day;週末:weekend;学校:school;先生:teacher,sensei;学生:student;友達:friend,friends;家族:family;母:mother,mom;父:father,dad;お母さん:mother,mom;お父さん:father,dad;兄:brother;姉:sister;弟:brother;妹:sister;子供:child,kid,kids;人:person,people;男:man,boy,guy;女:woman,girl;名前:name;仕事:work,job;会社:company;家:house,home;部屋:room;車:car;電車:train;駅:station;道:road,way;水:water;お茶:tea;コーヒー:coffee;ご飯:meal,rice,food,dinner,lunch;食べる:eat,ate,food;飲む:drink,drank;行く:go,went,going;来る:come,came,coming;帰る:return,home,back;見る:see,look,watch,watched;聞く:hear,listen,ask;言う:say,said,tell;話す:talk,speak,tell;読む:read;書く:write;買う:buy,bought;売る:sell;作る:make,made,cook;使う:use;持つ:have,hold,carry;待つ:wait;会う:meet;知る:know;分かる:understand,know;思う:think;考える:think;好き:like,love,favorite;嫌い:hate,dislike;大好き:love,like;愛:love;楽しい:fun,enjoy;嬉しい:happy,glad;悲しい:sad;怖い:scared,afraid,scary;痛い:hurt,pain;眠い:sleepy,tired;疲れる:tired;忙しい:busy;大きい:big,large;小さい:small,little;新しい:new;古い:old;高い:expensive,high,tall;安い:cheap;良い:good,fine;いい:good,fine,okay;悪い:bad,sorry;美味しい:delicious,tasty;可愛い:cute;綺麗:pretty,beautiful,clean;強い:strong;早い:early,fast;遅い:late,slow;多い:many,lot;少し:little,bit;とても:very,really;本当:really,true,truly;ありがとう:thank,thanks;すみません:sorry,excuse;ごめん:sorry;ごめんなさい:sorry;お願い:please,favor;はい:yes;いいえ:no;大丈夫:okay,fine,alright;ちょっと:little,bit,wait;もう:already,more;まだ:still,yet;また:again;一緒:together;一人:alone;二人:two,both;一つ:one;二つ:two;三つ:three;夢:dream;心:heart,mind;力:power,strength;命:life;死ぬ:die,dead;生きる:live,alive;約束:promise;秘密:secret;嘘:lie,liar;本:book;映画:movie,film;音楽:music;歌:song,sing;雨:rain;雪:snow;空:sky;海:sea,ocean;山:mountain;花:flower;犬:dog;猫:cat;お金:money;電話:phone,call;手紙:letter;写真:photo,picture;天気:weather;元気:well,fine,energetic,healthy;頑張る:try,hard,best;頑張って:try,hard,best;気をつけて:careful,care;おはよう:morning;こんにちは:hello;こんばんは:evening,hello;さようなら:goodbye,bye;おやすみ:night,sleep;いただきます:eat,food,thanks;ただいま:back,home;おかえり:back,welcome,home;初めまして:meet,nice,first;よろしく:nice,regards,please`.split(';').forEach(x=>{const[k,v]=x.split(':');MINI.set(k,v.split(','))});
const CSTOP=new Set('the and but for with are was were been not its this that you your his her our them have has had will would can could just then than too very what who how when why where which there here from they she him'.split(' '));
const stm=w=>w.replace(/(ing|ed|es|s|ly)$/,'').slice(0,5);
const NW={two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10},KN={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
function nums(t){const o=new Set();for(const m of t.matchAll(/[0-9０-９]+/g))o.add(String(+m[0].replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))));for(const m of t.matchAll(/(?<![\u4e00-\u9fff])[一二三四五六七八九十](?![\u4e00-\u9fff])/g))o.add(String(KN[m[0]]));for(const w of t.toLowerCase().match(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/g)||[])o.add(String(NW[w]));return o}
function jFeat(c){const kw=new Set(),add=w=>{if(w.length>2&&!CSTOP.has(w))kw.add(stm(w))};
 let pos=0;for(const x of tokens(c.t)){const at=pos;pos+=x.s.length;if(!x.w)continue;const ks=[x.s],g=analyze(x.s,c.t.slice(at));if(g&&g.d)ks.push(g.d);
  for(const k of ks){const m=MINI.get(k);if(m)m.forEach(add);const d=S.dc&&S.dc[k];if(d)d.forEach(e=>(e.g.toLowerCase().match(/[a-z']+/g)||[]).forEach(add))}}
 return{kw,st:new Set(),n:nums(c.t),q:/[？?]/.test(c.t),x:/[！!]/.test(c.t),len:c.t.replace(/[\s、。！？!?…「」『』（）()～〜♪]/g,'').length,song:!!c.song||SFX.test(c.t)}}
function eFeat(c){return{kw:new Set(),st:new Set((c.t.toLowerCase().match(/[a-z']+/g)||[]).filter(w=>w.length>2&&!CSTOP.has(w)).map(stm)),n:nums(c.t),q:/\?/.test(c.t),x:/!/.test(c.t),len:c.t.replace(/[^A-Za-z0-9]/g,'').length,song:!!c.song}}
function gF(fs){const o={kw:new Set(),st:new Set(),n:new Set(),q:false,x:false,len:0,song:false};for(const f of fs){f.kw.forEach(v=>o.kw.add(v));f.st.forEach(v=>o.st.add(v));f.n.forEach(v=>o.n.add(v));o.q=o.q||f.q;o.x=o.x||f.x;o.len+=f.len;o.song=o.song||f.song}return o}
function csim(j,e){let s=0;
 if(j.kw.size&&e.st.size){let h=0;j.kw.forEach(k=>{if(e.st.has(k))h++});s+=.4*(h?Math.min(1,.55+.25*h):.2)}else s+=.2;
 if(j.n.size||e.n.size){let h=0;j.n.forEach(k=>{if(e.n.has(k))h++});s+=.2*(h?1:.1)}else s+=.1;
 if(j.q||j.x||e.q||e.x)s+=.1*(j.q===e.q&&j.x===e.x?1:j.q===e.q||j.x===e.x?.5:.1);else s+=.05;
 const r=(e.len+2)/(j.len*2.2+2);return s+.3*Math.exp(-Math.pow(Math.log(r),2)/.8)}
function dpAlign(ja,en,a,b){const n=ja.length,m=en.length,em=new Array(m).fill(-1);if(!n||!m)return em;
 const J=ja.map(jFeat),E=en.map(eFeat),J2=ja.map((c,i)=>i+1<n?gF([J[i],J[i+1]]):null),E2=en.map((c,k)=>k+1<m?gF([E[k],E[k+1]]):null);Core.fj=J;Core.fe=E;
 const W=m+1,D=new Float64Array((n+1)*W).fill(Infinity),B=new Uint8Array((n+1)*W);D[0]=0;const js=ja.map(c=>[a*c.s+b,a*c.e+b]);
 const tc=(s1,e1,s2,e2)=>{const ov=Math.max(0,Math.min(e1,e2)-Math.max(s1,s2)),ml=Math.max(.3,Math.min(e1-s1,e2-s2));return(1-Math.min(1,ov/ml))*.8+Math.min(Math.abs((s1+e1)/2-(s2+e2)/2),6)/6*.6};
 const cost=(jg,eg,t)=>t*.5+(1-csim(jg,eg))*1.2+(jg.song!==eg.song?1:0);
 const rl=(ni,nk,v,code)=>{const x=ni*W+nk;if(v<D[x]){D[x]=v;B[x]=code}};
 let lo=0;
 for(let i=0;i<=n;i++){let kl=0,kh=0;if(i<n){const mid=(js[i][0]+js[i][1])/2;while(lo<m&&(en[lo].s+en[lo].e)/2<mid-60)lo++;kl=lo;kh=lo;while(kh<m&&(en[kh].s+en[kh].e)/2<=mid+60)kh++}
  for(let k=0;k<=m;k++){const cur=D[i*W+k];if(cur===Infinity)continue;
   if(i<n)rl(i+1,k,cur+(J[i].song?.5:1.6),1);if(k<m)rl(i,k+1,cur+(E[k].song?.5:1.6),2);
   if(i<n&&k<m&&k>=kl&&k<kh){rl(i+1,k+1,cur+2*cost(J[i],E[k],tc(js[i][0],js[i][1],en[k].s,en[k].e)),3);
    if(k+1<m)rl(i+1,k+2,cur+3*(.25+cost(J[i],E2[k],tc(js[i][0],js[i][1],en[k].s,en[k+1].e))),4);
    if(i+1<n)rl(i+2,k+1,cur+3*(.25+cost(J2[i],E[k],tc(js[i][0],js[i+1][1],en[k].s,en[k].e))),5)}}}
 let i=n,k=m;while(i>0||k>0){const c=B[i*W+k];
  if(c===1)i--;else if(c===2)k--;else if(c===3){em[k-1]=i-1;i--;k--}else if(c===4){em[k-1]=em[k-2]=i-1;i--;k-=2}
  else if(c===5){const e=en[k-1],ov=x=>Math.min(a*ja[x].e+b,e.e)-Math.max(a*ja[x].s+b,e.s);em[k-1]=ov(i-2)>=ov(i-1)?i-2:i-1;i-=2;k--}else break}
 return em}
function rowSims(){const ja=Core.jaRaw,en=Core.enCues;if(!Core.fj||Core.fj.length!==ja.length||Core.fe.length!==en.length){Core.fj=ja.map(jFeat);Core.fe=en.map(eFeat)}
 const by=ja.map(()=>[]);Core.em.forEach((j,k)=>{if(j>=0)by[j].push(k)});return by.map((ks,i)=>ks.length?csim(Core.fj[i],gF(ks.map(k=>Core.fe[k]))):-1)}
async function dictFetch(q){const c=S.dc=S.dc||{};if(c[q])return c[q];try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000),r=await fetch('https://jotoba.de/api/search/words',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query_str:q,language:'English',no_english:false}),signal:ctl.signal});clearTimeout(t);const w=parseDict(await r.json(),q);if(w.length){c[q]=w;return w}}catch(e){}return null}
function autoAlign(ja,en){const{a,b}=estimate(ja,en);return{em:dpAlign(ja,en,a,b),a,b}}
function persistAlign(){if(!Watch.ep)return;const{ep}=Lib.find(Watch.ep.sid,Watch.ep.seid,Watch.ep.eid);if(ep){ep.em=Core.em;ep.al=Core.al;Lib.save()}}
function rebuild(){const ja=Core.jaRaw,en=Core.enCues;
 if(ja.length&&en.length&&(!Core.em||Core.em.length!==en.length)){const r=autoAlign(ja,en);Core.em=r.em;Core.al={a:r.a,b:r.b};persistAlign()}
 if(!(S.base==='en'&&en.length)&&ja.length){Core.cues=ja.map(c=>({...c,en:''}));if(en.length&&Core.em)en.forEach((e,k)=>{const j=Core.em[k];if(j>=0)Core.cues[j].en+=(Core.cues[j].en?' ':'')+e.t})}
 else{Core.cues=en.map(e=>({...e,t:'',en:e.t}));
  if(ja.length&&Core.em){const f=new Map();Core.em.forEach((j,k)=>{if(j>=0&&!f.has(j))f.set(j,k)});const{a,b}=Core.al;
   ja.forEach((c,j)=>{let k=f.get(j);if(k==null){const m=a*(c.s+c.e)/2+b;let bd=3;en.forEach((e,q)=>{const d=Math.abs((e.s+e.e)/2-m);if(d<bd){bd=d;k=q}})}
    if(k!=null){const x=Core.cues[k];x.t+=(x.t?' ':'')+c.t;if(c.song)x.song=true}})}}
 index();detectIntro();const tr=$('#tr');if(tr)tr.innerHTML=Core.cues.map((c,i)=>`<li data-i="${i}" class="jp">${esc(c.t||c.en)}</li>`).join('')}
function index(){const{words,kanji}=Core;words.clear();kanji.clear();Core.cues.forEach(c=>{c.k=tokens(c.t);if(c.song)return;c.k.forEach(x=>{if(x.w)words.set(x.s,(words.get(x.s)||0)+1)});for(const ch of (c.k.length&&c.k[0].sfx?c.t:c.t.replace(TAG,'')).match(/[\u4e00-\u9fff々]/g)||[])kanji.set(ch,(kanji.get(ch)||0)+1)})}
function stacked(title,map,kind){const c=[0,0,0,0,0];let occ=0,ok=0;for(const[k,n]of map){const l=lvOf(kind,k);c[l]++;occ+=n;if(l>=3)ok+=n}const t=map.size||1;
 return`<div><div class="mt"><b>${title}</b><span>${occ?Math.round(ok/occ*100):0}% understood, ${c[4]}/${map.size} known</span></div><div class="bar">${c.map((n,i)=>`<i class="b${i}" style="width:${n/t*100}%" title="${LV[i]}: ${n}"></i>`).join('')}</div></div>`}
const single=(t,p,s)=>`<div><div class="mt"><b>${t}</b><span>${s}</span></div><div class="bar"><i class="bx" style="width:${p}%"></i></div></div>`;
function meters(){const{u,p,m}=S.ls,n=u+p+m,sp=S.sp;
 $('#mt').innerHTML=stacked('Words',Core.words,'w')+stacked('Kanji',Core.kanji,'k')+single('Listening',n?Math.round((u+p/2)/n*100):0,n?`${n} lines rated`:'blind mode')+single('Speaking',sp.n?Math.round(sp.sum/sp.n*100):0,sp.n?`${sp.n} tries`:'no tries yet')}
