/* NicoTV YouTube-Modus: Device-Code-Login, Live-Listen, offizieller Embed-Player, Live-Chat */
(function(){
var CID="",CSEC="",PLAYER="https://nicominecith.github.io/Nicominecithtv/yt.html";
var LS=localStorage,API="https://www.googleapis.com/youtube/v3/",on=false,cur=null,tab="subs",chatT=0,pollT=0,gen=0,cache={},paused=false,muted=false;
function get(k,d){try{return JSON.parse(LS.getItem("yt_"+k))||d}catch(e){return d}}
function put(k,v){try{LS.setItem("yt_"+k,JSON.stringify(v))}catch(e){}}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function btn(x,fn,p){var b=el("span","btn f",x);b.tabIndex=0;b.onclick=fn;if(p)p.appendChild(b);return b}
var st=el("style");st.textContent="#yt{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:linear-gradient(160deg,rgba(120,10,30,.6),rgba(18,13,20,.82)),url(bg.jpg) center/cover,#120d14;color:#efe9da;font:24px Sora,'Segoe UI',Arial,sans-serif;display:none;flex-direction:column}#yt .row{display:flex;flex-wrap:wrap;padding:14px 24px;align-items:center;margin:26px 40px 0}#yt .row>*{margin:6px 0 6px 10px}#yt input.btn{color:#efe9da;font:inherit;font-size:21px;outline:0;width:340px}#yt .card{width:calc(25% - 24px);margin:12px}#ytg .t{height:0;padding-bottom:56.25%;background-size:cover;background-position:center;border-radius:14px;position:relative}#ytg .t span{position:absolute;padding:3px 10px;border-radius:8px;font-size:16px;color:#fff}#ytg .t .live{left:10px;top:10px;background:#d4283a;font-weight:800}#ytg .t .vw{right:10px;bottom:10px;background:rgba(0,0,0,.7)}#ytg .card b{display:block;margin:12px 6px 0;font-size:22px}#ytg .card i{display:block;margin:2px 6px 4px;font-style:normal;font-size:17px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ytp{margin:16px 40px 20px}#ytc{margin-left:16px}.yf{display:inline-block;padding:10px 16px;border-radius:30px;background:#241c2e;cursor:pointer;border:3px solid transparent;font-size:20px;color:#fff}.yf:focus{border-color:#fff;outline:0}.yf.act{background:#e0202f}#ytmsg{padding:0 20px;color:#ffc9c9;white-space:pre-line}#ytg{flex:1;overflow:auto;display:flex;flex-wrap:wrap;align-content:flex-start;padding:20px}.ysw i{display:inline-block;vertical-align:middle;width:56px;height:28px;border-radius:14px;background:#9146ff;margin:0 10px;position:relative}.ysw i:after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .2s}.ysw.yt i{background:#e0202f}.ysw.yt i:after{left:31px}#ytn{position:fixed;top:20px;right:20px;z-index:10000;width:420px;max-width:90%;background:#1b1424;color:#fff;border:2px solid #e0202f;border-radius:16px;padding:14px;font:20px sans-serif;display:none}#ytn img{float:left;width:64px;height:64px;border-radius:50%;margin-right:12px}#ytp{flex:1;display:none;min-height:0}#ytv{flex:1;display:flex;flex-direction:column;min-width:0}#ytv iframe{flex:1;border:0;min-height:200px}#ytc{width:420px;display:flex;flex-direction:column;padding:10px}#ytl{flex:1;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end}#ytl p{margin:4px 0;overflow-wrap:anywhere}#ytl b{color:#ff7a85}html.phone #ytp{flex-direction:column!important}html.phone #ytc{width:auto;flex:1;min-height:0}";
document.head.appendChild(st);
var root=el("div");root.id="yt";
var head=el("div","row glass"),msg=el("div"),grid=el("div"),play=el("div"),vid=el("div"),frame=el("iframe"),ctr=el("div","row"),chat=el("div","glass"),log=el("div"),inp=el("input","btn f");
msg.id="ytmsg";grid.id="ytg";play.id="ytp";vid.id="ytv";chat.id="ytc";log.id="ytl";
frame.setAttribute("allow","autoplay; encrypted-media; fullscreen");frame.tabIndex=-1;
function knob(n,yt){n.className+=" ysw"+(yt?" yt":"");n.textContent="";n.appendChild(el("span",0,"Twitch"));n.appendChild(el("i"));n.appendChild(el("span",0,"YouTube"));return n}
knob(btn("",function(){mode(false)},head),true);
var tabs={};[["subs","Abos live"],["top","Entdecken"],["fav","Favoriten"],["cat","Kategorien"]].forEach(function(t){tabs[t[0]]=btn(t[1],function(){show(t[0])},head)});
var q=el("input","btn f");q.placeholder="YouTube-Livestreams suchen…";head.appendChild(q);
var nb=btn("",function(){put("alerts",!get("alerts",{v:1}).v?{v:1}:{v:0});nl();watch()},head);function nl(){nb.textContent="Live-Meldungen: "+(get("alerts",{v:1}).v?"Ein":"Aus")}nl();
var sb=btn("",function(){put("start",get("start","tw")=="yt"?"tw":"yt");sl()},head);function sl(){sb.textContent="Start: "+(get("start","tw")=="yt"?"YouTube":"Twitch")}sl();
var lb=btn("Anmelden",function(){get("tok")?logout():login()},head);
vid.appendChild(frame);vid.appendChild(ctr);chat.appendChild(log);chat.appendChild(inp);inp.placeholder="Nachricht schreiben …";inp.maxLength=200;
play.appendChild(vid);play.appendChild(chat);[head,msg,grid,play].forEach(function(n){root.appendChild(n)});document.body.appendChild(root);
function lock(i){i.readOnly=true;i.onclick=function(){i.readOnly=false;i.blur();i.focus()};i.onblur=function(){setTimeout(function(){if(document.activeElement!==i)i.readOnly=true},50)}}
lock(q);lock(inp);
function say(t){msg.textContent=t||""}
/* ---- Login (OAuth 2.0 Device Flow) ---- */
function keys(){var k=get("keys",{});return{id:CID||k.id,sec:CSEC||k.sec}}
var AUTH="https://nicotv-auth.netlify.app";
function form(url,o){return fetch(url,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(o)}).then(function(r){return r.text().then(function(t){try{return JSON.parse(t)}catch(e){return{error:"Anmelde-Dienst: HTTP "+r.status+" "+t.slice(0,80)}}})})}
function askKeys(){stop();grid.innerHTML="";var a=el("input","btn f"),b=el("input","btn f");a.placeholder="Client-ID";b.placeholder="Client-Secret";grid.appendChild(a);grid.appendChild(b);lock(a);lock(b);
 btn("Speichern",function(){put("keys",{id:a.value.trim(),sec:b.value.trim()});login()},grid);say("Einmalig: OAuth-Client vom Typ „TVs and Limited Input devices“ eintragen.");a.focus()}
function login(){var k={};clearTimeout(pollT);
 form(AUTH+"/.netlify/functions/auth?a=device",{}).then(function(d){
  if(!d.device_code){put("keys",{});return say("Fehler: "+(d.error_description||d.error||d.error_code))}
  grid.innerHTML="";say("Öffne "+d.verification_url+" am Handy und gib diesen Code ein:\n\n"+d.user_code);
  var wait=(d.interval||5)*1000,end=Date.now()+d.expires_in*1000;
  (function poll(){pollT=setTimeout(function(){if(Date.now()>end)return say("Code abgelaufen. Bitte neu anmelden.");
   form(AUTH+"/.netlify/functions/auth?a=token",{device_code:d.device_code}).then(function(t){
    if(t.access_token){save(t);cache={};say("");show("subs");watch()}else if(t.error=="authorization_pending")poll();else if(t.error=="slow_down"){wait+=5000;poll()}else say("Anmeldung fehlgeschlagen: "+t.error)},poll)},wait)})()
 }).catch(function(e){say("Keine Verbindung zum Anmelde-Dienst: "+e.message)})}
function save(t){var o=get("tok",{});put("tok",{a:t.access_token,r:t.refresh_token||o.r,x:Date.now()+(t.expires_in-60)*1000});lb.textContent="Abmelden"}
function token(){var t=get("tok");if(!t)return Promise.reject(Error("Bitte bei YouTube anmelden."));if(Date.now()<t.x)return Promise.resolve(t.a);var k=keys();
 return form(AUTH+"/.netlify/functions/auth?a=token",{refresh_token:t.r}).then(function(n){if(!n.access_token){logout();throw Error("Sitzung abgelaufen, bitte neu anmelden.")}save(n);return n.access_token})}
function logout(){try{LS.removeItem("yt_tok")}catch(e){}cache={};known=null;clearTimeout(pollT);lb.textContent="Anmelden";stop();grid.innerHTML="";say("Abgemeldet.")}
function api(path,params,body,method){return token().then(function(a){var o={method:method||(body?"POST":"GET"),headers:{Authorization:"Bearer "+a}};if(body){o.body=JSON.stringify(body);o.headers["Content-Type"]="application/json"}
 return fetch(API+path+"?"+new URLSearchParams(params),o).then(function(r){return r.status==204?{}:r.json()}).then(function(j){if(j.error)throw Error(/quota/i.test(j.error.message)?"Tageslimit der YouTube-API erreicht.":j.error.message);return j})})}
/* ---- Listen ---- */
function videos(ids){var p=[];for(var i=0;i<ids.length;i+=50)p.push(api("videos",{part:"snippet,liveStreamingDetails",id:ids.slice(i,i+50).join()}));
 return Promise.all(p).then(function(r){return [].concat.apply([],r.map(function(x){return x.items})).filter(function(v){return v.snippet.liveBroadcastContent=="live"})})}
function search(o){o.part="snippet";o.type="video";o.eventType="live";o.maxResults=24;return api("search",o).then(function(r){return videos(r.items.map(function(i){return i.id.videoId}))})}
function ofChannels(ch){return Promise.all(ch.map(function(c){return api("playlistItems",{part:"contentDetails",playlistId:"UU"+c.slice(2),maxResults:3}).then(function(r){return r.items.map(function(i){return i.contentDetails.videoId})},function(){return[]})})).then(function(a){return videos([].concat.apply([],a))})}
function load(t){if(t=="top")return search({order:"viewCount",relevanceLanguage:"de",regionCode:"DE"});
 if(t=="fav")return ofChannels(get("fav",[]));
 return api("subscriptions",{part:"snippet",mine:true,maxResults:50,order:"relevance"}).then(function(r){return ofChannels(r.items.map(function(i){return i.snippet.resourceId.channelId}))})}
var CATS=[["20","Gaming"],["10","Musik"],["24","Unterhaltung"],["17","Sport"],["25","News"],["28","Technik"]];
function show(t,query,cat){stop();tab=t;var g=++gen;for(var k in tabs)tabs[k].className="btn f"+(k==t?" on":"");grid.innerHTML="";if(!get("tok"))return say("Bitte bei YouTube anmelden.");say("Lädt …");
 if(t=="cat"&&!cat&&!query){say("");return CATS.forEach(function(x){btn(x[1],function(){show("cat",null,x[0])},grid)})}
 var c=cache[t],p=cat?search({videoCategoryId:cat,relevanceLanguage:"de"}):query?search({q:query}):c&&Date.now()-c.t<300000?Promise.resolve(c.v):load(t).then(function(v){cache[t]={t:Date.now(),v:v};return v});
 p.then(function(list){if(g!=gen)return;say(list.length?"":"Gerade ist hier niemand live.");list.forEach(function(v){var s=v.snippet,c=btn("",function(){open(v)},grid),n=(v.liveStreamingDetails||{}).concurrentViewers;c.className="card glass f";c.innerHTML='<div class="t" style="background-image:url('+s.thumbnails.medium.url+')"><span class="live">LIVE</span>'+(n?'<span class="vw">'+n+(window.NCT_LN=="de"?" Zuschauer":" viewers")+"</span>":"")+"</div>";c.appendChild(el("b",0,s.channelTitle));c.appendChild(el("i",0,s.title))})}).catch(function(e){if(g==gen)say(e.message)})}
/* ---- Player ---- */
function cmd(f,a){frame.contentWindow&&frame.contentWindow.postMessage({func:f,args:a},"*")}
function open(v){cur=v;paused=muted=false;grid.style.display=head.style.display="none";play.style.display="flex";say("");frame.src=PLAYER+"#"+v.id;ctr.innerHTML="";
 var ch=v.snippet.channelId,sub=null;
 var p=btn("⏸ Pause",function(){paused=!paused;cmd(paused?"pauseVideo":"playVideo");p.textContent=paused?"▶ Weiter":"⏸ Pause"},ctr);
 btn("Ton an/aus",function(){muted=!muted;cmd(muted?"mute":"unMute")},ctr);
 var f=btn("",function(){var l=get("fav",[]),i=l.indexOf(ch);i<0?l.push(ch):l.splice(i,1);put("fav",l);delete cache.fav;fl()},ctr);function fl(){f.textContent=get("fav",[]).indexOf(ch)<0?"☆ Favorit":"★ Favorit"}fl();
 var s=btn("Abonnieren",function(){(sub?api("subscriptions",{id:sub},null,"DELETE").then(function(){sub=null}):api("subscriptions",{part:"snippet"},{snippet:{resourceId:{kind:"youtube#channel",channelId:ch}}}).then(function(r){sub=r.id})).then(sl).catch(function(e){say(e.message)})},ctr);
 function sl(){s.textContent=sub?"✓ Abonniert":"Abonnieren";delete cache.subs}
 api("subscriptions",{part:"id",mine:true,forChannelId:ch}).then(function(r){sub=r.items[0]&&r.items[0].id;sl()}).catch(function(){});
 btn("Chat",function(){var h=chat.style.display=="none";chat.style.display=h?"flex":"none";h?poll():clearTimeout(chatT)},ctr);
 btn("Chat: Seite",function(){put("left",!get("left",false));side()},ctr);
 btn("Schließen",function(){show(tab)},ctr);side();log.innerHTML="";chat.style.display="flex";poll();p.focus()}
function side(){play.style.flexDirection=get("left",false)?"row-reverse":"row"}
function stop(){cur=null;gen++;clearTimeout(chatT);frame.src="about:blank";play.style.display="none";grid.style.display="flex";head.style.display="flex"}
/* ---- Chat ---- */
function line(n,t){var p=el("p");p.appendChild(el("b",0,n+": "));p.appendChild(document.createTextNode(t));log.appendChild(p);while(log.children.length>60)log.removeChild(log.firstChild)}
function poll(){var v=cur,id=v&&(v.liveStreamingDetails||{}).activeLiveChatId,page="";clearTimeout(chatT);if(!id)return line("Info","Dieser Stream hat keinen Chat.");
 (function next(){var params={liveChatId:id,part:"snippet,authorDetails",maxResults:200};if(page)params.pageToken=page;
  api("liveChat/messages",params).then(function(r){if(cur!==v||chat.style.display=="none")return;page=r.nextPageToken;r.items.forEach(function(m){if(m.snippet.displayMessage)line(m.authorDetails.displayName,m.snippet.displayMessage)});clearTimeout(chatT);chatT=setTimeout(next,Math.max(r.pollingIntervalMillis||0,10000))}).catch(function(e){if(cur===v)line("Info",e.message)})})()}
function send(){var t=inp.value.trim(),id=cur&&(cur.liveStreamingDetails||{}).activeLiveChatId;if(!t||!id)return;inp.value="";api("liveChat/messages",{part:"snippet"},{snippet:{liveChatId:id,type:"textMessageEvent",textMessageDetails:{messageText:t}}}).catch(function(e){line("Info",e.message)})}
/* ---- Umschalter und Fernbedienung ---- */
function mode(y){on=y;put("on",y);root.style.display=y?"flex":"none";clearTimeout(pollT);
 if(y){var pl=document.getElementById("player"),x=document.getElementById("pc");if(pl&&pl.style.display=="block"&&x)x.click();lb.textContent=get("tok")?"Abmelden":"Anmelden";show(tab);tabs[tab].focus()}else{stop();sw.focus()}}
function move(k){var a=document.activeElement,l=[].filter.call(root.querySelectorAll(".f"),function(n){return n.offsetParent});if(l.indexOf(a)<0)return l[0]&&l[0].focus();
 var r=a.getBoundingClientRect(),best,bd=1e9;l.forEach(function(n){var s=n.getBoundingClientRect(),dx=s.left+s.width/2-r.left-r.width/2,dy=s.top+s.height/2-r.top-r.height/2,main=k==37?-dx:k==39?dx:k==38?-dy:dy,off=k==37||k==39?Math.abs(dy):Math.abs(dx);if(n!==a&&main>5&&main+off*3<bd){bd=main+off*3;best=n}});if(best){best.focus();best.scrollIntoView({block:"nearest"})}}
window.addEventListener("keydown",function(e){if(!on)return;e.stopPropagation();var k=e.keyCode,a=document.activeElement,typing=a&&a.tagName=="INPUT"&&!a.readOnly;
 if(k==461||k==27||(k==8&&!typing)){e.preventDefault();cur?show(tab):mode(false)}
 else if(k==13){e.preventDefault();if(a&&a.readOnly)a.click();else if(a===q){q.blur();q.focus();if(q.value.trim())show("top",q.value.trim())}else if(a===inp)send();else if(a&&!typing)a.click()}
 else if(k>=37&&k<=40&&!(typing&&a.value&&(k==37||k==39))){e.preventDefault();move(k)}},true);
var cho=el("div","glass");cho.style.cssText="position:fixed;z-index:10001;left:50%;top:50%;margin:-150px 0 0 -330px;width:660px;padding:34px;text-align:center;display:none;background:#1b1424";
cho.appendChild(el("b",0,(window.NCT_LN=="de"?"Womit möchtest du starten?":"What do you want to open first?")));cho.firstChild.style.cssText="display:block;font-size:30px;margin-bottom:26px";
function pick(v){put("start",v);cho.style.display="none";sl();if(v=="yt")mode(true)}
var c1=btn("Twitch",function(){pick("tw")},cho),c2=btn("YouTube",function(){pick("yt")},cho);c1.style.margin=c2.style.margin="0 12px";
document.body.appendChild(cho);
window.addEventListener("keydown",function(e){if(cho.style.display!="block")return;e.preventDefault();e.stopImmediatePropagation();var k=e.keyCode;if(k==37||k==39||k==38||k==40)(document.activeElement===c1?c2:c1).focus();else if(k==13)(document.activeElement===c2?c2:c1).click()},true);
function chooser(){cho.style.display="block";setTimeout(function(){c1.focus()},400)}
var sw=knob(el("div","btn f"),false);sw.tabIndex=0;sw.id="ytsw";sw.onclick=sw._fn=function(){mode(true)};
var bar=document.getElementById("bar");if(bar)bar.insertBefore(sw,document.getElementById("search"));
var note=el("div"),known=null,wT=0,nT=0,queue=[];note.id="ytn";document.body.appendChild(note);
function toast(){if(nT||!queue.length)return;var v=queue.shift(),s=v.snippet;api("channels",{part:"snippet",id:s.channelId}).then(function(r){return r.items[0].snippet.thumbnails.default.url}).catch(function(){return s.thumbnails.default.url}).then(function(u){note.textContent="";var i=el("img");i.src=u;note.appendChild(i);note.appendChild(el("b",0,s.channelTitle+" ist jetzt live"));note.appendChild(el("div",0,s.title));note.style.display="block"});nT=setTimeout(function(){note.style.display="none";nT=0;toast()},8000)}
/* alle 15 Min. (API-Tageslimit); beim ersten Durchlauf keine Meldung */
function watch(){clearTimeout(wT);if(!get("alerts",{v:1}).v){known=null;return}wT=setTimeout(watch,900000);if(!get("tok"))return;
 load("subs").then(function(a){return load("fav").then(function(b){var first=!known;known=known||{};a.concat(b).forEach(function(v){if(!known[v.id]){known[v.id]=1;if(!first)queue.push(v)}});toast()})}).catch(function(){})}
watch();
function booted(f){var b=document.getElementById("boot"),t0=Date.now();(function w(){var run=b&&getComputedStyle(b).display!="none";if(Date.now()-t0>1200&&!run||Date.now()-t0>25000)setTimeout(f,400);else setTimeout(w,400)})()}
if(!get("start",null))booted(chooser);else if(get("start")=="yt")booted(function(){mode(true)});
})();
