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
// ---- A2/B1 advanced engine: pasts with markers, clitics, por/para,
// vosotros production, future, conditional and subjunctive only after a
// trigger in its spine stretch (75-84). Complexity grows by block: A2 adds
// marker + place/motive tails, B1 adds full clauses.
const CONTRASTE2={
 perfecto:'EN→ES: He hecho = I have done. In Spain the present perfect loves hoy, esta semana, ya, todavía no.',
 indefinido:'EN→ES: Ayer/anoche/la semana pasada close the time: fui, hice, llegué. The marker chooses the past.',
 imperfecto:'EN→ES: Imperfecto paints the background and old habits: era, estaba, iba, leía cada mañana.',
 contraste_pasados:'EN→ES: Background in imperfecto, event in indefinido: mientras cocinaba, sonó el teléfono.',
 cliticos:'EN→ES: Lo/la = it, with gender. ¿El libro? Lo he leído. The pronoun goes before the conjugated verb.',
 por_para:'EN→ES: Para = purpose/destination (para viajar, para ti). Por = cause, exchange, price (gracias por, pagué diez euros por).',
 vosotros:'EN→ES: Vosotros is Spain informal you all: habéis, mirad, ¿venís? Latin America uses ustedes.',
 gerundio:'EN→ES: Estar + gerundio = right now: estoy leyendo. Seguir + gerundio = still/keep doing.',
 imperativo:'EN→ES: Imperative is short and direct; soften it with por favor. Vosotros: mirad, venid.',
 comparativo:'EN→ES: Más… que / menos… que / mejor que. Tan… como for equality.',
 falso_amigo:'EN→ES: False friends bite: actual = current, éxito = success, carpeta = folder, constipado = having a cold.',
 acabar_de:'EN→ES: Acabar de + infinitive = to have just done: acabo de llegar.',
 futuro:'EN→ES: Future is one word: hablaré, iré, tendré, haré. Mañana iré, not “yo will ir”.',
 condicional:'EN→ES: Conditional softens and advises: me gustaría, deberías, ¿podrías…?',
 subjuntivo:'EN→ES: Subjunctive after a trigger with a change of subject: quiero que vengas. Same subject = infinitive: quiero venir.',
 pluscuamperfecto:'EN→ES: Había hecho = had done, the past before the past.',
 estilo_indirecto:'EN→ES: Reported speech shifts back: “vendré” → dijo que vendría.',
 relativa:'EN→ES: Que/donde link clauses: el libro que leí, la ciudad donde vivo.',
 se_impersonal:'EN→ES: Se + verb for general truths: se habla español, se venden entradas.',
 conectores:'EN→ES: Sin embargo = however, en cambio = on the other hand, además = moreover, por eso = that is why.',
 hipotesis:'EN→ES: Si tuviera tiempo, viajaría más. Hypothesis: si + imperfect subjunctive, conditional in the main clause.',
 creo:'EN→ES: Creo que + indicative (creo que vendrá); no creo que + subjunctive (no creo que venga).',
};
const EN_PAST={save:['saved','saved'],feed:['fed','fed'],analyse:['analysed','analysed'],switch:['switched','switched'],support:['supported','supported'],learn:['learned','learned'],drink:['drank','drunk'],look:['looked','looked'],walk:['walked','walked'],sing:['sang','sung'],cook:['cooked','cooked'],compare:['compared','compared'],share:['shared','shared'],buy:['bought','bought'],get:['got','got'],count:['counted','counted'],cross:['crossed','crossed'],download:['downloaded','downloaded'],discover:['discovered','discovered'],lead:['led','led'],enjoy:['enjoyed','enjoyed'],train:['trained','trained'],write:['wrote','written'],listen:['listened','listened'],wait:['waited','waited'],study:['studied','studied'],explain:['explained','explained'],win:['won','won'],turn:['turned','turned'],film:['filmed','filmed'],keep:['kept','kept'],ask:['asked','asked'],read:['read','read'],reach:['reached','reached'],carry:['carried','carried'],measure:['measured','measured'],improve:['improved','improved'],watch:['watched','watched'],swim:['swam','swum'],need:['needed','needed'],observe:['observed','observed'],organise:['organised','organised'],pay:['paid','paid'],plant:['planted','planted'],practise:['practised','practised'],prepare:['prepared','prepared'],present:['presented','presented'],try:['tried','tried'],protect:['protected','protected'],recycle:['recycled','recycled'],recommend:['recommended','recommended'],repeat:['repeated','repeated'],book:['booked','booked'],respect:['respected','respected'],check:['checked','checked'],greet:['greeted','greeted'],follow:['followed','followed'],climb:['climbed','climbed'],play:['played','played'],have:['had','had'],take:['took','taken'],use:['used','used'],visit:['visited','visited']};
function enPast(gloss,part){const p=gloss.split(' '),f=EN_PAST[p[0]];if(!f)return gloss;return[f[part?1:0]].concat(p.slice(1)).join(' ')}
function enIng(gloss){const p=gloss.split(' ');let f=p[0];if(f==='get')f='getting';else if(f==='swim')f='swimming';else if(/ie$/.test(f))f=f.slice(0,-2)+'ying';else if(/[^aeiou]e$/.test(f))f=f.slice(0,-1)+'ing';else f=f+'ing';return[f].concat(p.slice(1)).join(' ')}
const HABER={yo:'he',tu:'has',el:'ha',nosotros:'hemos',vosotros:'habéis',ellos:'han'};
const HABIA={yo:'había',tu:'habías',el:'había',nosotros:'habíamos',vosotros:'habíais',ellos:'habían'};
const VOSOTROS={id:'vosotros',es:'Vosotros',en:'You all',persona:'vosotros',genero:'m',emoji:'👥'};
function infBase(a){return a.infinitivo.split(' ')[0]}
function objEn(o){return['izquierda','derecha'].includes(o.lema)?o.glosa_puente.replace(/^the /,''):o.glosa_puente}
function participle(a){const inf=infBase(a);if(inf==='hacer')return'hecho';if(inf==='escribir')return'escrito';if(inf==='leer')return'leído';if(inf==='descubrir')return'descubierto';const stem=inf.slice(0,-2);return stem+(inf.endsWith('ar')?'ado':'ido')}
function gerund(a){const inf=infBase(a);if(inf==='leer')return'leyendo';if(['pedir','medir','seguir','repetir'].includes(inf))return inf.slice(0,-2).replace('e','i')+'iendo';const stem=inf.slice(0,-2);return stem+(inf.endsWith('ar')?'ando':'iendo')}
function preterite(a,persona){
 const inf=infBase(a);
 if(inf==='hacer')return{yo:'hice',tu:'hiciste',el:'hizo',nosotros:'hicimos',vosotros:'hicisteis',ellos:'hicieron'}[persona];
 if(inf==='leer')return{yo:'leí',tu:'leíste',el:'leyó',nosotros:'leímos',vosotros:'leísteis',ellos:'leyeron'}[persona];
 const stem=inf.slice(0,-2),ar=inf.endsWith('ar');
 const endings=ar?{yo:'é',tu:'aste',el:'ó',nosotros:'amos',vosotros:'asteis',ellos:'aron'}:{yo:'í',tu:'iste',el:'ió',nosotros:'imos',vosotros:'isteis',ellos:'ieron'};
 let s=stem;
 if(['pedir','medir','seguir','repetir'].includes(inf)&&(persona==='el'||persona==='ellos'))s=stem.replace(/e([^e]*)$/,'i$1');
 if(persona==='yo'&&ar){if(inf.endsWith('car'))s=stem.slice(0,-1)+'qu';else if(inf.endsWith('gar'))s=stem+'u';else if(inf.endsWith('zar'))s=stem.slice(0,-1)+'c'}
 return s+endings[persona];
}
function imperfect(a,persona){const inf=infBase(a),stem=inf.slice(0,-2);const e=inf.endsWith('ar')?{yo:'aba',tu:'abas',el:'aba',nosotros:'ábamos',vosotros:'abais',ellos:'aban'}:{yo:'ía',tu:'ías',el:'ía',nosotros:'íamos',vosotros:'íais',ellos:'ían'};return stem+e[persona]}
function futureStem(a){const inf=infBase(a);return inf==='hacer'?'har':inf}
function future(a,persona){return futureStem(a)+{yo:'é',tu:'ás',el:'á',nosotros:'emos',vosotros:'éis',ellos:'án'}[persona]}
function conditional(a,persona){return futureStem(a)+{yo:'ía',tu:'ías',el:'ía',nosotros:'íamos',vosotros:'íais',ellos:'ían'}[persona]}
function subjunctive(a,persona){
 const inf=infBase(a);let stem=a.formas.yo.replace(/o$/,'');
 if(inf.endsWith('car'))stem=stem.replace(/c$/,'qu');else if(inf.endsWith('gar'))stem=stem.replace(/g$/,'gu');else if(inf.endsWith('zar'))stem=stem.replace(/z$/,'c');
 const e=inf.endsWith('ar')?{yo:'e',tu:'es',el:'e',nosotros:'emos',vosotros:'éis',ellos:'en'}:{yo:'a',tu:'as',el:'a',nosotros:'amos',vosotros:'áis',ellos:'an'};
 return stem+e[persona];
}
function imperativeTu(a){const inf=infBase(a);if(inf==='hacer')return'haz';return a.formas.el}
function imperativeVosotros(a){return infBase(a).slice(0,-1)+'d'}
function enHave(s){return third(s)?'has':'have'}
function enWill(s){return'will'}
function subjEn(s){return s.id==='yo'?'I':s.id==='tu'?'you':['ana','marco'].includes(s.id)?s.en:s.en.toLowerCase()}
function subjMid2(s){return['ana','marco','equipo','amigos'].includes(s.id)?s.es:s.es.toLowerCase()}
const PERF_MARK=[['esta mañana','this morning','🌅'],['hoy','today','📅'],['esta semana','this week','🗓️'],['este mes','this month','📆'],['últimamente','lately','🔁']];
const INDEF_MARK=[['ayer','yesterday','📅'],['anoche','last night','🌙'],['el sábado pasado','last Saturday','🗓️'],['la semana pasada','last week','📆'],['el mes pasado','last month','📆'],['hace dos días','two days ago','⏳']];
const FUT_MARK=[['mañana','tomorrow','🌅'],['la semana que viene','next week','🗓️'],['el año que viene','next year','📆'],['dentro de un mes','in a month','⏳'],['pronto','soon','🔜'],['este verano','this summer','☀️']];
const BANK={
 contraste_pasados:[
  ['Mientras Ana cocinaba en casa, sonó el teléfono.','While Ana was cooking at home, the phone rang.','🍳📞'],
  ['Cuando llegué a la estación, el tren ya salía.','When I arrived at the station, the train was already leaving.','🚉🚆'],
  ['Era de noche cuando volvimos al barrio.','It was night when we returned to the neighbourhood.','🌙🏘️'],
  ['Mientras estudiaba español, mi vecina preparó café.','While I was studying Spanish, my neighbour made coffee.','📚☕'],
  ['De repente empezó a llover y corrimos a casa.','Suddenly it started to rain and we ran home.','🌧️🏠'],
  ['Cuando era niño, jugaba en la plaza cada tarde.','When I was a child, I used to play in the square every afternoon.','👦🌳'],
  ['Estaba en la playa cuando me llamaste.','I was at the beach when you called me.','🏖️📞'],
  ['Mientras Marco trabajaba, los niños dormían.','While Marco was working, the children were sleeping.','💼😴'],
  ['Ayer hacía sol, así que fuimos al mar.','Yesterday it was sunny, so we went to the sea.','☀️🌊'],
  ['Cuando entré en el mercado, había mucha gente.','When I went into the market, there were a lot of people.','🛍️👥']],
 falso_amigo:[
  ['Actualmente vivo en Girona, pero antes vivía en Londres.','Currently I live in Girona, but before I lived in London.','📍🏙️'],
  ['El proyecto fue un éxito porque el equipo trabajó bien.','The project was a success because the team worked well.','🎯👥'],
  ['Guardo los papeles en una carpeta azul.','I keep the papers in a blue folder.','📁📄'],
  ['Estoy constipado, así que hoy no salgo de casa.','I have a cold, so today I am not leaving home.','🤧🏠'],
  ['La biblioteca está cerca, pero la librería está lejos.','The library is near, but the bookshop is far.','📚🏪'],
  ['Mi hermana está embarazada y está muy contenta.','My sister is pregnant and very happy.','🤰😊'],
  ['Este libro es actual, no es de hace diez años.','This book is current, it is not from ten years ago.','📖🆕'],
  ['No quiero salir porque estoy constipada.','I do not want to go out because I have a cold.','🤧🚪']],
 acabar_de:[
  ['Acabo de llegar a casa y estoy cansado.','I have just arrived home and I am tired.','🏠😴'],
  ['Ana acaba de terminar el trabajo.','Ana has just finished work.','👩💼'],
  ['Acabamos de comprar pan en la panadería.','We have just bought bread at the bakery.','🍞🛍️'],
  ['¿Acabas de leer el correo del banco?','Have you just read the email from the bank?','📧🏦'],
  ['Marco acaba de salir de la oficina.','Marco has just left the office.','🧑‍💼🏢'],
  ['Acabo de hablar con mi vecina en la plaza.','I have just spoken with my neighbour in the square.','🗣️🌳']],
 pluscuamperfecto:[
  ['Cuando llegué a casa, Ana ya había cocinado.','When I arrived home, Ana had already cooked.','🏠🍳'],
  ['Ya había leído el libro antes del viaje.','I had already read the book before the trip.','📖✈️'],
  ['Cuando empezó la película, ya habíamos comprado las entradas.','When the film started, we had already bought the tickets.','🎬🎟️'],
  ['Marco no vino porque había trabajado todo el día.','Marco did not come because he had worked all day.','💼🌙'],
  ['Antes de mudarme, ya había visitado la ciudad dos veces.','Before moving, I had already visited the city twice.','🏙️🧳'],
  ['Cuando me llamaste, ya había salido de casa.','When you called me, I had already left home.','📞🚪']],
 indirecto:[
  ['Ana dijo que vendría mañana por la mañana.','Ana said that she would come tomorrow morning.','👩🌅'],
  ['Marco me preguntó si tenía tiempo el viernes.','Marco asked me if I had time on Friday.','🧑‍💼🗓️'],
  ['Mi vecina dijo que estaba contenta en el barrio.','My neighbour said that she was happy in the neighbourhood.','👩🏘️'],
  ['El profesor explicó que la clase empezaba a las nueve.','The teacher explained that the class started at nine.','👨‍🏫🕘'],
  ['Me dijeron que la farmacia cerraba pronto.','They told me that the pharmacy closed early.','💊⏰'],
  ['Ana preguntó dónde estaba la estación.','Ana asked where the station was.','👩🚉'],
  ['Dijiste que querías aprender español en España.','You said that you wanted to learn Spanish in Spain.','🗣️🇪🇸'],
  ['Nos contaron que el viaje había sido precioso.','They told us that the trip had been beautiful.','✈️✨']],
 relativa:[
  ['El libro que leí ayer es muy interesante.','The book that I read yesterday is very interesting.','📖✨'],
  ['La ciudad donde vivo tiene mar y montaña.','The city where I live has sea and mountains.','🏙️🌊'],
  ['La vecina que vive arriba es muy amable.','The neighbour who lives upstairs is very kind.','👩💛'],
  ['Busco un piso que tenga mucha luz.','I am looking for a flat that has a lot of light.','🏠☀️'],
  ['El restaurante donde comimos era pequeño y tranquilo.','The restaurant where we ate was small and calm.','🍽️😌'],
  ['La película que vimos anoche me gustó mucho.','The film that we watched last night pleased me a lot.','🎬❤️'],
  ['El barrio donde crecí está cerca del río.','The neighbourhood where I grew up is near the river.','🏘️🏞️'],
  ['Necesito una persona que sepa cocinar bien.','I need a person who knows how to cook well.','🧑‍🍳🍳']],
 se_impersonal:[
  ['En esta ciudad se habla español y catalán.','In this city Spanish and Catalan are spoken.','🏙️🗣️'],
  ['Se venden entradas en la taquilla del teatro.','Tickets are sold at the theatre box office.','🎟️🎭'],
  ['Aquí se come muy bien y no es caro.','Here you eat very well and it is not expensive.','🍽️💶'],
  ['Se alquila un piso cerca de la playa.','A flat is for rent near the beach.','🏠🏖️'],
  ['En España se cena más tarde que en Inglaterra.','In Spain people have dinner later than in England.','🇪🇸🌙'],
  ['Se necesita paciencia para aprender un idioma.','Patience is needed to learn a language.','🧘🗣️'],
  ['No se puede fumar dentro del restaurante.','You cannot smoke inside the restaurant.','🚫🍽️'],
  ['Se dice que Girona es preciosa en primavera.','It is said that Girona is beautiful in spring.','🌸🏙️']],
 hipotesis:[
  ['Si tuviera más tiempo, viajaría por toda España.','If I had more time, I would travel all over Spain.','⏰✈️'],
  ['Si viviera cerca del mar, nadaría cada mañana.','If I lived near the sea, I would swim every morning.','🌊🏊'],
  ['Si pudiera, trabajaría desde casa los viernes.','If I could, I would work from home on Fridays.','💻🏠'],
  ['Si supiera cocinar bien, invitaría a mis vecinos.','If I knew how to cook well, I would invite my neighbours.','🍳👥'],
  ['Si hiciera sol, iríamos a la montaña.','If it were sunny, we would go to the mountains.','☀️⛰️'],
  ['Si tuviera dinero, compraría una casa con jardín.','If I had money, I would buy a house with a garden.','💶🏡'],
  ['Si hablaras español, el viaje sería más fácil.','If you spoke Spanish, the trip would be easier.','🗣️✈️'],
  ['Me gustaría vivir en España si encontrara trabajo allí.','I would like to live in Spain if I found work there.','🇪🇸💼']],
 conector:[
  ['Quería salir, sin embargo estaba lloviendo mucho.','I wanted to go out; however, it was raining a lot.','🌧️🚪'],
  ['Ana estudia por la mañana; en cambio, Marco estudia por la noche.','Ana studies in the morning; on the other hand, Marco studies at night.','🌅🌙'],
  ['El piso es pequeño; además, no tiene ascensor.','The flat is small; moreover, it has no lift.','🏠🛗'],
  ['No había trenes, por eso volvimos en autobús.','There were no trains, that is why we returned by bus.','🚆🚌'],
  ['Me gusta la ciudad, sin embargo echo de menos el campo.','I like the city; however, I miss the countryside.','🏙️🌳'],
  ['Primero desayuné y después salí a caminar.','First I had breakfast and then I went out for a walk.','🍽️🚶'],
  ['Es un trabajo duro; en cambio, aprendo mucho cada día.','It is hard work; on the other hand, I learn a lot every day.','💼📚'],
  ['Además de español, quiero aprender un poco de catalán.','As well as Spanish, I want to learn a little Catalan.','🗣️🌸']],
 comparativo:[
  ['Ahora hablo español mejor que antes.','Now I speak Spanish better than before.','🗣️📈'],
  ['Este piso es más tranquilo que el otro.','This flat is calmer than the other one.','🏠😌'],
  ['El tren es más rápido que el autobús.','The train is faster than the bus.','🚆🚌'],
  ['Hoy hace más calor que ayer.','Today it is hotter than yesterday.','☀️🌡️'],
  ['Mi barrio es menos caro que el centro.','My neighbourhood is less expensive than the centre.','🏘️💶'],
  ['Ana corre más que Marco los domingos.','Ana runs more than Marco on Sundays.','🏃👥'],
  ['Este libro es tan interesante como la película.','This book is as interesting as the film.','📖🎬'],
  ['Antes vivía más lejos; ahora vivo cerca del trabajo.','Before I lived further away; now I live near work.','🏠💼']],
};

