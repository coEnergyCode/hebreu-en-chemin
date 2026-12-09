
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 fete:'M12 2c-5 5-2 7 0 7s5-2 0-7ZM12 10v11M8 22h8M3 9v2q0 7 9 7t9-7V9M6 9v2q0 4 6 4t6-4V9M9 9v2q0 1 3 1t3-1V9',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 close:'M6 6l12 12M6 18 18 6',sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 mime:'M8 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0ZM3 12l5-3h6l6-5M11 9v6l-5 6M11 15l4 1 3 5',
 heart:'M12 21 3.8 12C-1 6 6.7.5 12 6c5.3-5.5 13 0 8.2 6Z',
 mould:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
 words:'M4 4h16v13H9l-5 4ZM8 9h8M8 13h5',
 duo:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a8 7 0 0 1 16 0M17 5a4 4 0 0 1 0 7M19 14q3 1 3 6',
 game:'m12 2.6 2.9 6.1 6.7 1-4.9 4.7 1.2 6.7-5.9-3.2-6 3.2 1.3-6.7-5-4.7 6.7-1Z',
 swap:'M4 7h15l-4-4M20 17H5l4 4',redo:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 transform:'M3 12h17M13 5l7 7-7 7',play:'M6 4v16l13-8Z',hide:'M3 3l18 18M10 5q7-2 12 7l-3 4M6 7l-4 5q6 9 14 6M10 10q-2 5 4 4',
 eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 print:'M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v7H6ZM17 11h1',
 dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 8h.1M16 8h.1M8 16h.1M16 16h.1M12 12h.1'
};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='dice'?2.2:1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
$$('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
const H=(s,c='')=>`<span class="he ${c}" lang="he" dir="rtl">${s}</span>`, inline=s=>H(s,'inline-he'), P=(s,c='')=>`<span class="phon ${c}">${s}</span>`;
function button(act,txt,cls='',attrs=''){return `<button type="button" data-do="${act}" class="${cls}" ${attrs}>${txt}</button>`}
function toggle(act,label,pressed,cls=''){return button(act,label,cls,`aria-pressed="${pressed}"`)}
const legend=`<div class="legend"><span><b class="root"></b>Lettres de la racine</span><span><b class="extra"></b>Lettres ajoutées</span></div>`;
const heading=(h,p,m='')=>`<div class="heading"><div><h2>${h}</h2><p>${p}</p></div>${m}</div>`;
const next=(i,txt,caption)=>`<div class="next"><span>${txt}</span>${button('tab:'+i,caption,'primary')}</div>`;
const check=(id,label,state)=>`<label class="check"><input type="checkbox" id="${id}" ${state?'checked':''}>${label}</label>`;
const pick=(n,old=-1)=>{let j=Math.floor(Math.random()*(old===-1?n:n-1));return old!==-1&&j>=old?j+1:j};
const audio={...window.ARCHIVES};let active=null, playing=null, msgTimer;
function notify(msg){const e=$('#alerte');e.textContent=msg;e.hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>e.hidden=true,3200)}
function stop(){if(active){active.ontimeupdate=null;active.pause();active=null}if(playing?.matches('.fete-play'))suivreFete(-1);if(playing){playing.classList.remove('playing');if(playing.matches('.dialogue-play'))playing.querySelector('span').textContent='Écouter le dialogue';playing=null}}
function hear(id,label=''){return id&&audio[id]?button('hear:'+id,icon('sound'),'listen',`title="Écouter ${label}" aria-label="Écouter ${label}"`):''}
function say(id,el){
 if(active&&playing===el){stop();return}
 stop();const parts=id.split('+');if(parts.some(k=>!audio[k]))return;
 const a=new Audio();active=a;playing=el;el.classList.add('playing');if(el.matches('.dialogue-play'))el.querySelector('span').textContent='Arrêter le dialogue';
 function part(){
  if(a!==active)return;
  if(!parts.length){stop();return}
  a.src=audio[parts.shift()];a.play().catch(()=>{if(a===active){stop();notify('La lecture a échoué. Vérifie le son de ton appareil.')}})
 }
 if(id==='fete-dialogue'){a.ontimeupdate=()=>{if(a===active)suivreFete(a.currentTime)};suivreFete(0)}
 a.onended=part;part()
}
function sequence(keys,label){
 const mix=prisesFete[keys.join('+')];
 if(mix&&audio[mix]&&keys.every(k=>audio[k]===window.ARCHIVES[k]))return hear(mix,label);
 return keys.length&&keys.every(k=>audio[k])?button('hear:'+keys.join('+'),icon('sound'),'listen',`title="Écouter ${label}" aria-label="Écouter ${label}"`):''}
