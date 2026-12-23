/* NicoTV YouTube-Modus: nutzt Leiste, Karten, Dialoge und Alerts der Twitch-Ansicht (Bruecke window.NCT) */
(function(){
var N=window.NCT;if(!N)return;
var PLAYER="https://nicominecith.github.io/Nicominecithtv/yt.html",AUTH="https://nicotv-auth.netlify.app/.netlify/functions/auth",API="https://www.googleapis.com/youtube/v3/";
var LS=localStorage,$=N.$,grid=N.grid,Y=window.NYT={on:false},cur=null,gen=0,chatT=0,pollT=0,hideT=0,paused=false,muted=false,view=null,ret=null,cache={},chan=null;
function get(k,d){try{var v=JSON.parse(LS.getItem("yt_"+k));return v==null?d:v}catch(e){return d}}
function put(k,v){try{LS.setItem("yt_"+k,JSON.stringify(v))}catch(e){}}
function del(k){try{LS.removeItem("yt_"+k)}catch(e){}}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function btn(x,fn,p){var b=el("span","btn f",x);b.tabIndex=0;b._fn=fn;if(p)p.appendChild(b);return b}
var st=el("style");st.textContent=
".ysw i{display:inline-block;vertical-align:middle;width:44px;height:24px;border-radius:12px;background:#9146ff;margin:0 8px;position:relative}.ysw i:after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .2s}.ysw.yt i{background:#e0202f}.ysw.yt i:after{left:23px}"+
"html:not(.phone) body.ytm #bar{left:24px;right:24px;padding:0 16px}html:not(.phone) body.ytm #bar .btn{padding:12px 14px;font-size:19px;margin-left:6px}html:not(.phone) body.ytm #bar #search{flex:0 1 210px;min-width:100px}html:not(.phone) body.ytm #bar h1{font-size:22px;min-width:90px}"+
"#ytp{position:fixed;left:0;top:0;width:100%;height:100%;background:#000;display:none;z-index:50}#ytf{position:absolute;left:0;top:0;width:100%;height:100%;border:0}#ytc{position:absolute;right:24px;top:24px;bottom:24px;width:27%;display:none;flex-direction:column;padding:14px 16px;background:rgba(18,13,20,.82);border-radius:24px;font-size:20px;border:2px solid transparent}#ytl{flex:1;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end}#ytl p{margin-top:7px;line-height:1.4;overflow-wrap:anywhere}#ytl b{color:#ff7a85;margin-right:6px}#ytc input{width:100%;margin:12px 0 0}"+
"#yto{position:absolute;left:60px;right:60px;bottom:40px;padding:22px 30px 18px;background:rgba(18,12,18,.94);transition:opacity .25s}#yto.hid{opacity:0;pointer-events:none}#yto b{font-size:30px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#yto i{display:block;font-style:normal;opacity:.7;font-size:18px;margin-top:4px}#yto .btn{margin:12px 12px 0 0}"+
".phone #ytf{height:56.25vw}.phone #ytc{left:0;right:0;width:auto;top:calc(56.25vw + 150px);bottom:0;border-radius:0}.phone #yto{left:0;right:0;top:56.25vw;bottom:auto;height:150px;padding:8px 10px;border-radius:0;white-space:nowrap;overflow-x:auto;opacity:1;pointer-events:auto}.phone #yto b{font-size:17px}.phone #yto .btn{font-size:15px;padding:8px 14px}";
document.head.appendChild(st);
/* ---- Anmeldung: gleicher Dialog wie bei Twitch ---- */
function form(a,o){return fetch(AUTH+"?a="+a,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(o)}).then(function(r){return r.text().then(function(t){try{return JSON.parse(t)}catch(e){return{error:"Anmelde-Dienst: HTTP "+r.status}}})})}
function close(){clearTimeout(pollT);N.closeDlg()}
function login(){clearTimeout(pollT);N.dlg("Anmeldung wird gestartet …",[["Abbrechen",close]]);var box=$("#dt");
 function alive(){return $("#dlg").style.display=="block"&&box.getAttribute("data-yt")}
 box.setAttribute("data-yt","1");
 form("device",{}).then(function(d){if(!alive())return;if(!d.device_code){box.innerHTML="Anmeldung nicht möglich.<br>"+N.esc(d.error_description||d.error||d.error_code);return}
  var url=d.verification_url||d.verification_uri;
  box.innerHTML='Öffne am Handy<br><b class="u">'+N.esc(url)+'</b><br>und gib den Code ein:<br><b class="cd">'+N.esc(d.user_code)+'</b><br><small>oder scanne den QR-Code</small>'+N.qr(url);
  var code=box.innerHTML,wait=(d.interval||5)*1000,end=Date.now()+d.expires_in*1000;
  (function poll(){pollT=setTimeout(function(){if(!alive()||box.innerHTML!==code)return;if(Date.now()>end){box.innerHTML="Code abgelaufen. Bitte neu anmelden.";return}
   form("token",{device_code:d.device_code}).then(function(t){if(t.access_token){save(t);cache={};N.closeDlg();N.toast("Angemeldet ✓");me(function(){if(Y.on)Y.load()});watch()}
    else if(t.error=="authorization_pending")poll();else if(t.error=="slow_down"){wait+=5000;poll()}else box.innerHTML="Anmeldung fehlgeschlagen: "+N.esc(t.error)},poll)},wait)})()
 }).catch(function(){if(alive())box.innerHTML="Hm, keine Verbindung zum Anmelde-Dienst. Prüfe kurz dein Internet."})}
function save(t){var o=get("tok",{});put("tok",{a:t.access_token,r:t.refresh_token||o.r,x:Date.now()+(t.expires_in-60)*1000})}
function token(){var t=get("tok");if(!t)return Promise.reject(Error("Bitte bei YouTube anmelden."));if(Date.now()<t.x)return Promise.resolve(t.a);
 return form("token",{refresh_token:t.r}).then(function(n){if(!n.access_token){if(n.error=="invalid_grant"){logout();throw Error("Sitzung abgelaufen, bitte neu anmelden.")}throw Error("Anmelde-Dienst nicht erreichbar.")}save(n);return n.access_token})}
function logout(){del("tok");del("me");cache={};clearTimeout(wT);liveSeen=null;if(Y.on)Y.lg()}
function api(path,params,body,method){return token().then(function(a){var o={method:method||(body?"POST":"GET"),headers:{Authorization:"Bearer "+a}};if(body){o.body=JSON.stringify(body);o.headers["Content-Type"]="application/json"}
 return fetch(API+path+"?"+new URLSearchParams(params),o).then(function(r){return r.status==204?{}:r.json()}).then(function(j){if(j.error)throw Error(/quota/i.test(j.error.message)?"Tageslimit der YouTube-API erreicht.":j.error.message);return j})})}
function me(then){api("channels",{part:"snippet",mine:true}).then(function(r){var s=r.items[0].snippet;put("me",{n:s.title,p:s.thumbnails.default.url});if(Y.on)Y.lg();if(then)then()},function(){if(then)then()})}
Y.lg=function(){var b=$("#lgn");if(!b)return;var m=get("me");b.textContent="";if(!get("tok")){b.textContent="Anmelden";return}if(m){var i=el("img","av");i.src=m.p;b.appendChild(i);b.appendChild(document.createTextNode(m.n))}else b.textContent="Konto"};
/* ---- Daten ---- */
function cached(k,min,fn){var c=cache[k];if(c&&Date.now()-c.t<min*60000)return Promise.resolve(c.v);return fn().then(function(v){cache[k]={t:Date.now(),v:v};return v})}
function details(ids){var p=[];for(var i=0;i<ids.length;i+=50)p.push(api("videos",{part:"snippet,liveStreamingDetails,contentDetails,statistics",id:ids.slice(i,i+50).join()}));
 return Promise.all(p).then(function(r){return [].concat.apply([],r.map(function(x){return x.items}))})}
function isLive(v){return v.snippet.liveBroadcastContent=="live"}
function isVod(v){return v.snippet.liveBroadcastContent=="none"}
function newest(a){return a.sort(function(x,y){return x.snippet.publishedAt<y.snippet.publishedAt?1:-1})}
function uploads(ch,n){var p=ch.map(function(c){return api("playlistItems",{part:"contentDetails",playlistId:"UU"+c.slice(2),maxResults:n}).then(function(r){return r.items.map(function(i){return i.contentDetails.videoId})},function(){return[]})});
 return Promise.all(p).then(function(a){var ids=[].concat.apply([],a);return ids.length?details(ids):[]})}
function subs(){return cached("subs",30,function(){var all=[];function page(t){var p={part:"snippet",mine:true,maxResults:50,order:"relevance"};if(t)p.pageToken=t;
 return api("subscriptions",p).then(function(r){r.items.forEach(function(i){var s=i.snippet;all.push({id:s.resourceId.channelId,sub:i.id,name:s.title,img:s.thumbnails.medium.url})});return r.nextPageToken&&all.length<200?page(r.nextPageToken):all})}return page()})}
function followed(){return subs().then(function(s){var ids=s.slice(0,50).map(function(c){return c.id});get("fav",[]).forEach(function(c){if(ids.indexOf(c)<0)ids.push(c)});return ids})}
function search(q,live){var o={part:"snippet",type:"video",maxResults:24,relevanceLanguage:"de",regionCode:"DE"};if(q)o.q=q;if(live){o.eventType="live";o.order="viewCount"}
 return api("search",o).then(function(r){var ids=r.items.map(function(i){return i.id.videoId});return ids.length?details(ids):[]})}
function popular(cat,n){var o={part:"snippet,liveStreamingDetails,contentDetails,statistics",chart:"mostPopular",regionCode:"DE",maxResults:n||48};if(cat)o.videoCategoryId=cat;return api("videos",o).then(function(r){return r.items})}
/* ---- Karten wie bei Twitch ---- */
function num(n){return Number(n||0).toLocaleString("de-DE")}
function dur(s){var m=/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s||"")||[],h=+m[1]||0,mi=+m[2]||0,se=("0"+(+m[3]||0)).slice(-2);return h?h+":"+("0"+mi).slice(-2)+":"+se:mi+":"+se}
function item(v){var s=v.snippet,l=isLive(v),t=s.thumbnails,d=v.liveStreamingDetails||{};
 return {yt:"video",v:v,name:s.channelTitle,line:s.title,img:(t.medium||t.default).url||"bg.jpg",live:l?1:0,badge:l?(d.concurrentViewers?num(d.concurrentViewers)+(window.NCT_LN=="de"?" Zuschauer":" viewers"):""):dur((v.contentDetails||{}).duration)+" · "+num((v.statistics||{}).viewCount)+(window.NCT_LN=="de"?" Aufrufe":" views")}}