BANK.se_impersonal.push(
 ['Se busca una persona para trabajar en la tienda.','A person is wanted to work in the shop.','🔎🛍️'],
 ['Se prohíbe entrar con perros en el museo.','Dogs are not allowed in the museum.','🚫🐶'],
 ['Aquí se vive tranquilo, cerca del río.','Here life is calm, near the river.','🏠🏞️'],
 ['Se aprende mucho viajando con calma.','You learn a lot by travelling calmly.','✈️📚'],
 ['En verano se duerme con la ventana abierta.','In summer people sleep with the window open.','☀️🪟'],
 ['Se venden flores en la plaza los sábados.','Flowers are sold in the square on Saturdays.','🌸🌳'],
 ['No se sabe todavía el resultado del examen.','The exam result is not known yet.','📝❓'],
 ['Se come paella los domingos en muchas casas.','Paella is eaten on Sundays in many homes.','🥘🏠']);
BANK.relativa.push(
 ['La casa que compramos tiene un jardín pequeño.','The house that we bought has a small garden.','🏡🌻'],
 ['El tren que llega a las ocho viene de Barcelona.','The train that arrives at eight comes from Barcelona.','🚆🕗'],
 ['La amiga con quien viajo vive en Valencia.','The friend with whom I travel lives in Valencia.','👩✈️'],
 ['El café donde desayuno abre muy temprano.','The café where I have breakfast opens very early.','☕🌅'],
 ['Los niños que juegan en la plaza son mis vecinos.','The children who play in the square are my neighbours.','👦🌳'],
 ['La canción que escuchamos ayer era preciosa.','The song that we listened to yesterday was beautiful.','🎵✨'],
 ['El trabajo que busco está cerca de casa.','The job that I am looking for is near home.','💼🏠'],
 ['La playa donde nadamos está limpia y tranquila.','The beach where we swim is clean and calm.','🏖️😌']);