function localAudio(){
 if(!window.indexedDB)return;
 let req;try{req=indexedDB.open('hebreu-infinitif-1',1)}catch{return}
 req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('prises'))db.createObjectStore('prises')};
 req.onsuccess=()=>{const db=req.result,tx=db.transaction('prises','readonly'),cur=tx.objectStore('prises').openCursor();let changed=false;cur.onsuccess=()=>{const c=cur.result;if(!c)return;if(c.value instanceof Blob && PRISES.some(x=>x.id===c.key)){audio[c.key]=URL.createObjectURL(c.value);changed=true}c.continue()};tx.oncomplete=()=>{db.close();if(changed)draw()}};
}
function colour(word,mask,animate=false){let rank=0;return Array.from(word).map((t,i)=>{const stem=mask[i]==='1';return `<span class="${stem?'root':'extra'}${animate?' letter':''}"${stem&&animate?` data-rank="${rank++}"`:''}>${t}</span>`}).join('')}
function present(v,f,animate=false){return colour(v.forms[f],(v.id==='build'||v.id==='mistake')&&f>1?'10100':v.present,animate)}
function infinitive(v,a=false){return colour(v.inf,v.mask,a)}
function want(f){return colour(VOULOIR[f],f<2?'1011':'10100')}
function wantPh(f){return f<2?'ro-ts<b class="violet">'+VPH[f].slice(-1)+'</b>':'ro-ts<b class="green">'+VPH[f].slice(5)+'</b>'}
function pron(v,f){let ph=v.ph[f];if(f>1)return ph;if(['build','mistake'].includes(v.id))return ph.slice(0,-1)+`<b class="violet">${ph.slice(-1)}</b>`;return f===1?ph.slice(0,-2)+'<b class="green">et</b>':ph}
const groups=['Masculin singulier','Féminin singulier','Masculin pluriel','Féminin pluriel'];
const tabs=[['revision','On mime','mime'],['vouloir','Vouloir','heart'],['moule','Le moule','mould'],['phrases','Mes phrases','words'],['dialogue','À deux','duo'],['defis','Les défis','game'],['mots','Les mots','book'],['hanoukka','Hanoukka','fete']];
const order=[0,1,2,6,3,4,7,5];
let tab=2;
function readHash(){enClasse=['#classe','#revision'].includes(location.hash);if(location.hash==='#classe'){tab=4;return}if(location.hash==='#aller'){tab=2;vi=5;reveal=true;return}if(location.hash==='#moule'&&vi===5)vi=0;const i=tabs.findIndex(x=>x[0]===location.hash.slice(1));const t=topicKeys.indexOf(location.hash.slice(1));if(t>=0){topic=t;tab=6}else tab=i<0?2:i}
function move(i){if(i===0)enClasse=true;tab=i;history.pushState(null,'','#'+(i===6?topicKeys[topic]:i===4&&enClasse?'classe':i===2&&vi===5?'aller':tabs[i][0]));draw();if($('#nav').getBoundingClientRect().top<0)$('#nav').scrollIntoView({block:'start'});$('#nav button[aria-current]').focus({preventScroll:true})}
window.addEventListener('popstate',()=>{readHash();draw()});
function draw(){
 stop();feteIntro(tab===7);$('#fete-audio').innerHTML=hear('fete-hanoukka','Hanoukka');$('#question-audio').innerHTML=hear('question-f','la question');
 $('#nav').innerHTML=order.map(i=>button('tab:'+i,icon(tabs[i][2])+tabs[i][1],'',i===tab?'aria-current="page"':'')).join('');
 $('#atelier').innerHTML=`<div class="panel">${[revision,vouloir,moule,creation,dialogue,quiz,wordLesson,hanoukka][tab]()}</div>`;
}
function update(){stop();$('#atelier .panel').innerHTML=[revision,vouloir,moule,creation,dialogue,quiz,wordLesson,hanoukka][tab]()}
let mime={deck:[1,3,0,4,2,5],pos:0,subject:1,step:0};
function revision(){
 const m=mime,v=VERBES[m.deck[m.pos]],f=m.subject;const secret=m.step===0,show=m.step===1,done=m.step===3;
 const plural=f>1;
 const action=v.id==='ride'?'du vélo':v.id==='laugh'||v.id==='mistake'?'':v.comp[0][2];
 const fr=SUJETS[f][2]+' '+v.pf[+plural]+(action?' '+action:'')+'.';
 const heComp=[2,4].includes(m.deck[m.pos])?'':v.comp[0][0],phComp=heComp?v.comp[0][1]:'';
 const first=secret?`<span class="symbol">${icon('mime')}</span><h3>À toi de mimer</h3><p class="muted">Prends l’écran pour toi. Regarde ton verbe sans le montrer aux autres.</p>${button('mime-show',icon('eye')+'Voir ma carte','primary')}`:show?`<h3>${v.fr}</h3><p>${v.mime}</p>${button('mime-hide',icon('hide')+'Cacher ma carte','primary')}`:`<p class="kicker">La classe a la parole</p>${H(SUJETS[f][0]+' …','big-he')}<p>Fais le geste. La classe complète la phrase à voix haute.</p>${button('mime-answer','Découvrir la réponse','primary')}`;
 const answer=`<div class="row centred"><span class="small">${groups[f]}</span>${hear('mime-'+m.deck[m.pos]+'-'+f,'la phrase au présent')}</div>${H(SUJETS[f][0]+' '+present(v,f)+(heComp?' '+heComp:'')+'.','mid-he')}${P([SUJETS[f][1],pron(v,f),phComp].filter(Boolean).join(' '),'bigphone')}<p>${fr}</p>${button('mime-next',m.pos===5?'Rejouer les six mimes':'Mime suivant','primary')}`;
 return heading('Un geste, quatre voix','Une personne mime. Les autres décrivent le geste, puis changent de sujet.',`<span class="tag">Mime ${m.pos+1} sur 6</span>`)+
 `<div class="two"><div class="box flash middle">${done?answer:first}</div><div class="box stack"><h3>Qui fait le geste ?</h3><div class="want-grid">${SUJETS.slice(0,4).map(([h,p,fr],i)=>toggle('mime-sub:'+i,H(h)+`<span class="small">${fr}</span>`,i===f)).join('')}</div><p class="small">Essaie les quatre sujets avec le même geste. Quel féminin entends-tu&nbsp;?</p></div></div>
 <div class="note row spread" style="margin-top:17px"><div><b>Le vélo de la dernière séance</b><br>Écoute les deux phrases. Qui a un vélo à sa disposition, Élise ou Chloé&nbsp;?</div><div class="row">${hear('x-scene-bike-0','la première phrase')}${hear('x-scene-mistake-1','la seconde phrase')}${button('rev-key',revKey?'Masquer':'Vérifier')}</div>${revKey?`<div style="width:100%">${inline('יש אופניים לאליז.')} &nbsp; Élise a un vélo. &nbsp; ${inline('אין אופניים לקלואה.')} &nbsp; Chloé n’en a pas.</div>`:''}</div>`+
 next(1,'Du geste à l’envie de faire quelque chose.','Découvrir « vouloir »')
}
let revKey=false, wf=0, compare=false;
function vouloir(){
 const f=wf;
 return heading('Même écriture, deux prononciations','Passe de « il » à « elle ». Comment lis-tu la fin de רוצה ? ',legend)+
 `<div class="two"><div class="want-grid">${VOULOIR.map((x,i)=>toggle('wf:'+i,`<span class="small">${VF[i]}</span>${H(SUJETS[i][0]+' '+want(i))}${P(SUJETS[i][1]+' '+wantPh(i))}`,i===f)).join('')}</div>
 <div class="box voice"><div class="row"><span class="kicker" style="margin:0">Racine ${inline('רצה')}</span>${hear('vouloir-'+f,VPH[f])}</div>
 ${H(SUJETS[f][0]+' '+want(f)+' ללמוד עברית.','mid-he')}${P(SUJETS[f][1]+' '+wantPh(f)+' lil-mod ivrit','bigphone')}<p>${VF[f]} apprendre l’hébreu.</p>${hear('modele-'+f,'la phrase')}
 ${button('compare',compare?'Masquer la comparaison':'Comparer avec « construire »','')}</div></div>
 ${compare?`<div class="box stack" style="margin-top:15px"><div class="row centred">${H(SUJETS[f][0]+' '+present(VERBES[3],f))}${P(pron(VERBES[3],f),'bigphone')}${hear('v-build-'+f,'construire')}<span>·</span>${H(SUJETS[f][0]+' '+want(f))}${P(wantPh(f),'bigphone')}${hear('vouloir-'+f,VPH[f])}</div><p class="center">Comme <b>bo-né / bo-na</b>, on entend <b>ro-tsé / ro-tsa</b>. Pour ces deux verbes, les lettres du singulier restent identiques.</p></div>`:''}
 <div class="note" style="margin-top:16px"><strong>Qu’est-ce qui reste fixe&nbsp;?</strong> Change de sujet. Le verbe « vouloir » s’accorde, puis ${inline('ללמוד')} garde toujours la même forme. C’est l’infinitif.</div>`+next(2,'À l’oral, le sujet te donne la clé pour lire רוצה.','Explorer les six infinitifs')
}
let vi=0, reveal=true;
function moule(){
 const v=VERBES[vi];return heading('Du présent à l’infinitif','Choisis une racine. Suis ses lettres bleues quand le verbe change de forme.',legend)+
 `<div class="mould"><div class="verbs">${VERBES.map((b,i)=>toggle('verb:'+i,H(b.root)+`<span>${b.fr}</span>`,vi===i,'verb')).join('')}</div>
 <div class="box workbench"><div class="bench-title"><h3>${v.fr} ${H(v.root)}</h3>${button('hideinf',icon(reveal?'hide':'eye')+(reveal?'Masquer':'Révéler'),'quiet')}</div>
 <div class="pair"><div class="well source"><div class="small">Il · Présent</div>${H(present(v,0,true))}${P(v.ph[0])}${hear('v-'+v.id+'-0',v.ph[0])}</div>
 <div class="path">${icon('transform')}</div><div class="well target"><div class="small">Infinitif</div>${reveal?H(infinitive(v,true))+P(v.ip)+hear('inf-'+v.id,v.ip):`<span class="hidden-word">?</span>`}</div></div>
 <div class="bottom">${button('morph',icon(reveal?'redo':'play')+(reveal?'Animer le passage':'Passer à l’infinitif'),'primary')}</div>
 <p class="note">${reveal?v.note.replace(/[\u05d0-\u05ea]+/g,x=>inline(x)):'Commence par un ל. Quelles lettres de la racine penses-tu retrouver dans l’infinitif ?'}</p></div></div>`+
 (reveal&&v.id==='go'?allerExplication():'')+
 next(6,'Dans ces six infinitifs, la première lettre ל est toujours ajoutée.','Découvrir les mots du cours')
}
function animate(){
 if(!reveal){reveal=true;update()}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
 const from=$$('.source [data-rank]'),to=$$('.target .letter'),v=VERBES[vi];
 const offset=v.id==='go'?1:0;
 if(offset){for(const x of [from[0],$('.source .extra')])x?.animate([{opacity:1},{opacity:.19,offset:.35},{opacity:.19,offset:.75},{opacity:1}],{duration:1540})}
 to.forEach((el,i)=>{el.getAnimations().forEach(a=>a.cancel());if(el.classList.contains('root')){
 const origin=from[Number(el.dataset.rank)+offset],a=origin.getBoundingClientRect(),b=el.getBoundingClientRect();
 const tr=`translate(${a.left-b.left}px,${a.top-b.top}px)`;
 el.classList.add('moving');el.animate([{transform:tr,offset:0},{transform:`translate(${(a.left-b.left)*.48}px, -24px)`,offset:.53},{transform:'translate(0,0)',offset:1}],{duration:880,delay:i*65,easing:'ease-in-out',fill:'backwards'})
 }else el.animate([{opacity:0,transform:'translateY(-13px)'},{opacity:1,transform:'none'}],{duration:380,delay:890+i*50,fill:'backwards'})});
}
let builder={s:1,v:0,c:0,neg:false,test:false,solved:false};
function select(id,label,opts,n){return `<label class="field">${label}<select id="${id}">${opts.map(([i,x])=>`<option value="${i}" ${i===n?'selected':''}>${x}</option>`).join('')}</select></label>`}
function sentenceAudio(p){return PRISES.find(x=>x.he===p.he&&x.phon===p.phon)?.id}
function composedAudio(p,s,v,c,neg){
 const id=sentenceAudio(p);
 if(id&&audio[id])return hear(id,'la phrase');
 const full=['phrase',s,v,c,Number(neg)].join('-');
 if(audio[full])return hear(full,'la phrase');
 const endings=[[['w-v-hebrew'],['w-v-physics']],[['mot-7','w-v-bicycle'],['mot-7','mot-8']],[['mot-9'],['mot-10','x-elise'],[]],[['w-v-house'],['w-v-bicycle']],[[],['mot-11']],[['mot-14'],['mot-15'],['mot-12']]];
 if(s>=debutClasse){
  const debut=SUJETS[s][4],suite=[...(neg?['mot-1']:[]),'vouloir-'+SUJETS[s][3],'inf-'+VERBES[v].id,...endings[v][c]];
  if(audio[debut])return sequence([debut,...suite],'la phrase');
  return `<div class="row prenom-son">${sequence(suite,'la suite après le prénom')}<span>Lis le prénom, puis écoute la suite.</span><a href="enregistrement.html#${debut}">Enregistrer le prénom</a></div>`;
 }
 return sequence([SUJETS[s][4]||'mot-16',...(neg?['mot-1']:[]),'vouloir-'+SUJETS[s][3],'inf-'+VERBES[v].id,...endings[v][c]],'mot à mot');
}
function creation(){
 const {s,v,c,neg,test,solved}=builder, b=VERBES[v], [su,ph,fr,f]=SUJETS[s],p=phrase(s,v,c,neg),comp=b.comp[c][0];
 const sh=test&&!solved;
 const answer=H([su,neg?'לא':'',want(f),infinitive(b),comp].filter(Boolean).join(' ')+'.','big-he')+P(p.phon,'bigphone')+`<div class="fr">${p.fr}</div>`+composedAudio(p,s,v,c,neg);
 return heading('Construis ta phrase','Change le sujet, puis essaie la forme négative. Que devient l’infinitif ?',legend)+
 `<div class="box"><div class="form-grid">${select('subject','Qui ?',SUJETS.map((a,i)=>[i,a[2]+' · '+a[0]]),s)}
 ${select('action','Quelle action ?',VERBES.map((a,i)=>[i,i===1?'Chevaucher, rouler':a.fr]),v)}
 ${select('complement','Quel complément ?',b.comp.map((a,i)=>[i,a[2]||'Sans complément']).filter(([i])=>v!==2||i===2||(i===0?f>=2:![13,14].includes(s))),c)}</div>
 ${s>=debutClasse?`<div class="row sujet-accord"><span>Accord avec ${fr}</span>${accordChoix(s)}</div>`:''}
 <div class="row spread" style="margin-top:17px"><div class="row">${check('neg','Forme négative',neg)}${check('test','À moi de traduire',test)}</div>${button('random',icon('dice')+'Au hasard')}</div>
 <div class="sentence" aria-live="polite">${sh?`<span class="kicker">À toi de le dire en hébreu</span><h3>${p.fr}</h3>${button('solution','Voir la réponse','primary')}`:answer}</div>
 <div class="challenge" style="margin-top:18px"><span class="small">On entend <strong>${VPH[f]}</strong>. ${neg?'Place לא juste avant « vouloir ».':'Essaie avec un autre sujet.'}</span>${button('switch',icon('swap')+'Changer de sujet')}</div></div>`+
 `<div class="wordlinks">${v===5&&!sh?button('aller','Pourquoi ללכת ?','wordjump'):''}${neg?vocabJump(0,'Pourquoi לא ?'):''}${v===5&&c===2?vocabJump(3,'Les deux ה de הביתה'):v===2&&c===0?vocabJump(2,'Décomposer ביחד',2):v===2&&c===1?vocabJump(2,'Que signifie עם ?',3):v===1?vocabJump(2,'Pourquoi על ?',1):v===4&&c===1?vocabJump(2,'Que signifie שוב ?',4):''}</div>`+
 `<div class="next"><span>${enClasse?'À deux, l’un pose la question et l’autre répond en hébreu.':'Choisis un rôle et réponds à voix haute avant de vérifier ta réplique.'}</span>${button(enClasse?'duo-mode:0':'duo-mode:1',enClasse?'Faire le tour de classe':'Jouer le dialogue','primary')}</div>`
}
let role=0,french=true,opened=new Set(),scene=0;
function dialogue(){
 if(enClasse)return ongletsDuo()+tourDeClasse();
 const mode=['Lire ensemble','Je joue Chloé','Je joue Élise'];
 const script=DIALOGUE.map(([name,he,ph,fr],i)=>{
 const hiding=(role===1&&i%2===0||role===2&&i%2===1)&&!opened.has(i);
 return `<div class="speech ${i%2?'alt':''}"><span class="avatar" aria-hidden="true">${name[0]}</span><div class="bubble"><div class="row spread"><h3>${name}</h3>${hiding?'':hear('scene-'+i,'la réplique de '+name)}</div>${hiding?`<div class="action">${button('line:'+i,'Révéler ma réplique')}</div>`:H(he)+P(ph)}${french?`<p class="text">${fr}</p>`:''}</div></div>`}).join('');
 const subjects=[['Chloé a un vélo, Élise n’en a pas. Inversez les rôles et changez la fin.','אופניים','אין לי','יש לך'],['Vous voulez apprendre l’hébreu ensemble. Où voulez-vous aller ?','ללמוד','עברית','לאוניברסיטה'],['Une personne veut aller au théâtre, l’autre veut faire du vélo. Trouvez une solution.','ללכת','לתיאטרון','לרכוב']];
 const ex=subjects[scene];
 return ongletsDuo()+heading('Le vélo de Chloé','Choisis un rôle. Dis ta réplique de mémoire, puis révèle-la pour vérifier.')+
 `<div class="box"><div class="scene-tools row spread"><div class="seg">${mode.map((n,i)=>toggle('role:'+i,n,i===role)).join('')}</div>${check('french','Traduction',french)}</div>${role===0?`<div class="row full-dialogue">${button('hear:dialogue',icon('sound')+'<span>Écouter le dialogue</span>','dialogue-play')}</div>`:''}<div class="wordlinks">${vocabJump(0,'לא ou אין ?')}${vocabJump(1,'לי et לך')}${vocabJump(2,'אז · alors',0)}${vocabJump(2,'על · sur',1)}</div>${script}
 <div class="row spread" style="margin-top:19px">${button('restart-scene',icon('redo')+'Recommencer')}${button('roles',icon('swap')+'Échanger les rôles')}</div></div>
 <div class="note" style="margin-top:16px"><b>Et si tu poses la question à un garçon&nbsp;?</b><div class="row" style="margin:7px 0">${inline('מה אתה רוצה לעשות?')}${P('ma a-ta ro-tsé la-a-sot ?')}${hear('question-m','la question au masculin')}</div><div class="row">${inline('מה את רוצה לעשות?')}${P('ma at ro-tsa la-a-sot ?')}${hear('question-f','la question au féminin')}</div><p style="margin-top:8px">Dans ${inline('יש לך')}, lis <b>lakh</b> si tu parles à une fille et <b>lekha</b> si tu parles à un garçon. ${inline('לעשות')} veut dire « faire ».</p></div>
 <div class="box stack" style="margin-top:16px"><div class="row spread"><h3>À vous d’inventer la suite</h3>${button('improv','Autre situation')}</div><p>${ex[0]}</p><div class="tags">${ex.slice(1).map(x=>`<span class="tag">${inline(x)}</span>`).join('')}</div></div>`+
 next(7,'Retrouve Chloé et Élise pour la fête des lumières.','Découvrir Hanoukka')
}

