// Template gloss withdrawal + accessibility helpers.
'use strict';
(function(H){
H.glossPolicy=function(level){return level<=33?'always':level<=66?'tap':'hidden'};
H.glossHtml=function(sentence,level){
 const p=H.glossPolicy(level),g=H.esc(sentence.glosa_puente||'');
 if(p==='always')return `<p class="gloss" lang="en">${g}</p>`;
 return `<p class="gloss-wrap"><button class="btn btn-sec gloss-btn" aria-expanded="false" onclick="Hablemos.toggleGloss(this)">${H.esc(H.t('glosa_mostrar'))}</button><span class="gloss" lang="en" hidden>${g}</span></p>`;
};
H.toggleGloss=function(btn){const s=btn.nextElementSibling,on=s.hidden;s.hidden=!on;btn.setAttribute('aria-expanded',on);btn.textContent=on?H.t('glosa_ocultar'):H.t('glosa_mostrar')};
H.announce=function(msg){const el=document.querySelector('#aria-live');if(el)el.textContent=msg};
H.focusMain=function(){const el=document.querySelector('main h2,main h3');if(el){el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}};
})(window.Hablemos);
