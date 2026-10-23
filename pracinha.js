/* ===== Pracinha — Escorregador + Balanco (leve o boneco ate o brinquedo) ===== */
(function(){
var BG=`<svg class="room-bg" viewBox="0 0 520 380" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="520" height="380" fill="#bfe6ff"/><rect y="300" width="520" height="80" fill="#8ed98a"/><rect y="296" width="520" height="8" fill="#6fbf6e"/><g stroke="#6fbf6e" stroke-width="2" opacity=".5"><line x1="0" y1="334" x2="520" y2="334"/><line x1="0" y1="360" x2="520" y2="360"/></g><g stroke="#ffd23f" stroke-width="5" stroke-linecap="round"><line x1="88" y1="26" x2="88" y2="38"/><line x1="113" y1="35" x2="105" y2="43"/><line x1="124" y1="60" x2="112" y2="60"/><line x1="113" y1="85" x2="105" y2="77"/><line x1="88" y1="94" x2="88" y2="82"/><line x1="63" y1="85" x2="71" y2="77"/><line x1="52" y1="60" x2="64" y2="60"/><line x1="63" y1="35" x2="71" y2="43"/></g><circle cx="88" cy="60" r="20" fill="#ffe06b" stroke="#f4c020" stroke-width="3"/><g fill="#fff" opacity=".95"><ellipse cx="250" cy="56" rx="24" ry="14"/><ellipse cx="272" cy="50" rx="16" ry="11"/><ellipse cx="230" cy="52" rx="14" ry="10"/></g><g fill="#fff" opacity=".9"><ellipse cx="420" cy="92" rx="20" ry="12"/><ellipse cx="436" cy="86" rx="13" ry="9"/></g><rect x="468" y="214" width="18" height="90" rx="6" fill="#9c6b3f" stroke="#4a3b5c" stroke-width="4"/><circle cx="452" cy="196" r="26" fill="#6fc36b" stroke="#4a3b5c" stroke-width="4"/><circle cx="500" cy="196" r="24" fill="#6fc36b" stroke="#4a3b5c" stroke-width="4"/><circle cx="478" cy="174" r="32" fill="#7ad07a" stroke="#4a3b5c" stroke-width="4"/><g id="slideG"><rect x="170" y="200" width="48" height="11" rx="3" fill="#b98cff" stroke="#4a3b5c" stroke-width="3"/><rect x="186" y="208" width="6" height="96" fill="#7ec4ff" stroke="#4a3b5c" stroke-width="2"/><rect x="206" y="208" width="6" height="96" fill="#7ec4ff" stroke="#4a3b5c" stroke-width="2"/><rect x="186" y="222" width="26" height="5" rx="2" fill="#5aa7ff"/><rect x="186" y="241" width="26" height="5" rx="2" fill="#5aa7ff"/><rect x="186" y="260" width="26" height="5" rx="2" fill="#5aa7ff"/><rect x="186" y="279" width="26" height="5" rx="2" fill="#5aa7ff"/><rect x="186" y="298" width="26" height="5" rx="2" fill="#5aa7ff"/><path d="M176 208 C152 242 120 272 92 296 L110 305 C140 278 172 246 198 216 Z" fill="#ff9f43" stroke="#4a3b5c" stroke-width="4" stroke-linejoin="round"/><path d="M176 208 C152 242 120 272 92 296" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M92 296 q-6 6 -2 12" fill="none" stroke="#4a3b5c" stroke-width="4" stroke-linecap="round"/></g><g id="swingG"><path d="M292 302 L324 196 L356 302" fill="none" stroke="#7a5cc0" stroke-width="7" stroke-linecap="round"/><path d="M372 302 L404 196 L436 302" fill="none" stroke="#7a5cc0" stroke-width="7" stroke-linecap="round"/><rect x="320" y="192" width="88" height="8" rx="4" fill="#8a6db0" stroke="#4a3b5c" stroke-width="2"/><line x1="342" y1="200" x2="342" y2="256" stroke="#5a4a3a" stroke-width="2.5"/><line x1="358" y1="200" x2="358" y2="256" stroke="#5a4a3a" stroke-width="2.5"/><rect x="338" y="256" width="24" height="6" rx="2" fill="#ff6b8a" stroke="#4a3b5c" stroke-width="2"/><line x1="372" y1="200" x2="372" y2="256" stroke="#5a4a3a" stroke-width="2.5"/><line x1="388" y1="200" x2="388" y2="256" stroke="#5a4a3a" stroke-width="2.5"/><rect x="368" y="256" width="24" height="6" rx="2" fill="#7ad08f" stroke="#4a3b5c" stroke-width="2"/></g><g><line x1="60" y1="356" x2="60" y2="344" stroke="#4a8a4a" stroke-width="2.5"/><circle cx="60" cy="340" r="4" fill="#ffd23f"/><circle cx="56" cy="338" r="3" fill="#ff8fae"/><circle cx="64" cy="338" r="3" fill="#ff8fae"/><circle cx="56" cy="343" r="3" fill="#ff8fae"/><circle cx="64" cy="343" r="3" fill="#ff8fae"/></g><g><line x1="260" y1="360" x2="260" y2="348" stroke="#4a8a4a" stroke-width="2.5"/><circle cx="260" cy="344" r="4" fill="#fff"/><circle cx="256" cy="342" r="3" fill="#b98cff"/><circle cx="264" cy="342" r="3" fill="#b98cff"/><circle cx="256" cy="347" r="3" fill="#b98cff"/><circle cx="264" cy="347" r="3" fill="#b98cff"/></g></svg>`;
function runSlide(f){ if(!f||f.busy)return; var ox=sceneOx();
  f.busy=true;f.el.style.zIndex=20;f.el.style.bottom='auto';f.flip.style.transform='none';f.el.style.transformOrigin='50% 100%';
  f.el.style.transition='left .5s ease, top .5s ease, transform .35s ease';f.el.style.transform='scale(.62)';
  f.el.style.left=(ox+190-48)+'px';f.el.style.top='78px';bolha(f,'Yupi! 🛝');
  setTimeout(function(){ f.el.style.transition='left .7s cubic-bezier(.55,0,.85,.45), top .7s cubic-bezier(.55,0,.85,.45), transform .7s ease';
    f.el.style.transform='scale(.62) rotate(-16deg)';f.el.style.left=(ox+96-48)+'px';f.el.style.top='176px';
    setTimeout(function(){ f.el.style.transition='transform .25s ease';f.el.style.transform='scale(.62) rotate(0deg)';bolha(f,'Aê! ✨');
      setTimeout(function(){ endStunt(f,ox+96-48); },350);},720);},620);
}
function runSwing(f){ if(!f||f.busy)return; var ox=sceneOx();
  f.busy=true;f.el.style.zIndex=20;f.el.style.bottom='auto';f.flip.style.transform='none';f.el.style.transformOrigin='48px 47px';
  f.el.style.transition='left .45s ease, top .45s ease, transform .3s ease';f.el.style.transform='scale(.6) rotate(0deg)';
  f.el.style.left=(ox+350-48)+'px';f.el.style.top='147px';bolha(f,'Eba! 🎉');
  setTimeout(function(){ f.el.style.transition='transform .85s ease-in-out'; var ang=[15,-17,13,-13,9,-9,5,0],i=0;
    (function next(){ if(i>=ang.length){ setTimeout(function(){endStunt(f,ox+350-48);},250); return; }
      f.el.style.transform='scale(.6) rotate('+ang[i]+'deg)';i++;setTimeout(next,560);})();},470);
}
registerRoom('pracinha',{
  label:'🛝 Pracinha',
  hint:'Leve um amiguinho ate o escorregador 🛝 ou o balanco!',
  hintOnline:'Use ◀ ▶ e PULA pra levar seu boneco ate o brinquedo!',
  bg:BG,
  stations:[
    { id:'slide', x:150, el:'#slideG', range:80, hit:{x:84,y:194,w:138,h:118}, hint:{x:150,y:176}, run:function(f,p){ runSlide(f); } },
    { id:'swing', x:404, el:'#swingG', range:80, hit:{x:298,y:188,w:140,h:124}, hint:{x:364,y:168}, run:function(f,p){ runSwing(f); } }
  ]
});
})();