BANK.conector.push(
 ['Estaba cansado; sin embargo, terminé el trabajo.','I was tired; however, I finished the work.','😴💼'],
 ['El hotel era caro; en cambio, estaba junto al mar.','The hotel was expensive; on the other hand, it was by the sea.','🏨🌊'],
 ['Además del precio, me gusta el barrio.','As well as the price, I like the neighbourhood.','💶🏘️'],
 ['Perdí el tren, por eso llegué tarde.','I missed the train, that is why I arrived late.','🚆⏰'],
 ['Quiero quedarme; sin embargo, tengo que volver.','I want to stay; however, I have to go back.','🏠↩️'],
 ['Ana prefiere el té; en cambio, yo prefiero el café.','Ana prefers tea; on the other hand, I prefer coffee.','🍵☕'],
 ['Además de trabajar, estudio español por la noche.','As well as working, I study Spanish at night.','💼📚'],
 ['Hacía frío, por eso cerramos las ventanas.','It was cold, that is why we closed the windows.','🥶🪟']);
BANK.hipotesis.push(
 ['Si tuviera una bicicleta, iría al trabajo en bici.','If I had a bicycle, I would cycle to work.','🚲💼'],
 ['Si vivieras aquí, verías el mar cada día.','If you lived here, you would see the sea every day.','🏠🌊'],
 ['Si pudiera elegir, viviría en un pueblo tranquilo.','If I could choose, I would live in a calm village.','🏘️😌'],
 ['Si supiera la respuesta, te la diría ahora.','If I knew the answer, I would tell you now.','💡🗣️'],
 ['Si no lloviera, comeríamos en el jardín.','If it were not raining, we would eat in the garden.','🌧️🌻'],
 ['Si tuviéramos más vacaciones, viajaríamos a Italia.','If we had more holidays, we would travel to Italy.','🏖️✈️']);
