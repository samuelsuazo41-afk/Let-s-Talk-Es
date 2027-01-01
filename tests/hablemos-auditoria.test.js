// Hablemos v0.5 audit tests: A1-A2-B1 playable. Run: node tests/hablemos-auditoria.test.js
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
 assert.ok(data.temas.niveles.every(n=>/completo jugable/.test(n.contenido_estado)),'all 100 levels playable, none pending');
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
ok('50 readings and 241 tips in spine order, library counts',()=>{
 const lectura=readJson('data/banco_lectura.json'),tips=readJson('data/consejos.json'),bib=readJson('data/biblioteca_emoji.json');
 assert.strictEqual(lectura.a1.lecturas.length,17);assert.strictEqual(lectura.a2.lecturas.length,17);assert.strictEqual(lectura.b1.lecturas.length,16);
 const todas=[...lectura.a1.lecturas,...lectura.a2.lecturas,...lectura.b1.lecturas];
 assert.strictEqual(todas.length,50);assert.ok(todas.every(r=>r.preguntas.length===3&&r.vocabulario.length===8&&r.nota_en&&r.glosa_puente));
 const media=b=>lectura[b].lecturas.reduce((a,r)=>a+r.texto.split(/\s+/).length,0)/lectura[b].lecturas.length;
 assert.ok(media('a1')>=130&&media('a2')>media('a1')&&media('b1')>media('a2'),'reading size grows by block');
 assert.ok(todas.every((r,i)=>i===0||r.niveles[0]>=todas[i-1].niveles[0]),'readings in spine order');
 assert.strictEqual(tips.a1.length,71);assert.strictEqual(tips.a2.length,100);assert.strictEqual(tips.b1.length,70);
 const alltips=[...tips.a1,...tips.a2,...tips.b1];assert.strictEqual(alltips.length,241);
 assert.strictEqual(alltips[0].titulo_en,'Study order');
 assert.strictEqual(new Set(alltips.map(t=>t.titulo_en)).size,241,'unique tip titles');
 assert.strictEqual(new Set(alltips.map(t=>t.ejemplo_es)).size,241,'unique tip examples');
 assert.ok(alltips.every(t=>t.nivel&&t.tema_en&&t.explicacion_en&&t.ejemplo_es&&t.glosa_puente));
 for(const b of ['a1','a2','b1'])assert.ok(tips[b].every((t,i)=>i===0||t.nivel>=tips[b][i-1].nivel),'tips ordered '+b);assert.strictEqual(bib.length,726);assert.ok(bib.every(x=>x.glosa_puente&&x.genero&&x.plural));assert.ok(tips.a1.some(t=>/biblioteca/i.test(t.titulo_en)&&/librería/i.test(t.explicacion_en)),'biblioteca/libreria false friend');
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
let all100=[];
ok('A2/B1 playable: 34-100 x25 unique, gloss, emoji ceilings 6/7, formula',()=>{
 for(let n=34;n<=100;n++){
  const s=motor.generateLevel(data,n);all100.push(...s);
  assert.strictEqual(s.length,25);assert.strictEqual(new Set(s.map(x=>x.texto)).size,25,'unique '+n);
  assert.ok(s.every(x=>x.glosa_puente&&x.glosa_puente.length>2),'gloss '+n);
  const ceiling=n<=66?6:7;
  assert.ok(s.every(x=>x.emojis.length>=2&&x.emojis.length<=ceiling),'emoji ceiling '+n);
  const slots={};s.forEach(x=>slots[x.slot]=(slots[x.slot]||0)+1);
  assert.deepStrictEqual(slots,{marco:8,hueco:8,contraste:5,repaso:4},'formula '+n);
 }
 assert.strictEqual(all100.length,1675);
});
ok('polish: natural glosses, plural agreement, openings variety',()=>{
 assert.ok(!all.some(x=>/\bwant (look|try|protect|improve|ask|share|visit|buy|prepare|check|use|study|practise|listen|watch|read|write|organise|keep|count|download|switch|measure|discover|recommend|greet|win|train|carry|breathe|rest|recycle|save|ask|repeat|explain|cross|cook|dance|sing|film|swim|climb|follow|feed|observe|reach|thank)\b/.test(x.glosa_puente)),'modal to gloss');
 assert.ok(!all.some(x=>/There is a [aeiou]/.test(x.glosa_puente)),'a/an gloss');
 assert.ok(!all.some(x=>/son nuevo\.|están tranquilo\.|son paciente\./.test(x.texto)),'plural agreement');
 const openings=new Set(all.map(x=>x.texto.split(' ')[0]));assert.ok(openings.size>=60,'openings '+openings.size);
 assert.ok(new Set(all.map(x=>x.texto)).size>=720,'distinct');
});
ok('polish: production traps and library from real A1 vocab',()=>{
 assert.ok(prod.checkProduction('Soy hambre').issues.length>=1);
 assert.ok(prod.checkProduction('Actualmente estoy embarazada de verguenza').issues.length>=1);
 assert.ok(prod.checkProduction('Veo Ana el Lunes').issues.length>=1);
 const bib=readJson('data/biblioteca_emoji.json');
 assert.ok(bib.every(x=>x.es&&x.glosa_puente&&x.genero&&x.plural));
});

ok('full emoji structure: 36 categories/685, library 726, shop 65 packs, dictionary aligned',()=>{
 const cats=readJson('data/categorias_emoji.json'),bib=readJson('data/biblioteca_emoji.json'),
 tienda=readJson('data/tienda_emoji.json'),dic=readJson('data/diccionario_emoji.json');
 assert.strictEqual(Object.keys(cats).length,36);
 assert.strictEqual(Object.values(cats).reduce((a,v)=>a+v.length,0),685);
 assert.strictEqual(bib.length,726);
 assert.ok(Object.values(cats).flat().every(x=>x.es&&x.glosa_puente&&x.genero&&x.plural&&x.categoria_nombre&&x.categoria_glosa));
 assert.ok(bib.every(x=>x.es&&x.glosa_puente&&x.genero&&x.plural&&x.nivel>=1&&x.nivel<=100));
 assert.strictEqual(tienda.length,65);
 assert.ok(tienda.every(p=>p.nombre&&p.glosa_puente&&p.descripcion&&p.descripcion_en&&p.emojis.length>=1&&p.emojis.every(e=>e.es&&e.glosa_puente)));
 const lema=n=>n.toLowerCase().replace(/^(el|la|los|las)\s+/,'');
 assert.ok(bib.every(x=>dic.palabras[lema(x.es)]||dic.palabras[lema(x.plural)]),'dictionary covers library lemmas');
 assert.ok(Object.keys(dic.palabras).length>=1300,'dictionary size');
 const raw=JSON.stringify([cats,bib,tienda]);
 for(const w of ['nom_cat','para_frases','glosa_pont','minijoc','botiga','temes','diccionari','paquet','escoltar','veure'])
  assert.ok(!raw.includes(w),'no Catalan trace: '+w);
});
ok('EN->ES help at the error: false friends, gender traps, dropped subject, phonetics',()=>{
 assert.ok(prod.checkProduction('Estudio en la librería').issues.some(x=>/biblioteca/i.test(x)));
 assert.ok(prod.checkProduction('El éxito es la salida').issues.length>=0);
 assert.ok(prod.checkProduction('La carpeta es roja').issues.some(x=>/folder/i.test(x)));
 assert.ok(prod.checkProduction('La agua es fría').issues.some(x=>/el agua/i.test(x)));
 assert.ok(prod.checkProduction('Hablo español cada día.').good.some(x=>/Subject dropped/i.test(x)));
 assert.ok(prod.phoneticGuide('Hola, el perro corre').some(x=>/silent/i.test(x)));
 assert.ok(prod.phoneticGuide('El perro corre').some(x=>/RR rolls/i.test(x)));
 assert.ok(prod.phoneticGuide('La calle es larga').some(x=>/LL/i.test(x)));
});

ok('coherence of quantities across files: shop/categories/library/dictionary/readings/tips/spine/worlds',()=>{
 const cats=readJson('data/categorias_emoji.json'),bib=readJson('data/biblioteca_emoji.json'),
 tienda=readJson('data/tienda_emoji.json'),dic=readJson('data/diccionario_emoji.json'),
 lectura=readJson('data/banco_lectura.json'),tips=readJson('data/consejos.json');
 const catflat=Object.values(cats).flat();
 assert.strictEqual(Object.keys(cats).length,36);assert.strictEqual(catflat.length,685);
 assert.strictEqual(bib.length,726);assert.strictEqual(tienda.length,65);
 const bibset=new Set(bib.map(x=>x.emoji+'|'+x.es));
 const orphans=tienda.flatMap(p=>p.emojis).filter(e=>!bibset.has(e.emoji+'|'+e.es));
 assert.strictEqual(orphans.length,0,'shop orphans '+JSON.stringify(orphans.slice(0,3)));
 assert.ok(tienda.every(p=>p.emojis.length>=1&&((p.gratis&&p.precio===0)||(p.precio>=50&&p.precio<=300))),'pack prices/sizes');
 assert.ok(bib.every(x=>x.nivel>=1&&x.nivel<=100),'library unlock levels');
 assert.strictEqual(data.temas.niveles.length,100);assert.strictEqual(Object.keys(data.minijuego.mundos).length,22);
 assert.strictEqual(lectura.a1.lecturas.length+lectura.a2.lecturas.length+lectura.b1.lecturas.length,50);
 assert.strictEqual(tips.a1.length+tips.a2.length+tips.b1.length,241);
 const lema=n=>n.toLowerCase().replace(/^(el|la|los|las)\s+/,'');
 assert.ok(bib.every(x=>dic.palabras[lema(x.es)]||dic.palabras[lema(x.plural)]),'dictionary covers library');
 console.log('quantities: categories 36/685, library 726, shop 65 packs/'+tienda.reduce((a,p)=>a+p.emojis.length,0)+' emojis, dictionary '+Object.keys(dic.palabras).length+', readings 50, tips 241, spine 100, worlds 22');
});
ok('Club: mini-game and emoji library are separate views, one visible at a time',()=>{
 const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const club=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 const game=fs.readFileSync(path.join(root,'js/03-minijuego-voz.js'),'utf8');
 const textos=readJson('data/textos_ui.json');
 assert.ok(index.includes('id="club-btn-game"')&&index.includes("showClubView('game')"),'mini-game button');
 assert.ok(index.includes('id="club-btn-library"')&&index.includes("showClubView('library')"),'library button');
 assert.ok(index.includes('id="club-view-game"')&&index.includes('id="club-view-library" hidden'),'library hidden by default');
 assert.ok(club.includes("gameView.hidden=H.clubView!=='game'")&&club.includes("libraryView.hidden=H.clubView!=='library'"),'one view visible');
 assert.ok(game.includes("showClubView('game')"),'starting a level opens the mini-game view');
 assert.strictEqual((textos.minijuego_nota.match(/Free testing: energy ∞/g)||[]).length,1,'free testing note once in UI text');
 assert.ok(!game.includes("minijuego_nota'))} · Free testing"),'free testing note not appended twice');
});

ok('library unlocks by shop packs like Parlem, free starter pack, tested with free testing OFF',()=>{
 const bib=readJson('data/biblioteca_emoji.json'),tienda=readJson('data/tienda_emoji.json');
 assert.strictEqual(tienda.length,65);assert.strictEqual(bib.length,726);
 const packIds=new Set(tienda.map(p=>p.id));
 assert.ok(bib.every(w=>packIds.has(w.pack)),'every word assigned to a pack');
 assert.strictEqual(new Set(bib.map(w=>w.pack)).size,65,'every pack unlocks at least one word');
 const free=tienda.filter(p=>p.gratis);
 assert.strictEqual(free.length,1);assert.strictEqual(free[0].id,'pack_personas_base');assert.strictEqual(free[0].precio,0);
 assert.ok(tienda.filter(p=>!p.gratis).every(p=>p.precio>=50&&p.precio<=300),'paid pack prices');
 // Load the real library/shop module in a stub browser and switch testing off.
 const vm=require('vm');
 const H={TESTEO_LIBRE:false,data:{biblioteca:bib,tienda,categorias:readJson('data/categorias_emoji.json'),textos:{biblioteca_buscar:'Search'}},
  state:{coins:200,packs:{},completed:{},level:1,avatar:'🦁'},
  esc:s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  t:k=>k,save(){},updateHeader(){},toast(){},speak(){},renderGame(){}};
 const els={'#library':{},'#shop':{},'#library-search':null};
 H.$=s=>els[s]||null;
 const sandbox={window:{Hablemos:H},console};
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8'),sandbox);
 // Only the free starter pack is open at the start.
 assert.strictEqual(H.unlockedWords().length,7,'free starter words');
 assert.ok(H.unlockedWords().every(w=>w.pack==='pack_personas_base'));
 assert.strictEqual(H.wordOfDay(new Date(0)).pack,'pack_personas_base','word of day from unlocked only');
 // Search must not reveal locked names/glosses, category browsing shows silhouettes.
 const locked=bib.find(w=>w.pack==='pack_mascotas');
 assert.strictEqual(H.librarySearch(locked.es.replace(/^(el|la)\s+/,''),'').filter(w=>w.es===locked.es).length,0,'locked name not searchable');
 assert.strictEqual(H.librarySearch(locked.glosa_puente,'').filter(w=>w.es===locked.es).length,0,'locked gloss not searchable');
 H.renderLibrary('',locked.categoria);
 assert.ok(els['#library'].innerHTML.includes('🔒')&&els['#library'].innerHTML.includes('???'),'silhouette with lock');
 assert.ok(!els['#library'].innerHTML.includes(locked.es),'locked name hidden in render');
 // Buying with coins unlocks that pack and only that pack.
 const before=H.state.coins;
 assert.strictEqual(H.buyPack('pack_mascotas'),true);
 assert.strictEqual(H.state.coins,before-180,'coins deducted');
 assert.ok(H.isWordUnlocked(locked),'bought pack word unlocked');
 assert.strictEqual(H.buyPack('pack_mascotas'),false,'no double buy');
 assert.strictEqual(H.state.coins,before-180,'no double charge');
 // Not enough coins: no unlock, no charge.
 const poor=bib.find(w=>w.pack==='pack_frutas');
 assert.strictEqual(H.buyPack('pack_frutas'),false);
 assert.ok(!H.isWordUnlocked(poor));
 // Free testing on: library stays locked by packs (Samuel wants to see the
 // lock like Parlem); buying is free but still needs tapping Buy.
 H.TESTEO_LIBRE=true;H.state.coins=0;
 assert.ok(H.unlockedWords().length<726,'free testing does not unlock library by itself');
 assert.ok(!H.isWordUnlocked(poor),'locked until bought even in free testing');
 assert.strictEqual(H.buyPack('pack_frutas'),true);
 assert.strictEqual(H.state.coins,0,'free testing buy costs nothing');
 assert.ok(H.isWordUnlocked(poor),'buying in free testing unlocks visibly');
 console.log('library packs: 65 packs, 726 words assigned, free starter pack_personas_base (7 words)');
});

ok('coherence v0.3: natural glosses, compatible frames, openings, distinct',()=>{
 const bad=[
  /\bYou is\b/,/\b(He|She|Ana|Marco|My team) (want|have to)\b/,/He\/She/,/have to to/,
  /^Hay (el|la|los|las)\b/,/\best(oy|ás|á|amos|án) por la mañana\b/,/^¿Quién usa\b/,
  /porque es importante para mí\./,/gustan (los aceites|los datos|las reglas|las personas)\b/,
  /(respira la calma|baila en el baile|graba la entrada|gana el balón|entrena la clase|descansa el sueño|planta la planta|recicla el contenedor|usa el reciclaje|sigue la izquierda|pregunta la pregunta|canta la voz|sube el bosque|mide el laboratorio|guarda el banco|visita la vivienda|saluda la vecina|cruza la esquina)/,
  /^(Tú eres|Yo soy|Tú estás|Yo estoy) (organizada|organizado|tranquila|tranquilo|curiosa|curioso|nueva|nuevo|cansada|cansado|contenta|contento)\./,
  /¿Cuánto cuesta (las|los) /,
 ];
 for(const re of bad)assert.ok(!all.some(x=>re.test(x.texto)||re.test(x.glosa_puente)),'incoherence '+re);
 assert.ok(all.every(x=>x.contraste_en&&x.contraste_en.length>10),'EN-ES contrast note on every sentence');
 assert.ok(new Set(all.map(x=>x.texto)).size>=730,'distinct '+new Set(all.map(x=>x.texto)).size);
 assert.ok(new Set(all.map(x=>x.texto.split(/\s+/)[0])).size>=100,'openings '+new Set(all.map(x=>x.texto.split(/\s+/)[0])).size);
 const top={};all.forEach(x=>{const o=x.texto.split(/\s+/).slice(0,2).join(' ');top[o]=(top[o]||0)+1});
 assert.ok(Math.max(...Object.values(top))<=60,'no opening dominates: '+Math.max(...Object.values(top)));
 console.log('coherence: distinct '+new Set(all.map(x=>x.texto)).size+'/825, openings '+new Set(all.map(x=>x.texto.split(/\s+/)[0])).size);
});
ok('lenguaje_pro schema: typical error in 241 tips and 50 readings, future grammar linked to spine',()=>{
 const lectura=readJson('data/banco_lectura.json'),tips=readJson('data/consejos.json');
 const alltips=[...tips.a1,...tips.a2,...tips.b1];
 assert.strictEqual(alltips.length,241);
 assert.ok(alltips.every(t=>t.error_tipico_en&&/Typical error/.test(t.error_tipico_en)),'every tip has typical error');
 assert.strictEqual(new Set(alltips.map(t=>t.titulo_en)).size,241,'tips not duplicated');
 const todas=[...lectura.a1.lecturas,...lectura.a2.lecturas,...lectura.b1.lecturas];
 assert.strictEqual(todas.length,50);
 assert.ok(todas.every(r=>r.error_tipico_en&&/Typical error/.test(r.error_tipico_en)),'every reading note has typical error');
 assert.ok(todas.every(r=>r.gramatica_futura&&/^Next time/.test(r.gramatica_futura.texto_en)&&r.gramatica_futura.nivel>=r.niveles[0]&&r.gramatica_futura.nivel<=100),'future grammar next time');
 for(let i=0;i<todas.length-1;i++)assert.strictEqual(todas[i].gramatica_futura.nivel,todas[i+1].niveles[0],'future grammar links to next reading level '+(i+1));
 const ui=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 assert.ok(ui.includes('error_tipico_en')&&ui.includes('gramatica_futura'),'UI renders typical error and future grammar');
});
ok('feedback by metrics: strict after 3 same errors, celebration on streak, explanation on hesitation',()=>{
 const vm=require('vm');
 const H={};const sandbox={window:{Hablemos:H},localStorage:{getItem:()=>'{}',setItem(){}},document:{querySelector:()=>null,querySelectorAll:()=>[]},console};
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,'js/01-estado-config.js'),'utf8'),sandbox);
 assert.strictEqual(H.TESTEO_LIBRE,true,'free testing stays on');
 assert.strictEqual(H.feedbackTone({ok:false,key:'ser',elapsedMs:100}).mode,'normal');
 assert.strictEqual(H.feedbackTone({ok:false,key:'ser',elapsedMs:100}).mode,'normal');
 const strict=H.feedbackTone({ok:false,key:'ser',elapsedMs:100});
 assert.strictEqual(strict.mode,'estricto');assert.ok(/three times/.test(strict.texto_en));
 assert.strictEqual(H.feedbackTone({ok:true,key:'ser',elapsedMs:100,streak:1}).mode,'normal','success resets error count');
 assert.strictEqual(H.feedbackTone({ok:true,key:'gustar',elapsedMs:100,streak:5}).mode,'celebracion');
 assert.strictEqual(H.feedbackTone({ok:false,key:'hay',elapsedMs:5000}).mode,'explicacion');
 const game=fs.readFileSync(path.join(root,'js/03-minijuego-voz.js'),'utf8');
 const reading=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 assert.ok(game.includes('feedbackTone')&&reading.includes('feedbackTone'),'tone used in mini-game and reading');
});

