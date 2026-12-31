// Hablemos phase 1 audit tests. Run: node tests/hablemos-auditoriaoria.test.js
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const readJson=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const data={temas:readJson('data/temas.json'),minijuego:readJson('data/minijuego_frases.json')};
const motor=require(path.join(root,'js/02-motor-frases.js'));
const prod=require(path.join(root,'js/05-metricas-produccion.js'));
let checks=0;const ok=(name,fn)=>{fn();checks++;console.log('ok -',name)};
ok('100-topic spine and A2/B1 structure present',()=>{
 assert.strictEqual(data.temas.niveles.length,100);
 assert.strictEqual(data.temas.niveles[33].bloque,'A2');assert.strictEqual(data.temas.niveles[99].bloque,'B1');
 assert.ok(data.temas.niveles.slice(33).every(n=>/pendiente/.test(n.contenido_estado)));
});
ok('22 worlds rotating 8, survival A1 3-33 and A2 review',()=>{
 assert.strictEqual(Object.keys(data.minijuego.mundos).length,22);
 assert.ok(data.temas.niveles.every(n=>n.mundos.length===8&&new Set(n.mundos).size===8));
 for(let n=3;n<=33;n++)assert.ok(data.temas.niveles[n-1].mundos.includes('direcciones_horas'),'survival '+n);
 for(const n of [36,42,48,54,60,66])assert.ok(data.temas.niveles[n-1].mundos.includes('direcciones_horas'),'review '+n);
 assert.ok(data.temas.niveles.slice(0,33).some(n=>n.mundos.includes('emociones_relaciones')));
});
let all=[];
ok('A1 simulation 33x25 unique per level, gloss, emoji ceiling 5, formula',()=>{
 for(let n=1;n<=33;n++){
  const s=motor.generateLevel(data,n);all.push(...s);
  assert.strictEqual(s.length,25);assert.strictEqual(new Set(s.map(x=>x.texto)).size,25,'unique '+n);
  assert.ok(s.every(x=>x.glosa_puente&&x.glosa_puente.length>2),'gloss '+n);
  assert.ok(s.every(x=>x.emojis.length>=2&&x.emojis.length<=5),'emoji '+n);
  const slots={};s.forEach(x=>slots[x.slot]=(slots[x.slot]||0)+1);
  assert.deepStrictEqual(slots,{marco:8,hueco:8,contraste:5,repaso:4});
 }
 assert.strictEqual(all.length,825);
});
ok('A1 grammar generated: ser/estar/hay, gustar from 8, negation, porque/pero',()=>{
 const count=g=>all.filter(x=>x.gramatica.includes(g)).length;
 assert.ok(count('ser')>=20,'ser '+count('ser'));assert.ok(count('estar')>=15,'estar '+count('estar'));
 assert.ok(count('haber')>=20,'haber '+count('haber'));assert.strictEqual(count('negacion'),33);
 assert.strictEqual(count('porque'),33);assert.strictEqual(count('pero'),33);
 const before=all.filter(x=>x.nivel<8&&x.gramatica.includes('gustar')).length;
 const after=all.filter(x=>x.nivel>=8&&x.gramatica.includes('gustar')).length;
 assert.strictEqual(before,0);assert.ok(after>=20,'gustar '+after);
 assert.ok(count('vosotros')>=5,'vosotros recognition');
});
ok('survival order direction/time/extra in A1 levels 3-33',()=>{
 for(let n=3;n<=33;n++){const s=motor.generateLevel(data,n);
  assert.strictEqual(s[0].tipo,'supervivencia_direccion');assert.strictEqual(s[1].tipo,'supervivencia_hora');assert.strictEqual(s[2].tipo,'supervivencia_extra')}
});
ok('spaced repetition governs review slots',()=>{
 const due=[{texto:'Me gusta el café porque es temprano.',glosa_puente:'I like coffee because it is early.',emojis:['❤️','☕'],solucion:['❤️','☕'],mundo:'gastronomia',tipo:'fallo',gramatica:['gustar']}];
 const s=motor.generateLevel(data,10,{dueSentences:due});
 assert.strictEqual(s[21].tipo,'repaso_espaciado');assert.strictEqual(s[21].texto,due[0].texto);
 assert.strictEqual(new Set(s.map(x=>x.texto)).size,25);
});
ok('language package, config, gloss schema and UI English',()=>{
 const idioma=readJson('data/idioma.json'),paquete=readJson('data/paquete_idioma.json'),textos=readJson('data/textos_ui.json'),esquema=readJson('data/esquema-v2.json');
 assert.strictEqual(idioma.codigo,'es');assert.strictEqual(idioma.idiomaPuente,'en');assert.strictEqual(idioma.localeVoz,'es-ES');assert.strictEqual(idioma.ritmoVoz,0.9);
 assert.strictEqual(idioma.testeoLibre,true);assert.strictEqual(paquete.codigo,'es');
 assert.ok(paquete.morfologia.conjugaciones.ser.includes('soy'));assert.ok(paquete.morfologia.subjuntivo.disparadores.general.length>=5);
 assert.ok(!Object.values(textos).some(v=>typeof v==='string'&&v.startsWith('TODO')));
 assert.ok(esquema.muestra.every(x=>x.glosa_puente));
});
ok('reading/tips/library initial A1 content real counts',()=>{
 const lectura=readJson('data/banco_lectura.json'),tips=readJson('data/consejos.json'),bib=readJson('data/biblioteca_emoji.json');
 assert.strictEqual(lectura.a1.lecturas.length,17);assert.ok(lectura.a1.lecturas.every(r=>r.preguntas.length===3&&r.texto.length>250));
 assert.strictEqual(tips.a1.length,36);assert.strictEqual(bib.length,132);assert.ok(bib.every(x=>x.glosa_puente&&x.genero));
});
ok('pronunciation comparator alternatives and EN tolerances',()=>{
 const exact=prod.comparePronunciation('Hola, soy nuevo en la ciudad.',['ola soy nuevo en la ciudad','Hola soy nuevo en la ciudad'],'A1');
 assert.strictEqual(exact.score,100);
 const close=prod.comparePronunciation('Me gusta el café.',['me gusta el cafe'],'A1');assert.strictEqual(close.score,100);
 const wrong=prod.comparePronunciation('Me gusta el café.',['quiero un coche'],'A1');assert.ok(wrong.score<60);
});
ok('production checker catches EN->ES errors',()=>{
 assert.ok(prod.checkProduction('Yo gusto libros').issues.length>=1);
 assert.ok(prod.checkProduction('Soy en casa').issues.length>=1);
 assert.ok(prod.checkProduction('Gracias para venir').issues.length>=1);
 assert.strictEqual(prod.checkProduction('Me gustan los libros porque son interesantes.').issues.length,0);
});
ok('A2/B1 preview generation does not break',()=>{
 for(const n of [34,66,67,100]){const s=motor.generateLevel(data,n);assert.strictEqual(s.length,25);assert.strictEqual(new Set(s.map(x=>x.texto)).size,25)}
});
console.log('\n'+checks+' checks passed. A1 sentences simulated: '+all.length+', distinct: '+new Set(all.map(x=>x.texto)).size);
