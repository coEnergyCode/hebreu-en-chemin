'use strict';
// Les quinze premiers indices correspondent aux phrases déjà enregistrées.
const debutClasse=SUJETS.length;
const classe=groupeAtelier;
for(const personne of classe){
 const [he,phon,fr,,id]=personne;
 SUJETS.push(personne);
 const entree={id,he,phon,fr,group:'Les prénoms de la classe'};
 PRISES.push(entree);window.LECTURES.push(entree)
}
for(const k of ['homme-rentre','grande-maison','petite-neg','bougies-ici','bougies-ailleurs','avec-bougies','sans-bougies'])window.ARCHIVES[k]='audio/'+k+'.m4a';
// Les réponses sont toutes à la première personne. Les élèves gardent leur prénom dans les indications de jeu.
const ordreClasse=[...classe.map((_,i)=>debutClasse+i),12,13];
const repliquesClasse=[
 [[5,2,0],[1,0,0]],[[0,0,0],[4,0,1]],[[3,1,0],[1,1,0]],[[2,2,0],[5,1,0]],
 [[5,0,0],[0,1,0]],[[4,1,1],[3,0,0]],[[1,0,1],[5,2,1]],[[3,1,1],[0,0,0]]
];
const tour={index:0,sens:0,revele:false,ordre:[...ordreClasse]};
let enClasse=true;
function binomes(){return Math.ceil(tour.ordre.length/2)}
function lesDeux(i){
 const p=tour.ordre.slice(i*2,i*2+2);
 return p.length<2?[p[0],tour.ordre[0]]:p
}
function situation(){
 const [a,b]=lesDeux(tour.index), [v,c,neg]=repliquesClasse[tour.index%repliquesClasse.length][tour.sens];
 const [demande,repond]=tour.sens?[b,a]:[a,b];
 return {demande,repond,v,c,neg:!!neg}
}
function accordChoix(s){
 const f=SUJETS[s][3];
 return '<div class="seg" role="group" aria-label="Forme à travailler">'+
 toggle('accord:0','Masculin',f===0)+toggle('accord:1','Féminin',f===1)+'</div>'
}
function ongletsDuo(){
 return '<div class="row duo-mode"><div class="seg">'+toggle('duo-mode:0',icon('duo')+'Le tour de classe',enClasse)+toggle('duo-mode:1','Le vélo de Chloé',!enClasse)+'</div></div>'
}
function tourDeClasse(){
 const {demande,repond,v,c,neg}=situation(),a=SUJETS[demande][2],b=SUJETS[repond][2],f=SUJETS[repond][3],s=f+4;
 const q=PRISES.find(p=>p.id===(f?'question-f':'question-m')),p=phrase(s,v,c,neg);
 const groupes=Array.from({length:binomes()},(_,i)=>[i,(i+1)+' · '+lesDeux(i).map(j=>SUJETS[j][2]).join(' et ')]);
 return heading('Le tour de classe','Pose la question à ton binôme. Écoute sa réponse, puis échangez les rôles.',button('melange',icon('dice')+'Mélanger les binômes'))+
 `<div class="box classe"><div class="row spread tour-head">${select('binome','Binôme '+(tour.index+1)+' sur '+groupes.length,groupes,tour.index)}
 <div class="tour-accord"><span>Réponse de ${b}</span>${repond>=debutClasse?accordChoix(repond):'<strong>Féminin</strong>'}</div></div>
 <div class="duo-tour" aria-live="polite">
 <div class="speech"><span class="avatar" aria-hidden="true">${a[0]}</span><div class="bubble"><div class="row spread"><h3>${a} demande à ${b}</h3>${hear(q.id,'la question de '+a)}</div>${H(q.he)}${P(q.phon)}<p class="text">Qu’est-ce que tu veux faire ?</p></div></div>
 <div class="speech alt"><span class="avatar" aria-hidden="true">${b[0]}</span><div class="bubble"><div class="row spread"><h3>${b} répond</h3>${tour.revele?composedAudio(p,s,v,c,neg):''}</div>
 ${tour.revele?H(p.he)+P(p.phon):''}<p class="text">${p.fr}</p>
 <div class="row action">${button('reponse',tour.revele?'Masquer la réponse':'Voir la réponse',tour.revele?'':'primary')}${tour.revele?button('raconter','Parler de '+b):''}</div></div></div>
 </div><div class="row spread tour-foot">${button('inverse',icon('swap')+'Échanger les rôles')}${button('suivants',tour.index===groupes.length-1?'Revenir au premier binôme':'Binôme suivant','primary')}</div></div>
 <div class="next"><span>Pour prolonger l’échange, demande à ton binôme s’il a un vélo.</span>${button('duo-mode:1','Jouer le vélo de Chloé')}</div>`
}
function classeAction(act,n){
 if(act==='duo-mode'){enClasse=n===0;return move(4)}
 if(act==='raconter'){
  const {repond:s,v,c,neg}=situation();builder={s,v,c,neg,test:false,solved:false};return move(3)
 }
 if(act==='accord'){
  const s=tab===4?situation().repond:builder.s;
  if(s>=debutClasse)SUJETS[s][3]=n;
 }else if(act==='reponse')tour.revele=!tour.revele;
 else{
  tour.revele=false;
  if(act==='inverse')tour.sens=1-tour.sens;
  else{
   tour.sens=0;
   if(act==='suivants')tour.index=(tour.index+1)%binomes();
   if(act==='melange'){
    for(let i=tour.ordre.length-1;i>0;i--){const j=pick(i+1);[tour.ordre[i],tour.ordre[j]]=[tour.ordre[j],tour.ordre[i]]}
    tour.index=0
   }
  }
 }
 update();
 document.querySelector('[data-do="'+act+(act==='accord'?':'+n:'')+'"]')?.focus({preventScroll:true})
}
