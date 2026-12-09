'use strict';
// Cinq noms, les deux pluriels et une seconde lecture du mot שמש.
const MOTS_FETE=[
 ['fete-hanoukka','חנוכה','kha-nou-ka','Hanoukka'],
 ['fete-hanoukkia','חנוכייה','kha-nou-ki-ya','une hanoukkia'],
 ['fete-ner','נר','nèr','une bougie'],
 ['fete-nerot','נרות','né-rot','des bougies'],
 ['fete-shamash','שמש','sha-mash','le chamach, la bougie qui sert à allumer les autres'],
 ['fete-soufganiya','סופגנייה','souf-ga-ni-ya','un beignet'],
 ['fete-soufganiyot','סופגניות','souf-ga-ni-yot','des beignets'],
 ['fete-shemesh','שמש','shé-mèsh','le soleil']
];
for(const i of [0,1,2,3,7,4,5,6]){
 const [id,he,phon,fr]=MOTS_FETE[i];
 const p={id,he,phon,fr,group:'Hanoukka · les mots de la fête'};
 PRISES.push(p);window.LECTURES.push(p);
}
window.ARCHIVES['ba-kita']='audio/ba-kita.m4a';
