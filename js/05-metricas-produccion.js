// Local metrics, EN->ES rule production checker, es-ES pronunciation comparator.
'use strict';
(function(global){
function stripAccents(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function normWords(s,block){
 let x=' '+String(s||'').toLowerCase().replace(/[¿?¡!.,;:()"«»]/g,' ')+' ';
 if(block==='A1'||!block)x=stripAccents(x);
 return x.trim().split(/\s+/).filter(Boolean);
}
function phonetic(w){
 let x=stripAccents(w.toLowerCase());
 x=x.replace(/^h/,'').replace(/ll/g,'y').replace(/qu/g,'k').replace(/c([ei])/g,'s$1').replace(/z/g,'s').replace(/g([ei])/g,'j$1').replace(/v/g,'b').replace(/ñ/g,'ny');
 return x;
}
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function wordScore(target,heard,block){
 if(target===heard)return 1;
 if(stripAccents(target)===stripAccents(heard))return block==='B1'?0.55:block==='A2'?0.85:1;
 const pairs={al:'el',el:'al',a:'la',la:'a',en:'con',casa:'caza',caza:'casa',hola:'ola',ola:'hola'};
 if(pairs[target]===heard)return 0.75;
 const pt=phonetic(target),ph=phonetic(heard);
 if(pt===ph)return 0.9;
 const sim=1-lev(pt,ph)/Math.max(pt.length,ph.length,1);
 return sim>=0.72?0.65:sim>=0.55?0.4:0;
}
function compareOne(target,heard,block){
 const T=normWords(target,block),H=normWords(heard,block),marks=[];let total=0;
 // alignment by dynamic programming on word scores
 const n=T.length,m=H.length,dp=Array.from({length:n+1},()=>Array(m+1).fill(-1e9)),choice=Array.from({length:n+1},()=>Array(m+1).fill(''));
 dp[0][0]=0;
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  if(i<n&&j<m){const v=dp[i][j]+wordScore(T[i],H[j],block);if(v>dp[i+1][j+1]){dp[i+1][j+1]=v;choice[i+1][j+1]='pair'}}
  if(i<n){const v=dp[i][j]-0.15;if(v>dp[i+1][j]){dp[i+1][j]=v;choice[i+1][j]='miss'}}
  if(j<m){const v=dp[i][j]-0.15;if(v>dp[i][j+1]){dp[i][j+1]=v;choice[i][j+1]='extra'}}
 }
 let i=n,j=m;const rev=[];
 while(i||j){const c=choice[i][j];if(c==='pair'){const sc=wordScore(T[i-1],H[j-1],block);rev.push({target:T[i-1],heard:H[j-1],score:sc,mark:sc===1?'✅':sc>0?'⚠️':'❌'});i--;j--}else if(c==='miss'){rev.push({target:T[i-1],heard:'',score:0,mark:'⬜'});i--}else{rev.push({target:'',heard:H[j-1],score:0,mark:'➕'});j--}}
 marks.push(...rev.reverse());total=marks.reduce((a,x)=>a+x.score,0);
 const score=Math.max(0,Math.min(100,Math.round(100*total/Math.max(n,1))));
 return{score,heard,marks};
}
function comparePronunciation(target,alternatives,block){
 const alts=Array.isArray(alternatives)?alternatives:[alternatives];
 return alts.map(a=>compareOne(target,a,block)).sort((a,b)=>b.score-a.score)[0]||{score:0,heard:'',marks:[]};
}
function checkProduction(text){
 const s=' '+String(text||'').trim().toLowerCase()+' ',issues=[],good=[];
 const add=(ok,msg)=>{if(ok)good.push(msg);else issues.push(msg)};
 if(/\byo gusto\b/.test(s))issues.push('Use me gusta, not yo gusto: literally “it pleases me”.');
 else if(/\bme gusta\b|\bme gustan\b/.test(s))good.push('Gustar pattern looks right.');
 if(/\bsoy (en|cerca|lejos)\b/.test(s))issues.push('Location uses estar: estoy en/cerca/lejos, not soy.');
 if(/\bestoy (profesor|profesora|nuevo|nueva|de españa)\b/.test(s))issues.push('Identity/origin/profession usually uses ser: soy…');
 if(/\bes un (parque|mercado|hospital) en\b/.test(s))issues.push('Existence uses hay: hay un parque…');
 if(/\bla problema\b|\bla día\b|\bla mapa\b/.test(s))issues.push('Gender trap: el problema, el día, el mapa are masculine.');
 if(/\bel casa\b|\bel plaza\b|\bel familia\b/.test(s))issues.push('Check feminine article: la casa, la plaza, la familia.');
 if(/\buna casa nuevo\b|\bun equipo pequeña\b/.test(s))issues.push('Adjective agrees and follows the noun: casa nueva, equipo pequeño.');
 if(/\b(nueva casa|pequeño equipo|tranquila plaza)\b/.test(s))issues.push('Normal order is noun + adjective: casa nueva, equipo pequeño.');
 if(/\bgracias para\b/.test(s))issues.push('Thanks for = gracias por, not gracias para.');
 if(/\bestudio por trabajar\b/.test(s))issues.push('Purpose uses para: estudio para trabajar.');
 if(/\btelefono\b|\bcamion\b|\bmedico\b|\bmusica\b|\btambien\b/.test(s))issues.push('Written accent needed: teléfono, camión, médico, música, también.');
 if(/\bcomprar lo\b|\bquiero lo\b/.test(s))issues.push('Clitic position: lo compro / quiero comprarlo.');
 if(/\ble lo doy\b/.test(s))issues.push('Use se lo doy, not le lo doy.');
 if(/\bno (quiero|puedo|tengo) no\b/.test(s))issues.push('One no before the verb is enough in simple negation.');
 if(/\bporque\b/.test(s))good.push('Porque gives a reason.');
 if(/\bpero\b/.test(s))good.push('Pero contrasts ideas.');
 if(!issues.length&&s.trim().split(/\s+/).length>=3)good.push('No rule-based EN→ES error detected in the checked patterns.');
 const score=Math.max(0,100-issues.length*18);
 return{score,good,issues,scope:'Rule-based check only: ser/estar/hay, gender, adjective order, por/para, gustar, clitics, common accents. It does not judge free conversation.'};
}
const api={comparePronunciation,checkProduction,normWords,phonetic};
global.HablemosProduccion=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
// Browser metrics/UI
const H=global.Hablemos;if(!H||typeof document==='undefined')return;
H.metricsKey='hablemos_metricas_v1';
H.metrics=function(){try{return JSON.parse(localStorage.getItem(H.metricsKey)||'{}')}catch(e){return{}}};
H.saveMetrics=function(m){try{localStorage.setItem(H.metricsKey,JSON.stringify(m))}catch(e){}};
H.recordMetric=function(kind,data){
 const m=H.metrics(),today=new Date().toISOString().slice(0,10);
 m.sessions=m.sessions||0;m.days=m.days||{};m.attempts=m.attempts||0;m.correct=m.correct||0;m.levels=m.levels||{};m.production=m.production||0;m.pronunciation=m.pronunciation||[];m.started=m.started||Date.now();
 if(kind==='session'){m.sessions++;m.days[today]=1}
 if(kind==='attempt'){m.attempts++;if(data&&data.ok)m.correct++;if(data&&data.level)m.levels[data.level]=1}
 if(kind==='production')m.production++;
 if(kind==='pronunciation'&&data)m.pronunciation.push(data.score);
 H.saveMetrics(m);return m;
};
H.renderMetrics=function(){
 const m=H.metrics(),days=Object.keys(m.days||{}).length,acc=m.attempts?Math.round(100*(m.correct||0)/m.attempts):0;
 const pron=(m.pronunciation||[]).length?Math.round(m.pronunciation.reduce((a,b)=>a+b,0)/m.pronunciation.length):'—';
 const el=H.$('#metrics-panel');if(!el)return;
 el.innerHTML=`<h3>${H.esc(H.t('metriques_titol'))}</h3><p class="muted">${H.esc(H.t('metriques_privadesa'))}</p>
 <div class="stats-grid"><div><b>${m.sessions||0}</b><span>${H.esc(H.t('metriques_sessions'))}</span></div><div><b>${days}</b><span>${H.esc(H.t('metriques_dies'))}</span></div><div><b>${acc}%</b><span>${H.esc(H.t('metriques_encerts'))}</span></div><div><b>${Object.keys(m.levels||{}).length}</b><span>${H.esc(H.t('metriques_nivells'))}</span></div><div><b>${m.production||0}</b><span>${H.esc(H.t('metriques_produccio'))}</span></div><div><b>${pron}</b><span>${H.esc(H.t('metriques_parla'))}</span></div></div>
 <div class="row"><button class="btn btn-sec" onclick="Hablemos.exportMetrics('json')">${H.esc(H.t('metriques_exportar_json'))}</button><button class="btn btn-sec" onclick="Hablemos.exportMetrics('csv')">${H.esc(H.t('metriques_exportar_csv'))}</button><button class="btn btn-danger" onclick="Hablemos.deleteMetrics()">${H.esc(H.t('metriques_esborrar'))}</button></div>`;
};
H.exportMetrics=function(kind){
 const m=H.metrics();let blob,name;
 if(kind==='csv'){const rows=[['metric','value'],['sessions',m.sessions||0],['attempts',m.attempts||0],['correct',m.correct||0],['production',m.production||0]];blob=new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'});name='hablemos-metrics.csv'}
 else{blob=new Blob([JSON.stringify(m,null,2)],{type:'application/json'});name='hablemos-metrics.json'}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);
};
H.deleteMetrics=function(){if(confirm(H.t('metriques_confirmar_esborrar'))){localStorage.removeItem(H.metricsKey);H.renderMetrics()}};
})(typeof window!=='undefined'?window:globalThis);