function chips(list){var c=el("div","chips");list.forEach(function(x){var b=btn(x[0],x[1],c);if(x[2])b.className+=" on"});grid.appendChild(c)}
function render(items,empty,ch){grid.innerHTML="";if(ch)chips(ch);if(!items.length){var m=el("div","glass",empty);m.id="msg";grid.appendChild(m)}items.forEach(function(it,i){N.card(it,i+1)});
 var f=grid.querySelector(".card")||grid.querySelector(".f");if(f)f.focus()}
function show(p,map,empty,ch){var g=++gen;view=[p,map,empty,ch];N.msg("Einen Moment …");p().then(function(l){if(g==gen&&Y.on)render(map(l),empty,ch&&ch())}).catch(function(e){if(g==gen&&Y.on){N.msg(N.esc(e.message))}})}
function videoItems(l){return l.map(item)}
var EN={"Musik":"Music","Unterhaltung":"Entertainment","Sport":"Sports","Filme & Animation":"Film & Animation","Wissen & Technik":"Science & Tech","Autos":"Cars","Tiere":"Animals","Tipps & Styling":"How-to & Style","🔔 Glocke an":"🔔 Bell on","Glocke aus":"Bell off"};
function L(t){return window.NCT_LN=="de"?t:EN[t]||t}
var CATS=[["20","Gaming"],["10","Musik"],["24","Unterhaltung"],["17","Sport"],["23","Comedy"],["1","Filme & Animation"],["28","Wissen & Technik"],["25","News"],["2","Autos"],["15","Tiere"],["22","People & Blogs"],["26","Tipps & Styling"]];
function cats(){show(function(){return cached("cats",360,function(){return Promise.all(CATS.map(function(c){return popular(c[0],1).then(function(i){var t=i[0]&&i[0].snippet.thumbnails;return {yt:"cat",cat:1,id:c[0],name:L(c[1]),line:"",img:t&&(t.high||t.medium).url||"bg.jpg"}},function(){return {yt:"cat",cat:1,id:c[0],name:L(c[1]),line:"",img:"bg.jpg"}})}))})},function(l){return l},"Keine Kategorien gefunden.")}
function category(c,live){Y.sub="cat";$("#sub").textContent="Kategorie: "+c.name;
 show(function(){return cached("c"+c.id+live,15,function(){if(!live)return popular(c.id);return api("search",{part:"snippet",type:"video",eventType:"live",videoCategoryId:c.id,order:"viewCount",relevanceLanguage:"de",maxResults:24}).then(function(r){var ids=r.items.map(function(i){return i.id.videoId});return ids.length?details(ids):[]})})},videoItems,"Hier gibt es gerade nichts.",
  function(){return [["Videos",function(){category(c,false)},!live],["Live",function(){category(c,true)},live]]})}
