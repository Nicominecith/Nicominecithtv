/* Läuft NUR im YouTube-Player-Frame (Desktop: Electron-Preload, Android: Document-Start-Script).
   Werbeblocker nach den Techniken aus YoutubeAdblock (MIT, SysAdminDoc / Copyright (c) 2025 Matthew Parker, siehe YOUTUBEADBLOCK-LICENSE)
   und Tonspur-Wahl. */
(function(){
function frame(){
 if(location.hostname!=="www.youtube.com"||location.pathname.indexOf("/embed/")!==0||window.__nyt)return;window.__nyt=1;
 var KEYS=["adPlacements","adSlots","playerAds","adBreakHeartbeatParams"];
 function prune(o){if(o&&typeof o==="object"){KEYS.forEach(function(k){delete o[k]});if(o.playerResponse)prune(o.playerResponse)}return o}
 var parse=JSON.parse;JSON.parse=function(){return prune(parse.apply(this,arguments))};
 if(window.Response){var json=Response.prototype.json;Response.prototype.json=function(){return json.apply(this,arguments).then(prune)}}
 var init;Object.defineProperty(window,"ytInitialPlayerResponse",{configurable:true,get:function(){return init},set:function(v){init=prune(v)}});
 /* Rutscht doch eine Werbung durch: stumm, ans Ende springen, Überspringen klicken */
 var ad=null;
 setInterval(function(){var p=document.getElementById("movie_player"),v=p&&p.querySelector("video");if(!v)return;
  if(p.classList.contains("ad-showing")){if(!ad)ad={m:v.muted,r:v.playbackRate};v.muted=true;v.playbackRate=16;if(isFinite(v.duration)&&v.duration>0)v.currentTime=v.duration;
   var b=p.querySelector(".ytp-skip-ad-button,.ytp-ad-skip-button,.ytp-ad-skip-button-modern");if(b)b.click()}
  else if(ad){v.muted=ad.m;v.playbackRate=ad.r;ad=null}},250);
 /* Tonspur: nutzt interne (undokumentierte) Funktionen des Players */
 addEventListener("message",function(e){var d;try{d=typeof e.data==="string"?parse(e.data):e.data}catch(x){return}
  if(e.source!==parent||!d||d.func!=="nytAudio")return;var p=document.getElementById("movie_player");if(!p||!p.getAvailableAudioTracks)return;
  var want=String((d.args||[])[0]||""),all=p.getAvailableAudioTracks()||[];
  function info(t){var i=t.getLanguageInfo?t.getLanguageInfo():{};return{id:String(i.id||t.id||""),name:String(i.name||i.id||t.id||"")}}
  var hit=all.filter(function(t){var id=info(t).id;return want&&(id===want||id.split(/[-.]/)[0]===want)})[0];
  if(hit)p.setAudioTrack(hit);
  var cur=hit||(p.getAudioTrack&&p.getAudioTrack());
  window.top.postMessage({nytTracks:{list:all.map(info),cur:cur?info(cur).id:""}},"*")});
}
if(typeof require==="function")require("electron").webFrame.executeJavaScript("("+frame+")()");else frame();
})();