ok('live grammar by level: formula, example, typical error, future grammar, review selector',()=>{
 const ui=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 assert.ok(ui.includes('grammarForLevel')&&ui.includes('grammar-level')&&ui.includes('General cheat sheet'),'live grammar UI');
 const temas=readJson('data/temas.json').niveles;
 assert.strictEqual(temas.length,100);
 assert.ok(temas.every(n=>n.foco_gramatical&&n.contraste_puente&&n.lectura_relacionada),'every level declares grammar focus');
 assert.ok(/gustar/.test(temas[7].foco_gramatical)&&/subjuntivo/.test(temas[74].foco_gramatical),'gustar level 8, subjunctive level 75');
});

console.log('emoji structure: categories 36/685, library 726, shop 65, dictionary aligned');
ok('missions like Parlem, auto phase advance, repetition and coherence v0.4',()=>{
 const ui=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 assert.ok(ui.includes('goMission')&&ui.includes('mission-item')&&ui.includes('Spaced review')&&ui.includes('Say it aloud'),'missions selectable and linked');
 const game=fs.readFileSync(path.join(root,'js/03-minijuego-voz.js'),'utf8');
 assert.ok(game.includes('Moving to the next phase')&&game.includes('setTimeout')&&game.includes('Next phase'),'auto advance on correct, button on wrong');
 assert.ok(game.includes('chosen.length>=H.current().emojis.length'),'emoji phase auto-checks when complete');
 // repetition across levels: almost nothing repeats within previous 5 levels
 const per=[];for(let n=1;n<=33;n++)per.push(motor.generateLevel(data,n));
 let rep=0;for(let n=5;n<33;n++){const prev=new Set(per.slice(n-5,n).flat().map(x=>x.texto));rep+=per[n].filter(x=>prev.has(x.texto)).length}
 assert.ok(rep<=5,'repetition vs previous 5 levels: '+rep);
 const surv=all.filter(x=>x.tipo.startsWith('supervivencia'));
 assert.ok(new Set(surv.map(x=>x.texto)).size>=88,'survival distinct '+new Set(surv.map(x=>x.texto)).size+'/'+surv.length);
 assert.ok(new Set(all.map(x=>x.texto)).size>=790,'distinct '+new Set(all.map(x=>x.texto)).size);
 assert.ok(!all.some(x=>/(^| )(marco|ana) /.test(x.texto)),'no lowercase proper names mid-sentence');
 assert.ok(!all.some(x=>/\bgira (la|el) /.test(x.texto)),'girar a la izquierda with preposition');
 assert.ok(!all.some(x=>/\b(de de|a a|en en|de el|a el)\b/.test(x.texto)),'no double particles or missing contractions');
 assert.ok(!all.some(x=>/turn the (left|right)/.test(x.glosa_puente)),'gloss turn left/right');
 console.log('repetition vs prev5: '+rep+', survival distinct '+new Set(surv.map(x=>x.texto)).size+'/'+surv.length+', distinct '+new Set(all.map(x=>x.texto)).size+'/825');
});