function bellOn(c){return !!get("bell",{})[c]}
function bell(c){var b=get("bell",{});if(b[c])delete b[c];else b[c]=Date.now();put("bell",b);N.toast(b[c]?"🔔 Glocke an":"🔕 Glocke aus");watch();return !!b[c]}
function channels(){Y.sub="chans";$("#sub").textContent="Deine Abos · OK öffnet den Kanal und die Glocke";
 show(subs,function(l){var b=get("bell",{});return l.map(function(c){return {yt:"chan",c:c,name:c.name,img:c.img||"logo.png",line:L(b[c.id]?"🔔 Glocke an":"Glocke aus")}})},"Du hast noch keine Kanäle abonniert.")}
function channel(c){chan=c;Y.sub="chan";$("#sub").textContent=c.name;
 show(function(){return cached("ch"+c.id,5,function(){return uploads([c.id],24)})},function(l){return newest(l).filter(function(v){return isLive(v)||isVod(v)}).map(item)},"Keine Videos gefunden.",
  function(){return [["← Abos",channels],[bellOn(c.id)?"🔔 Glocke: An":"🔕 Glocke: Aus",function(){bell(c.id);channel(c)}]]})}
Y.load=function(){var t=N.tab();Y.sub="";view=null;gen++;mark();Y.lg();
 $("#sub").textContent={live:"Jetzt live auf YouTube",vid:"Neue Videos aus deinen Abos",cat:"Such dir eine Kategorie aus",fav:"Deine Favoriten",follow:"Kanäle, die du abonniert hast",hist:"Zuletzt gesehen",set:"Einstellungen"}[t];
 if(t=="set")return N.settings(0);
 if(t=="hist"){return render(get("hist",[]).map(item),"Hier erscheint, was du zuletzt geschaut hast.")}
 if(!get("tok"))return N.msg("Hier brauche ich kurz dein YouTube-Konto ❤<br>Das dauert nur 20 Sekunden per Handy.",1);
 if(t=="live")return show(function(){return cached("top",30,function(){return search("",true)})},function(l){return l.filter(isLive).map(item)},"Gerade ist niemand live.");
 if(t=="vid")return show(function(){return cached("vid",15,function(){return followed().then(function(c){return uploads(c,5)})})},function(l){return newest(l.filter(isVod)).slice(0,60).map(item)},"Noch keine neuen Videos.");
 if(t=="cat")return cats();
 if(t=="fav"){var f=get("fav",[]);if(!f.length)return N.msg("Noch keine Favoriten – öffne ein Video und wähle „Favorit“.");return show(function(){return cached("fav",5,function(){return uploads(f,6)})},function(l){return newest(l).filter(isLive).concat(newest(l).filter(isVod)).map(item)},"Nichts gefunden.")}
 show(function(){return cached("fol",5,function(){return followed().then(function(c){return uploads(c,3)})})},function(l){return l.filter(isLive).map(item)},"Keiner deiner Kanäle ist live.",function(){return [["Live",function(){N.tab("follow");Y.load()},1],["Alle Abos & Glocken 🔔",channels]]})};
