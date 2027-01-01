// Let's Talk Spanish — Hablemos v0.3 coherencia y gancho.
// Sentence engine: coherent, memorable, reusable Spain-Spanish chunks for
// English speakers. Frames are verb-object compatible, places/motives are
// checked against the object and subject, glosses are natural English and
// the subject is dropped the way real Spanish drops it.
'use strict';
(function(global){
const SUBJECTS=[
 {id:'yo',es:'Yo',en:'I',persona:'yo',genero:'m',emoji:'🙋',peso:3},
 {id:'tu',es:'Tú',en:'You',persona:'tu',genero:'f',emoji:'👉',peso:3},
 {id:'ella',es:'Ella',en:'She',persona:'el',genero:'f',emoji:'👩',peso:2},
 {id:'el',es:'Él',en:'He',persona:'el',genero:'m',emoji:'👨',peso:2},
 {id:'ana',es:'Ana',en:'Ana',persona:'el',genero:'f',emoji:'👩‍💼',peso:2},
 {id:'marco',es:'Marco',en:'Marco',persona:'el',genero:'m',emoji:'🧑‍💼',peso:2},
 {id:'nosotros',es:'Nosotros',en:'We',persona:'nosotros',genero:'m',emoji:'👥',peso:2},
 {id:'ellos',es:'Ellos',en:'They',persona:'ellos',genero:'m',emoji:'🧑‍🤝‍🧑',peso:2},
 {id:'equipo',es:'Mi equipo',en:'My team',persona:'el',genero:'m',emoji:'👥',peso:1},
 {id:'amigos',es:'Mis amigos',en:'My friends',persona:'ellos',genero:'m',emoji:'👯',peso:1}];
const ADJ=[['paciente','paciente','pacientes','patient','🧘'],['organizado','organizada','organizados','organised','📋'],['tranquilo','tranquila','tranquilos','calm','😌'],['curioso','curiosa','curiosos','curious','🔎'],['amable','amable','amables','kind','💛'],['nuevo','nueva','nuevos','new','🆕'],['feliz','feliz','felices','happy','😊']];
const STATES=[['cansado','cansada','cansados','tired','😴'],['contento','contenta','contentos','happy','😊'],['ocupado','ocupada','ocupados','busy','⏰'],['preparado','preparada','preparados','ready','✅'],['feliz','feliz','felices','happy','😊'],['bien','bien','bien','well','👍']];
const TIMES=[['hoy','today','📅'],['mañana','tomorrow','🌅'],['cada día','every day','🔁'],['esta semana','this week','🗓️'],['por la tarde','in the afternoon','🌤️'],['ahora','now','⏱️'],['a veces','sometimes','🔀'],['normalmente','usually','📌'],['el viernes','on Friday','🎉'],['los lunes','on Mondays','🗓️'],['después de comer','after lunch','🍽️'],['por la mañana','in the morning','☀️']];
const ENDINGS=[['hoy','today','📅'],['con calma','calmly','😌'],['con amigos','with friends','👯'],['cada día','every day','🔁'],['en casa','at home','🏠'],['sin prisa','without rushing','🐢'],['con mi familia','with my family','👨‍👩‍👧'],['por la tarde','in the afternoon','🌤️']];
const ABSTRACT=new Set(['ciencia','temperatura','clima','arte','historia','comunidad','ayuda','transporte','descanso','calma','naturaleza','silencio','luz del sol','sueño','dolor','reciclaje','energía solar','aire limpio','español','gramática','conversación','vocabulario','inteligencia artificial','privacidad','decisión','justicia','transparencia','criterio','datos personales','datos','personas','reglas','tenis','fútbol','yoga','agua','mar','izquierda','derecha','norte','una','confianza','escucha','límites','paciencia','amistades','perdón','música','voz','ritmo','baile','tiempo','hora','precio']);
const PLACE_LIKE=new Set(['hospital','farmacia','estación','museo','teatro','biblioteca','plaza','tienda','escuela','parque','playa','puerto','esquina','semáforo','hotel','banco','mercado','restaurante','cine','barrio','ciudad','piso','puente','calle','jardín','bosque','río','montaña','laboratorio','oficina']);
const BUYABLE=new Set(['libro','novela','billete','entrada','pan','queso','tomate','aguacate','café','naranja','copa','bicicleta','móvil','ordenador','aplicación','auriculares','foto','tarjeta','cartera','maleta','mapa','tabla de surf','pescado','gamba','concha','mochila','tienda de campaña','botas','guitarra','piano','violín','balón','lápiz','curso','comida sana','ensalada','infusión','medicina','palomitas']);
const MASS_PLURAL=new Set(['aceite','datos','reglas','personas','límites','amistades','palomitas','auriculares','dinero','agua','café','pan','queso','arte','música']);
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pick(r,arr){return arr[Math.floor(r()*arr.length)]}
function pickSubject(r){const total=SUBJECTS.reduce((a,s)=>a+s.peso,0);let x=r()*total;for(const s of SUBJECTS){x-=s.peso;if(x<0)return s}return SUBJECTS[0]}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function third(s){return['ella','el','ana','marco','equipo'].includes(s.id)}
function enBe(s){return s.id==='yo'?'am':(['tu','nosotros','ellos','amigos'].includes(s.id)?'are':'is')}
function enVerb(subject,base){if(!third(subject))return base;const parts=base.split(' '),first=parts[0];let f;if(/(s|x|z|ch|sh)$/.test(first))f=first+'es';else if(/[^aeiou]y$/.test(first))f=first.slice(0,-1)+'ies';else f=first+'s';return[f].concat(parts.slice(1)).join(' ')}
function emojiSplit(s){if(typeof Intl!=='undefined'&&Intl.Segmenter){return[...new Intl.Segmenter('es',{granularity:'grapheme'}).segment(s)].map(x=>x.segment).filter(x=>x.trim())}return Array.from(s)}
function sentence(texto,glosa,emojis,mundo,tipo,gramatica,contraste){return{texto,glosa_puente:glosa,emojis,solucion:emojis.slice(),mundo,tipo,gramatica:gramatica||[],contraste_en:contraste||''}}
function worldData(data,id){return data.minijuego.mundos[id]}
function realPlaces(w){return w.lugares.filter(l=>!/por la mañana|desde casa/.test(l.es))}
function placeOk(place,o){return!place.es.toLowerCase().includes(o.lema.toLowerCase())}
function motiveOk(motive,s){
 if(/^quiero\b/.test(motive.es))return s.id==='yo';
 if(/^queremos\b/.test(motive.es))return s.id==='nosotros';
 if(/^me encanta\b|^me gusta\b/.test(motive.es))return s.id==='yo';
 if(/^vivimos\b/.test(motive.es))return['nosotros','ellos','amigos'].includes(s.id);
 return true;
}
function actionParts(r,data,worldId){
 const w=worldData(data,worldId);
 const s=pickSubject(r),a=pick(r,w.acciones),oi=pick(r,a.objetos),o=w.objetos[oi];
 const places=w.lugares.filter(l=>placeOk(l,o));
 const place=pick(r,places.length?places:w.lugares);
 const motives=w.motivos.filter(m=>motiveOk(m,s));
 const motive=pick(r,motives.length?motives:w.motivos);
 return{w,s,a,o,place,motive};
}
const PERSON=new Set(['vecina','jefa','cliente','médica','profesora','actor','director','familia','personas']);
function objEs(a,o,conParticula){const base=PERSON.has(o.lema)&&/^(saludar|visitar|escuchar|cuidar|respetar|proteger|conocer|alimentar)/.test(a.infinitivo)?'a '+o.es:o.es;if(conParticula===false||!a.infinitivo.includes(' '))return base;const part=a.infinitivo.split(' ').slice(1).join(' ');if(part==='de'&&base.startsWith('el '))return 'del '+base.slice(3);if(part==='a'&&base.startsWith('el '))return 'al '+base.slice(3);return part+' '+base}
function subjMid(s){return['ana','marco'].includes(s.id)?s.es:s.es.toLowerCase()}
function dropOk(s){return['yo','tu','nosotros','ellos'].includes(s.id)}
function adjForm(s,adj){
 if(['yo','tu'].includes(s.id))return adj[0]===adj[1]?adj[0]:null;
 return['nosotros','ellos'].includes(s.persona)?adj[2]:(s.genero==='f'?adj[1]:adj[0]);
}
function pickAdj(r,s,list){const pool=list.filter(a=>adjForm(s,a));const adj=pick(r,pool);return{adj,form:adjForm(s,adj)}}
const CONTRASTE={
 ser:'EN→ES: English “be” splits. Ser = identity, origin, profession, character.',
 estar:'EN→ES: Estar = place or state right now, not identity.',
 hay:'EN→ES: “There is/are” = hay. Never “es un…” for existence.',
 gustar:'EN→ES: Gustar flips round: me gusta el café = coffee pleases me. The thing liked controls gusta/gustan.',
 negacion:'EN→ES: No goes before the verb: no quiero, no puedo. No extra “don’t”.',
 porque:'EN→ES: Por qué? asks why; porque answers with the reason.',
 pero:'EN→ES: Pero = but. Perro with rolled rr = dog.',
 modal:'EN→ES: Quiero/puedo/tengo que + infinitive, like want to / can / have to. No “para” in between.',
 ir_a:'EN→ES: Ir a + infinitive = going to. Voy a estudiar mañana.',
 pregunta:'EN→ES: Questions open with ¿ and the verb often comes early: ¿Dónde está…?',
 presente:'EN→ES: The verb ending already says who, so the subject is usually dropped: hablo = I speak.',
};
function make(r,data,level,worldId,tipo){
 const w=worldData(data,worldId);
 if(tipo==='ser'){const s=pickSubject(r),{adj,form}=pickAdj(r,s,ADJ),ser={yo:'soy',tu:'eres',el:'es',nosotros:'somos',ellos:'son'}[s.persona];
  const drop=s.id==='yo'&&r()<0.5;
  return sentence(drop?`${cap(ser)} ${form}.`:`${s.es} ${ser} ${form}.`,`${s.en} ${enBe(s)} ${adj[3]}.`,drop?['🙋',adj[4]]:[s.emoji,adj[4]],worldId,tipo,['ser','genero'],CONTRASTE.ser)}
 if(tipo==='estar'){const s=pickSubject(r),estar={yo:'estoy',tu:'estás',el:'está',nosotros:'estamos',ellos:'están'}[s.persona];
  if(r()<0.55){const place=pick(r,realPlaces(w)),drop=dropOk(s)&&r()<0.4;
   return sentence(drop?`${cap(estar)} ${place.es}.`:`${s.es} ${estar} ${place.es}.`,`${s.en} ${enBe(s)} ${place.glosa_puente}.`,drop?[place.emoji]:[s.emoji,place.emoji],worldId,tipo,['estar'],CONTRASTE.estar)}
  const{adj,form}=pickAdj(r,s,STATES),drop=dropOk(s)&&r()<0.4;
  return sentence(drop?`${cap(estar)} ${form}.`:`${s.es} ${estar} ${form}.`,`${s.en} ${enBe(s)} ${adj[3]}.`,drop?['🙋',adj[4]]:[s.emoji,adj[4]],worldId,tipo,['estar','genero'],CONTRASTE.estar)}
 if(tipo==='hay'){
  const pool=w.objetos.filter(o=>!ABSTRACT.has(o.lema)&&/^(un|una|unos|unas)\b/.test(o.indefinido));
  const o=pick(r,pool.length?pool:w.objetos);
  const places=realPlaces(w).filter(l=>placeOk(l,o));
  const place=pick(r,places.length?places:realPlaces(w));
  const indefEn=o.glosa_puente.replace(/^the /,m=>/^[aeiou]/i.test(o.glosa_puente.slice(4))?'an ':'a ');
  const plural=/^unos|^unas/.test(o.indefinido);
  return sentence(`Hay ${o.indefinido} ${place.es}.`,`There ${plural?'are':'is'} ${plural?o.glosa_plural:indefEn} ${place.glosa_puente}.`,['📍',o.emoji,place.emoji],worldId,tipo,['haber','genero'],CONTRASTE.hay)}
 if(tipo==='gustar'){
  const people=[['Me','I like'],['Te','You like'],['Le','She likes'],['Le','He likes'],['Nos','We like'],['Os','You all like'],['Les','They like']];
  const p=pick(r,people);
  const singularPool=w.objetos.filter(o=>o.plural!==o.es||!ABSTRACT.has(o.lema));
  const pluralPool=w.objetos.filter(o=>!MASS_PLURAL.has(o.lema)&&!ABSTRACT.has(o.lema)&&o.plural!==o.es);
  const plural=pluralPool.length&&r()<0.35;
  const o=pick(r,plural?pluralPool:singularPool);
  return sentence(`${p[0]} ${plural?'gustan':'gusta'} ${plural?o.plural:o.es}.`,`${p[1]} ${plural?o.glosa_plural:o.glosa_puente}.`,['❤️',o.emoji],worldId,tipo,['gustar','genero'],CONTRASTE.gustar)}
 const{s,a,o,place,motive}=actionParts(r,data,worldId),verb=a.formas[s.persona],enV=enVerb(s,a.glosa_puente);const oEn=['izquierda','derecha'].includes(o.lema)?o.glosa_puente.replace(/^the /,''):o.glosa_puente;
 if(tipo==='accion'){
  const variant=r();
  if(variant<0.25){
   const p=realPlaces(w).filter(l=>placeOk(l,o));
   const pl=p.length?pick(r,p):place;
   const drop=dropOk(s);
   return sentence(`${cap(pl.es)}, ${drop?verb:subjMid(s)+' '+verb} ${objEs(a,o)}.`,`${cap(pl.glosa_puente)}, ${s.en==='I'?'I':s.en.toLowerCase()} ${enV} ${oEn}.`,[pl.emoji,a.emoji,o.emoji],worldId,tipo,['presente','genero'],CONTRASTE.presente)}
  if(variant<0.75){const e=pick(r,ENDINGS),drop=dropOk(s)&&r()<0.6;
   return sentence(drop?`${cap(verb)} ${objEs(a,o)} ${e[0]}.`:`${s.es} ${verb} ${objEs(a,o)} ${e[0]}.`,`${s.en} ${enV} ${oEn} ${e[1]}.`,drop?[a.emoji,o.emoji,e[2]]:[s.emoji,a.emoji,o.emoji,e[2]],worldId,tipo,['presente','genero'],CONTRASTE.presente)}
  const drop=dropOk(s)&&r()<0.5;
  return sentence(drop?`${cap(verb)} ${objEs(a,o)} ${place.es}.`:`${s.es} ${verb} ${objEs(a,o)} ${place.es}.`,`${s.en} ${enV} ${oEn} ${place.glosa_puente}.`,drop?[a.emoji,o.emoji,place.emoji]:[s.emoji,a.emoji,o.emoji,place.emoji],worldId,tipo,['presente','genero'],CONTRASTE.presente)}
 if(tipo==='hueco_tiempo'){const t=pick(r,TIMES),drop=dropOk(s)&&r()<0.65;
  return sentence(drop?`${cap(t[0])} ${verb} ${objEs(a,o)}.`:`${cap(t[0])} ${['ana','marco'].includes(s.id)?s.es:s.es.toLowerCase()} ${verb} ${objEs(a,o)}.`,
   `${cap(t[1])} ${['ana','marco'].includes(s.id)?s.en:s.en.toLowerCase()} ${enV} ${oEn}.`,
   drop?[t[2],a.emoji,o.emoji]:[t[2],s.emoji,a.emoji,o.emoji],worldId,tipo,['presente'],CONTRASTE.presente)}
 if(tipo==='quiero'){
  const modal=pick(r,[['quiero','quieres','quiere','queremos','quieren','want','wants'],['puedo','puedes','puede','podemos','pueden','can','can'],['tengo que','tienes que','tiene que','tenemos que','tienen que','have to','has to'],['necesito','necesitas','necesita','necesitamos','necesitan','need','needs']]);
  const idx={yo:0,tu:1,el:2,nosotros:3,ellos:4}[s.persona];
  const enModal=third(s)?modal[6]:modal[5];
  const drop=dropOk(s)&&r()<0.5;
  const withTime=r()<0.35,t=pick(r,[['hoy','today','📅'],['mañana','tomorrow','🌅'],['ahora','now','⏱️']]);
  return sentence(`${drop?cap(modal[idx]):s.es+' '+modal[idx]} ${a.infinitivo.split(' ')[0]} ${objEs(a,o)}${withTime?' '+t[0]:''}.`,
   `${s.en} ${enModal}${(modal[5]==='can'||modal[5]==='have to')?'':' to'} ${a.glosa_puente} ${oEn}${withTime?' '+t[1]:''}.`,
   (drop?['🎯',a.emoji,o.emoji]:[s.emoji,'🎯',a.emoji,o.emoji]).concat(withTime?[t[2]]:[]),worldId,tipo,['modal_infinitivo'],CONTRASTE.modal)}
 if(tipo==='ir_a'){const ir={yo:'voy',tu:'vas',el:'va',nosotros:'vamos',ellos:'van'}[s.persona];
  const t=pick(r,[['mañana','tomorrow','🌅'],['este fin de semana','this weekend','🎉'],['el viernes','on Friday','🗓️'],['esta tarde','this afternoon','🌤️']]);
  const drop=dropOk(s)&&r()<0.5;
  return sentence(`${drop?cap(ir):s.es+' '+ir} a ${a.infinitivo.split(' ')[0]} ${objEs(a,o)} ${t[0]}.`,`${s.en} ${enBe(s)} going to ${a.glosa_puente} ${oEn} ${t[1]}.`,
   (drop?['➡️',a.emoji,o.emoji]:[s.emoji,'➡️',a.emoji,o.emoji]).concat([t[2]]),worldId,tipo,['ir_a'],CONTRASTE.ir_a)}
 if(tipo==='negacion'){
  const t=pick(r,[['hoy','today'],['ahora','now'],['todavía','yet'],['por la mañana','in the morning']]);
  const drop=dropOk(s)&&r()<0.5;
  const negVerb=t[0]==='todavía'?`todavía no ${verb}`:`no ${verb}`;
  return sentence(`${drop?cap(negVerb):s.es+' '+negVerb} ${objEs(a,o)}${t[0]==='todavía'?'':' '+t[0]}.`,
   `${s.en} ${third(s)?'does not':'do not'} ${a.glosa_puente} ${oEn} ${t[1]}.`,
   drop?['🚫',a.emoji,o.emoji]:[s.emoji,'🚫',a.emoji,o.emoji],worldId,tipo,['negacion'],CONTRASTE.negacion)}
 if(tipo==='porque'){
  const drop=dropOk(s)&&r()<0.45;
  return sentence(`${drop?cap(verb):s.es+' '+verb} ${objEs(a,o)} porque ${motive.es}.`,`${s.en} ${enV} ${oEn} because ${motive.glosa_puente}.`,
   drop?[a.emoji,o.emoji,'💡',motive.emoji]:[s.emoji,a.emoji,o.emoji,'💡',motive.emoji],worldId,tipo,['porque'],CONTRASTE.porque)}
 if(tipo==='pero'){
  const querer={yo:'quiero',tu:'quieres',el:'quiere',nosotros:'queremos',ellos:'quieren'}[s.persona];
  const poder={yo:'puedo',tu:'puedes',el:'puede',nosotros:'podemos',ellos:'pueden'}[s.persona];
  const drop=dropOk(s)&&r()<0.5;
  const ends=[['hoy no '+poder,'cannot today'],['hoy no hay tiempo','there is no time today']];
  if(s.id==='yo')ends.push(['primero tengo que trabajar','first I have to work']);
  const end=pick(r,ends);
  return sentence(`${drop?cap(querer):s.es+' '+querer} ${a.infinitivo.split(' ')[0]} ${objEs(a,o)}, pero ${end[0]}.`,
   `${s.en} ${third(s)?'wants':'want'} to ${a.glosa_puente} ${oEn}, but ${end[1]}.`,
   drop?['🎯',a.emoji,o.emoji,'↔️']:[s.emoji,'🎯',a.emoji,o.emoji,'↔️'],worldId,tipo,['pero','modal_infinitivo'],CONTRASTE.pero)}
 if(tipo==='pregunta'){
  const frames=[];
  const placeObj=w.objetos.filter(o=>PLACE_LIKE.has(o.lema));
  const buyObj=w.objetos.filter(o=>BUYABLE.has(o.lema));
  if(placeObj.length)frames.push('donde');
  if(buyObj.length)frames.push('cuanto');
  frames.push(level>=8?'gusta':'quieres');
  const f=pick(r,frames);
  if(f==='donde'){const obj=pick(r,placeObj);
   return sentence(`Perdona, ¿dónde está ${obj.es}?`,`Excuse me, where is ${obj.glosa_puente}?`,['🙏','❓',obj.emoji],worldId,tipo,['pregunta','genero'],CONTRASTE.pregunta)}
  if(f==='cuanto'){const obj=pick(r,buyObj);
   const pl=/^las |^los /.test(obj.es);return sentence(`¿Cuánto ${pl?'cuestan':'cuesta'} ${obj.es}?`,`How much ${pl?'do':'does'} ${obj.glosa_puente} cost?`,['💶',obj.emoji],worldId,tipo,['pregunta','genero'],CONTRASTE.pregunta)}
  if(f==='gusta'){const pool=w.objetos.filter(o=>(!ABSTRACT.has(o.lema)||['música','arte','historia','naturaleza'].includes(o.lema))&&!PERSON.has(o.lema)&&!['pasaporte','cita','factura','contraseña','entrada','billete'].includes(o.lema));const obj=pick(r,pool);
   return sentence(`¿Te gusta ${obj.es}?`,`Do you like ${obj.glosa_puente}?`,['❓','❤️',obj.emoji],worldId,tipo,['pregunta','gustar'],CONTRASTE.gustar)}
  const pool=buyObj.length?buyObj:w.objetos.filter(o=>!ABSTRACT.has(o.lema));const obj=pick(r,pool);
  return sentence(`¿Quieres ${obj.indefinido}?`,`Do you want ${obj.glosa_puente.replace(/^the /,'a ')}?`,['❓',obj.emoji],worldId,tipo,['pregunta','genero'],CONTRASTE.pregunta)}
 return make(r,data,level,worldId,'accion');
}
function survivalSentence(data,kind,index){
 const arr=data.minijuego.supervivencia[kind],x=arr[index%arr.length];
 return sentence(x.texto,x.glosa_puente,emojiSplit(x.emojis),'direcciones_horas','supervivencia_'+kind,['supervivencia'],'Survival chunk: learn it whole, word order included.');
}
function guideSentence(g){return sentence(g.texto,g.glosa_puente,emojiSplit(g.emojis),'guia','guia',['guia'],'Guide chunk from this level: say it whole.')}
function weighted(r,pairs){let x=r()*pairs.reduce((a,p)=>a+p[1],0);for(const p of pairs){x-=p[1];if(x<0)return p[0]}return pairs[0][0]}
const _cache=new Map();
function generateLevel(data,levelNumber,options){
 options=options||{};
 if(!options.dueSentences&&_cache.has(levelNumber))return _cache.get(levelNumber);
 const forbidden=new Set();
 if(levelNumber>1&&levelNumber<=33){for(let l=Math.max(1,levelNumber-4);l<levelNumber;l++)generateLevel(data,l).forEach(x=>forbidden.add(x.texto))}const tema=data.temas.niveles.find(n=>n.nivel===levelNumber);if(!tema)throw new Error('level not found '+levelNumber);
 const r=rng(1000+levelNumber*7919),worlds=tema.mundos,out=[],used=new Set();
 const add=s=>{if(!s||used.has(s.texto)||s.emojis.length>5)return false;used.add(s.texto);out.push(s);return true};
 const slots=[];
 for(let i=0;i<8;i++)slots.push('marco');for(let i=0;i<8;i++)slots.push('hueco');for(let i=0;i<5;i++)slots.push('contraste');for(let i=0;i<4;i++)slots.push('repaso');
 const guide=(tema.frases_guia||[]).filter(g=>!/encanta/i.test(g.texto));
 for(let i=0;i<25;i++){
  const slot=slots[i],world=worlds[i%worlds.length];let s=null,tries=0;
  while(!s&&tries++<120){
   let cand=null;
   if(levelNumber>=3&&worlds.includes('direcciones_horas')&&i<3){
     cand=survivalSentence(data,['direccion','hora','extra'][i],levelNumber-3+tries);
   }else if(guide.length&&i<8){
     cand=guideSentence(guide[i%guide.length]);cand.mundo=world;
   }else if(slot==='marco'){
     const types=levelNumber>=8?['accion','ser','estar','hay','accion','gustar','accion','accion']:['accion','ser','estar','hay','accion','accion','accion','accion'];
     cand=make(r,data,levelNumber,world,types[(i+levelNumber)%types.length]);
   }else if(slot==='hueco'){
     cand=make(r,data,levelNumber,world,weighted(r,[['accion',3],['hueco_tiempo',3],['quiero',2],['ir_a',1]]));
   }else if(slot==='contraste'){
     const ci=i-16;
     if(ci===4&&levelNumber%4===0){const v=data.minijuego.vosotros_frases_hechas[levelNumber%data.minijuego.vosotros_frases_hechas.length];cand=sentence(v.texto,v.glosa_puente,emojiSplit(v.emojis),world,'vosotros_reconocimiento',['vosotros'],'Spain Spanish: vosotros = you all, informal plural.')}
     else cand=make(r,data,levelNumber,world,['negacion','porque','pero',levelNumber>=8?'gustar':'ser','pregunta'][ci]);
   }else{
     cand=make(r,data,levelNumber,world,weighted(r,[['accion',3],['hueco_tiempo',2],['ser',1],['estar',1],['hay',1]]));
   }
   cand.slot=slot;cand.nivel=levelNumber;
   if(!used.has(cand.texto)&&!forbidden.has(cand.texto)&&cand.emojis.length>=2&&cand.emojis.length<=5&&(!cand.tipo.startsWith('supervivencia')&&cand.tipo!=='guia'?!cand.emojis.some((e,j)=>j&&e===cand.emojis[j-1]):true))s=cand;
  }
  if(!s)throw new Error('could not generate unique sentence level '+levelNumber+' slot '+i);
  add(s);
 }
 const due=(options.dueSentences||[]).filter(x=>x&&x.texto&&!used.has(x.texto)).slice(0,2);
 due.forEach((d,idx)=>{const pos=21+idx;used.delete(out[pos].texto);out[pos]=Object.assign({},d,{slot:'repaso',tipo:'repaso_espaciado',nivel:levelNumber});used.add(d.texto)});
 if(!options.dueSentences)_cache.set(levelNumber,out);
 return out;
}
const api={generateLevel,emojiSplit,SUBJECTS};
global.HablemosMotor=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
