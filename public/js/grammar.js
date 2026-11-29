/* ---------- verb grammar helper ---------- */
const IR='いきしちにひみりぎじびぴ',ER='えけげせぜてでねへべぺめれ',KJ=/[\u4e00-\u9fff]/;
const GI={い:'う',き:'く',ぎ:'ぐ',し:'す',ち:'つ',に:'ぬ',び:'ぶ',み:'む',り:'る'},GA={わ:'う',か:'く',が:'ぐ',さ:'す',た:'つ',な:'ぬ',ば:'ぶ',ま:'む',ら:'る'};
const IV={う:'い',く:'き',ぐ:'ぎ',す:'し',つ:'ち',ぬ:'に',ぶ:'び',む:'み',る:'り'},AV={う:'わ',く:'か',ぐ:'が',す:'さ',つ:'た',ぬ:'な',ぶ:'ば',む:'ま',る:'ら'};
const TE={う:['って','った'],つ:['って','った'],る:['って','った'],ぬ:['んで','んだ'],ぶ:['んで','んだ'],む:['んで','んだ'],く:['いて','いた'],ぐ:['いで','いだ'],す:['して','した']};
const ich=l=>ER.includes(l)||KJ.test(l);
function analyze(key,s){
 const P=[[/^(.+?)(ませんでした)/,'polite past negative','i',''],[/^(.+?)(ました)/,'polite past','i','ppast'],[/^(.+?)(ません)/,'polite negative','i','pneg'],[/^(.+?)(ましょう)/,'polite "let\'s" form','i',''],[/^(.+?)(ます)/,'polite form (ます-form)','i','masu'],[/^(.+?)(たい)/,'"want to" form (たい)','i','tai'],[/^(.+?)(なかった)/,'plain past negative','a',''],[/^(.+?)(ない)/,'plain negative (ない-form)','a','neg'],[/^(.+?)(って|った)/,'','tt'],[/^(.+?)(んで|んだ)/,'','nb'],[/^(.+?)(いて|いた)/,'','k'],[/^(.+?)(いで|いだ)/,'','g'],[/^(.+?)(して|した)/,'','s'],[/^(.+?)(て|た)/,'','e']];
 for(const[re,form,kind,fk]of P){const m=s.match(re);if(!m||m[1].length>Math.min(key.length,7))continue;const x=m[1],l=x.slice(-1),alts=[];let d=null,f=form,k=fk;
  if(kind==='i'){if(x==='し')d='する';else if(x==='来')d='来る';else if(GI[l]&&!(x.length===1&&IR.includes(l))){d=x.slice(0,-1)+GI[l];if(x.length>1)alts.push(x+'る')}else if(ich(l)||IR.includes(l))d=x+'る'}
  else if(kind==='a'){if(x==='し')d='する';else if(x==='こ'||x==='来')d=x==='来'?'来る':'くる';else if(GA[l])d=x.slice(0,-1)+GA[l];else if(ich(l)||IR.includes(l))d=x+'る'}
  else{const te=/[てで]$/.test(m[2]);f=te?'て-form':'plain past (た-form)';k=te?'te':'past';
   if(kind==='tt'){d=x+'う';alts.push(x+'つ',x+'る')}else if(kind==='nb'){d=x+'む';alts.push(x+'ぶ',x+'ぬ')}else if(kind==='k')d=x+'く';else if(kind==='g')d=x+'ぐ';
   else if(kind==='s'){d=x+'す';alts.push(x+'する')}else if(x==='き'||x==='来')d=x==='来'?'来る':'くる';else if(ich(l)||IR.includes(l))d=x+'る'}
  if(d)return{d,alts,form:f,fk:k,how:`${x} + ${m[2]}`}}
 const dm=key.match(/^(.+?[うくぐすつぬぶむる])[よねかわぞぜさ]*$/);
 if(dm&&dm[1].length>=2&&dm[1].length<=6&&!/ます$/.test(dm[1]))return{d:dm[1],alts:[],form:'dictionary (plain) form',fk:'dict',how:''};return null}