function mark(){[].forEach.call(document.querySelectorAll("#bar [data-tab]"),function(b){b.className=b.className.replace(" on","")+(b.getAttribute("data-tab")==N.tab()?" on":"")})}
function find(q){q=(q||"").trim();if(!q)return;if(!get("tok"))return login();Y.sub="search";$("#sub").textContent="Suche: "+q;show(function(){return cached("s"+q,10,function(){return search(q,false)})},function(l){return l.filter(function(v){return isLive(v)||isVod(v)}).map(item)},"Nichts gefunden.")}
Y.act=function(a){if(a._fn)return false;var id=a.id;if(id=="search"){find(a.value);return true}if(id=="li"){login();return true}
 if(id=="lgn"){if(!get("tok"))login();else N.dlg("<b>"+N.esc((get("me")||{n:"YouTube"}).n)+"</b><small style=\"display:block\">Mit YouTube angemeldet</small>",[["Schließen",N.closeDlg],["Abmelden",function(){N.closeDlg();logout();N.toast("Abgemeldet");Y.load()}]]);return true}
 var t=a.getAttribute("data-tab");if(t){$("#search").value="";if(t=="set"){N.tab(t);return false}N.tab(t);Y.load();return true}
 var it=a._it;if(!it||!it.yt)return false;
 if(it.yt=="video")open(it.v);else if(it.yt=="cat")category(it,false);else if(it.yt=="chan")channel(it.c);return true};
