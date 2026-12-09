'use strict';
let allerF=0;

function allerExplication(){
 const f=allerF, v=VERBES[5], p=phrase(f,5,2), [sujet,son,fr]=SUJETS[f];
 const modele=(sens,racine,inf,ph)=>`<div class="aller-modele">
  <strong>${sens}</strong>
  ${H('<span class="aller-absente">'+racine[0]+'</span>'+racine.slice(1),'root')}
  ${icon('transform')}
  <div>${H(colour(inf,'0110'))}${P(ph)}</div>
 </div>`;
 const exemple=(he,ph,tr,id)=>`<div class="aller-exemple">
  <div class="row centred">${H(he+'.')}${hear(id,tr)}</div>
  ${P(ph)}<p>${tr}</p>
 </div>`;
 return `<section class="aller-zoom box stack" aria-labelledby="titre-aller">
  <h3 id="titre-aller">Pourquoi le ${inline('ה')} de ${inline('הלך')} disparaît-il ?</h3>
  <p>« Aller » est une exception. Sa racine commence par ${inline('ה')}, mais son infinitif suit le modèle de certains verbes dont la racine commence par ${inline('י')}. Dans ce modèle, <b>la première lettre de la racine tombe</b> et on ajoute un ${inline('ת')} à la fin.</p>
  <div class="two aller-modeles">
   ${modele('S’asseoir','ישב','לשבת','la-shè-vet')}
   ${modele('Aller','הלך',v.inf,v.ip)}
  </div>
  <p>Il reste donc ${inline('ל')} et ${inline('ך')}. Devant le ${inline('ת')}, le ${inline('ך')} s’écrit ${inline('כ')} et garde le son « kh ». On obtient ${inline(colour('לכת','110'))}${P(' (lè-khet)')}. On ajoute devant cette base le ${inline(colour('ל','0'))} de l’infinitif, qui se lit ici « la ». <b>Le deuxième ${inline('ל')} vient de la racine.</b></p>
  <div class="row spread aller-ecoute">
   <h3>Le ${inline('ת')} marque-t-il le féminin ?</h3>
   <div class="seg" role="group" aria-label="Choisir le sujet">${[0,1].map(i=>toggle('aller-forme:'+i,SUJETS[i][2]+' '+H(SUJETS[i][0]),f===i)).join('')}</div>
  </div>
  <div class="two aller-exemples" aria-live="polite">
   ${exemple(sujet+' '+present(v,f)+' הביתה',son+' '+v.ph[f]+' ha-baï-ta',fr+' va à la maison.',f?'rep-elle-rentre':'homme-rentre')}
   ${exemple(sujet+' '+VOULOIR[f]+' '+infinitive(v)+' הביתה',p.phon,p.fr,'phrase-'+f+'-5-2-0')}
  </div>
  <p class="note">Passe de « il » à « elle ». Au présent, ${inline('הולך')} devient ${inline('הולכת')}. Après « vouloir », on dit toujours ${inline('ללכת')}. Le ${inline('ת')} final fait ici partie de l’infinitif.</p>
 </section>`;
}
