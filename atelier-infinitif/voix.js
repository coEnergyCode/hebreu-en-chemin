'use strict';
const SUJETS=[
 ['הוא','hou','Il',0,'pr-hou'],['היא','hi','Elle',1,'pr-hi'],['הם','hém','Ils',2,'pr-hem'],['הן','hén','Elles',3,'pr-hen'],
 ['אני','a-ni','Je ♂',0,'pr-ani'],['אני','a-ni','Je ♀',1,'pr-ani'],['אתה','a-ta','Tu ♂',0,'pr-ata'],['את','at','Tu ♀',1,'pr-at'],
 ['אנחנו','a-nakh-nou','Nous ♂ / mixte',2,'pr-anakhnu'],['אנחנו','a-nakh-nou','Nous ♀',3,'pr-anakhnu'],
 ['אתם','a-tèm','Vous ♂ / mixte',2,'pr-atem'],['אתן','a-tèn','Vous ♀',3,'pr-aten'],
 ['קלואה','klo-é','Chloé',1,'x-chloe'],['אליז','Élise','Élise',1,'x-elise'],['קלואה ואליז','klo-é vé-Élise','Chloé et Élise',3,null]
];
const VOULOIR=['רוצה','רוצה','רוצים','רוצות'], VPH=['ro-tsé','ro-tsa','ro-tsim','ro-tsot'], VF=['Il veut','Elle veut','Ils veulent','Elles veulent'];
// Le masque suit l'ordre hébreu du mot. 1 désigne une lettre de la racine.
const VERBES=[
 {id:'learn',fr:'Apprendre',root:'למד',forms:['לומד','לומדת','לומדים','לומדות'],ph:['lo-méd','lo-mé-det','lom-dim','lom-dot'],inf:'ללמוד',ip:'lil-mod',mask:'01101',present:'1011',note:'Il y a deux ל. Le premier est ajouté. Le second appartient à la racine למד.',comp:[['עברית','ivrit','l’hébreu'],['פיזיקה','fi-zi-ka','la physique']],mime:'Ouvre un livre imaginaire et prends des notes.',pf:['apprend','apprennent']},
 {id:'ride',fr:'Faire du vélo',root:'רכב',forms:['רוכב','רוכבת','רוכבים','רוכבות'],ph:['ro-khév','ro-khé-vet','rokh-vim','rokh-vot'],inf:'לרכוב',ip:'lir-kov',mask:'01101',present:'1011',note:'Écoute le כ. On dit « kh » dans ro-khév et « k » dans lir-kov. Avec על אופניים, on parle de faire du vélo.',comp:[['על אופניים','al o-fa-na-yim','à vélo'],['על סוס','al sous','à cheval']],mime:'Tiens un guidon imaginaire et pédale sur place.',pf:['fait','font']},
 {id:'laugh',fr:'Rire',root:'צחק',forms:['צוחק','צוחקת','צוחקים','צוחקות'],ph:['tso-khék','tso-khé-ket','tso-kha-kim','tso-kha-kot'],inf:'לצחוק',ip:'lits-khok',mask:'01101',present:'1011',note:'Dans צוחק, le ו vient après le צ. Dans לצחוק, il se place après le ח.',comp:[['ביחד','bé-ya-khad','ensemble'],['עם אליז','im Élise','avec Élise'],['','','']],mime:'Fais semblant de rire aux éclats, en silence.',pf:['rit','rient']},
 {id:'build',fr:'Construire',root:'בנה',forms:['בונה','בונה','בונים','בונות'],ph:['bo-né','bo-na','bo-nim','bo-not'],inf:'לבנות',ip:'liv-not',mask:'01100',present:'1011',note:'Le ה de בנה disparaît. On reconnaît ב et נ. Ici, la fin ות fait partie de l’infinitif. Elle ne marque pas un pluriel.',comp:[['בית','ba-yit','une maison'],['אופניים','o-fa-na-yim','un vélo']],mime:'Pose des briques imaginaires et dessine le toit avec tes mains.',pf:['construit','construisent']},
 {id:'mistake',fr:'Se tromper',root:'טעה',forms:['טועה','טועה','טועים','טועות'],ph:['to-é','to-a','to-im','to-ot'],inf:'לטעות',ip:'lit-ot',mask:'01100',present:'1011',note:'Comme dans לבנות, le ה disparaît et on entend « ot ». Prononce les deux syllabes de lit-ot.',comp:[['','',''],['שוב','shouv','encore']],mime:'Écris une réponse en l’air, secoue la tête et efface-la.',pf:['se trompe','se trompent']},
 {id:'go',fr:'Aller',root:'הלך',forms:['הולך','הולכת','הולכים','הולכות'],ph:['ho-lékh','ho-lé-khet','hol-khim','hol-khot'],inf:'ללכת',ip:'la-lè-khet',mask:'0110',present:'1011',note:'Exception de la racine הלך. Le ה initial tombe et un ת se place à la fin. On lit la-lè-khet.',comp:[['לאוניברסיטה','la-ou-ni-vèr-si-ta','à l’université'],['לתיאטרון','la-té-a-tron','au théâtre'],['הביתה','ha-baï-ta','à la maison']],mime:'Marche sur place puis montre ta destination.',pf:['va','vont']}
];
const DIALOGUE=[
 ['Chloé','אני רוצה לרכוב על אופניים.','a-ni ro-tsa lir-kov al o-fa-na-yim','Je veux faire du vélo.'],
 ['Élise','יש לך אופניים?','yésh lakh o-fa-na-yim ?','Tu as un vélo ?'],
 ['Chloé','לא, אין לי אופניים.','lo, èn li o-fa-na-yim','Non, je n’ai pas de vélo.'],
 ['Élise','אז מה את רוצה לעשות?','az ma at ro-tsa la-a-sot ?','Alors, qu’est-ce que tu veux faire ?'],
 ['Chloé','אני רוצה לבנות אופניים!','a-ni ro-tsa liv-not o-fa-na-yim !','Je veux construire un vélo !']
];
const NOUVEAUX=[
 ['לעשות','la-a-sot','faire'],['לא','lo','non, ne… pas'],['אז','az','alors'],['יש לי','yésh li','j’ai'],['אין לי','èn li','je n’ai pas'],['יש לך','yésh lakh','tu as (à une femme)'],['יש לך','yésh lekha','tu as (à un homme)'],['על','al','sur'],['סוס','sous','cheval'],['ביחד','bé-ya-khad','ensemble'],['עם','im','avec'],['שוב','shouv','encore, de nouveau'],['הביתה','ha-baï-ta','à la maison (destination)'],['אבל','a-val','mais'],['לאוניברסיטה','la-ou-ni-vèr-si-ta','à l’université'],['לתיאטרון','la-té-a-tron','au théâtre'],['קלואה ואליז','klo-é vé-Élise','Chloé et Élise']
];
function phrase(s,v,c=0,neg=false){
 const [pers,ph,fr,f]=SUJETS[s], b=VERBES[v], [objet,oph,ofr]=b.comp[c];
 const who=fr.split(' ')[0],pron=s<12?who:fr;
 const conj=['veut','veut','veulent','veulent','veux','veux','veux','veux','voulons','voulons','voulez','voulez','veut','veut','veulent'][s]||'veut';
 const reflex=['se','se','se','se','me','me','te','te','nous','nous','vous','vous','se','se','se'][s]||'se';
 const action=v===1?('faire '+(c?'du cheval':'du vélo')):v===4?(reflex+' tromper'):(b.fr.toLowerCase());
 const compl=v===1?'':v===4&&c===1?'à nouveau':ofr;
 return {he:[pers,neg?'לא':'',VOULOIR[f],b.inf,objet].filter(Boolean).join(' ')+'.',phon:[ph,neg?'lo':'',VPH[f],b.ip,oph].filter(Boolean).join(' '),fr:[pron,neg?'ne':'',conj,neg?'pas':'',action,compl].filter(Boolean).join(' ')+'.'};
}
const PRISES=[];
function prise(id,he,phon,fr,group){PRISES.push({id,he,phon,fr,group})}
VOULOIR.forEach((v,f)=>prise('vouloir-'+f,v,VPH[f],VF[f]+' · forme seule','Vouloir'));
VERBES.forEach(b=>prise('inf-'+b.id,b.inf,b.ip,b.id==='ride'?'Chevaucher, rouler à vélo':b.fr,'Les six infinitifs'));
[0,1,2,3].forEach(s=>{const p=phrase(s,0);prise('modele-'+s,p.he,p.phon,p.fr,'Une phrase, quatre voix')});
DIALOGUE.forEach(([nom,he,ph,fr],i)=>prise('scene-'+i,he,ph,nom+' · '+fr,'Le vélo de Chloé'));
[[1,1,0],[3,1,0],[2,2,0],[5,4,0,true],[14,5,0]].forEach(([s,v,c,n],i)=>{const p=phrase(s,v,c,n);prise('ex-'+i,p.he,p.phon,p.fr,'Phrases à réutiliser')});
prise('question-f','מה את רוצה לעשות?','ma at ro-tsa la-a-sot ?','Qu’est-ce que tu veux faire ? (à une femme)','À deux');
prise('question-m','מה אתה רוצה לעשות?','ma a-ta ro-tsé la-a-sot ?','Qu’est-ce que tu veux faire ? (à un homme)','À deux');
prise('defi','אני רוצה לרכוב על אופניים אבל אין לי אופניים.','a-ni ro-tsa lir-kov al o-fa-na-yim a-val èn li o-fa-na-yim','Je veux faire du vélo mais je n’ai pas de vélo. (Chloé)','À deux');
NOUVEAUX.forEach(([he,ph,fr],i)=>prise('mot-'+i,he,ph,fr,'Petits mots du dialogue et des phrases'));
const COMPLEMENTS_VOIX=[
 ['li','לי','li','pour moi'],['lekha','לך','lekha','pour toi (masculin)'],['lakh','לך','lakh','pour toi (féminin)'],
 ['yachad','יחד','ya-khad','ensemble'],['habayit','הבית','ha-ba-yit','la maison'],['babayit','בבית','ba-ba-yit','à la maison (position)'],
 ['yerushalayma','ירושלימה','yé-rou-sha-laï-ma','vers Jérusalem (littéraire)'],['liyerushalayim','לירושלים','li-rou-sha-la-yim','à Jérusalem (forme courante)']
];
COMPLEMENTS_VOIX.forEach(a=>prise(...a,'Autres mots du cours'));
const ordreVoix=['vouloir-0','vouloir-1','vouloir-2','vouloir-3','inf-learn','inf-ride','inf-laugh','inf-build','inf-mistake','inf-go','mot-0','mot-1','mot-2','li','lekha','lakh','mot-7','mot-8','yachad','mot-9','mot-10','mot-11','mot-13','habayit','babayit','mot-12','yerushalayma','liyerushalayim','mot-14','mot-15'];
window.PRISES=PRISES;
window.LECTURES=[...ordreVoix.map((id,i)=>({...PRISES.find(p=>p.id===id),group:i<4?'Vouloir':i<10?'Les six infinitifs':i<23?'Les mots du dialogue':'La maison et les destinations'})),...PRISES.filter(p=>!ordreVoix.includes(p.id))];

