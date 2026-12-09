
// Les quatre étapes du vocabulaire. Les identifiants des prises du cours restent inchangés.
const topics=['לא ou אין ?','Pour moi, pour toi','Petit aparté','Les deux ה'];
const topicKeys=['negation','pour-qui','petits-mots','habayta'];

const gloss=[
 ['אז','az','alors, donc','Ici, אז introduit la suite du dialogue. Élise vient d’apprendre que Chloé n’a pas de vélo.','אז מה את רוצה לעשות?','az ma at ro-tsa la-a-sot ?','Alors, qu’est-ce que tu veux faire ?','mot-2','scene-3'],
 ['על','al','sur','Pour faire du vélo, on est « sur » le vélo. En français, on dit « à vélo ».','אני רוצה לרכוב על אופניים.','a-ni ro-tsa lir-kov al o-fa-na-yim','Je veux faire du vélo.','mot-7','scene-0'],
 ['ביחד','bé-ya-khad','ensemble','יחד signifie déjà « ensemble ». On peut lui ajouter la lettre de service ב, lue « bé ». Les deux formes ont le même sens.','הם רוצים לצחוק ביחד.','hém ro-tsim lits-khok bé-ya-khad','Ils veulent rire ensemble.','mot-9','ex-2'],
 ['עם','im','avec','Avec qui ? עם introduit ici la personne qui accompagne Chloé.','קלואה רוצה ללמוד עם אליז.','klo-é ro-tsa lil-mod im Élise','Chloé veut étudier avec Élise.','mot-10','rep-chloe-etudie-avec-elise'],
 ['שוב','shouv','encore, de nouveau','On a déjà fait quelque chose et on le refait.','אני לא רוצה לטעות שוב.','a-ni lo ro-tsa lit-ot shouv','Je ne veux pas me tromper à nouveau.','mot-11','rep-encore'],
 ['אבל','a-val','mais','אבל oppose ce que Chloé veut faire à ce qui l’en empêche.','אני רוצה לרכוב על אופניים אבל אין לי אופניים.','a-ni ro-tsa lir-kov al o-fa-na-yim a-val èn li o-fa-na-yim','Je veux faire du vélo mais je n’ai pas de vélo.','mot-13','defi']
];
let topic=0,wordIndex=5,homeStep=2;
const oralChecks=[
 [
  ['Je ne veux pas de vélo.','אני … רוצה אופניים.',['לא','אין'],0,'À l’affirmatif, on dit אני רוצה אופניים. Le verbe רוצה reste en place. On ajoute לא juste devant.'],
  ['Je n’ai pas de vélo.','… לי אופניים.',['לא','אין'],1,'« J’ai » se dit יש לי. On remplace יש par אין et on garde לי.'],
  ['Les bougies ne sont pas à la maison.','הנרות … בבית.',['לא','אין'],0,'On sait de quelles bougies on parle. On nie le lieu en plaçant לא devant בבית.'],
  ['Il n’y a pas de bougies à la maison.','… נרות בבית.',['לא','אין'],1,'La phrase affirmative est יש נרות בבית. On nie la présence de bougies en remplaçant יש par אין.'],
  ['La maison n’est pas grande.','הבית … גדול.',['לא','אין'],0,'On décrit la maison. Même sans verbe « être » en hébreu, on place לא devant l’adjectif גדול.'],
  ['Elle ne fait pas de vélo.','היא … רוכבת על אופניים.',['לא','אין'],0,'On garde le verbe רוכבת et on place לא devant.'],
  ['Il n’y a pas de vélo.','… אופניים.',['לא','אין'],1,'La phrase affirmative est יש אופניים. On remplace יש par אין.'],
  ['Elles ne veulent pas aller à l’université.','הן … רוצות ללכת לאוניברסיטה.',['לא','אין'],0,'On nie « elles veulent ». On place לא devant רוצות et on garde l’infinitif ללכת.'],
  ['Tu as un vélo ? Non, je n’ai pas de vélo.','… , … לי אופניים.',['לא, אין','אין, לא'],0,'לא répond « non ». Dans la suite, יש לי devient אין לי.']
 ],
 [],
 [['Ils veulent rire ensemble.','הם רוצים לצחוק …',['עם','ביחד'],1,'ביחד signifie « ensemble ». Avec עם, il faudrait préciser avec qui.'],['Elle veut étudier avec Élise.','היא רוצה ללמוד … אליז.',['עם','על'],0,'עם introduit la personne qui l’accompagne.'],['Je veux faire du vélo mais je n’ai pas de vélo.','אני רוצה לרכוב על אופניים … אין לי אופניים.',['אז','אבל'],1,'אבל introduit ici un obstacle.'],['Alors, qu’est-ce que tu veux faire ?','… מה את רוצה לעשות?',['אז','שוב'],0,'אז introduit ici la suite de la conversation.'],['Je ne veux pas me tromper à nouveau.','אני לא רוצה לטעות …',['ביחד','שוב'],1,'שוב indique une répétition.'],['Elle fait du vélo.','היא רוכבת … אופניים.',['על','עם'],0,'On dit רוכבת על אופניים, littéralement « elle roule sur un vélo ».']],
 [['Elle est à la maison.','היא …',['בבית','הביתה'],0,'On dit où elle se trouve.'],['Elle rentre à la maison.','היא הולכת …',['בבית','הביתה'],1,'On indique sa destination.'],['Quel ה indique la direction dans הביתה ?','הביתה',['Celui du début','Celui de la fin'],1,'Le premier ה est l’article. Le dernier indique la direction.'],['Quelle forme emploie-t-on le plus souvent aujourd’hui pour dire « vers Jérusalem » ?','ירושלים',['ירושלימה','לירושלים'],1,'Les deux indiquent la destination. ירושלימה est littéraire.']]
];
// Les exemples et les corrections réemploient le même enregistrement.
const plainHe=he=>he.replace(/<[^>]*>/g,'').replace(/[.?!]+$/,'');
const repAudio={
 ...Object.fromEntries(gloss.map(([,,,,he,,,,id])=>[plainHe(he),id])),
 'הבית גדול':'grande-maison','הבית לא גדול':'petite-neg',
 'הנרות בבית':'bougies-ici','הנרות לא בבית':'bougies-ailleurs',
 'יש נרות בבית':'avec-bougies','אין נרות בבית':'sans-bougies',
 'אני רוצה אופניים':'rep-je-veux-velo',
 'אני לא רוצה אופניים':'rep-je-ne-veux-pas-velo',
 'יש לי אופניים':'rep-j-ai-velo',
 'אין לי אופניים':'rep-je-n-ai-pas-velo',
 'יש אופניים':'rep-il-y-a-velo',
 'אין אופניים':'rep-pas-de-velo',
 'יש לך אופניים':'rep-tu-as-velo-m',
 'לא, אין לי אופניים':'scene-2',
 'היא לא רוכבת על אופניים':'rep-elle-ne-roule-pas',
 'הן לא רוצות ללכת לאוניברסיטה':'rep-elles-ne-veulent-pas-aller',
 'היא רוצה ללמוד עם אליז':'rep-elle-etudie-avec-elise',
 'אני רוצה אופניים אבל אין לי אופניים':'rep-mais',
 'היא רוכבת על אופניים':'rep-elle-roule',
 'היא בבית':'rep-elle-est-chez-elle',
 'היא הולכת הביתה':'rep-elle-rentre',
 'אני הולך לירושלים':'rep-je-vais-jerusalem',
 'קלואה ואליז':'mot-16','יש':'x-yesh','אין':'x-ein','לא':'mot-1',
 'יש לי':'mot-3','אין לי':'mot-4','יש לך':'mot-6','לי':'li','לך':'lekha',
 'יחד':'yachad','ביחד':'mot-9','בית':'w-v-house','הבית':'habayit','בבית':'babayit','הביתה':'mot-12',
 'ירושלים':'w-v-jerusalem','ירושלימה':'yerushalayma','לירושלים':'liyerushalayim'
};
function repHear(he,id,label){
 const text=plainHe(he);
 return hear(id||repAudio[text],label||text);
}
function repInline(he,id,label){return inline(he)+' '+repHear(he,id,label)}
const checks=topics.map(()=>({i:0,a:-1}));
function bilingual(text){return text.replace(/[\u05d0-\u05ea]+(?: [\u05d0-\u05ea]+)*/g,x=>inline(x))}
function markWord(he,key,cls='focus-word'){return he.replace(key,`<span class="${cls}">${key}</span>`)}
function line(he,ph,fr,id){return `<div class="eg"><div class="row centred">${H(he,'mid-he')}${repHear(he,id,ph)}</div>${P(ph)}<p>${fr}</p></div>`}
function vocabJump(t,caption,w=5){return button(`vocab:${t}-${w}`,caption,'wordjump')}
function pivot(){
 const q=checks[topic],list=oralChecks[topic],item=list[q.i],done=q.a!==-1,ok=q.a===item[3];
 const model=item[1].replace('… , …','…');
 const solution=model==='ירושלים'?item[2][item[3]]:model.replace('…',item[2][item[3]]);
 return `<div class="box tiny-test"><div class="row spread"><h3>À toi de choisir</h3><span class="small">${q.i+1} sur ${list.length}</span></div><div class="center"><p>${item[0]}</p>${H(done?solution:item[1].replace('… , …','…, …'),'mid-he')}${done?' '+repHear(solution):''}</div><div class="row centred">${item[2].map((s,i)=>button('tiny:'+i,/[\u05d0-\u05ea]/.test(s)?H(s):s,done?(i===item[3]?'good':i===q.a?'bad':''):'',done?'disabled':'')).join('')}</div>${done?`<div class="note center" role="status"><b>${ok?'Bien vu.':'La bonne réponse est '+bilingual(item[2][item[3]])+'.'}</b> ${bilingual(item[4])}</div><div class="row centred">${button('tiny-next',q.i+1===list.length?'Refaire la série':'Question suivante','primary')}</div>`:''}</div>`;
}

