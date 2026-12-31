// Let's Talk Spanish — Hablemos v0.2 pulido - sentence engine, template Parlem v1.17 adapted to es-ES/en.
'use strict';
(function(global){
const SUBJECTS=[
 {id:'yo',es:'Yo',en:'I',persona:'yo',genero:'m',emoji:'🙋'},
 {id:'tu',es:'Tú',en:'You',persona:'tu',genero:'f',emoji:'👉'},
 {id:'ella',es:'Ella',en:'She',persona:'el',genero:'f',emoji:'👩'},
 {id:'el',es:'Él',en:'He',persona:'el',genero:'m',emoji:'👨'},
 {id:'ana',es:'Ana',en:'Ana',persona:'el',genero:'f',emoji:'👩‍💼'},
 {id:'marco',es:'Marco',en:'Marco',persona:'el',genero:'m',emoji:'🧑‍💼'},
 {id:'nosotros',es:'Nosotros',en:'We',persona:'nosotros',genero:'m',emoji:'👥'},
 {id:'ellos',es:'Ellos',en:'They',persona:'ellos',genero:'m',emoji:'🧑‍🤝‍🧑'},
 {id:'equipo',es:'Mi equipo',en:'My team',persona:'el',genero:'m',emoji:'👥'},
 {id:'amigos',es:'Mis amigos',en:'My friends',persona:'ellos',genero:'m',emoji:'👯'}];
const ADJ=[['paciente','paciente','pacientes','patient','🧘'],['organizado','organizada','organizados','organised','📋'],['tranquilo','tranquila','tranquilos','calm','😌'],['curioso','curiosa','curiosos','curious','🔎'],['amable','amable','amables','kind','💛'],['nuevo','nueva','nuevos','new','🆕']];
const STATES=[['cansado','cansada','cansados','tired','😴'],['contento','contenta','contentos','happy','😊'],['ocupado','ocupada','ocupados','busy','⏰'],['preparado','preparada','preparados','ready','✅'],['tranquilo','tranquila','tranquilos','calm','😌']];
const TIMES=[['hoy','today','📅'],['mañana','tomorrow','🌅'],['cada día','every day','🔁'],['esta semana','this week','🗓️'],['por la tarde','in the afternoon','🌤️'],['ahora','now','⏱️'],['a veces','sometimes','🔀'],['normalmente','usually','📌'],['después','afterwards','➡️'],['también','also','➕']];
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pick(r,arr){return arr[Math.floor(r()*arr.length)]}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function enVerb(subject,base){const third=['ella','el','ana','marco','equipo'].includes(subject.id);if(!third)return base;const parts=base.split(' '),first=parts[0];let f;if(/(s|x|z|ch|sh)$/.test(first))f=first+'es';else if(/[^aeiou]y$/.test(first))f=first.slice(0,-1)+'ies';else f=first+'s';return [f].concat(parts.slice(1)).join(' ')}
function emojiSplit(s){if(typeof Intl!=='undefined'&&Intl.Segmenter){return [...new Intl.Segmenter('es',{granularity:'grapheme'}).segment(s)].map(x=>x.segment).filter(x=>x.trim())}return Array.from(s)}
function sentence(texto,glosa,emojis,mundo,tipo,gramatica){return{texto,glosa_puente:glosa,emojis,solucion:emojis.slice(),mundo,tipo,gramatica:gramatica||[]}}
function worldData(data,id){return data.minijuego.mundos[id]}
function actionParts(r,data,worldId){
 const w=worldData(data,worldId),s=pick(r,SUBJECTS),a=pick(r,w.acciones),oi=pick(r,a.objetos),o=w.objetos[oi],place=pick(r,w.lugares),motive=pick(r,w.motivos);
 return{w,s,a,o,place,motive};
}
function make(r,data,level,worldId,tipo){
 const w=worldData(data,worldId);
 if(tipo==='ser'){const s=pick(r,SUBJECTS),adj=pick(r,ADJ),form=['nosotros','ellos'].includes(s.persona)?adj[2]:(s.genero==='f'?adj[1]:adj[0]),ser={yo:'soy',tu:'eres',el:'es',nosotros:'somos',ellos:'son'}[s.persona];
  return sentence(`${s.es} ${ser} ${form}.`,`${s.en} ${s.id==='yo'?'am':(['nosotros','ellos','amigos'].includes(s.id)?'are':'is')} ${adj[3]}.`,[s.emoji,adj[4]],worldId,tipo,['ser','genero'])}
 if(tipo==='estar'){const s=pick(r,SUBJECTS),st=pick(r,STATES),place=pick(r,w.lugares),estar={yo:'estoy',tu:'estás',el:'está',nosotros:'estamos',ellos:'están'}[s.persona];
  if(r()<0.5)return sentence(`${s.es} ${estar} ${place.es}.`,`${s.en} ${s.id==='yo'?'am':(['nosotros','ellos','amigos'].includes(s.id)?'are':'is')} ${place.glosa_puente}.`,[s.emoji,place.emoji],worldId,tipo,['estar']);
  const form=['nosotros','ellos'].includes(s.persona)?st[2]:(s.genero==='f'?st[1]:st[0]);return sentence(`${s.es} ${estar} ${form}.`,`${s.en} ${s.id==='yo'?'am':(['nosotros','ellos','amigos'].includes(s.id)?'are':'is')} ${st[3]}.`,[s.emoji,st[4]],worldId,tipo,['estar','genero'])}
 if(tipo==='hay'){const o=pick(r,w.objetos),place=pick(r,w.lugares);
  const indefEn=o.glosa_puente.replace(/^the /,m=>/^[aeiou]/i.test(o.glosa_puente.slice(4))?'an ':'a ');return sentence(`Hay ${o.indefinido} ${place.es}.`,`There is ${indefEn} ${place.glosa_puente}.`,['📍',o.emoji,place.emoji],worldId,tipo,['haber','genero'])}
 if(tipo==='gustar'){const people=[['Me','I like'],['Te','You like'],['Le','He/She likes'],['Nos','We like'],['Os','You all like'],['Les','They like']],p=pick(r,people),o=pick(r,w.objetos),plural=r()<0.4;
  return sentence(`${p[0]} ${plural?'gustan':'gusta'} ${plural?o.plural:o.es}.`,`${p[1]} ${plural?o.glosa_plural:o.glosa_puente}.`,['❤️',o.emoji],worldId,tipo,['gustar','genero'])}
 const {s,a,o,place,motive}=actionParts(r,data,worldId),verb=a.formas[s.persona],enV=enVerb(s,a.glosa_puente);
 if(tipo==='accion'){const drop=r()<0.35&&!['ana','marco','equipo','amigos'].includes(s.id);return sentence(drop?`${cap(verb)} ${o.es} ${place.es}.`:`${s.es} ${verb} ${o.es} ${place.es}.`,`${s.en} ${enV} ${o.glosa_puente} ${place.glosa_puente}.`,drop?[a.emoji,o.emoji,place.emoji]:[s.emoji,a.emoji,o.emoji,place.emoji],worldId,tipo,['presente','genero'])}
 if(tipo==='hueco_tiempo'){const t=pick(r,TIMES);return sentence(`${cap(t[0])} ${['ana','marco'].includes(s.id)?s.es:s.es.toLowerCase()} ${verb} ${o.es}.`,`${cap(t[1])} ${['ana','marco'].includes(s.id)?s.en:s.en.toLowerCase()} ${enV} ${o.glosa_puente}.`,[t[2],s.emoji,a.emoji,o.emoji],worldId,tipo,['presente'])}
 if(tipo==='quiero'){const modal=pick(r,[['quiero','quieres','quiere','queremos','quieren','want'],['puedo','puedes','puede','podemos','pueden','can'],['tengo que','tienes que','tiene que','tenemos que','tienen que','have to']]);
  const idx={yo:0,tu:1,el:2,nosotros:3,ellos:4}[s.persona];return sentence(`${s.es} ${modal[idx]} ${a.infinitivo} ${o.es}.`,`${s.en} ${modal[5]==='have to'&&['ella','el','ana','marco','equipo'].includes(s.id)?'has to':modal[5]}${modal[5]==='can'?'':' to'} ${a.glosa_puente} ${o.glosa_puente}.`,[s.emoji,'🎯',a.emoji,o.emoji],worldId,tipo,['modal_infinitivo'])}
 if(tipo==='ir_a'){const ir={yo:'voy',tu:'vas',el:'va',nosotros:'vamos',ellos:'van'}[s.persona];return sentence(`${s.es} ${ir} a ${a.infinitivo} ${o.es} mañana.`,`${s.en} ${s.id==='yo'?'am':(['nosotros','ellos','amigos'].includes(s.id)?'are':'is')} going to ${a.glosa_puente} ${o.glosa_puente} tomorrow.`,[s.emoji,'➡️',a.emoji,o.emoji,'🌅'],worldId,tipo,['ir_a'])}
 if(tipo==='negacion')return sentence(`${s.es} no ${verb} ${o.es} hoy.`,`${s.en} ${['ella','el','ana','marco','equipo'].includes(s.id)?'does not':'do not'} ${a.glosa_puente} ${o.glosa_puente} today.`,[s.emoji,'🚫',a.emoji,o.emoji],worldId,tipo,['negacion']);
 if(tipo==='porque')return sentence(`${s.es} ${verb} ${o.es} porque ${motive.es}.`,`${s.en} ${enV} ${o.glosa_puente} because ${motive.glosa_puente}.`,[s.emoji,a.emoji,o.emoji,'💡',motive.emoji],worldId,tipo,['porque']);
 if(tipo==='pero'){const end=pick(r,[['hoy no hay tiempo','there is no time today','⏰'],['quiero hacerlo con calma','I want to do it calmly','😌'],['mañana es mejor','tomorrow is better','🌅'],['necesito ayuda','I need help','🤝']]);return sentence(`${s.es} ${verb} ${o.es}, pero ${end[0]}.`,`${s.en} ${enV} ${o.glosa_puente}, but ${end[1]}.`,[s.emoji,a.emoji,o.emoji,'↔️',end[2]],worldId,tipo,['pero'])}
 if(tipo==='pregunta'){const q=pick(r,[['¿Dónde está','Where is',o.es,o.glosa_puente,o.emoji],['¿Cuánto cuesta','How much does',o.es,o.glosa_puente+' cost',o.emoji],['¿Quién usa','Who uses',o.es,o.glosa_puente,o.emoji]]);
  return sentence(`${q[0]} ${q[2]}?`,`${q[1]} ${q[3]}${q[1].includes('How')?'':'?'}`,['❓',q[4]],worldId,tipo,['pregunta','genero'])}
 return make(r,data,level,worldId,'accion');
}
function survivalSentence(data,kind,index){
 const arr=data.minijuego.supervivencia[kind],x=arr[index%arr.length];
 return sentence(x.texto,x.glosa_puente,emojiSplit(x.emojis),'direcciones_horas','supervivencia_'+kind,['supervivencia']);
}
function guideSentence(g){return sentence(g.texto,g.glosa_puente,emojiSplit(g.emojis),'guia','guia',['guia'])}
function generateLevel(data,levelNumber,options){
 options=options||{};const tema=data.temas.niveles.find(n=>n.nivel===levelNumber);if(!tema)throw new Error('level not found '+levelNumber);
 const r=rng(1000+levelNumber*7919),worlds=tema.mundos,out=[],used=new Set();
 const add=s=>{if(!s||used.has(s.texto)||s.emojis.length>5)return false;used.add(s.texto);out.push(s);return true};
 const slots=[];
 for(let i=0;i<8;i++)slots.push('marco');for(let i=0;i<8;i++)slots.push('hueco');for(let i=0;i<5;i++)slots.push('contraste');for(let i=0;i<4;i++)slots.push('repaso');
 const guide=(tema.frases_guia||[]).filter(g=>!/encanta/i.test(g.texto));
 for(let i=0;i<25;i++){
  const slot=slots[i],world=worlds[i%worlds.length];let s=null,tries=0;
  while(!s&&tries++<80){
   let cand=null;
   if(levelNumber>=3&&worlds.includes('direcciones_horas')&&i<3){
     cand=survivalSentence(data,['direccion','hora','extra'][i],levelNumber+i);
   }else if(guide.length&&i<8){
     cand=guideSentence(guide[i%guide.length]);cand.mundo=world;
   }else if(slot==='marco'){
     const types=levelNumber>=8?['accion','ser','estar','hay','accion','gustar','accion','accion']:['accion','ser','estar','hay','accion','accion','accion','accion'];
     cand=make(r,data,levelNumber,world,types[i%types.length]);
   }else if(slot==='hueco'){
     cand=make(r,data,levelNumber,world,pick(r,['hueco_tiempo','quiero','ir_a','accion']));
   }else if(slot==='contraste'){
     const ci=i-16;
     if(ci===4&&levelNumber%4===0){const v=data.minijuego.vosotros_frases_hechas[levelNumber%data.minijuego.vosotros_frases_hechas.length];cand=sentence(v.texto,v.glosa_puente,emojiSplit(v.emojis),world,'vosotros_reconocimiento',['vosotros'])}
     else cand=make(r,data,levelNumber,world,['negacion','porque','pero',levelNumber>=8?'gustar':'ser','pregunta'][ci]);
   }else{
     cand=make(r,data,levelNumber,world,pick(r,['accion','hueco_tiempo','ser','estar','hay']));
   }
   cand.slot=slot;cand.nivel=levelNumber;
   if(!used.has(cand.texto)&&cand.emojis.length<=5&&(!cand.tipo.startsWith('supervivencia')&&cand.tipo!=='guia'?!cand.emojis.some((e,j)=>j&&e===cand.emojis[j-1]):true))s=cand;
  }
  if(!s)throw new Error('could not generate unique sentence level '+levelNumber+' slot '+i);
  add(s);
 }
 // Spaced repetition governs review slots: replace up to 2 repaso sentences with due failures.
 const due=(options.dueSentences||[]).filter(x=>x&&x.texto&&!used.has(x.texto)).slice(0,2);
 due.forEach((d,idx)=>{const pos=21+idx;used.delete(out[pos].texto);out[pos]=Object.assign({},d,{slot:'repaso',tipo:'repaso_espaciado',nivel:levelNumber});used.add(d.texto)});
 return out;
}
const api={generateLevel,emojiSplit,SUBJECTS};
global.HablemosMotor=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