BANK.indirecto.push(
 ['Marco dijo que estaba cansado después del viaje.','Marco said that he was tired after the trip.','🧑‍💼✈️'],
 ['Me preguntaron si quería café o té.','They asked me if I wanted coffee or tea.','☕🍵'],
 ['Ana contó que había vivido en México.','Ana told us that she had lived in Mexico.','👩🌎'],
 ['El médico dijo que tenía que descansar.','The doctor said that I had to rest.','👨‍⚕️😴'],
 ['Nos dijeron que el museo abría a las diez.','They told us that the museum opened at ten.','🏛️🕙'],
 ['Pregunté cuánto costaba el billete.','I asked how much the ticket cost.','🎟️💶']);
BANK.pluscuamperfecto.push(
 ['Cuando llegamos al cine, la película ya había empezado.','When we arrived at the cinema, the film had already started.','🎬⏰'],
 ['Ya había desayunado cuando me llamaste.','I had already had breakfast when you called me.','🍽️📞'],
 ['Antes de salir, ya había cerrado las ventanas.','Before going out, I had already closed the windows.','🚪🪟'],
 ['Marco ya había terminado cuando llegué a la oficina.','Marco had already finished when I arrived at the office.','💼🏢'],
 ['Nunca había visto el mar antes de ese viaje.','I had never seen the sea before that trip.','🌊✈️'],
 ['Cuando volví, mi vecina ya había regado las plantas.','When I returned, my neighbour had already watered the plants.','🌱🏠']);
BANK.contraste_pasados.push(
 ['Mientras desayunaba, llegó un correo importante.','While I was having breakfast, an important email arrived.','🍽️📧'],
 ['Cuando salí de casa, hacía mucho viento.','When I left home, it was very windy.','🏠💨'],
 ['Ana leía en el parque cuando empezó a llover.','Ana was reading in the park when it started to rain.','📖🌧️'],
 ['Antes no había ascensor en este edificio.','Before there was no lift in this building.','🏢🛗'],
 ['Mientras caminábamos por la playa, vimos un barco.','While we were walking along the beach, we saw a boat.','🏖️⛵'],
 ['Cuando era pequeña, mi abuela me contaba historias.','When I was little, my grandmother used to tell me stories.','👧👵']);
