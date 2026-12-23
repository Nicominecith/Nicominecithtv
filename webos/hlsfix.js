/* PC/Browser: Chromium spielt HLS (.m3u8) nicht von selbst. Dann wird hls.js nachgeladen. Auf dem TV passiert nichts. */
(function(){var v=document.getElementById("v");if(!v||v.canPlayType("application/vnd.apple.mpegurl"))return;
var s=document.createElement("script");s.src="hls.min.js";s.onload=function(){if(!window.Hls||!Hls.isSupported())return;
 var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,"src"),h=null,tries=0;
 function kill(){if(h){h.destroy();h=null}}
 Object.defineProperty(v,"src",{configurable:true,get:function(){return d.get.call(v)},set:function(u){kill();tries=0;
  if(/\.m3u8/.test(u||"")){h=new Hls({maxBufferLength:30,liveSyncDurationCount:3});
   h.on(Hls.Events.ERROR,function(e,x){if(!x.fatal)return;if(x.type==Hls.ErrorTypes.NETWORK_ERROR&&tries++<3)h.startLoad();else if(x.type==Hls.ErrorTypes.MEDIA_ERROR&&tries++<3)h.recoverMediaError();else v.dispatchEvent(new Event("error"))});
   h.loadSource(u);h.attachMedia(v)}else d.set.call(v,u)}});
 var o=v.removeAttribute;v.removeAttribute=function(n){if(n=="src")kill();return o.apply(v,arguments)}};
document.head.appendChild(s)})();
