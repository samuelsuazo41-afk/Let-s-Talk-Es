// Adapted template audit for Hablemos v0.5 (A1-A2-B1 playable).
// Usage: node tools/auditoria-idioma.js --root .
'use strict';
const fs=require('fs'),path=require('path');
const args=process.argv.slice(2),root=path.resolve(args.includes('--root')?args[args.indexOf('--root')+1]:'.');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const data={temas:read('data/temas.json'),minijuego:read('data/minijuego_frases.json')};
const cats=read('data/categorias_emoji.json'),bib=read('data/biblioteca_emoji.json'),tienda=read('data/tienda_emoji.json'),dic=read('data/diccionario_emoji.json');
let errors=[];
if(Object.keys(cats).length!==36||Object.values(cats).reduce((a,v)=>a+v.length,0)!==685)errors.push('categories 36/685');
if(bib.length!==726||bib.some(x=>!x.glosa_puente||!x.genero||!x.plural))errors.push('library 726 gloss/gender/plural');
if(tienda.length!==65)errors.push('shop 65 packs');
const motor=require(path.join(root,'js/02-motor-frases.js'));
const per=[],all=[];
for(let n=1;n<=100;n++){
 const s=motor.generateLevel(data,n);per.push(s);all.push(...s);
 if(s.length!==25)errors.push('level '+n+' count');
 if(new Set(s.map(x=>x.texto)).size!==25)errors.push('level '+n+' duplicates');
 if(s.some(x=>!x.glosa_puente))errors.push('level '+n+' gloss');
 const ceiling=n<=33?5:n<=66?6:7;
 if(s.some(x=>x.emojis.length<2||x.emojis.length>ceiling))errors.push('level '+n+' emoji ceiling');
 const slots={};s.forEach(x=>slots[x.slot]=(slots[x.slot]||0)+1);
 if(slots.marco!==8||slots.hueco!==8||slots.contraste!==5||slots.repaso!==4)errors.push('level '+n+' formula');
}
if(all.some(x=>x.nivel<75&&x.gramatica.includes('subjuntivo')))errors.push('subjunctive before 75');
let repetitionPrev5=0;
for(let n=1;n<100;n++){const prev=new Set(per.slice(Math.max(0,n-5),n).flat().map(x=>x.texto));repetitionPrev5+=per[n].filter(x=>prev.has(x.texto)).length}
const words=x=>x.texto.replace(/[¿?¡!.,]/g,'').split(/\s+/).length;
const avg=(arr,f)=>+(arr.reduce((a,x)=>a+f(x),0)/arr.length).toFixed(2);
const blocks={};
for(const[b,a,z]of[['A1',0,33],['A2',33,66],['B1',66,100]]){
 const lv=per.slice(a,z),x=lv.flat(),t=Math.ceil(lv.length/3);
 const gram={};x.forEach(s=>s.gramatica.forEach(g=>gram[g]=(gram[g]||0)+1));
 blocks[b]={levels:z-a,sentences:x.length,distinct:new Set(x.map(s=>s.texto)).size,
  wordsPerSentence:avg(x,words),emojisPerSentence:avg(x,s=>s.emojis.length),
  wordsByThird:[0,1,2].map(i=>avg(lv.slice(i*t,(i+1)*t).flat(),words)),grammar:gram};
}
const report={app:"Let's Talk Spanish — Hablemos",phase:'A1-A2-B1 playable',levels:100,sentences:all.length,
 distinct:new Set(all.map(x=>x.texto)).size,repetitionVsPrevious5:repetitionPrev5,
 worlds:Object.keys(data.minijuego.mundos).length,blocks,
 emojiStructure:{categories:Object.keys(cats).length,categoryEntries:Object.values(cats).reduce((a,v)=>a+v.length,0),library:bib.length,shopPacks:tienda.length,dictionaryWords:Object.keys(dic.palabras).length},
 survivalA1Levels:data.temas.niveles.slice(2,33).filter(n=>n.mundos.includes('direcciones_horas')).length,
 survivalA2ReviewLevels:[36,42,48,54,60,66],errors};
console.log(JSON.stringify(report,null,2));
if(errors.length)process.exit(1);