function bankSentence(r,tipo,worldId){const arr=BANK[tipo];const x=pick(r,arr);const tag={contraste_pasados:'contraste_pasados',falso_amigo:'falso_amigo',acabar_de:'acabar_de',pluscuamperfecto:'pluscuamperfecto',indirecto:'estilo_indirecto',relativa:'relativa',se_impersonal:'se_impersonal',hipotesis:'hipotesis',conector:'conectores',comparativo:'comparativo'}[tipo];return sentence(x[0],x[1],emojiSplit(x[2]),worldId,tipo,[tag],CONTRASTE2[tag]||'')}
function tailPlace(r,w,o){const places=realPlaces(w).filter(l=>placeOk(l,o));return places.length?pick(r,places):null}
function makeAdvanced(r,data,level,worldId,tipo){
 if(BANK[tipo])return bankSentence(r,tipo,worldId);
 const w=worldData(data,worldId);
 const{s,a,o,place,motive}=actionParts(r,data,worldId);
 const drop=dropOk(s)&&r()<0.55,subj=drop?'':subjMid2(s)+' ';
 const oE=objEn(o);
 if(tipo==='repaso_presente')return make(r,data,level,worldId,weighted(r,[['accion',3],['ser',1],['estar',1],['hay',1],['gustar',1]]));
 if(tipo==='perfecto'){
  const v=r();
  if(v<0.18){const q=pick(r,[['¿Has','Have you'],['¿Habéis','Have you all'],['¿Ha','Has she']]);
   const persona=q[0]==='¿Has'?'tu':q[0]==='¿Habéis'?'vosotros':'el';
   return sentence(`${q[0]} ${participle(a)} ${objEs(a,o)} alguna vez?`,`${q[1]} ever ${enPast(a.glosa_puente,true)} ${oE}?`,['❓',a.emoji,o.emoji],worldId,tipo,['perfecto'],CONTRASTE2.perfecto)}
  if(v<0.34){const neg=r()<0.5;
   return neg?sentence(`${drop?'Todavía no '+HABER[s.persona]:cap(subjMid2(s))+' todavía no '+HABER[s.persona]} ${participle(a)} ${objEs(a,o)}.`,`${s.en} ${enHave(s)} not ${enPast(a.glosa_puente,true)} ${oE} yet.`,['⏳',a.emoji,o.emoji],worldId,tipo,['perfecto','negacion'],CONTRASTE2.perfecto)
   :sentence(`${drop?'Ya '+HABER[s.persona]:cap(subjMid2(s))+' ya '+HABER[s.persona]} ${participle(a)} ${objEs(a,o)}.`,`${s.en} ${enHave(s)} already ${enPast(a.glosa_puente,true)} ${oE}.`,['✅',a.emoji,o.emoji],worldId,tipo,['perfecto'],CONTRASTE2.perfecto)}
  const m=pick(r,PERF_MARK),pl=tailPlace(r,w,o),withPlace=pl&&r()<0.6;
  return sentence(`${cap(m[0])} ${drop?HABER[s.persona]:subj+HABER[s.persona]} ${participle(a)} ${objEs(a,o)}${withPlace?' '+pl.es:''}.`,
   `${cap(m[1])} ${subjEn(s)} ${enHave(s)} ${enPast(a.glosa_puente,true)} ${oE}${withPlace?' '+pl.glosa_puente:''}.`,
   [m[2],a.emoji,o.emoji].concat(withPlace?[pl.emoji]:[]),worldId,tipo,['perfecto'],CONTRASTE2.perfecto)}
 if(tipo==='indefinido'){
  const m=pick(r,INDEF_MARK),pl=tailPlace(r,w,o),withPlace=pl&&r()<0.65;
  const verb=preterite(a,s.persona);
  return sentence(`${cap(m[0])} ${drop?verb:subj+verb} ${objEs(a,o)}${withPlace?' '+pl.es:''}.`,
   `${cap(m[1])} ${subjEn(s)} ${enPast(a.glosa_puente)} ${oE}${withPlace?' '+pl.glosa_puente:''}.`,
   [m[2],a.emoji,o.emoji].concat(withPlace?[pl.emoji]:[]),worldId,tipo,['indefinido'],CONTRASTE2.indefinido)}
 if(tipo==='imperfecto'){
  const v=r();
  if(v<0.3){const serImp={yo:'era',tu:'eras',el:'era',nosotros:'éramos',vosotros:'erais',ellos:'eran'}[s.persona];
   const{adj,form}=pickAdj(r,s,ADJ);
   return sentence(`Antes ${drop?serImp:subj+serImp} ${form}, pero ahora ${s.persona==='yo'?'soy':s.persona==='tu'?'eres':s.persona==='nosotros'?'somos':s.persona==='ellos'?'son':'es'} ${form}.`,
    `Before ${subjEn(s)} used to be ${adj[3]}, but now ${subjEn(s)} ${enBe(s)} ${adj[3]}.`,['⏳',s.emoji,adj[4]],worldId,tipo,['imperfecto'],CONTRASTE2.imperfecto)}
  const m=pick(r,[['antes','before','⏳'],['cada verano','every summer','☀️'],['normalmente','usually','📌'],['siempre','always','🔁'],['de pequeño','as a child','👦']]);
  const verb=imperfect(a,s.persona),pl=tailPlace(r,w,o),withPlace=pl&&r()<0.5;
  const mm=(m[0]==='de pequeño'&&s.genero==='f')?['de pequeña','as a child','👧']:m;
  return sentence(`${cap(mm[0])} ${drop?verb:subj+verb} ${objEs(a,o)}${withPlace?' '+pl.es:''}.`,
   `${cap(mm[1])} ${subjEn(s)} used to ${a.glosa_puente} ${oE}${withPlace?' '+pl.glosa_puente:''}.`,
   [mm[2],a.emoji,o.emoji].concat(withPlace?[pl.emoji]:[]),worldId,tipo,['imperfecto'],CONTRASTE2.imperfecto)}
 if(tipo==='clitico'){
  const v=r(),pron=o.genero==='f'?'la':'lo';
  if(v<0.45){const m=pick(r,PERF_MARK);
   return sentence(`${cap(o.es)} ya ${pron} ${HABER[s.persona]} ${participle(a)} ${m[0]}.`,
    `${cap(oE)} — ${subjEn(s)} ${enHave(s)} already ${enPast(a.glosa_puente,true)} it ${m[1]}.`,
    [o.emoji,'📌',a.emoji,m[2]],worldId,tipo,['cliticos','perfecto'],CONTRASTE2.cliticos)}
  if(v<0.8){const modal=pick(r,[['quiero','want to'],['voy a','am going to'],['tengo que','have to'],['puedo','can']]);
   const modalEs=s.id==='yo'?modal[0]:null;
   if(modalEs)return sentence(`${cap(modalEs)} ${infBase(a)}${pron} ${pick(r,[['mañana','tomorrow'],['hoy','today'],['esta tarde','this afternoon']])[0]}.`,
    `I ${modal[1]} ${a.glosa_puente} it.`,['🎯',a.emoji,o.emoji],worldId,tipo,['cliticos'],CONTRASTE2.cliticos);
   return sentence(`${cap(o.es)} ${pron} ${preterite(a,s.persona)} ayer.`,`${cap(oE)} — ${subjEn(s)} ${enPast(a.glosa_puente)} it yesterday.`,[o.emoji,'📌',a.emoji],worldId,tipo,['cliticos','indefinido'],CONTRASTE2.cliticos)}
  const bank=[['Se lo he dicho a Ana esta mañana.','I have told Ana about it this morning.','🗣️👩'],['Se la he enviado a Marco por correo.','I have sent it to Marco by email.','📧🧑‍💼'],['¿Me lo puedes repetir, por favor?','Can you repeat it for me, please?','🙏🔁'],['Dímelo despacio, por favor.','Tell me it slowly, please.','🗣️🐢'],['Se lo compré ayer en el mercado.','I bought it for her yesterday at the market.','🛍️📅'],['¿Se lo has explicado al equipo?','Have you explained it to the team?','👥💡']];
  const x=pick(r,bank);return sentence(x[0],x[1],emojiSplit(x[2]),worldId,tipo,['cliticos'],CONTRASTE2.cliticos)}
 if(tipo==='por_para'){
  const v=r();
  if(v<0.4){const purposes=[['Estudio español para viajar por España.','I study Spanish in order to travel around Spain.','📚✈️'],['Ahorro cada mes para comprar una bicicleta.','I save every month in order to buy a bicycle.','💶🚲'],['Trabajo para mi familia y para mi futuro.','I work for my family and for my future.','💼👨‍👩‍👧'],['Este regalo es para ti, con cariño.','This present is for you, with love.','🎁💛'],['Salimos temprano para llegar a tiempo.','We leave early in order to arrive on time.','⏰🚪'],['Practico cada día para hablar mejor.','I practise every day in order to speak better.','🗣️📈'],['Necesito el billete para mañana.','I need the ticket for tomorrow.','🎟️📅'],['Cocino para mis amigos los domingos.','I cook for my friends on Sundays.','🍳👯']];
   const x=pick(r,purposes);return sentence(x[0],x[1],emojiSplit(x[2]),worldId,tipo,['por_para'],CONTRASTE2.por_para)}
  if(v<0.75){const buy=w.objetos.filter(x=>BUYABLE.has(x.lema));const obj=buy.length?pick(r,buy):o;const price=pick(r,[['cinco euros','five euros'],['diez euros','ten euros'],['veinte euros','twenty euros'],['tres euros','three euros']]);
   return sentence(`Pagué ${price[0]} por ${obj.es} ayer.`,`I paid ${price[1]} for ${objEn(obj)} yesterday.`,['💶',obj.emoji,'📅'],worldId,tipo,['por_para','indefinido'],CONTRASTE2.por_para)}
  const causes=[['Gracias por tu ayuda con la mudanza.','Thank you for your help with the move.','🙏📦'],['Lo hice por ti, no por dinero.','I did it for you, not for money.','💛💶'],['No salí por la lluvia.','I did not go out because of the rain.','🌧️🏠'],['Por la mañana tomo café en la plaza.','In the morning I have coffee in the square.','☀️☕'],['Caminamos por el barrio hasta el río.','We walk through the neighbourhood to the river.','🚶🏞️'],['Te llamo por teléfono esta tarde.','I will call you by phone this afternoon.','📞🌤️']];
  const x=pick(r,causes);return sentence(x[0],x[1],emojiSplit(x[2]),worldId,tipo,['por_para'],CONTRASTE2.por_para)}
 if(tipo==='vosotros'){
  const v=r();
  if(v<0.35)return sentence(`¿Habéis ${participle(a)} ${objEs(a,o)} esta semana?`,`Have you all ${enPast(a.glosa_puente,true)} ${oE} this week?`,['👥','❓',a.emoji,o.emoji],worldId,tipo,['vosotros','perfecto'],CONTRASTE2.vosotros);
  if(v<0.6)return sentence(`Ayer ${preterite(a,'vosotros')} ${objEs(a,o)} con amigos.`,`Yesterday you all ${enPast(a.glosa_puente)} ${oE} with friends.`,['👥','📅',a.emoji,o.emoji],worldId,tipo,['vosotros','indefinido'],CONTRASTE2.vosotros);
  if(v<0.8)return sentence(`${cap(imperativeVosotros(a))} ${objEs(a,o)}, por favor.`,`${cap(a.glosa_puente)} ${oE}, please (you all).`,['👥',a.emoji,o.emoji],worldId,tipo,['vosotros','imperativo'],CONTRASTE2.vosotros);
  const fut=level>=67;
  return fut?sentence(`Mañana ${future(a,'vosotros')} ${objEs(a,o)} juntos.`,`Tomorrow you all will ${a.glosa_puente} ${oE} together.`,['👥','🌅',a.emoji,o.emoji],worldId,tipo,['vosotros','futuro'],CONTRASTE2.vosotros)
   :sentence(`Tenéis que ${infBase(a)} ${objEs(a,o)} hoy.`,`You all have to ${a.glosa_puente} ${oE} today.`,['👥','🎯',a.emoji,o.emoji],worldId,tipo,['vosotros'],CONTRASTE2.vosotros)}
 if(tipo==='gerundio'){
  const estar={yo:'estoy',tu:'estás',el:'está',nosotros:'estamos',vosotros:'estáis',ellos:'están'}[s.persona];
  if(r()<0.5)return sentence(`${drop?cap(estar):subj+estar} ${gerund(a)} ${objEs(a,o)} ahora.`,`${s.en} ${enBe(s)} ${enIng(a.glosa_puente)} ${oE} now.`,['⏱️',a.emoji,o.emoji],worldId,tipo,['gerundio'],CONTRASTE2.gerundio);
  const seguir={yo:'sigo',tu:'sigues',el:'sigue',nosotros:'seguimos',vosotros:'seguís',ellos:'siguen'}[s.persona];
  return sentence(`${drop?cap(seguir):subj+seguir} ${gerund(a)} ${objEs(a,o)} cada día.`,`${s.en} ${third(s)?'keeps':'keep'} ${enIng(a.glosa_puente)} ${oE} every day.`,['🔁',a.emoji,o.emoji],worldId,tipo,['gerundio'],CONTRASTE2.gerundio)}
 if(tipo==='imperativo'||tipo==='imperativo_negativo'){
  if(tipo==='imperativo_negativo'||level>=92&&r()<0.5){
   const pron=o.genero==='f'?'la':'lo';
   if(r()<0.5)return sentence(`No ${subjunctive(a,'tu')} ${objEs(a,o)} todavía.`,`Do not ${a.glosa_puente} ${oE} yet.`,['🚫',a.emoji,o.emoji],worldId,tipo,['imperativo','negacion'],CONTRASTE2.imperativo);
   return sentence(`No ${pron} ${subjunctive(a,'tu')} sin preguntar.`,`Do not ${a.glosa_puente} it without asking.`,['🚫','📌',a.emoji],worldId,tipo,['imperativo','cliticos'],CONTRASTE2.imperativo)}
  if(r()<0.35)return sentence(`${cap(imperativeVosotros(a))} ${objEs(a,o)}, por favor.`,`${cap(a.glosa_puente)} ${oE}, please (you all).`,['👥',a.emoji,o.emoji],worldId,tipo,['imperativo','vosotros'],CONTRASTE2.imperativo);
  const bank=[['Siéntate aquí, por favor.','Sit here, please.','🪑🙏'],['Levántate temprano mañana.','Get up early tomorrow.','🌅⏰'],['Dímelo despacio, por favor.','Tell me it slowly, please.','🗣️🐢'],['Repítelo una vez más, por favor.','Repeat it once more, please.','🔁🙏']];
  if(r()<0.25){const x=pick(r,bank);return sentence(x[0],x[1],emojiSplit(x[2]),worldId,tipo,['imperativo','cliticos'],CONTRASTE2.imperativo)}
  return sentence(`${cap(imperativeTu(a))} ${objEs(a,o)}, por favor.`,`${cap(a.glosa_puente)} ${oE}, please.`,['🙏',a.emoji,o.emoji],worldId,tipo,['imperativo'],CONTRASTE2.imperativo)}
 if(tipo==='futuro'){
  const m=pick(r,FUT_MARK),pl=tailPlace(r,w,o),withPlace=pl&&r()<0.55;
  if(r()<0.2)return sentence(`Creo que ${drop?future(a,s.persona):subj+future(a,s.persona)} ${objEs(a,o)} ${m[0]}.`,`I think ${subjEn(s)} will ${a.glosa_puente} ${oE} ${m[1]}.`,['💭',a.emoji,o.emoji,m[2]],worldId,tipo,['futuro'],CONTRASTE2.futuro);
  return sentence(`${cap(m[0])} ${drop?future(a,s.persona):subj+future(a,s.persona)} ${objEs(a,o)}${withPlace?' '+pl.es:''}.`,
   `${cap(m[1])} ${subjEn(s)} will ${a.glosa_puente} ${oE}${withPlace?' '+pl.glosa_puente:''}.`,
   [m[2],a.emoji,o.emoji].concat(withPlace?[pl.emoji]:[]),worldId,tipo,['futuro'],CONTRASTE2.futuro)}
 if(tipo==='condicional'){
  const v=r();
  if(v<0.35)return sentence(`Me gustaría ${infBase(a)} ${objEs(a,o)} este fin de semana.`,`I would like to ${a.glosa_puente} ${oE} this weekend.`,['💭',a.emoji,o.emoji,'🎉'],worldId,tipo,['condicional'],CONTRASTE2.condicional);
  if(v<0.6){const advice=pick(r,[['Deberías','You should'],['Podrías','You could']]);
   return sentence(`${advice[0]} ${infBase(a)} ${objEs(a,o)} con más calma.`,`${advice[1]} ${a.glosa_puente} ${oE} more calmly.`,['💡',a.emoji,o.emoji],worldId,tipo,['condicional'],CONTRASTE2.condicional)}
  if(v<0.8)return sentence(`¿Podrías ${infBase(a)} ${objEs(a,o)}, por favor?`,`Could you ${a.glosa_puente} ${oE}, please?`,['🙏',a.emoji,o.emoji],worldId,tipo,['condicional','pregunta'],CONTRASTE2.condicional);
  const tails=[['con más tiempo','with more time','⏰'],['si hiciera sol','if it were sunny','☀️'],['en verano','in summer','🌻'],['con mis amigos','with my friends','👯']];
  const t=pick(r,tails);
  return sentence(`${drop?cap(conditional(a,s.persona)):subj+conditional(a,s.persona)} ${objEs(a,o)} ${t[0]}.`,`${s.en} would ${a.glosa_puente} ${oE} ${t[1]}.`,['💭',a.emoji,o.emoji,t[2]],worldId,tipo,['condicional'],CONTRASTE2.condicional)}
 if(tipo==='subjuntivo'||tipo==='creo'){
  const others=SUBJECTS.filter(x=>['tu','ella','el','ana','marco','nosotros','ellos'].includes(x.id));
  const s2=pick(r,others),verbSubj=subjunctive(a,s2.persona);
  const triggers={
   75:[['Quiero que','I want'],['Espero que','I hope'],['Prefiero que','I prefer']],
   76:[['Es importante que','It is important that'],['Es mejor que','It is better that'],['Es necesario que','It is necessary that']],
   77:[['Me alegra que','I am glad that'],['Siento que','I am sorry that'],['Me gusta que','I like it that']],
   79:[['Te lo explico para que','I explain it so that'],['Lo escribo para que','I write it so that']],
   81:[['Quizá','Perhaps'],['Tal vez','Maybe']],
   82:[['No creo que','I do not think that'],['No pienso que','I do not think that']],
   83:[['Es necesario que','It is necessary that'],['En la reunión pedí que','In the meeting I asked that']],
   84:[['Te recomiendo que','I recommend that you'],['Recomiendo que','I recommend that']],
   91:[['Es justo que','It is fair that'],['Es lógico que','It is logical that']],
  };
  if(level===78||(level>=97&&r()<0.4)){
   const m=pick(r,FUT_MARK);
   return sentence(`Cuando ${s2.id==='tu'?'':subjMid(s2)+' '}${verbSubj} ${objEs(a,o)}, te llamaré.`,
    `When ${subjEn(s2)} ${enVerb(s2,a.glosa_puente)} ${oE}, I will call you.`,['⏳',a.emoji,o.emoji,'📞'],worldId,tipo,['subjuntivo','futuro'],CONTRASTE2.subjuntivo)}
  if(level===80&&r()<0.6){const x=pick(r,BANK.relativa.filter(y=>/que tenga|que sepa/.test(y[0])));return sentence(x[0],x[1],emojiSplit(x[2]),worldId,tipo,['subjuntivo','relativa'],CONTRASTE2.subjuntivo)}
  if(tipo==='creo'&&(level<75||r()<0.5)){
   return sentence(`Creo que ${drop?future(a,s.persona):subj+future(a,s.persona)} ${objEs(a,o)} mañana.`,`I think ${subjEn(s)} will ${a.glosa_puente} ${oE} tomorrow.`,['💭',a.emoji,o.emoji,'🌅'],worldId,tipo,['creo','futuro'],CONTRASTE2.creo)}
  const trig=pick(r,triggers[level]||triggers[75].concat(triggers[76],triggers[84]));
  const tail=pick(r,[['mañana','tomorrow','🌅'],['esta semana','this week','🗓️'],['con calma','calmly','😌'],['en casa','at home','🏠']]);
  return sentence(`${trig[0]} ${s2.id==='tu'?'':subjMid(s2)+' '}${verbSubj} ${objEs(a,o)} ${tail[0]}.`,
   `${trig[1]} ${['I want','I hope','I prefer'].includes(trig[1])?({tu:'you',ella:'her',el:'him',ana:'Ana',marco:'Marco',nosotros:'us',ellos:'them'}[s2.id]||subjEn(s2))+' to '+a.glosa_puente:subjEn(s2)+' '+enVerb(s2,a.glosa_puente)} ${oE} ${tail[1]}.`,
   ['💭',a.emoji,o.emoji,tail[2]],worldId,tipo,['subjuntivo'],CONTRASTE2.subjuntivo)}
 if(tipo==='negacion_adv'){
  if(level>=67){const verb=(level<70||r()<0.6)?future(a,s.persona):conditional(a,s.persona);const en=verb===future(a,s.persona)?'will not':'would not';
   return sentence(`${drop?cap('no '+verb):subj+'no '+verb} ${objEs(a,o)} mañana.`,`${s.en} ${en} ${a.glosa_puente} ${oE} tomorrow.`,['🚫',a.emoji,o.emoji],worldId,tipo,['negacion',en==='will not'?'futuro':'condicional'],CONTRASTE.negacion)}
  return sentence(`Ayer no ${drop?preterite(a,s.persona):subj+preterite(a,s.persona)} ${objEs(a,o)}.`,`Yesterday ${subjEn(s)} did not ${a.glosa_puente} ${oE}.`,['🚫',a.emoji,o.emoji],worldId,tipo,['negacion','indefinido'],CONTRASTE.negacion)}
 if(tipo==='porque_adv'){
  const main=level>=67?`${drop?cap(future(a,s.persona)):subj+future(a,s.persona)} ${objEs(a,o)} mañana`:`${drop?cap(preterite(a,s.persona)):subj+preterite(a,s.persona)} ${objEs(a,o)} ayer`;
  const enMain=level>=67?`${s.en} will ${a.glosa_puente} ${oE} tomorrow`:`${s.en} ${enPast(a.glosa_puente)} ${oE} yesterday`;
  return sentence(`${main} porque ${motive.es}.`,`${enMain} because ${motive.glosa_puente}.`,[a.emoji,o.emoji,'💡',motive.emoji],worldId,tipo,['porque',level>=67?'futuro':'indefinido'],CONTRASTE.porque)}
 if(tipo==='pero_adv'){
  if(level>=67)return sentence(`Quería ${infBase(a)} ${objEs(a,o)}, pero mañana no podré.`,`I wanted to ${a.glosa_puente} ${oE}, but tomorrow I will not be able to.`,['🎯',a.emoji,o.emoji,'↔️'],worldId,tipo,['pero','futuro'],CONTRASTE.pero);
  return sentence(`Quería ${infBase(a)} ${objEs(a,o)}, pero ayer no pude.`,`I wanted to ${a.glosa_puente} ${oE}, but yesterday I could not.`,['🎯',a.emoji,o.emoji,'↔️'],worldId,tipo,['pero','indefinido'],CONTRASTE.pero)}
 if(tipo==='pregunta_adv'){
  if(level>=67)return sentence(`¿${future(a,'tu').replace(/^./,c=>c.toUpperCase())} ${objEs(a,o)} mañana?`,`Will you ${a.glosa_puente} ${oE} tomorrow?`,['❓',a.emoji,o.emoji,'🌅'],worldId,tipo,['pregunta','futuro'],CONTRASTE.pregunta);
  return sentence(`¿Has ${participle(a)} ${objEs(a,o)} esta semana?`,`Have you ${enPast(a.glosa_puente,true)} ${oE} this week?`,['❓',a.emoji,o.emoji],worldId,tipo,['pregunta','perfecto'],CONTRASTE.pregunta)}
 return makeAdvanced(r,data,level,worldId,level>=67?'futuro':'perfecto');
}
function focusTypes(level){
 if(level<=42)return level===36?['perfecto','clitico']:level===41?['perfecto','por_para']:level===42?['perfecto','gerundio']:level===38?['perfecto','acabar_de']:['perfecto'];
 if(level<=45)return['indefinido'];
 if(level<=48)return['imperfecto'];
 if(level<=55)return['contraste_pasados','indefinido','imperfecto'];
 if(level<=57)return['clitico'];
 if(level===58)return['por_para'];
 if(level<=60)return['imperativo'];
 if(level===61)return['gerundio'];
 if(level===62)return['comparativo'];
 if(level===63)return['falso_amigo'];
 if(level===64)return['clitico','imperativo'];
 if(level===65)return['por_para'];
 if(level===66)return['perfecto','indefinido','imperfecto','clitico','por_para'];
 if(level<=69)return['futuro'];
 if(level<=72)return['condicional'];
 if(level<=74)return['futuro'];
 if(level<=84)return['subjuntivo'];
 if(level===85)return['pluscuamperfecto'];
 if(level===86)return['indirecto'];
 if(level===87)return['relativa'];
 if(level<=89)return['se_impersonal'];
 if(level===90)return['relativa','conector'];
 if(level===91)return['subjuntivo','conector'];
 if(level<=93)return['imperativo_negativo'];
 if(level===94)return['conector','subjuntivo'];
 if(level===95)return['conector'];
 if(level===96)return['creo','subjuntivo'];
 if(level===97)return['futuro','subjuntivo'];
 if(level===98)return['hipotesis','condicional'];
 if(level===99)return['subjuntivo','condicional'];
 return['futuro','condicional','subjuntivo','hipotesis','indirecto'];
}
function advancedType(level,slot,i,r){
 const focus=focusTypes(level);
 if(slot==='marco'){
  if(i<5)return focus[i%focus.length];
  if(level<=42)return['perfecto','clitico','vosotros'][i-5];
  if(level<=66)return['perfecto','indefinido','imperfecto'][i-5];
  if(level<=69)return['futuro','perfecto','vosotros'][i-5];
  if(level<=74)return['futuro','condicional','vosotros'][i-5];
  return['futuro','condicional','subjuntivo'][i-5];
 }
 if(slot==='hueco'){
  if(i===13)return'vosotros';
  if(level<=66){
   if(i===10&&level>=36)return'clitico';
   if(i===15&&level>=41)return'por_para';
   const pool=[['perfecto',3]];
   if(level>=43)pool.push(['indefinido',3]);
   if(level>=46)pool.push(['imperfecto',2],['contraste_pasados',1]);
   if(level>=36)pool.push(['clitico',2]);
   if(level>=41)pool.push(['por_para',1],['gerundio',1]);
   if(level>=59)pool.push(['imperativo',1]);
   return weighted(r,pool);
  }
  const pool=[['futuro',3]];
  if(level>=70)pool.push(['condicional',3]);
  if(level>=75)pool.push(['subjuntivo',3]);
  if(level>=85)pool.push(['hipotesis',1],['pluscuamperfecto',1]);
  if(level>=86)pool.push(['indirecto',1]);
  if(level>=87)pool.push(['relativa',1]);
  if(level>=88)pool.push(['se_impersonal',1]);
  if(level>=89)pool.push(['conector',1]);
  return weighted(r,pool);
 }
 if(slot==='contraste'){
  const ci=i-16;
  if(ci<4)return['negacion_adv','porque_adv','pero_adv','pregunta_adv'][ci];
  if(level>=73)return'creo';
  return level%2?'por_para':'clitico';
 }
 // repaso: review previous block, governed later by spaced due sentences
 if(level<=66)return'repaso_presente';
 return['perfecto','indefinido','imperfecto','clitico'][(i+level)%4];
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
 if(levelNumber>1){for(let l=Math.max(1,levelNumber-7);l<levelNumber;l++)generateLevel(data,l).forEach(x=>forbidden.add(x.texto))}
 const ceiling=levelNumber<=33?5:levelNumber<=66?6:7;const tema=data.temas.niveles.find(n=>n.nivel===levelNumber);if(!tema)throw new Error('level not found '+levelNumber);
 const r=rng(1000+levelNumber*7919),worlds=tema.mundos,out=[],used=new Set();
 const add=s=>{if(!s||used.has(s.texto)||s.emojis.length>ceiling)return false;used.add(s.texto);out.push(s);return true};
 const slots=[];
 for(let i=0;i<8;i++)slots.push('marco');for(let i=0;i<8;i++)slots.push('hueco');for(let i=0;i<5;i++)slots.push('contraste');for(let i=0;i<4;i++)slots.push('repaso');
 const guide=(tema.frases_guia||[]).filter(g=>!/encanta/i.test(g.texto));
 for(let i=0;i<25;i++){
  const slot=slots[i],world=worlds[i%worlds.length];let s=null,tries=0;
  while(!s&&tries++<120){
   let cand=null;
   if(((levelNumber>=3&&levelNumber<=33)||[36,42,48,54,60,66].includes(levelNumber))&&worlds.includes('direcciones_horas')&&i<3){
     cand=survivalSentence(data,['direccion','hora','extra'][i],levelNumber-3+tries);
   }else if(levelNumber>33){
     cand=makeAdvanced(r,data,levelNumber,world,advancedType(levelNumber,slot,i,r));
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
   if(levelNumber>=12&&levelNumber<=33&&cand.tipo!=='guia'&&!cand.tipo.startsWith('supervivencia')&&cand.texto.endsWith('.')&&cand.emojis.length<5&&r()<(levelNumber-11)/22*(slot==='marco'?0.25:0.55)){
     const tails=[['con calma','calmly','😌'],['sin prisa','without rushing','🐢'],['con amigos','with friends','👯'],['en casa','at home','🏠'],['cada día','every day','🔁']].filter(t=>!cand.texto.includes(t[0]));
     if(tails.length){const t=pick(r,tails);cand.texto=cand.texto.slice(0,-1)+' '+t[0]+'.';cand.glosa_puente=cand.glosa_puente.replace(/\.$/,'')+' '+t[1]+'.';cand.emojis=cand.emojis.concat([t[2]]);cand.solucion=cand.emojis.slice()}
   }
   if(levelNumber>33&&!cand.tipo.startsWith('supervivencia')&&cand.emojis.length<ceiling){
     const base=levelNumber<=66?0.25+(levelNumber-34)/32*0.45:0.45+(levelNumber-67)/33*0.4;
     const prob=slot==='marco'||slot==='hueco'?base:base*0.5;
     if(r()<prob){
       const tails=[['con calma','calmly','😌'],['sin prisa','without rushing','🐢'],['con mis amigos','with my friends','👯'],['cada semana','every week','🗓️'],['porque quiero aprender','because I want to learn','📚'],['cuando tengo tiempo','when I have time','⏰'],['en el barrio','in the neighbourhood','🏘️'],['con mi familia','with my family','👨‍👩‍👧']].filter(t=>!cand.texto.includes(t[0])&&!(cand.texto.endsWith('?')&&/^(porque|cuando)/.test(t[0])));
       if(tails.length){const t=pick(r,tails);
         if(cand.texto.endsWith('?')){cand.texto=cand.texto.slice(0,-1)+' '+t[0]+'?';cand.glosa_puente=cand.glosa_puente.replace(/\?$/,'')+' '+t[1]+'?'}
         else{cand.texto=cand.texto.replace(/\.$/,'')+' '+t[0]+'.';cand.glosa_puente=cand.glosa_puente.replace(/\.$/,'')+' '+t[1]+'.'}
         cand.emojis=cand.emojis.concat([t[2]]);cand.solucion=cand.emojis.slice()}
     }
   }
   cand.slot=slot;cand.nivel=levelNumber;
   if(!used.has(cand.texto)&&!forbidden.has(cand.texto)&&cand.emojis.length>=2&&cand.emojis.length<=ceiling&&(!cand.tipo.startsWith('supervivencia')&&cand.tipo!=='guia'?!cand.emojis.some((e,j)=>j&&e===cand.emojis[j-1]):true))s=cand;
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