Y.back=function(){if(Y.sub=="chan"){channels();return true}if(Y.sub=="chans"){N.tab("follow");Y.load();return true}if(Y.sub=="cat"){N.tab("cat");Y.load();return true}
 if(Y.sub=="search"||N.tab()!="live"){$("#search").value="";N.tab("live");Y.load();return true}mode(false);return true};
Y.sets=function(){return [{big:1,name:"Start-Ansicht",line:get("start","tw")=="yt"?"YouTube":"Twitch",yts:function(){put("start",get("start","tw")=="yt"?"tw":"yt")}},
 {big:1,name:"YouTube: Live-Meldungen",line:get("alerts",1)?"An":"Aus",yts:function(){put("alerts",get("alerts",1)?0:1);liveSeen=null;watch()}},
 {big:1,name:"YouTube: Neue Videos (Glocke)",line:get("valerts",1)?"An":"Aus",yts:function(){put("valerts",get("valerts",1)?0:1);watch()}}]};
/* ---- Player wie bei Twitch ---- */
var play=el("div"),frame=el("iframe"),chat=el("div","glass"),log=el("div"),inp=el("input","btn f"),ov=el("div","glass"),title=el("b"),info=el("i"),ctr=el("div");
play.id="ytp";frame.id="ytf";chat.id="ytc";log.id="ytl";ov.id="yto";frame.setAttribute("allow","autoplay; encrypted-media; fullscreen");frame.tabIndex=-1;
inp.placeholder="Nachricht schreiben …";inp.maxLength=200;inp.readOnly=true;
inp.onblur=function(){setTimeout(function(){if(document.activeElement!==inp)inp.readOnly=true},50)};
function type(){inp.readOnly=false;inp.blur();inp.focus()}inp.onclick=function(){if(inp.readOnly)type()};
ov.appendChild(title);ov.appendChild(info);ov.appendChild(ctr);chat.appendChild(log);chat.appendChild(inp);[frame,chat,ov].forEach(function(n){play.appendChild(n)});document.body.appendChild(play);
Y.playing=function(){return !!cur&&!paused};
function cmd(f,a){frame.contentWindow&&frame.contentWindow.postMessage({func:f,args:a},"*")}
function wake(){ov.className="glass";clearTimeout(hideT);hideT=setTimeout(function(){if(cur&&document.activeElement!==inp)ov.className="glass hid"},5000)}
function open(v){var h=get("hist",[]).filter(function(x){return x.id!=v.id});h.unshift(v);put("hist",h.slice(0,16));
 ret=document.activeElement;cur=v;paused=muted=false;play.style.display="block";frame.src=PLAYER+"#"+v.id;ctr.innerHTML="";log.innerHTML="";
 var s=v.snippet,ch=s.channelId,live=isLive(v),sub=null,ready=false;title.textContent=s.channelTitle;info.textContent=s.title;
 var p=btn("⏸ Pause",function(){paused=!paused;cmd(paused?"pauseVideo":"playVideo");p.textContent=paused?"▶ Weiter":"⏸ Pause"},ctr);
 if(!live){btn("‹ 10 s",function(){cmd("seekBy",[-10])},ctr);btn("30 s ›",function(){cmd("seekBy",[30])},ctr)}
 btn("Ton an/aus",function(){muted=!muted;cmd(muted?"mute":"unMute")},ctr);
 var f=btn("",function(){var l=get("fav",[]),i=l.indexOf(ch);i<0?l.push(ch):l.splice(i,1);put("fav",l);delete cache.fav;fl()},ctr);function fl(){f.textContent=get("fav",[]).indexOf(ch)<0?"☆ Favorit":"★ Favorit"}fl();
 var a=btn("Abonnieren",function(){if(!ready)return;(sub?api("subscriptions",{id:sub},null,"DELETE").then(function(){sub=null;if(bellOn(ch))bell(ch)}):api("subscriptions",{part:"snippet"},{snippet:{resourceId:{kind:"youtube#channel",channelId:ch}}}).then(function(r){sub=r.id})).then(function(){delete cache.subs;al()}).catch(function(e){N.toast(e.message)})},ctr);
 var b=btn("",function(){if(!sub&&!bellOn(ch))return N.toast("Erst abonnieren, dann die Glocke");bell(ch);bl()},ctr);
 function al(){a.textContent=sub?"✓ Abonniert":"Abonnieren";bl()}function bl(){b.textContent=bellOn(ch)?"🔔 Glocke: An":"🔕 Glocke: Aus"}bl();
 api("subscriptions",{part:"id",mine:true,forChannelId:ch}).then(function(r){sub=r.items[0]&&r.items[0].id;ready=true;al()}).catch(function(){});
 var hasChat=live&&(v.liveStreamingDetails||{}).activeLiveChatId;chat.style.display=hasChat?"flex":"none";
 if(hasChat){btn("Chat",function(){var o=chat.style.display=="none";chat.style.display=o?"flex":"none";o?chatPoll():clearTimeout(chatT)},ctr);chatPoll()}
 btn("Schließen",stop,ctr);wake();p.focus()}