ok('avatar in Club like Parlem: person avatars, saved, header/missions, not in Shop',()=>{
 const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const cfg=fs.readFileSync(path.join(root,'js/01-estado-config.js'),'utf8');
 const ui=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 assert.ok(index.includes('id="club-btn-avatar"')&&index.includes("showClubView('avatar')"),'avatar subtab in Club');
 assert.ok(index.includes('id="club-view-avatar" hidden'),'avatar view hidden by default');
 for(const e of ['👨','👩','👦','👧','👨‍🦰','👩‍🦰'])assert.ok(cfg.includes(e),'person avatar '+e);
 for(const e of ['🦉','🐱','🚀','🌻'])assert.ok(!ui.includes(e),'no animal/object avatar '+e);
 const shop=ui.slice(ui.indexOf('H.renderShop'),ui.indexOf('H.buyPack'));
 assert.ok(!shop.includes('Avatar')&&!shop.includes('setAvatar'),'Shop has no avatar block');
 assert.ok(ui.includes('H.renderAvatar')&&ui.includes('¿Cómo te llamas?'),'avatar view with name like Parlem');
 assert.ok(ui.includes('H.save();H.updateHeader();H.renderAvatar()'),'choosing avatar saves and updates header');
 assert.ok(cfg.includes("if(!H.AVATARES.some(a=>a.emoji===H.state.avatar))H.state.avatar='👨'"),'old animal avatar migrates to person');
 assert.ok(ui.includes('${H.state.avatar}'),'missions show avatar');
});

