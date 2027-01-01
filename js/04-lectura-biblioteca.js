// Map, missions, reading/vocab/grammar, library, tips, product, shop.
'use strict';
(function(H){
H.renderMap=function(){
 const el=H.$('#map');if(!el)return;
 const blocks=[['A1',1,33],['A2',34,66],['B1',67,100]];
 el.innerHTML=blocks.map(([b,a,z])=>`<h3>${b} · levels ${a}-${z}${b!=='A1'?' · structure, content pending':''}</h3><div class="levels-grid">${H.data.temas.niveles.slice(a-1,z).map(n=>`<button class="level-card ${H.state.completed[n.nivel]?'done':''}" aria-label="Level ${n.nivel} ${H.esc(n.tema)}" onclick="Hablemos.startLevel(${n.nivel})"><b>${n.nivel}</b><small>${H.esc(n.tema)}</small><small lang="en">${H.esc(n.glosa_puente)}</small></button>`).join('')}</div>`).join('');
};
H.goMission=function(kind){
 if(kind==='level'||kind==='review'||kind==='sayit'||kind==='streak'){H.startLevel(Math.min(33,Math.max(1,H.state.level||1)));if(kind==='sayit')setTimeout(()=>H.setPhase(4),50);return}
 if(kind==='reading'){H.showTab('reading');H.renderReading();return}
 if(kind==='grammar'){H.showTab('reading');H.renderGrammar(H.state.level||1);return}
 if(kind==='vocab'){H.showTab('reading');H.renderVocab();return}
 if(kind==='library'){H.showTab('club');H.showClubView('library');return}
 if(kind==='avatar'){H.showTab('club');H.showClubView('avatar');return}
 if(kind==='shop'){H.showTab('shop');H.renderShop();return}
 if(kind==='tips'){H.showTab('tips');H.renderTips();return}
 if(kind==='map'){H.showTab('map');H.renderMap();return}
};
H.renderMissions=function(){
 const due=H.state.queue.filter(q=>q.due<=H.state.level).length;
 const next=H.state.queue.map(q=>q.due).filter(d=>d>H.state.level).sort((a,b)=>a-b)[0];
 const tema=H.data.temas.niveles[Math.min(100,Math.max(1,H.state.level||1))-1];
 const done=Object.keys(H.state.completed||{}).length;
 const prog=H.libraryProgress();
 const owned=(H.data.tienda||[]).filter(p=>H.isPackOwned(p.id)).length;
 const item=(kind,title,detail)=>`<button class="mission-item" onclick="Hablemos.goMission('${kind}')"><b>${title}</b><span>${detail}</span></button>`;
 H.$('#missions').innerHTML=`<div class="card"><h3 style="text-align:center">🎯 Missions ${H.TESTEO_LIBRE?'· 🧪 FREE TESTING':''}</h3>
 <p class="muted" style="text-align:center">${H.state.avatar}${H.state.name?' '+H.esc(H.state.name):''} · Level ${tema.nivel} · ${tema.bloque} · <span lang="es">${H.esc(tema.tema)}</span> · ${H.state.coins} 🪙 · ⚡ ∞ · 🔥 Streak ${H.state.streak}/5 · ${done}/100 levels done</p>
 <p class="muted">Tap a mission to go straight to where you do it, like Parlem.</p>
 ${item('level','🎯 1. Play your level','Level '+tema.nivel+' · '+H.esc(tema.glosa_puente)+' · 25 sentences, 5 phases')}
 ${item('review','🔁 2. Spaced review',due+' due now'+(next?' · next at level '+next:' · nothing scheduled')+' · failures return at +1, +3 and +7')}
 ${item('sayit','🎙️ 3. Say it aloud','Pronunciation with es-ES recognition and phonetic guide')}
 ${item('reading','📚 4. Reading','50 readings in learning order, 3 questions each')}
 ${item('grammar','📝 5. Grammar of your level','Formula, typical error and future grammar for level '+tema.nivel)}
 ${item('vocab','🃏 6. Vocabulary with gender','Learn el/la + noun as one chunk')}
 ${item('streak','🔥 7. Keep the streak','You are at '+H.state.streak+'/5 · best '+H.state.bestStreak)}
 ${item('shop','🛍️ 8. Unlock a pack',owned+'/'+H.data.tienda.length+' packs · library '+prog.unlocked+'/'+prog.total+' words ('+prog.pct+'%)')}
 ${item('library','📚 9. Emoji library','Word of the day, search and your unlocked words')}
 ${item('tips','💡 10. Tip of the route','241 tips in learning order with typical errors')}
 ${item('map','🗺️ 11. Choose any level','A1 1-33 playable · A2/B1 structure ready')}
 </div><div class="card" id="metrics-panel"></div>`;
 H.renderMetrics();
};
let readingIndex=0,readingStartedAt=Date.now();
H.renderReading=function(){
 readingStartedAt=Date.now();
 const lecturas=['a1','a2','b1'].flatMap(b=>(H.data.lectura[b].lecturas||[]).map(r=>({...r,bloque:b.toUpperCase()}))),r=lecturas[readingIndex%lecturas.length];
 H.$('#reading').innerHTML=`<div class="subtabs"><button class="sub-tab-btn active" aria-pressed="true">📚 Reading</button><button class="sub-tab-btn" onclick="Hablemos.renderVocab()">🃏 Vocabulary</button><button class="sub-tab-btn" onclick="Hablemos.renderGrammar()">📝 Grammar</button></div>
 <article class="card"><p class="eyebrow">${r.id} · levels ${r.niveles.join('-')} · ${r.bloque}</p><h3 lang="es">${H.esc(r.titulo)}</h3><p class="muted" lang="en">${H.esc(r.glosa_puente)}</p>
 <p class="reading-texto" lang="es">${H.esc(r.texto)}</p>
 ${r.nota_en?`<p class="notice" lang="en">💡 ${H.esc(r.nota_en)}${r.error_tipico_en?'<br>⚠️ '+H.esc(r.error_tipico_en):''}</p>`:''}${r.gramatica_futura?`<p class="muted" lang="en">➡️ ${H.esc(r.gramatica_futura.texto_en)}</p>`:''}<h4>Key vocabulary</h4><div class="vocab-grid">${r.vocabulario.map(v=>`<div class="vocab-card"><div class="emoji-large">${v.emoji}</div><b lang="es">${H.esc(v.es)}</b><br><span lang="en">${H.esc(v.glosa_puente)}</span></div>`).join('')}</div>
 <h4>Check understanding</h4>${r.preguntas.map((q,i)=>`<fieldset class="question"><legend lang="es">${H.esc(q.pregunta)} <small lang="en">(${H.esc(q.glosa_puente)})</small></legend>${q.opciones.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> <span lang="es">${H.esc(o)}</span></label>`).join('')}</fieldset>`).join('')}
 <div class="row"><button class="btn btn-primary" onclick="Hablemos.checkReading()">Check answers</button><button class="btn btn-sec" onclick="Hablemos.nextReading()">🔄 New reading</button><button class="btn btn-sec" onclick="Hablemos.speak(document.querySelector('.reading-texto').textContent)">🔊 Listen</button></div><div id="reading-feedback" aria-live="polite"></div></article>`;
};
H.nextReading=function(){readingIndex++;H.renderReading()};
H.checkReading=function(){
 const lecturas=['a1','a2','b1'].flatMap(b=>H.data.lectura[b].lecturas||[]),r=lecturas[readingIndex%lecturas.length];let ok=0;
 r.preguntas.forEach((q,i)=>{const sel=document.querySelector(`input[name=q${i}]:checked`);if(sel&&+sel.value===q.correcta)ok++});
 const tone=H.feedbackTone({ok:ok===3,key:'lectura',elapsedMs:Date.now()-readingStartedAt,streak:ok===3?3:0});
 H.$('#reading-feedback').innerHTML=`<p class="${ok===3?'ok':'notice'}">${ok}/3 correct.${tone.texto_en?' '+H.esc(tone.texto_en):''}${ok<3&&r.error_tipico_en?'<br>⚠️ '+H.esc(r.error_tipico_en):''}</p>`;H.recordMetric('attempt',{level:r.niveles[0],ok:ok===3});
};
H.renderVocab=function(){
 const words=Object.values(H.data.categorias).map(v=>v[0]);
 H.$('#reading').innerHTML=`<div class="subtabs"><button class="sub-tab-btn" onclick="Hablemos.renderReading()">📚 Reading</button><button class="sub-tab-btn active" aria-pressed="true">🃏 Vocabulary</button><button class="sub-tab-btn" onclick="Hablemos.renderGrammar()">📝 Grammar</button></div>
 <div class="card"><h3>Vocabulary with gender</h3><p class="muted">Learn the article with the noun: la casa, el problema.</p><div class="vocab-grid">${words.map(w=>`<button class="vocab-card" onclick="Hablemos.speak('${H.esc(w.es)}')"><div class="emoji-large">${w.emoji}</div><b lang="es">${H.esc(w.es)}</b><br><span lang="en">${H.esc(w.glosa_puente)}</span><br><small>${w.genero==='f'?'feminine':'masculine'}</small></button>`).join('')}</div></div>`;
};
let grammarLevel=null;
H.grammarForLevel=function(level){
 const temas=H.data.temas.niveles,tema=temas[Math.min(100,Math.max(1,level||H.state.level||1))-1];
 const lecturas=['a1','a2','b1'].flatMap(b=>(H.data.lectura[b].lecturas||[]).map(r=>({...r,bloque:b.toUpperCase()})));
 const lectura=lecturas.find(r=>tema.nivel>=r.niveles[0]&&tema.nivel<=r.niveles[r.niveles.length-1])||lecturas.filter(r=>r.niveles[0]<=tema.nivel).pop()||lecturas[0];
 const tips=['a1','a2','b1'].flatMap(b=>H.data.consejos[b]||[]);
 const atLevel=tips.filter(t=>t.nivel===tema.nivel);const words=(tema.glosa_puente+' '+tema.foco_gramatical).toLowerCase().split(/[^a-záéíóúñ]+/).filter(w=>w.length>3);const tip=atLevel.sort((a,b)=>words.filter(w=>(b.tema_en+' '+b.titulo_en+' '+b.ejemplo_es).toLowerCase().includes(w)).length-words.filter(w=>(a.tema_en+' '+a.titulo_en+' '+a.ejemplo_es).toLowerCase().includes(w)).length)[0]||tips.filter(t=>t.nivel<=tema.nivel).pop()||tips[0];
 const next=temas[tema.nivel]||null;
 return{tema,lectura,tip,next,
  formula_en:tema.foco_gramatical+' · '+tema.contraste_puente,
  ejemplo_es:(tema.frases_guia&&tema.frases_guia[0]&&tema.frases_guia[0].texto)||(tip&&tip.ejemplo_es)||'',
  ejemplo_en:(tema.frases_guia&&tema.frases_guia[0]&&tema.frases_guia[0].glosa_puente)||(tip&&tip.glosa_puente)||'',
  error_en:(lectura&&lectura.error_tipico_en)||(tip&&tip.error_tipico_en)||'',
  futura_en:next?('Next time (level '+next.nivel+'): '+next.foco_gramatical+' — '+next.contraste_puente):'Next time: consolidation. No new structure; use the whole B1 route with confidence.'};
};
H.renderGrammar=function(level){
 const lecturas=['a1','a2','b1'].flatMap(b=>H.data.lectura[b].lecturas||[]);
 const readingLevel=lecturas[readingIndex%lecturas.length].niveles[0];
 if(level)grammarLevel=level;
 if(!grammarLevel)grammarLevel=readingLevel||H.state.level||1;
 const g=H.grammarForLevel(grammarLevel),tema=g.tema;
 const seen=H.TESTEO_LIBRE?100:Math.max(H.state.level||1,...Object.keys(H.state.completed||{}).map(Number),readingLevel);
 const opts=[['A1',1,33],['A2',34,66],['B1',67,100]].map(([b,a,z])=>`<optgroup label="${b}">${H.data.temas.niveles.slice(a-1,Math.min(z,seen)).map(n=>`<option value="${n.nivel}" ${n.nivel===tema.nivel?'selected':''}>Level ${n.nivel} · ${H.esc(n.tema)}</option>`).join('')}</optgroup>`).join('');
 H.$('#reading').innerHTML=`<div class="subtabs"><button class="sub-tab-btn" onclick="Hablemos.renderReading()">📚 Reading</button><button class="sub-tab-btn" onclick="Hablemos.renderVocab()">🃏 Vocabulary</button><button class="sub-tab-btn active" aria-pressed="true">📝 Grammar</button></div>
 <div class="card"><p class="eyebrow">Level ${tema.nivel} · ${tema.bloque} · linked reading ${g.lectura.id}: ${H.esc(g.lectura.titulo)}</p>
 <h3 lang="es">${H.esc(tema.tema)}</h3><p class="muted" lang="en">${H.esc(tema.glosa_puente)} · ${H.esc(tema.ya_se_decir_en)}</p>
 <div class="row"><label>Review a level you have seen <select id="grammar-level" aria-label="Grammar level" onchange="Hablemos.renderGrammar(+this.value)">${opts}</select></label>
 <button class="btn btn-sec" onclick="Hablemos.renderGrammar(${Math.max(1,tema.nivel-1)})" ${tema.nivel===1?'disabled':''}>⬅ Previous</button>
 <button class="btn btn-sec" onclick="Hablemos.renderGrammar(${Math.min(seen,tema.nivel+1)})" ${tema.nivel>=seen?'disabled':''}>Next ➡</button></div>
 <h4>Formula</h4><p lang="en"><b>${H.esc(g.formula_en)}</b></p>
 ${g.lectura.nota_en?`<p class="notice" lang="en">💡 ${H.esc(g.lectura.nota_en)}</p>`:''}
 <h4>Example</h4><p class="sentence" lang="es">${H.esc(g.ejemplo_es)}</p><p class="gloss" lang="en">${H.esc(g.ejemplo_en)}</p>
 <div class="row"><button class="btn btn-sec" onclick="Hablemos.speak('${H.esc(g.ejemplo_es).replace(/'/g,"\\'")}')">🔊 Listen</button></div>
 ${g.error_en?`<p class="notice" lang="en">⚠️ ${H.esc(g.error_en)}</p>`:''}
 <p class="muted" lang="en">➡️ ${H.esc(g.futura_en)}</p>
 <details><summary><b>General cheat sheet</b></summary>
 <p><b>Ser / estar / hay:</b> identity, place/state, existence. <span lang="es">Soy nuevo. Estoy en casa. Hay un parque.</span></p>
 <p><b>Gustar:</b> <span lang="es">me gusta el café; me gustan los libros.</span></p>
 <p><b>Gender:</b> article + noun + adjective agree: <span lang="es">la casa nueva, el equipo pequeño.</span></p>
 <p><b>Por / para:</b> purpose/destination = para; cause/exchange = por. <span lang="es">Estudio para trabajar. Gracias por venir.</span></p>
 <p><b>Tener traps:</b> age, hunger and thirst use tener, never ser. <span lang="es">Tengo treinta años. Tengo hambre.</span></p>
 <p><b>Drop the subject:</b> the verb ending already says who. <span lang="es">Hablo español</span> = I speak Spanish.</p>
 <p><b>False friends:</b> actual = current, éxito = success, carpeta = folder, embarazada = pregnant.</p>
 <p><b>Spain Spanish:</b> vale = OK; vosotros = you all (in Latin America: ustedes).</p></details>
 <h4>Production</h4><p class="muted">Write one Spanish sentence using this level's grammar. Rule-based EN→ES feedback, not free-conversation correction.</p>
 <textarea id="production-texto" rows="3" placeholder="${H.esc(H.t('produccion_placeholder'))}" aria-label="Write your Spanish sentence"></textarea>
 <div class="row"><button class="btn btn-primary" onclick="Hablemos.checkProductionUi()">${H.esc(H.t('btn_comprobar'))}</button></div><div id="production-feedback" aria-live="polite"></div></div>`;
};
H.checkProductionUi=function(){
 const texto=H.$('#production-texto').value,res=window.HablemosProduccion.checkProduction(texto);H.recordMetric('production');
 H.$('#production-feedback').innerHTML=`<div class="speech-result"><b>${res.score}/100</b>${res.good.map(x=>`<p class="ok">✅ ${H.esc(x)}</p>`).join('')}${res.issues.map(x=>`<p class="bad">⚠️ ${H.esc(x)}</p>`).join('')}<p class="muted">${H.esc(res.scope)}</p></div>`;
};

// Library unlocks follow Parlem: one free starter pack, the rest open by
// buying shop packs with coins. Free testing opens levels and energy and
// makes buying free, but it does NOT unlock the library by itself: Samuel
// wants to see the real lock, like Parlem. You still tap Buy in the Shop.
H.FREE_PACK_ID='pack_personas_base';
H.packById=function(id){return (H.data.tienda||[]).find(p=>p.id===id)||null};
H.isPackOwned=function(id){const pack=H.packById(id);return !!(pack&&(pack.gratis||id===H.FREE_PACK_ID))||!!(H.state.packs&&H.state.packs[id])};
H.isWordUnlocked=function(w){return H.isPackOwned(w.pack)};
H.unlockedWords=function(){return (H.data.biblioteca||[]).filter(w=>H.isWordUnlocked(w))};
H.libraryProgress=function(){const total=(H.data.biblioteca||[]).length,unlocked=H.unlockedWords().length;return{unlocked,total,pct:total?Math.round(unlocked/total*100):0}};
H.wordOfDay=function(date){const pool=H.unlockedWords();if(!pool.length)return null;const day=Math.floor((date||new Date()).getTime()/86400000);return pool[day%pool.length]};
H.librarySearch=function(filter,cat){
 const q=(filter||'').trim().toLowerCase();
 return (H.data.biblioteca||[]).filter(w=>{
  if(cat&&w.categoria!==cat)return false;
  if(!q)return true;
  // Category names may show locked silhouettes; word names/glosses only
  // match when unlocked, so search never reveals a locked word.
  if(w.categoria_nombre.toLowerCase().includes(q)||w.categoria_glosa.toLowerCase().includes(q))return true;
  return H.isWordUnlocked(w)&&(w.es.toLowerCase().includes(q)||w.glosa_puente.toLowerCase().includes(q));
 });
};
H.renderLibrary=function(filter,cat){
 const items=H.librarySearch(filter,cat);
 const day=H.wordOfDay();
 const prog=H.libraryProgress();
 const nearest=(H.data.tienda||[]).filter(p=>!H.isPackOwned(p.id)).sort((a,b)=>a.precio-b.precio)[0];
 const catOpts=Object.entries(H.data.categorias).map(([k,v])=>`<option value="${k}" ${cat===k?'selected':''}>${H.esc(v[0].categoria_glosa)} · ${H.esc(v[0].categoria_nombre)} (${v.length})</option>`).join('');
 H.$('#library').innerHTML=`<div class="card"><h3>📚 Emoji library</h3><p class="muted">${H.data.biblioteca.length} words in ${Object.keys(H.data.categorias).length} categories, with article, gender, plural and English gloss. Gender always travels with the word: el problema, la mano, el agua. Words unlock by buying packs in the Shop; the People basics starter pack is free.</p>
 ${day?`<p><b>Word of the day:</b> ${day.emoji} <span lang="es">${H.esc(day.es)}</span> — <span lang="en">${H.esc(day.glosa_puente)}</span> <small>(${day.genero==='f'?'feminine':'masculine'})</small></p>`:''}
 <p class="library-progress"><b>${prog.unlocked} of ${prog.total} · ${prog.pct}%</b></p><div class="library-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${prog.pct}"><div style="width:${prog.pct}%"></div></div>
 ${nearest?`<p class="muted">🔒 Nearest pack in the Shop: ${(nearest.emojis||[]).length} emojis · ${nearest.precio} 🪙${H.TESTEO_LIBRE?' · free testing: buying is free, tap Buy in the Shop':(H.state.coins>=nearest.precio?' · you can buy it now':' · you need '+(nearest.precio-H.state.coins)+' more 🪙')}</p>`:''}
 <div class="row"><input id="library-search" type="search" placeholder="${H.esc(H.t('biblioteca_buscar'))}" value="${H.esc(filter||'')}" oninput="Hablemos.renderLibrary(this.value,document.querySelector('#library-cat').value)" aria-label="Search library">
 <select id="library-cat" aria-label="Category" onchange="Hablemos.renderLibrary(document.querySelector('#library-search').value,this.value)"><option value="">All categories</option>${catOpts}</select></div>
 <p class="muted">${items.length} shown · locked words stay as silhouettes until you buy their pack${H.TESTEO_LIBRE?' · free testing: buying costs 0 🪙':''}</p>
 <div class="emoji-grid">${items.map(w=>H.isWordUnlocked(w)?`<button class="emoji-item" onclick="Hablemos.speak('${H.esc(w.es)}')"><div class="emoji-large">${w.emoji}</div><b lang="es">${H.esc(w.es)}</b><div class="muted" lang="en">${H.esc(w.glosa_puente)}</div><small>${w.genero==='f'?'feminine':'masculine'} · <span lang="es">${H.esc(w.plural)}</span> · ${H.esc(w.categoria_glosa)}</small></button>`:`<div class="emoji-item locked" aria-label="Locked word"><div class="emoji-large silhouette" aria-hidden="true">${w.emoji}</div><b><span class="lock">🔒</span> ???</b><div class="muted">Buy its pack in the Shop</div></div>`).join('')}</div></div>`;
 const input=H.$('#library-search');if(filter&&input){input.focus();input.setSelectionRange(input.value.length,input.value.length)}
};
let tipIndex=0;
H.renderTips=function(){
 const tips=['a1','a2','b1'].flatMap(b=>(H.data.consejos[b]||[]).map(t=>({...t,bloque:b.toUpperCase()}))),t=tips[tipIndex%tips.length];
 H.$('#tips').innerHTML=`<div class="tips-card"><p class="eyebrow">${t.bloque} tip ${tipIndex%tips.length+1}/${tips.length}</p><h3 lang="en">${H.esc(t.titulo_en)}</h3><p lang="en">${H.esc(t.explicacion_en)}</p><p class="sentence" lang="es">${H.esc(t.ejemplo_es)}</p><p class="gloss" lang="en">${H.esc(t.glosa_puente)}</p>${t.error_tipico_en?`<p class="notice" lang="en">⚠️ ${H.esc(t.error_tipico_en)}</p>`:''}<div class="row"><button class="btn btn-sec" onclick="Hablemos.speak('${H.esc(t.ejemplo_es).replace(/'/g,"\\'")}')">🔊 Listen</button><button class="btn btn-primary" onclick="Hablemos.nextTip()">Next tip ➡</button></div></div>`;
};
H.nextTip=function(){tipIndex++;H.renderTips()};
H.renderProduct=function(){
 H.$('#product').innerHTML=`<div class="card"><h3>🦁 Let's Talk Spanish — Hablemos</h3><p>Learn Spanish, step by step. Spanish content, English support that fades: gloss always in A1, tap in A2, hidden by default in B1.</p>
 <p><b>Phase 1 real content:</b> A1 levels 1-33 playable, 25 sentences per level, 22 worlds rotating 8, ${['a1','a2','b1'].reduce((a,b)=>a+H.data.lectura[b].lecturas.length,0)} readings (A1 ${H.data.lectura.a1.lecturas.length} · A2 ${H.data.lectura.a2.lecturas.length} · B1 ${H.data.lectura.b1.lecturas.length}) with 3 questions each; A1 sentences playable now, A2/B1 readings linked to their levels while their sentence content is pending, ${['a1','a2','b1'].reduce((a,b)=>a+(H.data.consejos[b]||[]).length,0)} tips (A1 ${H.data.consejos.a1.length} · A2 ${H.data.consejos.a2.length} · B1 ${H.data.consejos.b1.length}), ${H.data.biblioteca.length} library words in ${Object.keys(H.data.categorias).length} categories (${Object.values(H.data.categorias).reduce((a,v)=>a+v.length,0)} category entries), ${H.data.tienda.length} shop packs and a ${Object.keys(H.data.diccionario.palabras).length}-word emoji dictionary aligned with the library. Levels 34-100 keep the 100-topic spine structure; A2/B1 content is pending, not promised as finished.</p>
 <p>Spain Spanish: vosotros recognition in A1 fixed phrases, guided production planned in A2; subjunctive stays in spine levels 75-84.</p>
 <p>🛡️ No account, no backend, no external analytics. Progress and metrics stay on this device unless exported. Free testing is on in phase 1.</p></div>`;
};
H.renderShop=function(){
 const prog=H.libraryProgress();
 const owned=(H.data.tienda||[]).filter(p=>H.isPackOwned(p.id)).length;
 H.$('#shop').innerHTML=`<div class="card"><h3>🛒 Shop</h3><p class="muted">Coins: ${H.state.coins}. ${H.data.tienda.length} packs unlock the emoji library (${prog.unlocked}/${prog.total} words, ${prog.pct}%; ${owned}/${H.data.tienda.length} packs owned). The People basics starter pack is free; skin-tone packs are cosmetic variants of words you may already own.</p><div class="emoji-grid">${H.data.tienda.map(p=>{const own=H.isPackOwned(p.id),afford=H.TESTEO_LIBRE||H.state.coins>=p.precio;return `<div class="emoji-item"><div class="emoji-large">${p.emoji}</div><b lang="es">${H.esc(p.nombre)}</b><div class="muted" lang="en">${H.esc(p.glosa_puente)}</div><div class="muted" lang="en">${H.esc(p.descripcion_en||'')}</div><div>${(p.emojis||[]).map(e=>e.emoji).join(' ')}</div><small>${(p.emojis||[]).length} emojis</small><button class="btn ${own?'btn-sec':'btn-primary'}" ${own?'disabled':''} onclick="Hablemos.buyPack('${p.id}')">${own?(p.gratis?'✅ Free starter pack':'✅ Unlocked'):(afford?p.precio+' 🪙 · Buy':'🔒 '+p.precio+' 🪙')}</button></div>`}).join('')}</div></div>`;
};
H.buyPack=function(id){
 const pack=H.packById(id);if(!pack)return false;
 if(H.isPackOwned(id)){H.toast('You already own that pack.');return false}
 if(!H.TESTEO_LIBRE&&H.state.coins<pack.precio){H.toast('Not enough coins yet.');return false}
 if(!H.TESTEO_LIBRE)H.state.coins-=pack.precio;
 H.state.packs=H.state.packs||{};H.state.packs[id]=true;H.save();H.updateHeader();H.renderShop();H.renderLibrary();
 H.toast(H.TESTEO_LIBRE?'🧪 Free testing: pack unlocked for 0 coins. See it in the library.':'Pack unlocked! 🎉');try{H.renderMissions()}catch(e){}
 return true;
};
H.renderAvatar=function(){
 const el=H.$('#avatar');if(!el)return;
 const cur=H.AVATARES.find(a=>a.emoji===H.state.avatar)||H.AVATARES[0];
 el.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:80px" aria-hidden="true">${cur.emoji}</div>
 <h3>${H.state.name?H.esc(H.state.name):'Avatar: <span lang="es">'+H.esc(cur.es)+'</span> · '+H.esc(cur.en)}</h3>
 <p><label>What is your name? <span lang="es">¿Cómo te llamas?</span> <input id="avatar-name" type="text" maxlength="20" value="${H.esc(H.state.name||'')}" placeholder="Your name (optional)" oninput="Hablemos.setName(this.value)" style="max-width:280px"></label></p>
 <div class="emoji-grid">${H.AVATARES.map(a=>{const on=a.emoji===H.state.avatar;return `<button class="emoji-item avatar-btn" aria-pressed="${on}" style="border:${on?'2px solid #22c55e':'1px solid #3a2525'};cursor:pointer" onclick="Hablemos.setAvatar('${a.emoji}')"><div class="emoji-large">${a.emoji}</div><b lang="es">${H.esc(a.es)}</b><div class="muted" lang="en">${H.esc(a.en)}</div></button>`}).join('')}</div></div>`;
};
H.setName=function(name){H.state.name=String(name||'').trim().slice(0,20);H.save();H.updateHeader()};
H.setAvatar=function(a){if(!H.AVATARES.some(x=>x.emoji===a))return false;H.state.avatar=a;H.save();H.updateHeader();H.renderAvatar();try{H.renderMissions()}catch(e){}return true};
H.clubView='game';
H.showClubView=function(view,scroll){
 H.clubView=['game','library','avatar'].includes(view)?view:'game';
 const gameView=H.$('#club-view-game'),libraryView=H.$('#club-view-library'),avatarView=H.$('#club-view-avatar');
 if(gameView)gameView.hidden=H.clubView!=='game';
 if(libraryView)libraryView.hidden=H.clubView!=='library';
 if(avatarView)avatarView.hidden=H.clubView!=='avatar';
 [['#club-btn-game','game'],['#club-btn-library','library'],['#club-btn-avatar','avatar']].forEach(([sel,name])=>{
  const btn=H.$(sel);if(!btn)return;
  const on=H.clubView===name;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',on);
 });
 if(H.clubView==='library')H.renderLibrary();else if(H.clubView==='avatar')H.renderAvatar();else H.renderGame();
 if(scroll!==false)window.scrollTo({top:0,behavior:'smooth'});
};
H.renderClub=function(){H.showClubView(H.clubView||'game')};
H.renderAll=function(){H.renderMap();H.renderMissions();H.renderReading();H.renderTips();H.renderProduct();H.renderShop();H.renderLibrary();H.renderGame();H.showClubView(H.clubView||'game',false);H.updateHeader()};
})(window.Hablemos);