function negatives(){
 const lo=inline('<b class="lo">לא</b>'),ein=inline('<b class="ein">אין</b>'),yesh=inline('יש');
 return `<div class="box stack neg-guide">
 <div class="center"><h3>En hébreu courant, au présent, qu’est-ce que je nie ?</h3></div>
 <div class="note"><b>Le test à l’oral</b> · Dis d’abord la phrase affirmative en hébreu. Si tu emploies ${yesh} pour dire « il y a » ou « avoir », <b>remplace</b> ${yesh} par ${ein}. Si tu nies ce qu’un sujet fait, ce qu’il est ou l’endroit où il se trouve, <b>ajoute</b> ${lo} devant ce que tu nies.</div>
 <div class="two contrast">
 <div><div class="row">${H('לא','lo mid-he')}${P('lo')}${hear('mot-1','lo')}</div>
 <h3>Je parle d’un sujet</h3><p>Je garde le sujet et je place ${lo} devant le verbe, l’adjectif ou le groupe de mots qui indique le lieu.</p>
 ${line('אני רוצה אופניים.','a-ni ro-tsa o-fa-na-yim','Je veux un vélo.')}
 ${line('אני <b class="lo">לא</b> רוצה אופניים.','a-ni lo ro-tsa o-fa-na-yim','Je ne veux pas de vélo.')}</div>
 <div><div class="row">${H('אין','ein mid-he')}${P('èn')}${hear('x-ein','èn')}</div>
 <h3>Je nie une présence ou une possession</h3><p>${inline('יש לי')} signifie littéralement « il y a pour moi ». Pour dire « je n’ai pas », je garde ${inline('לי')} et je remplace ${yesh} par ${ein}.</p>
 ${line('<b>יש</b> לי אופניים.','yésh li o-fa-na-yim','J’ai un vélo.')}
 ${line('<b class="ein">אין</b> לי אופניים.','èn li o-fa-na-yim','Je n’ai pas de vélo.')}</div></div>
 <div class="row centred">${repInline('יש אופניים.')} Il y a un vélo. &nbsp; ${repInline('אין אופניים.')} Il n’y a pas de vélo.</div>
 <div class="center"><h3>Et quand il n’y a pas de verbe ?</h3><p>En hébreu courant, au présent, le verbe « être » reste souvent sous-entendu. Pour nier une description, on emploie quand même ${lo}.</p></div>
 <div class="note"><div class="row centred">${repInline('הבית גדול.')} La maison est grande.</div><div class="row centred">${repInline('הבית <b class="lo">לא</b> גדול.')} La maison n’est pas grande.</div></div>
 <div class="two contrast">
 <div><h3>Où sont les bougies ?</h3><p>On parle de bougies précises. C’est le lieu qu’on nie.</p>
 ${line('הנרות בבית.','ha-né-rot ba-ba-yit','Les bougies sont à la maison.')}
 ${line('הנרות <b class="lo">לא</b> בבית.','ha-né-rot lo ba-ba-yit','Les bougies ne sont pas à la maison.')}</div>
 <div><h3>Y a-t-il des bougies à la maison ?</h3><p>On se demande s’il y en a. Pour dire qu’il n’y en a pas, ${ein} remplace ${yesh}.</p>
 ${line('<b>יש</b> נרות בבית.','yésh né-rot ba-ba-yit','Il y a des bougies à la maison.')}
 ${line('<b class="ein">אין</b> נרות בבית.','èn né-rot ba-ba-yit','Il n’y a pas de bougies à la maison.')}</div></div>
 <div class="center"><h3>Pourquoi Chloé emploie-t-elle les deux ?</h3>
 ${line('יש לך אופניים?','yésh lakh o-fa-na-yim ?','Tu as un vélo ?','scene-1')}
 ${line('<b class="lo">לא</b>, <b class="ein">אין</b> לי אופניים.','lo, èn li o-fa-na-yim','Non, je n’ai pas de vélo.','scene-2')}
 <p class="explain-no">Tout seul, ${lo} veut dire « non ». Puis Chloé précise ce qu’elle n’a pas. ${repInline('יש לי')} devient ${repInline('אין לי')}.</p></div></div>`
}
function persons(){
 return `<div class="box stack"><h3 class="center">Pour moi ou pour toi ?</h3><div class="two contrast">
 <div><div class="row centred">${H('לי','mid-he')}${P('li')}<strong>pour moi</strong>${hear('li','li')}</div>
 ${line('יש <b class="lo">לי</b> אופניים.','yésh li o-fa-na-yim','Il y a un vélo pour moi.')}<p class="center"><b>J’ai un vélo.</b></p></div>
 <div><div class="row centred">${H('לך','mid-he')}${P('lekha')}<strong>pour toi</strong>${hear('lekha','lekha')}</div>
 ${line('יש <b class="lo">לך</b> אופניים?','yésh lekha o-fa-na-yim ?','Il y a un vélo pour toi ?')}<p class="center"><b>Tu as un vélo ?</b></p></div></div>
 <div class="note center">Dans le dialogue, Élise s’adresse à Chloé. Elle lit donc ${inline('לך')} <b>lakh</b>. ${hear('lakh','lakh')}
 ${line('יש <b class="lo">לך</b> אופניים?','yésh lakh o-fa-na-yim ?','Tu as un vélo ?','scene-1')}</div></div>`
}
const wordTypes=['Adverbe de liaison','Préposition','Adverbe','Préposition','Adverbe','Conjonction de coordination'];