function vtype(d){if(/する$/.test(d))return'suru';if(d==='くる'||d==='来る')return'kuru';const l=d.slice(-1),p=d.slice(-2,-1);
 if(l!=='る')return'godan';if(ER.includes(p))return'ichi';if(IR.includes(p))return'ichi?';if(KJ.test(p))return'ambi';return'godan'}
function conj(d,t){const b=d.slice(0,-1),l=d.slice(-1);let i,a,te;
 if(t==='suru'){const p=d.slice(0,-2);i=a=p+'し';te=[p+'して',p+'した']}
 else if(t==='kuru'){const k=d[0]==='来'?'来':null;i=k||'き';a=k||'こ';te=[i+'て',i+'た']}
 else if(t==='godan'){i=b+IV[l];a=b+AV[l];te=/[行い]く$/.test(d)&&d.length<=2||/行く$/.test(d)?[b+'って',b+'った']:[b+TE[l][0],b+TE[l][1]]}
 else{i=a=b;te=[b+'て',b+'た']}
 return[['Dictionary (plain)',d,'dict'],['Polite',i+'ます','masu'],['Polite negative',i+'ません','pneg'],['Polite past',i+'ました','ppast'],['Plain negative',a+'ない','neg'],['Plain past',te[1],'past'],['て-form',te[0],'te'],['Want to (たい)',i+'たい','tai']]}
function gram(key,s){const g=analyze(key,s);if(!g)return'';const t=vtype(g.d),c=conj(g.d,t),ic='Ichidan: drop る, then add the ending ('+g.d.slice(0,-1)+'ます, '+g.d.slice(0,-1)+'ない, '+g.d.slice(0,-1)+'た, '+g.d.slice(0,-1)+'て).';
 const tn={ichi:'an ichidan (る-verb)','ichi?':'probably an ichidan (る-verb)',ambi:'either ichidan or godan',godan:'a godan (う-verb)',suru:'the irregular verb する',kuru:'the irregular verb くる'}[t];
 const rule={ichi:ic,'ichi?':ic+' A few る-verbs after い or え sounds are godan (かえる, はいる, きる), so confirm on Jisho.',ambi:ic+' Kanji plus る can be ichidan (見る) or godan (取る), so confirm on Jisho.',
  godan:'Godan: the last kana moves along its row. ます and たい use the い-row (く→き). ない uses the あ-row (く→か, but う→わ). て/た depend on the ending: う・つ・る → って/った, ぬ・ぶ・む → んで/んだ, く → いて/いた, ぐ → いで/いだ, す → して/した.',
  suru:'する is irregular: します, しない, した, して. Many nouns take it: 勉強する, 料理する.',kuru:'くる (来る) is irregular: きます, こない, きた, きて. The kanji 来 is read differently in each form.'}[t];
 const tip={masu:'Polite style, for teachers, strangers and formal moments.',ppast:'Polite style, past tense.',pneg:'Polite style, negative.',dict:'Plain style: casual speech with friends and family, and the form listed in dictionaries. Often followed by よ or ね.',neg:'Plain style, negative.',past:'Plain style, past tense.',te:'Links actions and makes requests: 〜てください, 〜ている.',tai:'Masu-stem + たい means "want to do".'}[g.fk]||'';
 return`<div class="gram"><b>Possible verb form</b><p><span class="jp">${esc(key)}</span> looks like the ${g.form} of <b class="jp">${esc(g.d)}</b>, ${tn}.</p>${g.how?`<p class="sub">Built from ${esc(g.how)}</p>`:''}${tip?`<p>${tip}</p>`:''}<table class="ct">${c.map(([n,x,f])=>`<tr class="${f===g.fk?'me':''}"><td>${n}</td><td class="jp">${esc(x)}</td></tr>`).join('')}</table><p class="sub">${rule}</p>${g.alts.length?`<p class="sub">Other readings of the stem: ${esc(g.alts.join(', '))}</p>`:''}<p class="sub">If this word is not a verb, ignore this box.</p></div>`}
