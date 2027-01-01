// Let's Talk Spanish — Hablemos v0.5 - state/config. TESTEO_LIBRE=true for testing.
'use strict';
window.Hablemos=window.Hablemos||{};
(function(H){
H.VERSION='0.5';H.TESTEO_LIBRE=true;H.data={};H.state={coins:120,energy:'∞',level:1,completed:{},name:'',avatar:'👨',packs:{pack_personas_base:true},queue:[],streak:0,bestStreak:0,placement:null,gates:{}};
H.AVATARES=[{id:'joven',emoji:'👨',es:'el joven',en:'young man'},{id:'joven-f',emoji:'👩',es:'la joven',en:'young woman'},{id:'nino',emoji:'👦',es:'el niño',en:'boy'},{id:'nina',emoji:'👧',es:'la niña',en:'girl'},{id:'hombre',emoji:'👨‍🦰',es:'el hombre',en:'man'},{id:'mujer',emoji:'👩‍🦰',es:'la mujer',en:'woman'}];
try{Object.assign(H.state,JSON.parse(localStorage.getItem('hablemos_estado_v1')||'{}'))}catch(e){}
if(!H.AVATARES.some(a=>a.emoji===H.state.avatar))H.state.avatar='👨';
H.save=function(){try{localStorage.setItem('hablemos_estado_v1',JSON.stringify(H.state))}catch(e){}};
H.$=s=>document.querySelector(s);H.$$=s=>[...document.querySelectorAll(s)];
H.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
H.t=function(k){return (H.data.textos&&H.data.textos[k])||k};
H.loadData=async function(){
 const files={idioma:'data/idioma.json',paquete:'data/paquete_idioma.json',textos:'data/textos_ui.json',temas:'data/temas.json',minijuego:'data/minijuego_frases.json',lectura:'data/banco_lectura.json',consejos:'data/consejos.json',biblioteca:'data/biblioteca_emoji.json',categorias:'data/categorias_emoji.json',tienda:'data/tienda_emoji.json',diccionario:'data/diccionario_emoji.json',esquema:'data/esquema-v2.json',glosas:'data/glosas.json'};
 for(const [k,url] of Object.entries(files)){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);H.data[k]=await r.json()}
};
H.showTab=function(id){H.$$('.tab-content').forEach(x=>x.classList.toggle('active',x.id==='tab-'+id));H.$$('.nav-item').forEach(x=>{const on=x.dataset.tab===id;x.classList.toggle('active',on);x.setAttribute('aria-pressed',on)});window.scrollTo({top:0,behavior:'smooth'})};
H.toast=function(msg){const el=H.$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)};
H.updateHeader=function(){H.$('#coins').textContent=H.state.coins;H.$('#energy').textContent=H.TESTEO_LIBRE?'∞':H.state.energy;H.$('#avatar-head').textContent=H.state.avatar;const done=Object.keys(H.state.completed).length;H.$('#progress-bar').style.width=Math.min(100,done)+'%';H.$('#progress-label').textContent=done+'/100'};
H.dueSentences=function(level){return H.state.queue.filter(q=>q.due<=level).map(q=>q.sentence)};
H.recordFailure=function(sentence,level){[1,3,7].forEach(d=>{if(!H.state.queue.some(q=>q.due===level+d&&q.sentence.texto===sentence.texto))H.state.queue.push({due:level+d,sentence})});H.save()};
H.recordSuccess=function(sentence,level){H.state.queue=H.state.queue.filter(q=>!(q.due<=level&&q.sentence.texto===sentence.texto));H.save()};
// Feedback tone by metrics, adapted from lenguaje_pro decideByMetrics:
// same error 3 times -> strict/direct explanation; streak -> celebration;
// hesitation over 4 seconds -> explanation. Text only, no avatar.
H.feedbackTone=function(event){
 event=event||{};const key=event.key||'general';
 H.state.feedbackErrors=H.state.feedbackErrors||{};
 if(event.ok)H.state.feedbackErrors[key]=0;else H.state.feedbackErrors[key]=(H.state.feedbackErrors[key]||0)+1;
 const errors=H.state.feedbackErrors[key],streak=event.streak||0,slow=(event.elapsedMs||0)>4000;
 H.save();
 if(!event.ok&&errors>=3)return{mode:'estricto',errors,texto_en:'Same point three times — let us fix it directly. Read the rule, say the sentence aloud, then try again.'};
 if(event.ok&&streak>=5)return{mode:'celebracion',errors,texto_en:'🔥 '+streak+' in a row. That pattern is becoming yours — keep going.'};
 if(slow)return{mode:'explicacion',errors,texto_en:'You hesitated, so here is the why before the next one: check the rule under the sentence.'};
 if(event.ok&&streak>=3)return{mode:'celebracion',errors,texto_en:'✨ '+streak+' in a row. Nice rhythm.'};
 return{mode:'normal',errors,texto_en:''};
};
})(window.Hablemos);
