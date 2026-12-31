// Let's Talk Spanish — Hablemos v0.1 - state/config. TESTEO_LIBRE=true for phase 1 testing.
'use strict';
window.Hablemos=window.Hablemos||{};
(function(H){
H.VERSION='0.1';H.TESTEO_LIBRE=true;H.data={};H.state={coins:120,energy:'∞',level:1,completed:{},name:'',avatar:'🦁',packs:{pack_personas_base:true},queue:[],streak:0,bestStreak:0};
try{Object.assign(H.state,JSON.parse(localStorage.getItem('hablemos_estado_v1')||'{}'))}catch(e){}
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
})(window.Hablemos);
