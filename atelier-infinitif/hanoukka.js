'use strict';
const fete={part:0,night:4,hideFr:false,role:0,revealed:new Set(),idx:0,answer:-1,points:0};
const feteMots=[[0],[1],[2,3],[4],[5,6]];
const sceneFete=[
 ['Chloé','מה את בונה, אליז?','ma at bo-na, Élise ?','Qu’est-ce que tu construis, Élise ?', ['i-ma','pr-at','v-build-1','x-elise']],
 ['Élise','אני בונה חנוכייה.','a-ni bo-na kha-nou-ki-ya','Je construis une hanoukkia.', ['pr-ani','v-build-1','fete-hanoukkia']],
 ['Chloé','אבל יש לך חנוכייה!','a-val yésh lakh kha-nou-ki-ya !','Mais tu as une hanoukkia !', ['mot-13','mot-5','fete-hanoukkia']],
 ['Élise','בבית יש לי חנוכייה. בכיתה אין.','ba-ba-yit yésh li kha-nou-ki-ya. ba-ki-ta èn.','Chez moi, j’en ai une. En classe, il n’y en a pas.', ['babayit','mot-3','fete-hanoukkia','ba-kita','x-ein']],
 ['Chloé','אז את רוצה לבנות חנוכייה ביחד?','az at ro-tsa liv-not kha-nou-ki-ya bé-ya-khad ?','Alors, tu veux qu’on en construise une ensemble ?', ['mot-2','pr-at','vouloir-1','inf-build','fete-hanoukkia','mot-9']],
 ['Élise','יש לך נרות?','yésh lakh né-rot ?','Tu as des bougies ?', ['mot-5','fete-nerot']],
 ['Chloé','לא, אין לי נרות. אבל יש לי סופגניות!','lo, èn li né-rot. a-val yésh li souf-ga-ni-yot !','Non, je n’ai pas de bougies. Mais j’ai des beignets !', ['mot-1','mot-4','fete-nerot','mot-13','mot-3','fete-soufganiyot']]
];
const essaisFete=[
 ['Élise construit une hanoukkia.','אליז … חנוכייה.',['בונות','בונה','לבנות'],1,'Élise fait l’action. Au féminin singulier, בונה se lit bo-na.','Élise bo-na kha-nou-ki-ya',['x-elise','v-build-1','fete-hanoukkia']],
 ['Chloé et Élise construisent une hanoukkia.','קלואה ואליז … חנוכייה.',['בונות','בונה','בונים'],0,'Elles sont deux. Le verbe passe au féminin pluriel, בונות.','klo-é vé-Élise bo-not kha-nou-ki-ya',['mot-16','v-build-3','fete-hanoukkia']],
 ['Elles veulent construire une hanoukkia ensemble.','הן … חנוכייה ביחד.',['רוצות בונות','רוצים לבנות','רוצות לבנות'],2,'Avec הן, on dit רוצות. Après « vouloir », לבנות reste à l’infinitif.','hén ro-tsot liv-not kha-nou-ki-ya bé-ya-khad',['pr-hen','vouloir-3','inf-build','fete-hanoukkia','mot-9']],
 ['Tu demandes à Chloé si elle a des bougies.','… נרות?',['יש לי','יש לך','אין לי'],1,'Tu t’adresses à Chloé. Ici, לך se prononce lakh.','yésh lakh né-rot ?',sceneFete[5][4]],
 ['Chloé répond « Non, je n’ai pas de bougies. »','לא, … לי נרות.',['אין','לא','יש'],0,'לא répond « non ». Pour nier יש לי, on dit אין לי.','lo, èn li né-rot',['mot-1','mot-4','fete-nerot']],
 ['Chloé dit « Je ne veux pas me tromper. »','אני … רוצה לטעות.',['אין','יש','לא'],2,'On garde le verbe רוצה et on place לא devant lui.','a-ni lo ro-tsa lit-ot',['ex-3']],
 ['Chloé dit « Je n’ai pas de bougies, mais j’ai des beignets. »','אין לי נרות, … יש לי סופגניות.',['עם','אבל','שוב'],1,'אבל relie les deux idées et souligne le contraste.','èn li né-rot, a-val yésh li souf-ga-ni-yot',['mot-4','fete-nerot','mot-13','mot-3','fete-soufganiyot']],
 ['Après la fête, elles veulent rentrer à la maison.','הן רוצות ללכת …',['הביתה','בבית','הבית'],0,'הביתה indique la destination. בבית dit où l’on se trouve.','hén ro-tsot la-lè-khet ha-baï-ta',['phrase-3-5-2-0']]
];
function feteLamp(n){
 const stars=Array.from({length:47},(_,i)=>`<circle cx="${(41+i*109)%608}" cy="${(17+i*61)%142}" r="${i%5===0?1.5:.85}" opacity="${.25+(i%6)/10}"/>`).join('');
 const buildings=Array.from({length:27},(_,i)=>{
 const x=i*24-8,y=168+(i*19)%45;
 return `<g transform="translate(${x} ${y})"><path d="M0 64V0h25v64" fill="${i%2?'#253f5a':'#2d4d69'}"/>${i%4===0?'<path d="M0 0a12 12 0 0 1 24 0" fill="#355b75"/>':''}<path d="M5 15v-5a2 2 0 0 1 4 0v5m7 0v-5a2 2 0 0 1 4 0v5" fill="${i%3===0?'#fadc98':'#65839a'}" opacity=".8"/></g>`;
 }).join('');
 const arms=[1,2,3,4].map(i=>`<g fill="none" stroke-linecap="round"><path d="M${304-i*56} 141 Q${304-i*56} ${158+i*20} 304 ${158+i*20} T${304+i*56} 141" stroke="#92582b" stroke-width="11"/><path d="M${304-i*56} 140 Q${304-i*56} ${156+i*20} 304 ${156+i*20} T${304+i*56} 140" stroke="url(#brass)" stroke-width="8"/></g>`).join('');
 const candles=Array.from({length:9},(_,i)=>{
 const main=i===4,lit=main||((i>4?9-i:8-i)<=n),x=80+i*56,y=main?104:140;
 return `<g transform="translate(${x} ${y})">${lit?`<g class="lit-wax"><rect x="-7" y="-53" width="14" height="53" rx="3" fill="url(#wax)"/><path d="M-5-51v10q3 7 4 1v-8l6 1" stroke="#fffbe2" stroke-width="2.7" fill="none"/><path d="M0-51v-8" stroke="#472c19" stroke-width="2"/><g transform="translate(0 -57)"><circle cy="-11" r="52" fill="url(#glow)"/><g class="flame" style="animation-delay:-${(i*.34).toFixed(2)}s"><path d="M0 1C-17-1-4-16 1-28C0-16 17-3 0 1" fill="#ffb434"/><path d="M0 1Q-9-3 1-17Q10-2 0 1" fill="#fffcce"/></g></g></g>`:''}<path d="M-13-4h26l-4 12H-9z" fill="url(#brass)"/><rect x="-15" y="-6" width="30" height="5" rx="2.5" fill="#fae1a2"/><ellipse cy="9" rx="8" ry="3" fill="#ce8840"/></g>`;
 }).join('');
 return `<svg class="fete-lamp" viewBox="0 0 608 296" role="img" aria-label="Hanoukkia du ${n===1?'premier':n+'e'} soir. ${n} ${n===1?'bougie allumée':'bougies allumées'} et le chamach surélevé au centre." xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#102540"/><stop offset=".55" stop-color="#265577"/><stop offset="1" stop-color="#b68168"/></linearGradient>
 <linearGradient id="brass"><stop stop-color="#be7935"/><stop offset=".23" stop-color="#ffda80"/><stop offset=".48" stop-color="#fff0b0"/><stop offset=".74" stop-color="#e7a549"/><stop offset="1" stop-color="#ba6c31"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#ffce53" stop-opacity=".7"/><stop offset=".45" stop-color="#ffc067" stop-opacity=".20"/><stop offset="1" stop-color="#ffb54d" stop-opacity="0"/></radialGradient>
 <linearGradient id="wax"><stop stop-color="#bedcee"/><stop offset=".52" stop-color="#fffce8"/><stop offset="1" stop-color="#efd4ab"/></linearGradient>
 </defs>
 <path fill="url(#sky)" d="M0 0h608v296H0z"/><g fill="#ffedbf">${stars}<path d="M85 35v16m-7-8h14M495 27v10m-5-5h10" stroke="#fae4a5" stroke-width="1.3"/></g>
 <path fill="#efdbaa" d="M45 32a19 19 0 1 0 25 26A21 21 0 0 1 45 32"/>
 <path fill="#365572" d="M0 156q85-45 220 23t250-17t160 0v95H0z"/>
 <path fill="#395d75" d="M456 184v-34h7q2-22 26-28q26 6 28 28h7v36m-36-65v-10h2v10M12 181v-42h5v-8h11v8h5v46"/>
 ${buildings}<path fill="#172f47" d="M0 215l608 5v76H0z"/>
 <path stroke="#52758a" stroke-width="1.5" opacity=".55" d="M0 221h608M15 265h123m16 0h36m260-18h145m-45 29H420m-394 5h189"/>
 <ellipse cx="304" cy="275" rx="157" ry="11" fill="#0b1c2f" opacity=".72"/>
 ${arms}<rect x="297" y="106" width="14" height="159" rx="6" fill="url(#brass)"/>
 <path d="M290 244q14-6 28 0l-3 8q8 11 42 13l6 9H245l6-9q34-2 42-13z" fill="url(#brass)"/>
 <rect x="244" y="271" width="120" height="5" rx="2.5" fill="#f3c271"/><ellipse cx="304" cy="250" rx="15" ry="4" fill="url(#brass)"/>${candles}</svg>`;
}
function feteIntro(active){
 const slot=document.querySelector('.intro');
 slot.hidden=active;
 document.querySelector('.intro-fete').hidden=!active;
}
function deuxLectures(){
 const readings=[['fete-shemesh','shé-mèsh','le soleil'],['fete-shamash','sha-mash','la bougie qui sert à allumer les autres']];
 return `<div class="fete-compare"><div><h3>Une écriture, deux lectures</h3><p>Comme pour ${inline('רוצה')}, le contexte aide à choisir la prononciation. Écoute les deux lectures de ${inline('שמש')}.</p></div>
 <div class="fete-readings">${readings.map(([id,ph,fr],i)=>`<div><div class="row centred">${H('שמש')}${hear(id,'la lecture '+(i+1)+' de שמש')}</div>${P(ph)}${fete.hideFr?'':'<span>'+fr+'</span>'}</div>`).join('')}</div></div>`;
}
function feteWords(){
 return `<section class="box fete-dico"><div class="row spread"><h3>Cinq mots pour Hanoukka</h3>${button('fete-fr',fete.hideFr?'Afficher le français':'Masquer le français','quiet')}</div>
 <div class="fete-words">${feteMots.map(group=>`<div>${group.map(i=>{
 const [key,h,p,f]=MOTS_FETE[i];
 return `<div class="fete-word"><div class="row centred">${H(h)}${hear(key,p)}</div>${P(p)}${fete.hideFr?'':'<span>'+(i===4?'le chamach':f)+'</span>'}</div>`;
 }).join('')}</div>`).join('')}</div>${deuxLectures()}</section>`;
}
function feteNight(){
 const n=fete.night;
 return `<div class="fete-night">${feteLamp(n)}<div class="fete-night-info"><div aria-live="polite"><b>${n===1?'1ᵉʳ':n+'ᵉ'} soir</b><span>${n===1?'Une bougie':n+' bougies'} + le chamach</span></div>
 <div role="group" aria-label="Choisir le soir de Hanoukka" class="fete-numbers">${Array.from({length:8},(_,i)=>button('fete-night:'+(i+1),i+1,'',`aria-label="${i===0?'Premier':(i+1)+'e'} soir" aria-pressed="${n===i+1}"`)).join('')}</div></div></div>`;
}
function feteHistory(){
 return `<div class="fete-feature box">
 ${feteNight()}
 <div class="fete-history"><h3>Pourquoi huit soirs ?</h3>
 <p>En 164 avant notre ère, les Maccabées rétablissent le culte juif dans le Temple de Jérusalem. Le mot ${inline('חנוכה')} signifie « inauguration ».</p>
 <p>Selon la tradition, il ne restait qu’une petite fiole d’huile, de quoi éclairer le Temple une journée. La lampe aurait brûlé huit jours.</p>
 <h3>Et la neuvième lumière ?</h3>
 <p>La hanoukkia est le chandelier de la fête. On y ajoute une bougie chaque soir. Celle qui dépasse au centre, le <b>chamach</b>, sert à allumer les autres. Choisis le huitième soir et compte les flammes.</p>
 <p class="fete-aside"><b>Et les beignets ?</b> En Israël, on mange des ${inline('סופגניות')}. La friture rappelle l’huile du récit.</p>
 </div></div>
 ${feteWords()}
 <div class="next"><span>Chloé a-t-elle pensé aux bougies ?</span>${button('fete-part:1','Jouer la scène','primary')}</div>
 <details class="fete-links"><summary>Pour aller plus loin</summary><p><a href="https://www.mahj.org/fr/parcours-permanent/5-lannee-juive-le-shabbat-et-les-fetes" target="_blank" rel="noopener">Les fêtes au musée d’art et d’histoire du Judaïsme</a> · <a href="https://www.jmberlin.de/en/8-facts-about-hanukkah" target="_blank" rel="noopener">Hanoukka au Musée juif de Berlin (en anglais)</a></p></details>`;
}
function suivreFete(t){
 const idx=t<0?-1:tempsFete.reduce((current,[start],i)=>t>=start?i:current,0);
 const player=$('.fete-play-row');
 if(!player||player.dataset.current===String(idx))return;
 player.dataset.current=String(idx);
 player.querySelector('.fete-counter').textContent=idx<0?'':('Réplique '+(idx+1)+' sur '+tempsFete.length);
 $$('.fete-scene .speech').forEach((el,i)=>el.classList.toggle('speaking',idx===i));
}
function feteDialogue(){
 const dialogue=sceneFete.map(([nom,he,ph,fr,keys],i)=>{
 const hidden=fete.role===1+i%2&&!fete.revealed.has(i);
 return `<div class="speech ${i%2?'alt':''}"><span class="avatar" aria-hidden="true">${nom[0]}</span><div class="bubble"><div class="row spread"><h3>${nom}</h3>${hidden?'':sequence(keys,'la réplique '+(i+1))}</div>
 ${hidden?button('fete-reveal:'+i,'Révéler ma réplique'):H(he)+P(ph)}
 ${fete.hideFr?'':`<p class="text">${fr}</p>`}</div></div>`;
 }).join('');
 return `<div class="box fete-scene"><div class="row spread scene-tools"><div class="seg">${['Lire ensemble','Je joue Chloé','Je joue Élise'].map((m,i)=>toggle('fete-role:'+i,m,fete.role===i)).join('')}</div>${button('fete-fr',fete.hideFr?'Afficher le français':'Masquer le français','quiet')}</div>
 ${fete.role===0?`<div class="row fete-play-row"><div>${button('hear:fete-dialogue',icon('sound')+'<span>Écouter le dialogue</span>','dialogue-play fete-play')}</div><span class="small fete-counter" aria-live="polite"></span></div>`:''}
 ${dialogue}
 <div class="row spread">${button('fete-role:0','Relire la scène')}${button('fete-role:'+(fete.role===1?2:1),icon('swap')+'Échanger les rôles')}</div></div>
 <div class="box fete-together"><h3>De « elle » à « elles »</h3><div class="fete-models">${[0,1,2].map((i)=>{const [fr,stem,opts,a,,ph,keys]=essaisFete[i];return `<div>${H(stem.replace('…','<b>'+opts[a]+'</b>'))}${P(ph)}${fete.hideFr?'':'<p>'+fr+'</p>'}${sequence(keys,'la phrase '+(i+1))}</div>`}).join('')}</div>
 <p class="note">Écoute les mots qui changent. ${inline('בונה')} ${hear('v-build-1','bo-na')} devient ${inline('בונות')} ${hear('v-build-3','bo-not')}. Après ${inline('רוצות')} ${hear('vouloir-3','ro-tsot')}, on retrouve ${inline('לבנות')} ${hear('inf-build','liv-not')}.</p></div>
 <div class="next"><span>Changez les rôles et inventez une autre fin.</span>${button('fete-part:2','Passer aux défis','primary')}</div>`;
}
function feteExercise(){
 const i=fete.idx,q=essaisFete[i],total=essaisFete.length;
 if(!q)return `<div class="box middle center"><h3>${fete.points===total?'Bravo, tout est juste !':'Fin des défis de Hanoukka'}</h3><div class="summary">${fete.points} / ${total}</div>
 <p>À vous de jouer. Chloé a des bougies mais elle n’a pas de hanoukkia. Que dit-elle ?</p>
 <details class="fete-answer"><summary>Voir une réponse possible</summary>${H('יש לי נרות, אבל אין לי חנוכייה.')}${P('yésh li né-rot, a-val èn li kha-nou-ki-ya')}<p>J’ai des bougies, mais je n’ai pas de hanoukkia.</p>${sequence(['mot-3','fete-nerot','mot-13','mot-4','fete-hanoukkia'],'la réponse')}</details>
 <div class="row centred">${button('fete-reset','Rejouer')}${button('tab:5','Continuer le cours','primary')}</div></div>`;
 const [fr,stem,opts,a,note,ph,keys]=q,done=fete.answer!==-1,ok=fete.answer===a;
 return `<div class="box quiz fete-quiz"><div class="row spread"><b>Défi ${i+1} sur ${total}</b>${button('fete-reset',icon('redo')+'Recommencer','quiet')}</div>
 <div class="progress"><div style="width:${100*(i+Number(done))/total}%"></div></div>
 <div class="prompt center"><h3>${fr}</h3>${H(done?stem.replace('…','<b>'+opts[a]+'</b>'):stem,'mid-he')}${done?P(ph):''}</div>
 <div class="options">${opts.map((op,k)=>button('fete-answer:'+k,H(op),!done?'':k===a?'good':k===fete.answer?'bad':'',done?'disabled':'')).join('')}</div>
 ${done?`<div role="status" class="feedback ${ok?'good':'bad'}"><strong>${ok?'Bien joué !':'La bonne réponse est '+inline(opts[a])+'.'}</strong><p>${bilingual(note)}</p>${sequence(keys,'la réponse')}</div><div class="controls">${button('fete-next',i===total-1?'Voir mon score':'Défi suivant','primary')}</div>`:''}</div>
 <div class="next"><span>Pour réviser la fête et les cinq mots</span>${button('fete-part:0','Retrouver les mots')}</div>`;
}
function hanoukka(){
 const items=['La fête','Le dialogue','À toi'];
 return `<section class="fete"><div class="heading"><div><h2>${['Huit soirs, neuf lumières ?','Une hanoukkia pour la classe','Les huit défis de Hanoukka'][fete.part]}</h2><p>${['Choisis un soir et observe la hanoukkia.','Chloé rejoint Élise en classe. Lisez la scène, puis cachez vos répliques.','Complète la phrase en hébreu, puis lis-la à voix haute.'][fete.part]}</p></div>
 <div class="seg fete-menu" role="group" aria-label="Étapes de Hanoukka">${items.map((s,i)=>toggle('fete-part:'+i,s,fete.part===i)).join('')}</div></div>
 ${[feteHistory,feteDialogue,feteExercise][fete.part]()}</section>`;
}
function onFete(act,n,el){
 stop();
 const refocus=sel=>document.querySelector(sel)?.focus({preventScroll:true});
 if(act==='fete-night'){
  fete.night=n;$('.fete-night').outerHTML=feteNight();refocus(`[data-do="fete-night:${n}"]`);return;
 }
 if(act==='fete-part')fete.part=n;
 else if(act==='fete-fr')fete.hideFr=!fete.hideFr;
 else if(act==='fete-role'){fete.role=n;fete.revealed.clear()}
 else if(act==='fete-reveal')fete.revealed.add(n);
 else if(act==='fete-answer'){if(fete.answer!==-1)return;fete.answer=n;if(n===essaisFete[fete.idx][3])fete.points++}
 else if(act==='fete-next'){if(fete.answer===-1)return;fete.idx++;fete.answer=-1}
 else if(act==='fete-reset'){fete.idx=0;fete.points=0;fete.answer=-1}
 else return;
 update();
 if(act==='fete-part'||act==='fete-role'){refocus(act==='fete-part'?'.fete-menu [aria-pressed=true]':'.scene-tools [aria-pressed=true]');$('.fete').scrollIntoView({block:'start'})}
 else if(act==='fete-answer')refocus('[data-do="fete-next"]');
 else if(act==='fete-next'||act==='fete-reset')refocus(fete.idx<essaisFete.length?'.fete-quiz .options button':'.fete [data-do="fete-reset"]');
 else if(act==='fete-fr')refocus('[data-do="fete-fr"]');
 else if(act==='fete-reveal'){const line=$$('.fete-scene .bubble')[n];line.tabIndex=-1;line.focus({preventScroll:true})}
}
function feteSheet(){
 return `<section class="memo-more fete-sheet"><h3>Hanoukka · ${inline('חנוכה')}</h3>
 <p>Hanoukka commémore la reprise du culte au Temple de Jérusalem. Selon la tradition, l’huile d’une journée a brûlé huit jours. On ajoute une lumière chaque soir. Le chamach sert à allumer les autres.</p>
 <table><tbody>${feteMots.map(group=>`<tr><td>${group.map(i=>H(MOTS_FETE[i][1])).join(' / ')}</td><td>${group.map(i=>P(MOTS_FETE[i][2])+hear(MOTS_FETE[i][0],MOTS_FETE[i][2])).join(' / ')}</td><td>${group.map(i=>MOTS_FETE[i][3]).join(' / ')}</td></tr>`).join('')}</tbody></table>
 <p><b>Deux lectures pour ${inline('שמש')}.</b> <b>Shé-mèsh</b> ${hear('fete-shemesh','le soleil')} signifie « soleil ». À Hanoukka, <b>sha-mash</b> ${hear('fete-shamash','le chamach')} désigne la bougie qui sert à allumer les autres.</p>
 <h3>Une hanoukkia pour la classe</h3><table><tbody>${sceneFete.map(([name,he,ph,fr],i)=>`<tr><td>${name} ${hear('fete-ligne-'+i,'la réplique '+(i+1))}</td><td>${H(he)}${P(ph)}</td><td>${fr}</td></tr>`).join('')}</tbody></table>
 <p><b>À vous de jouer.</b> Comment dire « Elles construisent une hanoukkia », puis « Elles veulent construire une hanoukkia ensemble » ?</p>
 <p>${inline('הן בונות חנוכייה.')}<br>${inline('הן רוצות לבנות חנוכייה ביחד.')}</p></section>`;
}