function stop(){cur=null;clearTimeout(chatT);clearTimeout(hideT);frame.src="about:blank";play.style.display="none";if(ret&&document.body.contains(ret))ret.focus()}
function line(n,t){var p=el("p");p.appendChild(el("b",0,n+":"));p.appendChild(document.createTextNode(t));log.appendChild(p);while(log.children.length>40)log.removeChild(log.firstChild)}
function chatPoll(){var v=cur,id=v&&v.liveStreamingDetails.activeLiveChatId,page="";clearTimeout(chatT);if(!id)return;
 (function next(){var q={liveChatId:id,part:"snippet,authorDetails",maxResults:200};if(page)q.pageToken=page;
  api("liveChat/messages",q).then(function(r){if(cur!==v||chat.style.display=="none")return;page=r.nextPageToken;r.items.forEach(function(m){if(m.snippet.displayMessage)line(m.authorDetails.displayName,m.snippet.displayMessage)});clearTimeout(chatT);chatT=setTimeout(next,Math.max(r.pollingIntervalMillis||0,10000))}).catch(function(e){if(cur===v)line("Info",e.message)})})()}
function send(){var t=inp.value.trim(),id=cur&&(cur.liveStreamingDetails||{}).activeLiveChatId;if(!t||!id)return;inp.value="";api("liveChat/messages",{part:"snippet"},{snippet:{liveChatId:id,type:"textMessageEvent",textMessageDetails:{messageText:t}}}).catch(function(e){line("Info",e.message)})}
window.addEventListener("keydown",function(e){if(!cur)return;e.preventDefault();e.stopImmediatePropagation();var k=e.keyCode,a=document.activeElement,typing=a===inp&&!inp.readOnly;
 if(k==461||k==27||(k==8&&!typing)){if(typing){inp.blur();return}return stop()}
 if(k==415||k==19){paused=k==19?true:false;cmd(paused?"pauseVideo":"playVideo");return}
 if(k==412||k==417)return cmd("seekBy",[k==412?-10:30]);
 if(typing){if(k==13)send();else if(k==8)inp.value=inp.value.slice(0,-1);else if(e.key&&e.key.length==1)inp.value+=e.key;return}
 var hid=ov.className.indexOf("hid")>-1;wake();if(hid)return;
 if(k==13){if(a===inp)type();else if(a&&a._fn)a._fn()}
 else if(k>=37&&k<=40){var l=[].filter.call(play.querySelectorAll(".f"),function(n){return n.offsetParent!==null}),i=l.indexOf(a);i=(i+(k==37||k==38?-1:1)+l.length)%l.length;l[i<0?0:i].focus()}},true);
