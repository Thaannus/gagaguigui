/* ===== Quintal — Carro + escolher bichinho (leve o boneco ate o carro pra passear) ===== */
(function(){
var BG=`<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="520" height="380" fill="#bfe6ff"/><rect y="300" width="520" height="80" fill="#8ed98a"/><rect y="296" width="520" height="8" fill="#6fbf6e"/><g stroke="#6fbf6e" stroke-width="2" opacity=".5"><line x1="0" y1="334" x2="520" y2="334"/><line x1="0" y1="360" x2="520" y2="360"/></g><g stroke="#ffd23f" stroke-width="5" stroke-linecap="round"><line x1="92" y1="30" x2="92" y2="42"/><line x1="117" y1="39" x2="109" y2="47"/><line x1="128" y1="64" x2="116" y2="64"/><line x1="117" y1="89" x2="109" y2="81"/><line x1="92" y1="98" x2="92" y2="86"/><line x1="67" y1="89" x2="75" y2="81"/><line x1="56" y1="64" x2="68" y2="64"/><line x1="67" y1="39" x2="75" y2="47"/></g><circle cx="92" cy="64" r="22" fill="#ffe06b" stroke="#f4c020" stroke-width="3"/><g fill="#fff" opacity=".95"><ellipse cx="300" cy="58" rx="26" ry="15"/><ellipse cx="324" cy="52" rx="18" ry="12"/><ellipse cx="278" cy="54" rx="16" ry="11"/></g><g fill="#fff" opacity=".9"><ellipse cx="438" cy="104" rx="22" ry="13"/><ellipse cx="456" cy="98" rx="14" ry="9"/></g><rect x="0" y="276" width="520" height="6" fill="#fff" stroke="#4a3b5c" stroke-width="2"/><rect x="0" y="292" width="520" height="6" fill="#fff" stroke="#4a3b5c" stroke-width="2"/><path d="M2 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M40 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M78 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M116 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M154 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M192 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M230 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M268 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M306 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M344 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M382 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M420 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M458 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M496 300 v-26 l8 -10 l8 10 v26 Z" fill="#fff" stroke="#4a3b5c" stroke-width="2.5"/><rect x="78" y="206" width="20" height="98" rx="6" fill="#9c6b3f" stroke="#4a3b5c" stroke-width="4"/><circle cx="60" cy="186" r="30" fill="#6fc36b" stroke="#4a3b5c" stroke-width="4"/><circle cx="116" cy="184" r="30" fill="#6fc36b" stroke="#4a3b5c" stroke-width="4"/><circle cx="88" cy="160" r="42" fill="#7ad07a" stroke="#4a3b5c" stroke-width="4"/><circle cx="74" cy="150" r="6" fill="#ff6b8a"/><circle cx="104" cy="172" r="6" fill="#ff6b8a"/><circle cx="92" cy="146" r="6" fill="#ff6b8a"/><g><line x1="150" y1="356" x2="150" y2="344" stroke="#4a8a4a" stroke-width="2.5"/><circle cx="150" cy="340" r="4" fill="#ffd23f"/><circle cx="146" cy="338" r="3" fill="#ff8fae"/><circle cx="154" cy="338" r="3" fill="#ff8fae"/><circle cx="146" cy="343" r="3" fill="#ff8fae"/><circle cx="154" cy="343" r="3" fill="#ff8fae"/></g><g><line x1="466" y1="360" x2="466" y2="348" stroke="#4a8a4a" stroke-width="2.5"/><circle cx="466" cy="344" r="4" fill="#fff"/><circle cx="462" cy="342" r="3" fill="#b98cff"/><circle cx="470" cy="342" r="3" fill="#b98cff"/><circle cx="462" cy="347" r="3" fill="#b98cff"/><circle cx="470" cy="347" r="3" fill="#b98cff"/></g></svg>`;
var CAR_SVG=`<ellipse cx="330" cy="352" rx="110" ry="18" fill="#d8d2c4"/><circle cx="288" cy="352" r="15" fill="#3a3a44" stroke="#4a3b5c" stroke-width="4"/><circle cx="288" cy="352" r="6" fill="#cfd6dd"/><circle cx="374" cy="352" r="15" fill="#3a3a44" stroke="#4a3b5c" stroke-width="4"/><circle cx="374" cy="352" r="6" fill="#cfd6dd"/><rect x="250" y="320" width="162" height="34" rx="12" fill="#ff7a7a" stroke="#4a3b5c" stroke-width="4"/><path d="M286 322 Q294 300 320 300 L346 300 Q362 302 370 322 Z" fill="#ff7a7a" stroke="#4a3b5c" stroke-width="4" stroke-linejoin="round"/><path d="M296 320 Q302 306 318 306 L330 306 L330 320 Z" fill="#bfe3ff" stroke="#4a3b5c" stroke-width="2.5"/><path d="M338 320 L338 306 L344 306 Q356 307 362 320 Z" fill="#bfe3ff" stroke="#4a3b5c" stroke-width="2.5"/><circle cx="406" cy="334" r="4" fill="#ffe06b" stroke="#4a3b5c" stroke-width="2"/><rect x="252" y="332" width="6" height="4" rx="2" fill="#ffd23f" stroke="#4a3b5c" stroke-width="1.5"/>`;
function addCar(){ var old=scene.querySelector('.car-overlay'); if(old)old.remove();
  scene.insertAdjacentHTML('beforeend','<svg class="car-overlay" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g id="carGroup">'+CAR_SVG+'</g></svg>');
}
function runCar(f){
  var g=scene.querySelector('#carGroup'); if(!g||g._riding)return; var ox=sceneOx();
  var pax;
  if(mode==='online'){ pax=figs.filter(function(f){return !f.busy && !f.isPet && f.num!==99;}).slice(0,2); }
  else { var cx=ox+330; pax=figs.filter(function(f){return !f.busy && !f.isPet;}).sort(function(a,b){return Math.abs((a.x+48)-cx)-Math.abs((b.x+48)-cx);}).slice(0,2); }
  if(!pax.length)return; g._riding=true;
  var hint=scene.querySelector('#carHint'); if(hint)hint.style.display='none';
  var seats=pax.length>1?[314,348]:[330];
  pax.forEach(function(f,i){ f.busy=true;f.el.style.zIndex=4;f.el.style.bottom='auto';f.flip.style.transform='none';f.el.style.transformOrigin='50% 100%';
    f.el.style.transition='left .5s ease, top .5s ease, transform .4s ease'; f._bL=ox+seats[i]-48;
    f.el.style.left=f._bL+'px';f.el.style.top='200px';f.el.style.transform='scale(.5)'; bolha(f,i?'🎵':'Vrum vrum! 🚗'); });
  function dx(d,dur,cb){ g.style.transition='transform '+dur+'s ease-in-out';g.style.transform='translateX('+d+'px)';
    pax.forEach(function(f){ f.el.style.transition='left '+dur+'s ease-in-out';f.el.style.left=(f._bL+d)+'px'; }); setTimeout(cb,dur*1000+40); }
  setTimeout(function(){ dx(108,1.1,function(){ dx(-148,1.7,function(){ dx(0,1.2,function(){
    pax.forEach(function(f){ bolha(f,'Que volta! 🎉'); });
    setTimeout(function(){ pax.forEach(function(f,i){ endStunt(f,ox+(304+i*44)-48); });
      g.style.transition='';g.style.transform='';g._riding=false; if(hint)hint.style.display=''; },450);
  });});});},560);
}
registerRoom('quintal',{
  label:'🌳 Quintal',
  pet:true,
  hint:'Leve um amiguinho ate o carro 🚗 — e escolha o bichinho 🐾',
  hintOnline:'Use ◀ ▶ e PULA pra levar seu boneco ate o carro 🚗',
  bg:BG,
  enter:function(){ addCar(); },
  stations:[
    { id:'carro', x:330, el:'#carGroup', range:95, hint:{x:330,y:250}, run:function(f,p){ runCar(f); } }
  ]
});
})();