function smallWords(){
 const [word,p,meaning,note,eg,ph,fr,id,clip]=gloss[wordIndex];
 const together=wordIndex===2;
 return `<aside class="box stack brief"><h3>Petit aparté · À quoi servent ces mots ?</h3>
 <div class="word-groups">${[['Relier deux idées',[5,0]],['Introduire un complément',[1,3]],['Préciser l’action',[2,4]]].map(([label,ids])=>`<div><div class="small">${label}</div><div class="choices word-choice">${ids.map(i=>toggle('word:'+i,H(i===2?'יחד':gloss[i][0])+`<span>${['alors','sur','ensemble','avec','encore','mais'][i]}</span>`,i===wordIndex)).join('')}</div></div>`).join('')}</div>
 <div class="word-sample"><div class="row centred">${H(together?'יחד':word,'mid-he')}${P(together?'ya-khad':p,'bigphone')}<b>${meaning}</b>${together?hear('yachad','ya-khad'):hear(id,p)}</div>
 <p class="center"><b>${wordTypes[wordIndex]}.</b> ${bilingual(note)}</p>
 ${together?`<div class="split-word" dir="rtl">${H('ב','extra')}<span>+</span>${H('יחד','root')}<span>=</span>${H('<span class="extra">ב</span><span class="root">יחד</span>')}</div><div class="row centred">${P('bé + ya-khad = bé-ya-khad')}${hear('mot-9','bé-ya-khad')}</div>`:''}</div>
 ${line(markWord(eg,word),ph,fr,clip)}
 <p class="note"><b>La coordination</b> relie deux éléments qui ont le même rôle. Dans ${repInline('קלואה ואליז')}, ${inline('ו')} (« et ») unit deux prénoms. Dans ${repInline('אני רוצה אופניים אבל אין לי אופניים')}, ${inline('אבל')} (« mais ») relie deux propositions et marque une opposition.</p></aside>`
}