const questions=[
 ['Élise parle. Comment prononce-t-elle רוצה ?', 'אני רוצה ללמוד עברית.', ['ro-tsé','ro-tsa','ro-tsot'],1,'Élise parle d’elle-même. Au féminin singulier, on dit ro-tsa.'],
 ['Elles veulent apprendre l’hébreu.','הן … ללמוד עברית.', ['רוצות','רוצה','רוצים'],0,'Avec הן, « vouloir » prend la terminaison ות.'],
 ['Ils veulent aller au théâtre.','הם … ללכת לתיאטרון.', ['רוצה','רוצות','רוצים'],2,'הם est masculin pluriel. On dit hém ro-tsim.'],
 ['Il veut apprendre l’hébreu.','הוא רוצה … עברית.', ['לומד','ללמוד','לומדים'],1,'Après רוצה, utilise l’infinitif. Le second ל appartient à la racine למד.'],
 ['Chloé veut faire du vélo.','קלואה רוצה … על אופניים.', ['לרכוב','רוכבת','לבנות'],0,'Le כ de לרכוב se prononce « k ». On lit lir-kov.'],
 ['Elles veulent construire une maison.','הן רוצות … בית.', ['בונות','לבנות','בונה'],1,'Dans לבנות, la fin ות appartient à l’infinitif. Seul רוצות s’accorde avec הן.'],
 ['Il ne veut pas se tromper.','הוא לא רוצה …', ['טועה','לצחוק','לטעות'],2,'טועה devient לטעות. Le ה disparaît comme dans לבנות.'],
 ['Chloé et Élise veulent rire ensemble.','קלואה ואליז רוצות … ביחד.', ['לצחוק','צוחקות','ללכת'],0,'Le ו de לצחוק se place après le ח. On dit lits-khok.'],
 ['Dis à une fille « Tu veux aller à l’université. »','את רוצה … לאוניברסיטה.', ['הולכת','ללכת','ללמוד'],1,'Le ה de הלך tombe et on ajoute ת à la fin. Devant la base לכת, on ajoute le ל de l’infinitif. On lit la-lè-khet.'],
 ['Comment demandes-tu à Chloé si elle a un vélo ?', '… אופניים?', ['אין לי','יש לי','יש לך'],2,'יש לך se lit yésh lakh quand on s’adresse à Chloé.'],
 ['Complète la réponse de Chloé.','לא, … אופניים.', ['אין לי','אני לא','אין לך'],0,'לא répond « non ». Pour nier la possession, יש לי devient אין לי. Chloé n’a pas de vélo.'],
 ['Elles ne veulent pas se tromper.','הן … לטעות.', ['רוצות לא','לא רוצות','לא רוצים'],1,'Place לא avant רוצות pour nier l’envie. L’infinitif reste intact.']
];
let qpos=0,answer=-1,errors=[],qorder=questions.map((_,i)=>i);
let longKey=false;
function quiz(){
 const size=qorder.length, over=qpos>=size, q=questions[qorder[qpos]],done=answer!==-1,ok=done&&q&&answer===q[3];
 const head=heading('À toi de jouer','Choisis une réponse. Chaque défi est suivi d’une explication.',button('reset',icon('redo')+'Recommencer'));
 let part='';
 if(over){
 part=`<div class="box middle center"><h3>${errors.length?'Encore un peu de pratique':'Bravo, tout est juste !'}</h3><div class="summary">${size-errors.length} / ${size}</div><p>Bonnes réponses sur cette série</p><div class="row centred">${errors.length?button('retry','Reprendre mes erreurs','primary'):''}${button('reset','Refaire les douze défis')}</div></div>`;
 }else{
 const line=done?q[1].replace('…',q[2][q[3]]):q[1];
 const qSound=['phrase-5-0-0-0','modele-3','phrase-2-5-1-0','modele-0','phrase-12-1-0-0','phrase-3-3-0-0','phrase-0-4-0-1','phrase-14-2-0-0','phrase-7-5-0-0','scene-1','scene-2','phrase-3-4-0-1'][qorder[qpos]];
 part=`<div class="box quiz"><div class="row spread"><strong>Défi ${qpos+1} sur ${size}</strong><span class="small">${qpos+(done?1:0)-errors.length} bonne${qpos+(done?1:0)-errors.length===1?'':'s'} réponse${qpos+(done?1:0)-errors.length===1?'':'s'}</span></div><div class="progress"><div style="width:${(qpos+(done?1:0))/size*100}%"></div></div>
 <div class="prompt center"><h3>${q[0]}</h3>${H(line,'mid-he')}</div><div class="options">${q[2].map((x,i)=>button('answer:'+i,/[\u05d0-\u05ea]/.test(x)?H(x):`<b>${x}</b>`,done?(i===q[3]?'good':i===answer?'bad':''):'',done?'disabled':'')).join('')}</div>
 ${done?`<div class="feedback ${ok?'good':'bad'}" role="status"><strong>${ok?'Bien joué !':'La bonne réponse est '+(/[\u05d0-\u05ea]/.test(q[2][q[3]])?inline(q[2][q[3]]):q[2][q[3]])+'.'}</strong><p>${q[4].replace(/[\u05d0-\u05ea]+/g,x=>inline(x))}</p>${hear(qSound,'le modèle')}${qorder[qpos]===8?button('aller','Revoir la construction de ללכת','wordjump'):''}</div><div class="controls">${button('continue',qpos+1===size?'Voir mon score':'Défi suivant','primary')}</div>`:''}</div>`;
 }
 return head+part+`<div class="box stack quiz" style="margin-top:20px"><h3>Le dernier défi, tous ensemble</h3><p>Une personne commence par ${inline('אני רוצה')}. La suivante ajoute un infinitif et un complément. Une troisième apporte un obstacle avec ${inline('אבל')} (mais) et ${inline('אין לי')}. La classe invente une solution.</p><div class="wordlinks">${vocabJump(2,'אבל · mais',5)}${vocabJump(1,'אין לי · je n’ai pas')}</div>
 <div class="row">${button('long',longKey?'Masquer l’exemple':'Voir un exemple')}${button('tab:3','Essayer dans Mes phrases')}</div>
 ${longKey?`<div class="note"><div class="row">${H('אני רוצה לרכוב על אופניים אבל אין לי אופניים.','mid-he')}${hear('defi','la phrase du défi')}</div>${P('a-ni ro-tsa lir-kov al o-fa-na-yim a-val èn li o-fa-na-yim')}<p>Je veux faire du vélo mais je n’ai pas de vélo.</p><br><div class="row">${H('אז אני רוצה לבנות אופניים!')}${hear('solution-defi','la solution de Chloé')}</div>${P('az a-ni ro-tsa liv-not o-fa-na-yim !','bigphone')}<p>Alors je veux construire un vélo !</p></div>`:''}</div>`
}
const modal=$('#popup');
function openModal(title,content){
 stop();$('#modal-title').textContent=title;$('#modal-body').innerHTML=content;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
const lexicon=[...MOTS_FETE.map(([id,h,p,f])=>[h,p,f,id]),['לי','li','à moi, pour moi','li'],['לך','lekha','à toi, pour toi (masculin)','lekha'],['לך','lakh','à toi, pour toi (féminin)','lakh'],['ל','lé / la','à, pour, vers','p-lamed'],['יחד','ya-khad','ensemble','yachad'],['ב','bé / ba','dans, en, à · lettre de service','p-bet'],['ה','ha','article défini · le, la, les','p-he'],['ה״א המגמה','hé ha-mégama','hé final de direction'],['הבית','ha-ba-yit','la maison','habayit'],['בבית','ba-ba-yit','à la maison, chez soi (position)','babayit'],['ירושלים','yé-rou-sha-la-yim','Jérusalem','w-v-jerusalem'],['ירושלימה','yé-rou-sha-laï-ma','vers Jérusalem (littéraire)','yerushalayma'],['לירושלים','li-rou-sha-la-yim','à Jérusalem (destination courante)','liyerushalayim'],...VOULOIR.map((x,i)=>[x,VPH[i],VF[i],'vouloir-'+i]),...VERBES.map(v=>[v.inf,v.ip,v.id==='ride'?'chevaucher, rouler à vélo':v.fr,'inf-'+v.id]),...NOUVEAUX.map((v,i)=>[...v,'mot-'+i]),...MOTS,...VERBES.flatMap(v=>v.forms.map((x,i)=>[x,v.ph[i],v.fr+' · '+groups[i].toLowerCase(),'v-'+v.id+'-'+i]))];
function search(){
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-’'\s]+/g,'');
 const val=norm($('#find').value),entries=lexicon.filter(a=>a.slice(0,3).some(x=>norm(x).includes(val))||({'יש לך':['yeshlecha','yeshleha','yeshlach'],'לך':['lecha','lach'],'אין':['ein'],'ביחד':['beyachad'],'יחד':['yachad'],'שוב':['shuv','chouv'],'הביתה':['habayta'],'ירושלים':['yerushalayim'],'חנוכה':['hanouka','hanukkah','hanoucca'],'חנוכייה':['hanoukia','hanukkiya'],'שמש':['shamash'],'סופגנייה':['soufganiya'],'סופגניות':['soufganiyot']}[a[0]]||[]).includes(val));
 $('#found').innerHTML=entries.length?entries.map(([h,p,f,id])=>`<div class="wordrow">${H(h)}${P(p)}<span class="meaning">${f}</span>${hear(id,p)}</div>`).join(''):'<p class="note">Aucun mot trouvé. Essaie une partie du mot ou sa transcription.</p>';
}
function lex(){openModal('Les mots du cours',`<input id="find" class="search" type="search" aria-label="Chercher un mot" placeholder="En français, en hébreu ou en transcription"><p class="small">Clique sur un haut-parleur pour écouter la prononciation de Michaël.</p><div class="wordlinks">${vocabJump(0,'לא et אין')}${vocabJump(1,'לי et לך')}${vocabJump(2,'Petit aparté')}${vocabJump(3,'הביתה')}${button('lesson:7','Hanoukka','wordjump')}</div><div id="found"></div>`);$('#find').addEventListener('input',search);search();$('#find').focus()}
function memo(){
 return `<div class="memo">${legend}<h3>Vouloir au présent · ${inline('רצה')}</h3>
 <table><thead><tr>${VF.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody><tr>${VOULOIR.map((x,i)=>`<td>${H(SUJETS[i][0]+' '+want(i))}${P(SUJETS[i][1]+' '+wantPh(i))}</td>`).join('')}</tr></tbody></table>
 <p class="note"><b>Seul « vouloir » s’accorde.</b><br>${inline('היא רוצה ללמוד עברית.')} &nbsp; Elle veut apprendre l’hébreu.<br>${inline('הן רוצות ללמוד עברית.')} &nbsp; Elles veulent apprendre l’hébreu.</p>
 <h3>Les six verbes</h3><table><thead><tr><th>Sens</th><th>Racine</th><th>Présent · il</th><th>Infinitif</th></tr></thead><tbody>${VERBES.map(v=>`<tr><td>${v.id==='ride'?'Chevaucher':v.fr}</td><td>${H(v.root,'root')}</td><td>${H(present(v,0))}${P(v.ph[0])}</td><td>${H(infinitive(v))}${P(v.ip)}</td></tr>`).join('')}</tbody></table>
 <p>Pour dire « faire du vélo », on dit ${inline('לרכוב על אופניים')}. Dans ${inline('ללמוד')} et ${inline('ללכת')}, seul le second ${inline('ל')} appartient à la racine.</p>
 <p class="note"><b>Pourquoi ${inline('ללכת')} ?</b> La racine ${inline('הלך')} suit exceptionnellement le modèle de ${inline('ישב')} (« s’asseoir », ${inline('לשבת')}). La première lettre tombe et on ajoute ${inline('ת')} à la fin. Devant ${inline('ת')}, le ${inline('ך')} s’écrit ${inline('כ')}. On ajoute le préfixe ${inline('ל')} à ${inline('לכת')} et on lit ${inline(infinitive(VERBES[5]))} (la-lè-khet). Le ${inline('ת')} reste au masculin comme au féminin.</p>
 <h3>Jouer la scène</h3><table><tbody>${DIALOGUE.map(([name,he,ph,fr])=>`<tr><td>${name}</td><td>${H(he)}${P(ph)}</td><td>${fr}</td></tr>`).join('')}</tbody></table>
 <p class="small">À une fille, dis <b>at ro-tsa</b> et <b>yésh lakh</b>. À un garçon, dis <b>a-ta ro-tsé</b> et <b>yésh lekha</b>.</p>
 ${wordSheet()}${feteSheet()}<p class="small">Cours de Michaël Cohen · Hébreu en chemin</p></div>`
}
function teacher(){
 const steps=[
 ['10 min','Un geste, quatre voix','Fais regarder la carte à une seule personne, puis cache-la. La classe nomme l’action. Fais varier le sujet, surtout de « elle » à « elles ». Termine avec les deux extraits audio sur les vélos de Chloé et d’Élise.'],
 ['10 min','Faire entendre le féminin','Écris רוצה sans sujet. Demande à deux personnes de le lire. Donne ensuite הוא et היא. Repars de בונה pour qu’ils trouvent ro-tsé et ro-tsa, puis demande les deux pluriels.'],
 ['20 min','De la racine à l’infinitif','Commence par למד. Masque l’infinitif, fais-le deviner puis anime le passage. Reprends רכב et צחק, puis compare בנה et טעה. Compare הלך et ישב. Fais repérer la première lettre qui tombe et le ת ajouté. Demande à la classe lequel des deux ל de ללכת appartient à la racine, puis passe de « il » à « elle ».'],
 ['15 min','Les mots du cours','Consacre 6 minutes à la négation. Fais retrouver la phrase affirmative. Pour nier une présence ou une possession, אין remplace יש. Pour nier ce qu’on dit d’un sujet, on ajoute לא. Compare les deux phrases sur les bougies. Reviens à la réponse de Chloé « לא, אין לי אופניים ». En une minute, reprends seulement les deux exemples לי et לך. Pendant 3 minutes, distingue אבל et אז, puis montre les deux prépositions et les deux adverbes. Garde 5 minutes pour les deux ה. Écris בית. Demande aux étudiants d’ajouter un ה à droite, puis un autre à gauche. Compare בבית et הביתה, puis ירושלים et ירושלימה.'],
 ['10 min','Une même envie, quatre sujets','Affiche « Elle veut apprendre l’hébreu ». Utilise « Changer de sujet » en gardant la même action. Fais lire les phrases, puis cache le modèle avec « À moi de traduire ».'],
 ['10 min','Le tour de classe','Commence par le dialogue enregistré du vélo. Puis, dans « Le tour de classe », demande au premier binôme de jouer la scène. Laisse le temps de répondre avant de révéler la phrase. Inverse les rôles, puis passe au binôme suivant. Avec « Parler de… », fais redire la réponse à la troisième personne.'],
 ['10 min','Hanoukka en classe','Commence par le quatrième soir. Fais compter les flammes et demande pourquoi il y en a cinq. Passe au huitième soir, puis raconte la tradition de la fiole d’huile. Fais lire les cinq mots. Fais écouter les deux lectures de שמש et demande laquelle désigne une bougie. Joue la scène à deux en cachant la dernière réplique de Chloé. Termine par בונה, בונות et רוצות לבנות. Garde les huit défis pour la maison si besoin.'],
 ['5 min','La phrase collective','Un étudiant donne un sujet et le verbe vouloir. Un autre poursuit avec un infinitif. Ajoutez un complément, puis un obstacle avec אבל אין לי. Faites proposer une solution. Garde le quiz de douze questions pour réviser à la maison.']
 ];
 return `<div class="memo"><p class="note"><b>Objectif en 1 h 30</b><br>À la fin de la séance, chaque étudiant sait dire ce qu’il veut faire, interroger son voisin et répondre quand il lui manque quelque chose. La classe réutilise ces phrases pour préparer Hanoukka.</p>${steps.map(([t,h,p],i)=>`<h3><span class="time">${t}</span>${h}</h3><p>${p.replace(/[\u05d0-\u05ea]+(?: [\u05d0-\u05ea]+)*/g,x=>inline(x))}</p>${button('lesson:'+order[i],'Ouvrir « '+tabs[order[i]][1]+' »','link')}`).join('')}
 <h3>Pour les écoutes</h3><p>Dans « Mes phrases », change le sujet ou la négation. Si le prénom manque à l’enregistrement, fais-le lire avant de lancer la suite. Tu peux aussi <a href="enregistrement.html#${classe[0][4]}">enregistrer les prénoms</a> sur cet appareil. Dans « À deux », fais d’abord écouter le dialogue, puis reprends chaque réplique avec la classe. Les phrases sont assemblées à partir des mots enregistrés par Michaël. La <a href="enregistrement.html">page des enregistrements</a> permet de les réécouter et de refaire une prise sur cet appareil. Dans « Hanoukka », écoutez le dialogue en entier ou réplique par réplique. Les <a href="enregistrement.html#fete-hanoukka">mots de la fête</a> peuvent aussi se travailler séparément.</p></div>`
}
function printable(type){
 const title=type==='memo'?'Fiche mémo · Vouloir et l’infinitif':'Déroulé du cours · 1 h 30',html=type==='memo'?memo():teacher();
 $('#papier').innerHTML=`<h2>${title}</h2>${html}`;
 openModal(title,`<div class="row" style="margin-bottom:14px">${button('print',icon('print')+'Imprimer ou enregistrer en PDF','primary')}</div>`+html)
}
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',stop);
function fixBuilder(){if(builder.v===2){if(builder.c===1&&[13,14].includes(builder.s))builder.c=2;if(builder.c===0&&SUJETS[builder.s][3]<2)builder.c=2}builder.solved=false}
document.addEventListener('change',e=>{
 const id=e.target.id,n=+e.target.value,on=e.target.checked;
 if(id==='trans'){document.body.classList.toggle('no-trans',!on);try{localStorage.setItem('hebrew-phon',String(on))}catch{}return}
 if(id==='binome'){tour.index=n;tour.sens=0;tour.revele=false;update();$('#binome').focus({preventScroll:true});return}
 if(id==='french')french=on;
 else if(id==='subject')builder.s=n;
 else if(id==='action'){builder.v=n;builder.c=n===2?2:0;if(n===4)builder.neg=true}
 else if(id==='complement')builder.c=n;
 else if(id==='neg')builder.neg=on;
 else if(id==='test')builder.test=on;else return;
 fixBuilder();
 update();$('#'+id)?.focus({preventScroll:true})
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 const [act,arg]=el.dataset.do.split(':'),n=+arg;
 if(act.startsWith('fete-'))return onFete(act,n,el);
 switch(act){
 case 'duo-mode':case 'accord':case 'reponse':case 'raconter':case 'inverse':case 'suivants':case 'melange':return classeAction(act,n);
 case 'aller-forme':allerF=n;stop();$('.aller-zoom').outerHTML=allerExplication();$('[data-do="aller-forme:'+n+'"]').focus({preventScroll:true});return;
 case 'aller':vi=5;reveal=true;return move(2);
 case 'hear':return say(arg,el);
 case 'close':return modal.close();
 case 'lex':return lex();
 case 'memo':case 'teacher':return printable(act);
 case 'print':{const t=$('#modal-title').textContent;modal.close();setTimeout(()=>{window.print();printable(t.startsWith('Fiche')?'memo':'teacher')},100);return}
 case 'lesson':modal.close();if(n===6)topic=0;if(n===4)enClasse=true;return move(n);
 case 'vocab':{let [t,w]=arg.split('-').map(Number);topic=t;wordIndex=w||0;if(modal.open)modal.close();if(tab===6){history.replaceState(null,'','#'+topicKeys[topic]);update();if($('.topics').getBoundingClientRect().top<0) $('.topics').scrollIntoView({block:'start'});return}return move(6)}
 case 'home':homeStep=n;break;
 case 'word':wordIndex=n;break;
 case 'tiny':{let q=checks[topic];if(q.a!==-1)return;q.a=n;$('.tiny-test').outerHTML=pivot();$('[data-do="tiny-next"]').focus({preventScroll:true});return}
 case 'tiny-next':{let q=checks[topic];q.i=(q.i+1)%oralChecks[topic].length;q.a=-1;$('.tiny-test').outerHTML=pivot();$('.tiny-test').scrollIntoView({block:'nearest'});return}
 case 'tab':return move(n);
 case 'mime-show':mime.step=1;break;
 case 'mime-hide':mime.step=2;break;
 case 'mime-answer':mime.step=3;break;
 case 'mime-sub':mime.subject=n;break;
 case 'mime-next':mime.step=0;mime.pos=(mime.pos+1)%6;mime.subject=(mime.subject+1)%4;if(!mime.pos){for(let j=5;j>0;j--){let k=pick(j+1);[mime.deck[j],mime.deck[k]]=[mime.deck[k],mime.deck[j]]}}break;
 case 'rev-key':revKey=!revKey;break;
 case 'wf':wf=n;break;
 case 'compare':compare=!compare;break;
 case 'verb':vi=n;history.replaceState(null,'',vi===5?'#aller':'#moule');update();if(reveal)animate();return;
 case 'hideinf':reveal=!reveal;break;
 case 'morph':return animate();
 case 'random':builder.s=pick(SUJETS.length);builder.v=pick(6,builder.v);builder.c=pick(VERBES[builder.v].comp.length);builder.neg=builder.v===4||Math.random()<.25;fixBuilder();break;
 case 'solution':builder.solved=true;break;
 case 'switch':builder.s=ordreClasse.includes(builder.s)?ordreClasse[(ordreClasse.indexOf(builder.s)+1)%ordreClasse.length]:builder.s<4?(builder.s+1)%4:(SUJETS[builder.s][3]+1)%4;fixBuilder();break;
 case 'role':role=n;opened.clear();break;
 case 'line':opened.add(n);break;
 case 'roles':role=role===1?2:1;opened.clear();break;
 case 'restart-scene':opened.clear();if(role===0)role=1;break;
 case 'improv':scene=(scene+1)%3;break;
 case 'answer':if(answer!==-1)return;answer=n;if(n!==questions[qorder[qpos]][3])errors.push(qorder[qpos]);break;
 case 'continue':qpos++;answer=-1;break;
 case 'retry':case 'reset':qorder=act==='retry'?[...errors]:questions.map((_,i)=>i);errors=[];qpos=0;answer=-1;break;
 case 'long':longKey=!longKey;break;
 default:return
 }
 update();
 if(act==='answer')$('[data-do="continue"]')?.focus({preventScroll:true})
});
try{if(localStorage.getItem('hebrew-phon')==='false'){$('#trans').checked=false;document.body.classList.add('no-trans')}}catch{}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
readHash();draw();localAudio();