play.addEventListener("click",wake);
/* ---- Meldungen: gleicher Alert wie bei Twitch ---- */
var wT=0,liveSeen=null,busy=false;
function alertFor(v,verb,pics){return {login:"yt",name:v.snippet.channelTitle,title:v.snippet.title,game:"YouTube",v:verb,pic:pics[v.snippet.channelId]||""}}
function watch(){clearTimeout(wT);var la=get("alerts",1),va=get("valerts",1);if(!get("tok")||(!la&&!va))return;wT=setTimeout(watch,900000);if(busy)return;busy=true;
 var b=get("bell",{}),bc=Object.keys(b),found=[];
 var lives=la?followed().then(function(c){return uploads(c,3)}).then(function(l){var first=!liveSeen;liveSeen=liveSeen||{};l.filter(isLive).forEach(function(v){if(!liveSeen[v.id]){liveSeen[v.id]=1;if(!first)found.push([v,"ist jetzt live"])}})}):Promise.resolve();
 var vids=va&&bc.length?uploads(bc,5).then(function(l){var seen=get("seen",[]);l.filter(isVod).forEach(function(v){if(Date.parse(v.snippet.publishedAt)>b[v.snippet.channelId]&&seen.indexOf(v.id)<0){seen.push(v.id);found.push([v,"hat ein neues Video"])}});put("seen",seen.slice(-300))}):Promise.resolve();
 Promise.all([lives,vids]).then(function(){busy=false;if(!found.length)return;found=found.slice(0,6);var pics={};
  api("channels",{part:"snippet",id:found.map(function(x){return x[0].snippet.channelId}).join()}).then(function(r){r.items.forEach(function(c){pics[c.id]=c.snippet.thumbnails.default.url})}).catch(function(){}).then(function(){N.alert(found.map(function(x){return alertFor(x[0],x[1],pics)}))})}).catch(function(){busy=false})}
/* ---- Umschalter Twitch / YouTube ---- */
var sw=el("div","btn f ysw");sw.tabIndex=0;sw.id="ytsw";sw.appendChild(el("span",0,"Twitch"));sw.appendChild(el("i"));sw.appendChild(el("span",0,"YouTube"));sw._fn=function(){mode(!Y.on)};
$("#bar").insertBefore(sw,$("#search"));var ph=$("#search").placeholder;
function mode(y){Y.on=y;gen++;stop();document.body.classList.toggle("ytm",y);sw.className="btn f ysw"+(y?" yt":"");$("#vidb").style.display=y?"":"none";$("#search").placeholder=y?"YouTube durchsuchen…":ph;$("#search").value="";
 var pl=$("#player"),x=$("#pc");if(y&&pl.style.display=="block"&&x)x.click();N.tab("live");N.load();if(!y)N.lg();if(y&&get("tok")&&!get("me"))me();sw.focus()}
watch();
function booted(f){var b=$("#boot"),t0=Date.now();(function w(){var run=b&&getComputedStyle(b).display!="none",d=$("#dlg").style.display=="block";if((Date.now()-t0>1200&&!run||Date.now()-t0>25000)&&!d)setTimeout(f,400);else setTimeout(w,400)})()}
function pick(v){put("start",v);N.closeDlg();if(v=="yt")mode(true)}
if(!get("start",null))booted(function(){N.dlg("Womit möchtest du starten?",[["Twitch",function(){pick("tw")}],["YouTube",function(){pick("yt")}]])});else if(get("start")=="yt")booted(function(){mode(true)});
})();