const homeForms=['בית','<span class="article-he">ה</span>בית','<span class="article-he">ה</span>בית<span class="dir-he">ה</span>'];
const destinationInfo=()=>`<p><b>Et pour Jérusalem ?</b> ${inline('ירושלים')} est un nom propre. Il n’a pas besoin de l’article ${inline('ה')} au début. Avec le ${inline('ה')} de direction, le ${inline('ם')} final retrouve sa forme ${inline('מ')} à l’intérieur du mot.</p>`;
function home(){
 return `<div class="box stack"><h3>Pourquoi deux ${inline('ה')} dans ${inline('הביתה')} ?</h3><p>Pars du mot ${inline('בית')}. Ajoute d’abord l’article, puis indique qu’on se dirige vers la maison.</p>
 <div class="home-grid">${['Une maison','La maison','Vers la maison'].map((s,i)=>toggle('home:'+i,H(homeForms[i])+P(['ba-yit','ha-ba-yit','ha-baï-ta'][i])+`<span>${s}</span>`,i===homeStep)).join('')}</div>
 <div class="word-sample" aria-live="polite"><div class="row centred">${H(homeForms[homeStep],'big-he')}${repHear(homeForms[homeStep])}</div>
 <p class="center">${[bilingual('בית est le nom « maison ». Sans article, il peut se traduire par « une maison ».'),`Le premier ${inline('<span class="article-he">ה</span>')} se lit <b>ha</b>. C’est l’article défini ${inline('ה״א הידיעה')}. ${inline('הבית')} signifie « la maison ».`,`Le ${inline('<span class="article-he">ה</span>')} du début reste l’article « la ». Le ${inline('<span class="dir-he">ה</span>')} de la fin indique la direction. C’est le <b>hé ha-mégama</b>, ${inline('ה״א המגמה')}. On entend un <b>a</b> final. L’accent reste sur <b>baï</b> dans ha-<b>baï</b>-ta.`][homeStep]}</p></div>
 <div class="two contrast"><div><h3>Où est-elle ?</h3>${line('היא בבית.','hi ba-ba-yit','Elle est à la maison.')}</div><div><h3>Où va-t-elle ?</h3>${line('היא הולכת '+homeForms[2]+'.','hi ho-lé-khet ha-baï-ta','Elle rentre chez elle.')}</div></div>
 <p class="note">En français, on entend « à la maison » dans les deux cas. En hébreu, ${repInline('בבית')} dit où l’on est. ${repInline('הביתה')} dit où l’on va. La direction est déjà indiquée, on n’ajoute donc pas ${inline('ל')} devant ${inline('הביתה')}.</p>
 ${destinationInfo()}
 <div class="home-grid places"><div>${H('ירושלים')}${P('yé-rou-sha-la-yim')}Jérusalem${hear('w-v-jerusalem','Jérusalem')}</div><div>${H('ירושלימ<span class="dir-he">ה</span>')}${P('yé-rou-sha-laï-ma')}Vers Jérusalem<br><small>Forme littéraire</small>${hear('yerushalayma','yé-rou-sha-laï-ma')}</div><div>${H('<span class="dir-he">ל</span>ירושלים')}${P('li-rou-sha-la-yim')}À Jérusalem<br><small>Forme courante</small>${hear('liyerushalayim','li-rou-sha-la-yim')}</div></div>
 <p>Aujourd’hui, pour dire « Je vais à Jérusalem », on dit couramment ${repInline('אני הולך לירושלים.')} Le ${inline('ה')} de direction, lui, reste très courant dans ${inline('הביתה')}.</p></div>`
}
function wordLesson(){
 return heading('Les mots du cours',['Pars de la phrase affirmative pour choisir la bonne négation.','Deux exemples avec le vélo de Chloé et d’Élise.','Choisis un mot pour découvrir son rôle dans la phrase.','Observe ce qui change quand on indique une direction.'][topic])+
 `<div class="stack lesson-mots"><div class="seg topics">${topics.map((t,i)=>toggle('vocab:'+i+'-5',bilingual(t),topic===i)).join('')}</div>
 ${[negatives,persons,smallWords,home][topic]()}${topic===1?'':topic===2?'<details class="optional-mots"><summary>S’entraîner sur les six mots</summary>'+pivot()+'</details>':pivot()}</div>`+
 (topic<3?`<div class="next"><span>Pour continuer</span>${button('vocab:'+(topic+1)+'-5',bilingual(topics[topic+1]),'primary')}</div>`:next(3,'Essaie « Elle veut rentrer chez elle » avec le verbe aller.','Construire ma phrase'))
}
function wordSheet(){
 return `<section class="memo-more"><h3>Les mots du dialogue</h3>
 <div class="note"><b>La négation au présent en hébreu courant</b><br>
 Pour nier ce qu’on dit d’un sujet, on <b>ajoute</b> ${inline('לא')} devant le verbe, l’adjectif ou le lieu. ${repInline('אני לא רוצה אופניים.')} Je ne veux pas de vélo. ${repInline('הנרות לא בבית.')} Les bougies ne sont pas à la maison.<br>
 Pour nier une présence ou une possession, on <b>remplace</b> ${inline('יש')} par ${inline('אין')}. ${repInline('אין נרות בבית.')} Il n’y a pas de bougies à la maison. ${repInline('יש לי')} (« j’ai ») devient ${repInline('אין לי')} (« je n’ai pas »).<br>
 ${repInline('לא, אין לי אופניים.')} Non, je n’ai pas de vélo. Le premier mot répond « non » à la question.</div>
 <p>${repInline('לי')} (li) signifie « pour moi ». ${repInline('יש לי אופניים.')} J’ai un vélo.<br>${inline('לך')} (lekha ${hear('lekha','lekha')}, ou lakh ${hear('lakh','lakh')} quand on s’adresse à Chloé) signifie « pour toi ». ${repInline('יש לך אופניים?')} Tu as un vélo ?</p>
 <h3>Petit aparté · Les six mots</h3>
 <p>Une conjonction de coordination relie deux éléments qui ont le même rôle. ${inline('ו')} (« et ») les associe. ${inline('אבל')} (« mais ») les oppose.</p>
 <table><thead><tr><th>Mot</th><th>Sens et rôle</th><th>Exemple</th></tr></thead><tbody>${[5,0,1,3,2,4].map(i=>{const [w,p,fr,,e,ph,tr,id,clip]=gloss[i];return `<tr><td>${H(i===2?'יחד':w)}${P(i===2?'ya-khad':p)}${i===2?hear('yachad','ya-khad'):hear(id,p)}</td><td>${fr}<div class="small">${wordTypes[i]}</div></td><td>${H(e)} ${hear(clip,ph)}<div class="small">${tr}</div></td></tr>`}).join('')}</tbody></table>
 <p>${inline('<span class="extra">ב</span><span class="root">יחד</span>')} associe la lettre de service ${inline('ב')} (bé) à ${repInline('יחד')} (ya-khad). Les deux formes ${repInline('יחד')} et ${repInline('ביחד')} veulent dire « ensemble ».</p>
 <h3>Les deux ${inline('ה')} de ${inline('הביתה')}</h3>
 <p>${repInline('בית')} (ba-yit), une maison. ${repInline(homeForms[1])} (ha-ba-yit), la maison. ${repInline(homeForms[2])} (ha-baï-ta), vers la maison.</p>
 <p>Le ${inline('<span class="article-he">ה</span>')} initial est l’article défini. Le ${inline('<span class="dir-he">ה</span>')} final, ${inline('ה״א המגמה')} (hé ha-mégama), marque la direction. ${repInline('היא בבית.')} Elle est à la maison. ${repInline('היא הולכת הביתה.')} Elle rentre chez elle.</p>
 <p>${repInline('ירושלים')} devient ${repInline('ירושלימ<span class="dir-he">ה</span>')} (yé-rou-sha-laï-ma), « vers Jérusalem ». Ce nom propre ne prend pas l’article. Le ${inline('ם')} devient ${inline('מ')} devant le suffixe. Aujourd’hui on dit surtout ${repInline('לירושלים')}.</p></section>`
}

