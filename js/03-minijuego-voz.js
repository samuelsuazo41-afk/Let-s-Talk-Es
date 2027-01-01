// Mini-game 5 phases + es-ES TTS/recognition.
'use strict';
(function(H){
H.game=null;
function shuffle(arr,seed){const a=arr.slice();let s=seed||12345;for(let i=a.length-1;i>0;i--){s=(s*1103515245+12345)%2147483648;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
H.speak=function(texto){
 try{const u=new SpeechSynthesisUtterance(String(texto).replace(/,/g,', '));u.lang='es-ES';u.rate=0.9;u.pitch=1.0;
 const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith('es-es'))||voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith('es'));
 if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){H.toast('Voice is not available in this browser.')}
};
H.speakQueue=function(texts){
 const list=(texts||[]).filter(Boolean);if(!list.length)return;
 try{speechSynthesis.cancel();
  list.forEach(texto=>{const u=new SpeechSynthesisUtterance(String(texto).replace(/,/g,', '));u.lang='es-ES';u.rate=0.9;u.pitch=1.0;
   const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith('es-es'))||voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith('es'));
   if(v)u.voice=v;speechSynthesis.speak(u)});
 }catch(e){H.toast('Voice is not available in this browser.')}
};
H.startLevel=function(level){
 if(H.canStartLevel){const gate=H.canStartLevel(level);if(!gate.ok){H.toast('🚪 Open the '+gate.gate+' mastery gate first (6/8).');H.startQuiz('gate',gate.gate);return}}
 const tema=H.data.temas.niveles.find(n=>n.nivel===level);if(!tema)return;
 const sentences=window.HablemosMotor.generateLevel(H.data,level,{dueSentences:H.dueSentences(level)});
 H.game={level,tema,sentences,index:0,phase:1,chosen:[],feedback:'',correct:0,startedAt:Date.now()};
 H.state.level=level;H.save();H.showTab('club');if(H.showClubView)H.showClubView('game');else H.renderGame();
};
H.current=function(){return H.game&&H.game.sentences[H.game.index]};
H.tileChoices=function(sentence){
 const pool=[];Object.values(H.data.minijuego.mundos).forEach(w=>w.objetos.forEach(o=>pool.push(o.emoji)));
 const distract=shuffle([...new Set(pool)],H.game.level*100+H.game.index).filter(e=>!sentence.emojis.includes(e)).slice(0,8);
 return shuffle(sentence.emojis.concat(distract),H.game.level*1000+H.game.index*17+H.game.phase);
};
H.renderGame=function(){
 const el=H.$('#game');if(!el)return;
 if(!H.game){el.innerHTML='<p class="muted">Choose a level on the map.</p>';return}
 const g=H.game,s=H.current(),tema=g.tema;
 const phaseNames=['See','Cover','Build','Listen','Order'];
 let body='';
 if(g.phase===1)body=`<p class="sentence" lang="es">${H.esc(s.texto)}</p>${H.glossHtml(s,g.level)}<div class="emoji-solution">${s.emojis.map(e=>`<span>${e}</span>`).join('')}</div><button class="btn btn-primary" onclick="Hablemos.nextPhase()">${H.esc(H.t('btn_ya_lo_he_visto'))}</button>`;
 if(g.phase===2)body=`<p class="muted">Remember the emojis. Labels are covered.</p><div class="emoji-solution covered">${s.emojis.map(e=>`<span aria-label="covered emoji">${e}<small>•••</small></span>`).join('')}</div><button class="btn btn-primary" onclick="Hablemos.nextPhase()">I remember it</button>`;
 if(g.phase===3||g.phase===4){
   if(g.phase===4)body+=`<button class="btn btn-primary big" onclick="Hablemos.speak(Hablemos.current().texto)">${H.esc(H.t('btn_volver_escuchar'))}</button>
   <button class="btn btn-sec big" aria-label="${H.esc(H.t('di_la_aria'))}" onclick="Hablemos.sayIt()">${H.esc(H.t('btn_di_la'))}</button><div id="speech-feedback" aria-live="polite"></div><p class="muted">🗣️ ${window.HablemosProduccion.phoneticGuide(s.texto).map(x=>H.esc(x)).join(' ')}</p><p class="muted">${H.esc(H.t('voz_privacidad'))}</p>`;
   else body+=`<p class="muted">Build the emoji sentence in exact order.</p>${H.glossHtml(s,g.level)}`;
   body+=`<div class="chosen" aria-live="polite">${g.chosen.join(' ')||'—'}</div><div class="tile-grid">${H.tileChoices(s).map(e=>`<button class="tile" aria-label="emoji ${e}" onclick="Hablemos.chooseEmoji('${e}')">${e}</button>`).join('')}</div>
   <div class="row"><button class="btn btn-sec" onclick="Hablemos.undoEmoji()">${H.esc(H.t('btn_deshacer'))}</button><button class="btn btn-primary" onclick="Hablemos.checkEmoji()">${H.esc(H.t('btn_comprobar'))}</button></div>`;
 }
 if(g.phase===5){
   const words=s.texto.replace(/[¿?¡!.,]/g,'').split(/\s+/);
   body=`<p class="muted">Put the Spanish words in order.</p>${H.glossHtml(s,g.level)}<div class="chosen" aria-live="polite">${g.chosen.join(' ')||'—'}</div>
   <div class="word-grid">${shuffle(words,g.level*99+g.index).map(w=>`<button class="btn btn-sec" onclick="Hablemos.chooseWord('${H.esc(w).replace(/'/g,"\\'")}')">${H.esc(w)}</button>`).join('')}</div>
   <div class="row"><button class="btn btn-sec" onclick="Hablemos.undoEmoji()">${H.esc(H.t('btn_deshacer'))}</button><button class="btn btn-primary" onclick="Hablemos.checkOrder()">${H.esc(H.t('btn_comprobar'))}</button></div>`;
 }
 el.innerHTML=`<div class="card game-card">
  <p class="eyebrow">Level ${g.level} · ${H.esc(tema.bloque)} · Sentence ${g.index+1}/25 · ${H.esc(s.slot)}${s.tipo==='repaso_espaciado'?' · spaced review':''}</p>
  <h3 lang="es">${H.esc(tema.tema)}</h3><p class="muted" lang="en">${H.esc(tema.glosa_puente)} · ${H.esc(tema.ya_se_decir_en)}</p>
  <div class="phase-row" role="group" aria-label="Phases">${phaseNames.map((p,i)=>`<button class="phase ${g.phase===i+1?'active':''}" aria-pressed="${g.phase===i+1}" onclick="Hablemos.setPhase(${i+1})">${i+1} ${p}</button>`).join('')}</div>
  <h4>Phase ${g.phase}/5 · ${phaseNames[g.phase-1]}</h4>${body}
  <div id="feedback" aria-live="polite">${g.feedback||''}</div>
  <div class="row"><button class="btn btn-sec" onclick="Hablemos.speak(Hablemos.current().texto)">🔊 Listen</button><button class="btn btn-sec" onclick="Hablemos.nextSentence()">⏭ Next sentence</button></div>
  <p class="muted">${H.esc(H.t('minijuego_nota'))}</p></div>`;
};
H.setPhase=function(p){H.game.phase=p;H.game.chosen=[];H.game.feedback='';H.renderGame();if(p===4)setTimeout(()=>H.speak(H.current().texto),150)};
H.nextPhase=function(){if(H.game.phase<5)H.setPhase(H.game.phase+1);else H.nextSentence()};
H.chooseEmoji=function(e){H.game.chosen.push(e);if(H.game.chosen.length>=H.current().emojis.length){H.checkEmoji();return}H.renderGame()};
H.chooseWord=function(w){H.game.chosen.push(w);const total=H.current().texto.replace(/[¿?¡!.,]/g,'').split(/\s+/).length;if(H.game.chosen.length>=total){H.checkOrder();return}H.renderGame()};
H.undoEmoji=function(){H.game.chosen.pop();H.renderGame()};
function contrastNote(s){
 if(s.contraste_en)return`<br><span lang="en">💡 ${H.esc(s.contraste_en)}</span>`;
 const g=s.gramatica||[],notes=[];
 if(g.includes('ser'))notes.push('EN→ES: English “be” splits — ser is identity/origin/profession.');
 if(g.includes('estar'))notes.push('EN→ES: estar is place or state, not identity.');
 if(g.includes('haber'))notes.push('EN→ES: “there is/are” is hay, never es un… for existence.');
 if(g.includes('gustar'))notes.push('EN→ES: gustar flips — me gusta el café = coffee pleases me.');
 if(g.includes('genero'))notes.push('Gender travels with the word: learn el/la + noun as one chunk.');
 if(g.includes('negacion'))notes.push('Negation goes before the verb: no quiero, no puedo.');
 if(g.includes('porque'))notes.push('Porque answers por qué: it gives the reason.');
 if(g.includes('pero'))notes.push('Pero = but; perro with rr = dog.');
 if(g.includes('modal_infinitivo'))notes.push('Quiero/puedo/tengo que + infinitive, like want to / can / have to.');
 if(g.includes('ir_a'))notes.push('Ir a + infinitive is the near future: voy a estudiar.');
 if(g.includes('supervivencia'))notes.push('Survival chunk: learn it whole, word order included.');
 return notes.length?`<br><span lang="en">💡 ${notes.map(n=>H.esc(n)).join(' ')}</span>`:'';
}
function verdict(ok){
 const g=H.game,s=H.current();H.recordMetric('attempt',{level:g.level,ok});
 const elapsedMs=g.startedAt?Date.now()-g.startedAt:0;
 if(ok){g.correct++;H.state.coins+=5;H.state.streak++;H.state.bestStreak=Math.max(H.state.bestStreak,H.state.streak);H.recordSuccess(s,g.level)}
 else{H.state.streak=0;H.recordFailure(s,g.level)}
 const tone=H.feedbackTone({ok,key:(s.gramatica&&s.gramatica[0])||s.tipo,elapsedMs,streak:H.state.streak});
 const toneHtml=tone.texto_en?`<br><span lang="en">${H.esc(tone.texto_en)}</span>`:'';
 if(ok)g.feedback=`<p class="ok">✅ Correct. <span lang="es">${H.esc(s.texto)}</span>${toneHtml}${tone.mode==='explicacion'?contrastNote(s):''}</p>`;
 else g.feedback=`<p class="bad">${tone.mode==='estricto'?'🎯':'❌'} ${tone.mode==='estricto'?'Fix this point:':'Not yet. Correct:'} <span lang="es">${H.esc(s.texto)}</span><br><span lang="en">${H.esc(s.glosa_puente)}</span>${toneHtml}${contrastNote(s)}</p>`;
 if(ok)g.feedback+='<p class="muted">⏭ Moving to the next phase…</p>';else g.feedback+='<div class="row"><button class="btn btn-primary" onclick="Hablemos.nextPhase()">⏭ Next phase</button></div>';
 H.save();H.updateHeader();H.renderGame();
 if(ok){const lvl=g.level,idx=g.index,ph=g.phase;setTimeout(()=>{if(H.game&&H.game.level===lvl&&H.game.index===idx&&H.game.phase===ph)H.nextPhase()},1100)}
}
H.checkEmoji=function(){const s=H.current();verdict(JSON.stringify(H.game.chosen)===JSON.stringify(s.emojis))};
H.checkOrder=function(){const s=H.current(),words=s.texto.replace(/[¿?¡!.,]/g,'').split(/\s+/);verdict(JSON.stringify(H.game.chosen)===JSON.stringify(words))};
H.nextSentence=function(){
 const g=H.game;if(g.index<24){g.index++;g.phase=1;g.chosen=[];g.feedback='';g.startedAt=Date.now()}
 else{H.state.completed[g.level]=true;H.state.coins+=15;H.save();H.updateHeader();H.toast('Level complete! +15 coins');g.index=0;g.phase=1;g.chosen=[];g.feedback='<p class="ok">🏁 Level complete. You can replay it or choose another level.</p>'}
 H.renderGame();H.renderMap&&H.renderMap();
};
H.sayIt=function(){
 const s=H.current(),box=H.$('#speech-feedback');if(!s)return;
 const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Rec){box.innerHTML=`<p class="notice">${H.esc(H.t('voz_no_disponible'))}</p>`;return}
 const rec=new Rec();rec.lang='es-ES';rec.interimResults=false;rec.maxAlternatives=5;
 box.innerHTML=`<p class="muted">🎙️ ${H.esc(H.t('voz_escuchando'))}</p>`;
 rec.onresult=e=>{
   const alts=[...e.results[0]].map(x=>x.transcript);
   const block=H.game.level<=33?'A1':H.game.level<=66?'A2':'B1';
   const res=window.HablemosProduccion.comparePronunciation(s.texto,alts,block);
   H.recordMetric('pronunciation',{score:res.score});
   box.innerHTML=`<div class="speech-result"><b>🎙️ ${H.esc(H.t('voz_resultado'))}: ${res.score}/100</b><p>${H.esc(H.t('voz_entendido'))}: «${H.esc(res.heard)}»</p><p>${res.marks.map(m=>`${m.mark} ${H.esc(m.target||('+'+m.heard))}${m.heard&&m.target&&m.mark!=='✅'?' → '+H.esc(m.heard):''}`).join(' · ')}</p><p class="muted">${H.esc(H.t('voz_parece'))}</p><p class="muted">🗣️ ${window.HablemosProduccion.phoneticGuide(s.texto).map(x=>H.esc(x)).join(' ')}</p></div>`;
 };
 rec.onerror=e=>{box.innerHTML=`<p class="notice">${H.esc(e.error==='not-allowed'?H.t('voz_sin_permiso'):H.t('voz_error'))}</p>`};
 try{rec.start()}catch(e){box.innerHTML=`<p class="notice">${H.esc(H.t('voz_error'))}</p>`}
};
})(window.Hablemos);
