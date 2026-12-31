// Adapted template audit for Hablemos phase 1. Usage: node tools/auditoria-idioma.js --root .
'use strict';
const fs=require('fs'),path=require('path');
const args=process.argv.slice(2),root=path.resolve(args.includes('--root')?args[args.indexOf('--root')+1]:'.');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const data={temas:read('data/temas.json'),minijuego:read('data/minijuego_frases.json')};
const cats=read('data/categorias_emoji.json'),bib=read('data/biblioteca_emoji.json'),tienda=read('data/tienda_emoji.json'),dic=read('data/diccionario_emoji.json');
if(Object.keys(cats).length!==36||Object.values(cats).reduce((a,v)=>a+v.length,0)!==685)errors.push('categories 36/685');
if(bib.length!==726||bib.some(x=>!x.glosa_puente||!x.genero||!x.plural))errors.push('library 726 gloss/gender/plural');
if(tienda.length!==65)errors.push('shop 65 packs');
const motor=require(path.join(root,'js/02-motor-frases.js'));
let all=[],errors=[];
for(let n=1;n<=33;n++){
 const s=motor.generateLevel(data,n);all.push(...s);
 if(s.length!==25)errors.push('level '+n+' count');
 if(new Set(s.map(x=>x.texto)).size!==25)errors.push('level '+n+' duplicates');
 if(s.some(x=>!x.glosa_puente))errors.push('level '+n+' gloss');
 if(s.some(x=>x.emojis.length>5))errors.push('level '+n+' emoji ceiling');
}
const count=g=>all.filter(x=>x.gramatica.includes(g)).length;
const report={app:"Let's Talk Spanish — Hablemos",phase:'A1',levels:33,sentences:all.length,distinct:new Set(all.map(x=>x.texto)).size,
 worlds:Object.keys(data.minijuego.mundos).length,grammar:{ser:count('ser'),estar:count('estar'),haber:count('haber'),gustar:count('gustar'),negacion:count('negacion'),porque:count('porque'),pero:count('pero'),vosotros:count('vosotros')},
 emojiStructure:{categories:Object.keys(cats).length,categoryEntries:Object.values(cats).reduce((a,v)=>a+v.length,0),library:bib.length,shopPacks:tienda.length,dictionaryWords:Object.keys(dic.palabras).length},
 survivalLevels:data.temas.niveles.slice(2,33).filter(n=>n.mundos.includes('direcciones_horas')).length,errors};
console.log(JSON.stringify(report,null,2));
if(errors.length)process.exit(1);