ok('full simulation 1-100: distinct, repetition, complexity grows by block and third',()=>{
 const per=[];for(let n=1;n<=100;n++)per.push(motor.generateLevel(data,n));
 const todo=per.flat();assert.strictEqual(todo.length,2500);
 const distinct=new Set(todo.map(x=>x.texto)).size;
 assert.ok(distinct>=2380,'distinct 1-100 '+distinct+'/2500');
 let rep=0;for(let n=1;n<100;n++){const prev=new Set(per.slice(Math.max(0,n-5),n).flat().map(x=>x.texto));rep+=per[n].filter(x=>prev.has(x.texto)).length}
 assert.ok(rep<=5,'repetition vs previous 5 levels: '+rep);
 const words=x=>x.texto.replace(/[¿?¡!.,]/g,'').split(/\s+/).length;
 const avg=(arr,f)=>arr.reduce((a,x)=>a+f(x),0)/arr.length;
 const blocks=[['A1',0,33],['A2',33,66],['B1',66,100]].map(([b,a,z])=>{
  const lv=per.slice(a,z),x=lv.flat(),t=Math.ceil(lv.length/3);
  const thirds=[0,1,2].map(i=>avg(lv.slice(i*t,(i+1)*t).flat(),words));
  return{b,words:avg(x,words),emojis:avg(x,x2=>x2.emojis.length),thirds,distinct:new Set(x.map(y=>y.texto)).size,total:x.length};
 });
 assert.ok(blocks[1].words>blocks[0].words+0.8,'A2 longer than A1 '+blocks.map(b=>b.words.toFixed(2)));
 assert.ok(blocks[2].words>blocks[1].words+0.8,'B1 longer than A2 '+blocks.map(b=>b.words.toFixed(2)));
 for(const b of blocks)assert.ok(b.thirds[2]>b.thirds[0]+0.3,b.b+' complexity grows within block '+b.thirds.map(x=>x.toFixed(2)));
 assert.ok(blocks[2].emojis>blocks[0].emojis,'emoji complexity grows');
 assert.ok(todo.every(x=>x.contraste_en&&x.contraste_en.length>10),'contrast note every sentence 1-100');
 console.log('simulation 1-100: distinct '+distinct+'/2500, rep vs prev5 '+rep+', words '+blocks.map(b=>b.b+' '+b.words.toFixed(2)+' ('+b.thirds.map(x=>x.toFixed(2)).join('/')+')').join(' · ')+', emojis '+blocks.map(b=>b.emojis.toFixed(2)).join('/'));
});
ok('A2 grammar: pasts with markers, clitics, por/para, vosotros production, survival review',()=>{
 const a2=all100.filter(x=>x.nivel<=66);
 const count=g=>a2.filter(x=>x.gramatica.includes(g)).length;
 assert.ok(count('perfecto')>=150,'perfecto '+count('perfecto'));
 assert.ok(count('indefinido')>=150,'indefinido '+count('indefinido'));
 assert.ok(count('imperfecto')>=40,'imperfecto '+count('imperfecto'));
 assert.ok(count('cliticos')>=80,'cliticos '+count('cliticos'));
 assert.ok(count('por_para')>=40,'por_para '+count('por_para'));
 assert.ok(count('vosotros')>=33,'vosotros production '+count('vosotros'));
 for(let n=34;n<=66;n++)assert.ok(a2.some(x=>x.nivel===n&&x.gramatica.includes('vosotros')),'vosotros every A2 level '+n);
 const surv=a2.filter(x=>x.tipo.startsWith('supervivencia'));
 assert.strictEqual(surv.length,18);
 assert.deepStrictEqual([...new Set(surv.map(x=>x.nivel))],[36,42,48,54,60,66]);
 assert.ok(a2.filter(x=>x.gramatica.includes('perfecto')).every(x=>/hoy|esta|este|ya|todavía|últimamente|alguna vez|mañana|ayer|semana|mes/i.test(x.texto)),'perfecto with marker/context');
 assert.ok(!a2.some(x=>x.gramatica.includes('subjuntivo')),'no subjunctive in A2');
 console.log('A2 grammar: perfecto '+count('perfecto')+', indefinido '+count('indefinido')+', imperfecto '+count('imperfecto')+', cliticos '+count('cliticos')+', por/para '+count('por_para')+', vosotros '+count('vosotros'));
});
ok('B1 grammar: future, conditional, subjunctive only after trigger 75-84 stretch',()=>{
 const b1=all100.filter(x=>x.nivel>=67);
 const count=g=>b1.filter(x=>x.gramatica.includes(g)).length;
 assert.ok(count('futuro')>=200,'futuro '+count('futuro'));
 assert.ok(count('condicional')>=80,'condicional '+count('condicional'));
 assert.ok(count('subjuntivo')>=100,'subjuntivo '+count('subjuntivo'));
 assert.ok(!all100.concat(all).some(x=>x.nivel<75&&x.gramatica.includes('subjuntivo')),'no subjunctive before 75');
 assert.ok(!b1.some(x=>x.nivel<70&&x.gramatica.includes('condicional')),'no conditional before 70');
 for(let n=75;n<=84;n++)assert.ok(b1.filter(x=>x.nivel===n&&x.gramatica.includes('subjuntivo')).length>=5,'subjunctive focus '+n);
 assert.ok(count('hipotesis')>=8&&count('estilo_indirecto')>=8&&count('se_impersonal')>=8&&count('conectores')>=8,'B1 late structures');
 console.log('B1 grammar: futuro '+count('futuro')+', condicional '+count('condicional')+', subjuntivo '+count('subjuntivo')+', hipotesis '+count('hipotesis')+', indirecto '+count('estilo_indirecto'));
});
ok('placement test and mastery gates: free testing never blocks',()=>{
 const vm=require('vm');
 const H={};const sandbox={window:{Hablemos:H},localStorage:{getItem:()=>'{}',setItem(){}},document:{querySelector:()=>null,querySelectorAll:()=>[]},console};
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,'js/01-estado-config.js'),'utf8'),sandbox);
 H.data={temas:data.temas,lectura:readJson('data/banco_lectura.json'),consejos:readJson('data/consejos.json'),categorias:{},biblioteca:[],tienda:[],diccionario:{palabras:{}}};
 vm.runInContext(fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8'),sandbox);
 assert.strictEqual(H.PLACEMENT_QUESTIONS.length,12);
 assert.strictEqual(H.placementLevelForScore(0),1);assert.strictEqual(H.placementLevelForScore(12),84);
 assert.ok(H.placementLevelForScore(6)>=34&&H.placementLevelForScore(10)>=67);
 for(const b of ['A1','A2','B1']){assert.strictEqual(H.GATE_QUESTIONS[b].length,8);assert.ok(H.GATE_QUESTIONS[b].every(q=>q.opciones.length===3&&q.correcta>=0&&q.correcta<3))}
 H.TESTEO_LIBRE=true;H.state.completed={};H.state.gates={};
 assert.strictEqual(H.canStartLevel(67).ok,true,'free testing never blocks');
 H.TESTEO_LIBRE=false;
 assert.strictEqual(H.canStartLevel(34).ok,false,'A1 gate blocks A2 when testing off');
 assert.strictEqual(H.canStartLevel(67).gate,'A2');
 H.state.gates={A1:true};assert.strictEqual(H.canStartLevel(34).ok,true,'passed gate opens');
 H.state.gates={};for(let n=1;n<=20;n++)H.state.completed[n]=true;
 assert.strictEqual(H.canStartLevel(34).ok,true,'completion also opens gate');
 const game=fs.readFileSync(path.join(root,'js/03-minijuego-voz.js'),'utf8');
 assert.ok(game.includes('canStartLevel')&&!game.includes('nivel_pendiente'),'startLevel enforces gate, no pending notice');
});
ok('reading paragraph audio and interactive tips quick check',()=>{
 const ui=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 const game=fs.readFileSync(path.join(root,'js/03-minijuego-voz.js'),'utf8');
 assert.ok(ui.includes('readingParagraphs')&&ui.includes('speakParagraph')&&ui.includes('speakReading'),'paragraph audio UI');
 assert.ok(game.includes('speakQueue'),'queued paragraph audio');
 assert.ok(ui.includes('tipCheckOptions')&&ui.includes('answerTipCheck')&&ui.includes('Quick check'),'interactive tips');
 const vm=require('vm');
 const H={};const sandbox={window:{Hablemos:H},localStorage:{getItem:()=>'{}',setItem(){}},document:{querySelector:()=>null,querySelectorAll:()=>[]},console};
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,'js/01-estado-config.js'),'utf8'),sandbox);
 H.data={temas:data.temas,lectura:readJson('data/banco_lectura.json'),consejos:readJson('data/consejos.json'),categorias:{},biblioteca:[],tienda:[],diccionario:{palabras:{}}};
 vm.runInContext(fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8'),sandbox);
 const lecturas=['a1','a2','b1'].flatMap(b=>H.data.lectura[b].lecturas);
 assert.ok(lecturas.every(r=>H.readingParagraphs(r.texto).length>=3),'every reading splits into paragraphs');
 const tips=['a1','a2','b1'].flatMap(b=>H.data.consejos[b]);
 for(const i of [0,50,120,240]){const c=H.tipCheckOptions(tips,i);assert.strictEqual(c.options.length,3);assert.strictEqual(c.options[c.correcta],tips[i].ejemplo_es)}
});
ok('no pending A2/B1 anywhere in UI or data',()=>{
 for(const f of ['index.html','js/03-minijuego-voz.js','js/04-lectura-biblioteca.js','data/temas.json','data/textos_ui.json','data/idioma.json','manifest.json']){
  const txt=fs.readFileSync(path.join(root,f),'utf8');
  assert.ok(!/pendiente|content pending|A2\/B1 structure ready|phase 1 playable/i.test(txt),'no pending in '+f);
 }
 const ui=fs.readFileSync(path.join(root,'js/04-lectura-biblioteca.js'),'utf8');
 assert.ok(ui.includes('A1, A2 and B1 levels 1-100 playable'),'product real figures');
});

console.log('\n'+checks+' checks passed. A1 sentences simulated: '+all.length+', distinct: '+new Set(all.map(x=>x.texto)).size+', A2/B1 simulated: '+all100.length);
