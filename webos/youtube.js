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
".phone #ytf{height:56.25vw}.phone #ytc{left:0;right:0;width:auto;top:calc(56.25vw + 150px);bottom:0;border-radius:0}.phone #yto{left:0;right:0;top:56.25vw;bottom:auto;height:150px;padding:8px 10px;border-radius:0;white-space:nowrap;overflow-x:auto;opacity:1;pointer-events:auto}.phone #yto b{font-size:17px}.phone #yto .btn{font-size:15px;padding:8px 14px}"+
"#ytp.chat #yto{right:30%}#ytl{min-height:0}.ytin{display:flex;gap:8px;margin-top:12px}.ytin input{flex:1;min-width:0;margin:0!important}"+
"#ytsh{position:absolute;left:0;top:0;width:100%;height:100%;display:none;touch-action:none}#ytp.short #ytsh,#ytp.mini #ytsh{display:block}#ytm,#ytdone{display:none;position:absolute;z-index:3}"+
"html:not(.phone) #ytp.short #ytf,html:not(.phone) #ytp.short #ytsh{left:calc(50% - 28.125vh);width:56.25vh}html:not(.phone) #ytp.short #yto{left:auto;right:24px;width:calc(50% - 28.125vh - 48px);bottom:24px}html:not(.phone) #ytp.short #yto b{white-space:normal}"+
".phone #ytp.short #ytf,.phone #ytp.short #ytsh{height:calc(100% - 140px)}.phone #ytp.short #yto{top:auto;bottom:0;height:140px}"+
"#ytp.mini{left:auto!important;top:auto!important;right:20px;bottom:20px;width:400px;height:225px;border-radius:14px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,.75);z-index:60}.phone #ytp.mini{width:300px;height:170px}"+
"#ytp.mini #ytf,#ytp.mini #ytsh{left:0!important;width:100%!important;height:100%!important}#ytp.mini #yto,#ytp.mini #ytc{display:none!important}#ytp.mini #ytm{display:flex;gap:6px;top:6px;right:6px;cursor:pointer}"+
"#ytp.menu #yto,#ytp.menu #ytc,#ytp.menu #ytsh{display:none!important}#ytp.menu #ytf{left:0!important;width:100%!important;height:100%!important}#ytp.menu #ytdone{display:block;left:24px;top:24px}";
document.head.appendChild(st);
/* ---- Anmeldung: gleicher Dialog wie bei Twitch ---- */
function form(a,o){return fetch(AUTH+"?a="+a,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(o)}).then(function(r){return r.text().then(function(t){try{return JSON.parse(t)}catch(e){return{error:"Anmelde-Dienst: HTTP "+r.status}}})})}
function close(){clearTimeout(pollT);N.closeDlg()}
var loginSeq=0;
function login(){clearTimeout(pollT);var seq=++loginSeq;N.dlg("Anmeldung wird gestartet …",[["Abbrechen",close]]);var box=$("#dt");
 function alive(){return seq==loginSeq&&$("#dlg").style.display=="block"}
 box.setAttribute("data-yt","1");
 form("device",{}).then(function(d){if(!alive())return;if(!d.device_code){box.innerHTML="Anmeldung nicht möglich.<br>"+N.esc(d.error_description||d.error||d.error_code);return}
  var url=d.verification_url||d.verification_uri;
  box.innerHTML='Öffne am Handy<br><b class="u">'+N.esc(url)+'</b><br>und gib den Code ein:<br><b class="cd">'+N.esc(d.user_code)+'</b><br><small>oder scanne den QR-Code</small>'+N.qr(url);
  var wait=(d.interval||5)*1000,end=Date.now()+d.expires_in*1000;
  (function poll(){pollT=setTimeout(function(){if(!alive())return;if(Date.now()>end){box.innerHTML="Code abgelaufen. Bitte neu anmelden.";return}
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
function uploads(ch,n,pre){var p=ch.map(function(c){return api("playlistItems",{part:"contentDetails",playlistId:(pre||"UU")+c.slice(2),maxResults:n}).then(function(r){return r.items.map(function(i){return i.contentDetails.videoId})},function(){return[]})});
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
/* Kanalansicht. Die Listen UULF/UUSH/UULV (neu) und UULP/UUPS/UUPV (beliebt) sind von YouTube nicht dokumentiert. */
var PRE={videos:{"new":"UULF",pop:"UULP",old:"UULF"},shorts:{"new":"UUSH",pop:"UUPS",old:"UUSH"},live:{"new":"UULV",pop:"UUPV",old:"UULV"}},OLDMAX=3000,chv=null;
function idList(pl,need){var k="pl"+pl,c=cache[k];if(!c||Date.now()-c.t>300000)c=cache[k]={t:Date.now(),v:{ids:[],token:"",done:false}};var st=c.v;
 return(function next(){if(st.done||st.ids.length>=need)return Promise.resolve(st);var q={part:"contentDetails",playlistId:pl,maxResults:50},used=st.token;if(used)q.pageToken=used;
  return api("playlistItems",q).then(function(r){if(st.token===used&&!st.done){r.items.forEach(function(i){st.ids.push(i.contentDetails.videoId)});st.token=r.nextPageToken||"";st.done=!st.token}return next()},
   function(e){if(/cannot be found|not ?found/i.test(e.message)){st.done=true;return st}throw e})})()}
function channelPage(s){var old=s.sort=="old";return idList(PRE[s.kind][s.sort]+s.c.id.slice(2),old?OLDMAX:s.limit).then(function(st){
 var all=old?st.ids.slice().reverse():st.ids,ids=all.slice(0,s.limit);s.more=all.length>s.limit||(!old&&!st.done);s.cut=old&&!st.done;
 return(ids.length?details(ids):Promise.resolve([])).then(function(l){var m={};l.forEach(function(v){m[v.id]=v;if(s.kind=="shorts")v._short=1});return ids.map(function(i){return m[i]}).filter(function(v){return v&&v.snippet.liveBroadcastContent!="upcoming"})})})}
function channel(c,o){chan=c;Y.sub="chan";chv={c:c,kind:(o&&o.kind)||"videos",sort:(o&&o.sort)||"new",limit:24,list:[]};drawChannel()}
function drawChannel(focus){var s=chv,g=++gen;view=null;$("#sub").textContent=s.c.name;N.msg(s.sort=="old"?"Suche die ältesten Videos …":"Einen Moment …");
 channelPage(s).then(function(l){if(g!=gen||!Y.on)return;s.list=l;grid.innerHTML="";
  function set(k,v){return function(){s[k]=v;s.limit=24;drawChannel(k+v)}}
  function row(a){var r=el("div","chips");a.forEach(function(x){var b=btn(x[0],x[1],r);if(x[2])b.className+=" on";if(x[3])b.setAttribute("data-k",x[3])});grid.appendChild(r)}
  row([["← Abos",channels],[bellOn(s.c.id)?"🔔 Glocke: An":"🔕 Glocke: Aus",function(){bell(s.c.id);drawChannel("bell")},0,"bell"]]);
  row([["Videos",set("kind","videos"),s.kind=="videos","kindvideos"],["Shorts",set("kind","shorts"),s.kind=="shorts","kindshorts"],["Live",set("kind","live"),s.kind=="live","kindlive"]]);
  row([["Neueste",set("sort","new"),s.sort=="new","sortnew"],["Beliebt",set("sort","pop"),s.sort=="pop","sortpop"],["Älteste",set("sort","old"),s.sort=="old","sortold"]]);
  if(!l.length){var m=el("div","glass","Hier gibt es nichts.");m.id="msg";grid.appendChild(m)}
  if(s.cut){var w=el("div","glass","Sehr großer Kanal: Älteste aus den letzten "+OLDMAX+" Uploads.");w.id="msg";grid.appendChild(w)}
  l.forEach(function(v,i){var it=item(v);if(s.kind=="shorts")it.short={list:l,i:i,more:moreShorts(s)};N.card(it,i+1)});
  if(s.more)row([["Mehr laden",function(){s.limit+=24;drawChannel("more")},0,"more"]]);
  var f=focus&&grid.querySelector('[data-k="'+focus+'"]');if(focus=="more")f=grid.querySelectorAll(".card")[s.limit-24];f=f||grid.querySelector(".card")||grid.querySelector(".f");if(f)f.focus()
 }).catch(function(e){if(g==gen&&Y.on)N.msg(N.esc(e.message))})}
function moreShorts(s){return function(){if(!s.more)return Promise.resolve([]);var n=s.list.length;s.limit+=24;return channelPage(s).then(function(l){var add=l.slice(n);add.forEach(function(v){s.list.push(v)});return add})}}
/* Neue Videos / Shorts aus den Abos */
function feed(kind){var pre=kind=="shorts"?"UUSH":"UULF";Y.sub="";show(function(){return cached("feed"+kind,15,function(){return followed().then(function(c){return uploads(c,5,pre)})})},
 function(l){var list=newest(l.filter(isVod)).slice(0,60);return list.map(function(v,i){if(kind=="shorts")v._short=1;var it=item(v);if(kind=="shorts")it.short={list:list,i:i};return it})},"Noch nichts Neues.",
 function(){return [["Videos",function(){feed("videos")},kind=="videos"],["Shorts",function(){feed("shorts")},kind=="shorts"]]})}
Y.load=function(){var t=N.tab();Y.sub="";view=null;gen++;mark();Y.lg();
 $("#sub").textContent={live:"Jetzt live auf YouTube",vid:"Neue Videos aus deinen Abos",cat:"Such dir eine Kategorie aus",fav:"Deine Favoriten",follow:"Kanäle, die du abonniert hast",hist:"Zuletzt gesehen",set:"Einstellungen"}[t];
 if(t=="set")return N.settings(0);
 if(t=="hist"){return render(get("hist",[]).map(item),"Hier erscheint, was du zuletzt geschaut hast.")}
 if(!get("tok"))return N.msg("Hier brauche ich kurz dein YouTube-Konto ❤<br>Das dauert nur 20 Sekunden per Handy.",1);
 if(t=="live")return show(function(){return cached("top",30,function(){return search("",true)})},function(l){return l.filter(isLive).map(item)},"Gerade ist niemand live.");
 if(t=="vid")return feed("videos");
 if(t=="cat")return cats();
 if(t=="fav"){var f=get("fav",[]);if(!f.length)return N.msg("Noch keine Favoriten – öffne ein Video und wähle „Favorit“.");return show(function(){return cached("fav",5,function(){return uploads(f,6)})},function(l){return newest(l).filter(isLive).concat(newest(l).filter(isVod)).map(item)},"Nichts gefunden.")}
 show(function(){return cached("fol",5,function(){return followed().then(function(c){return uploads(c,3)})})},function(l){return l.filter(isLive).map(item)},"Keiner deiner Kanäle ist live.",function(){return [["Live",function(){N.tab("follow");Y.load()},1],["Alle Abos & Glocken 🔔",channels]]})};
function mark(){[].forEach.call(document.querySelectorAll("#bar [data-tab]"),function(b){b.className=b.className.replace(" on","")+(b.getAttribute("data-tab")==N.tab()?" on":"")})}
function find(q){q=(q||"").trim();if(!q)return;if(!get("tok"))return login();Y.sub="search";$("#sub").textContent="Suche: "+q;show(function(){return cached("s"+q,10,function(){return search(q,false)})},function(l){return l.filter(function(v){return isLive(v)||isVod(v)}).map(item)},"Nichts gefunden.")}
Y.act=function(a){if(a._fn)return false;var id=a.id;if(id=="search"){find(a.value);return true}if(id=="li"){login();return true}
 if(id=="lgn"){if(!get("tok"))login();else N.dlg("<b>"+N.esc((get("me")||{n:"YouTube"}).n)+"</b><small style=\"display:block\">Mit YouTube angemeldet</small>",[["Schließen",N.closeDlg],["Abmelden",function(){N.closeDlg();logout();N.toast("Abgemeldet");Y.load()}]]);return true}
 var t=a.getAttribute("data-tab");if(t){$("#search").value="";if(t=="set"){N.tab(t);return false}N.tab(t);Y.load();return true}
 var it=a._it;if(!it||!it.yt)return false;
 if(it.yt=="video")open(it.v,it.short);else if(it.yt=="cat")category(it,false);else if(it.yt=="chan")channel(it.c);return true};
Y.back=function(){if(cur&&!mini){if(menu){menu=false;cls();wake();var b=ctr.querySelector(".f");if(b)b.focus()}else stop();return true}
 if(Y.sub=="chan"){channels();return true}if(Y.sub=="chans"){N.tab("follow");Y.load();return true}if(Y.sub=="cat"){N.tab("cat");Y.load();return true}
 if(Y.sub=="search"||N.tab()!="live"){$("#search").value="";N.tab("live");Y.load();return true}mode(false);return true};
Y.sets=function(){return [{big:1,name:"Start-Ansicht",line:get("start","tw")=="yt"?"YouTube":"Twitch",yts:function(){put("start",get("start","tw")=="yt"?"tw":"yt")}},
 {big:1,name:"YouTube: Live-Meldungen",line:get("alerts",1)?"An":"Aus",yts:function(){put("alerts",get("alerts",1)?0:1);liveSeen=null;watch()}},
 {big:1,name:"YouTube: Neue Videos (Glocke)",line:get("valerts",1)?"An":"Aus",yts:function(){put("valerts",get("valerts",1)?0:1);watch()}}]};
/* ---- Player wie bei Twitch ---- */
var play=el("div"),frame=el("iframe"),chat=el("div","glass"),log=el("div"),inp=el("input","btn f"),ov=el("div","glass"),title=el("b"),info=el("i"),ctr=el("div");
var shield=el("div"),minib=el("div"),done=el("div"),inrow=el("div"),mini=false,menu=false,sh=null,ccT=[],tracks=null,busyNext=false;
play.id="ytp";frame.id="ytf";chat.id="ytc";log.id="ytl";ov.id="yto";shield.id="ytsh";minib.id="ytm";done.id="ytdone";inrow.className="ytin";
frame.setAttribute("allow","autoplay; encrypted-media; fullscreen");frame.tabIndex=-1;
inp.placeholder="Nachricht schreiben …";inp.maxLength=200; /* TV-Tastatur erst nach OK: das regelt die App selbst */
inrow.appendChild(inp);btn("Senden",function(){send()},inrow);
btn("⤢",function(){expand()},minib);btn("✕",function(){stop()},minib);
btn("← Fertig",function(){menu=false;cls();wake();var f=ctr.querySelector(".f");if(f)f.focus()},done);
ov.appendChild(title);ov.appendChild(info);ov.appendChild(ctr);chat.appendChild(log);chat.appendChild(inrow);[frame,shield,chat,ov,minib,done].forEach(function(n){play.appendChild(n)});document.body.appendChild(play);
Y.playing=function(){return !!cur&&!paused};
function cmd(f,a){frame.contentWindow&&frame.contentWindow.postMessage({func:f,args:a||[]},"*")}
function cls(){play.className=(sh?"short ":"")+(mini?"mini ":"")+(menu?"menu ":"")+(chat.style.display=="flex"?"chat":"")}
function wake(){ov.className="glass";clearTimeout(hideT);if(sh)return;hideT=setTimeout(function(){if(cur&&document.activeElement!==inp)ov.className="glass hid"},5000)}
/* Untertitel und Tonspur: die Wahl bleibt für die nächsten Videos gespeichert */
var LANGS=["off","de","en","tr","es","fr"],NAMES={off:"Aus",de:"Deutsch",en:"English",tr:"Türkçe",es:"Español",fr:"Français"};
function applyPrefs(){var c=get("cc","off"),au=get("audio","");if(c=="off")cmd("unloadModule",["captions"]);else{cmd("loadModule",["captions"]);cmd("setOption",["captions","track",{languageCode:c}])}cmd("nytAudio",[au])}
function schedule(){ccT.forEach(clearTimeout);ccT=[1500,3500,7000].map(function(ms){return setTimeout(function(){if(cur)applyPrefs()},ms)})}
var audioBtn=null;
function audioLabel(){if(!audioBtn)return;var t=tracks&&tracks.list.filter(function(x){return x.id==tracks.cur})[0];audioBtn.textContent="🗣 Tonspur"+(t?": "+t.name:"")}
function audio(){if(tracks&&tracks.list.length>1){var i=0;tracks.list.forEach(function(x,n){if(x.id==tracks.cur)i=n});var t=tracks.list[(i+1)%tracks.list.length];tracks.cur=t.id;put("audio",t.id.split(/[-.]/)[0]);cmd("nytAudio",[t.id]);audioLabel();return}
 if(tracks)return N.toast("Dieses Video hat nur eine Tonspur");ytMenu()}
function ytMenu(){menu=true;cmd("nytMenu",[isLive(cur)?1:0]);cls();N.toast("Zahnrad anklicken (Zeiger/Maus) → Audiotrack");done.querySelector(".f").focus()}
window.addEventListener("message",function(e){var d=e.data&&e.data.nytTracks;if(!d||!cur||!Array.isArray(d.list))return;if(!/^https:\/\/www\.youtube\.com$/.test(e.origin))return;tracks=d;audioLabel()});
/* Mini-Player */
function shrink(){if(!cur||mini)return;mini=true;menu=false;clearTimeout(chatT);clearTimeout(hideT);cls();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 var f=ret&&document.body.contains(ret)?ret:grid.querySelector(".card")||grid.querySelector(".f");if(f)f.focus();N.toast("Läuft weiter im Mini-Player ▶")}
function expand(){if(!cur||!mini)return;ret=grid.querySelector(".card");mini=false;cls();if(chat.style.display=="flex"){log.innerHTML="";chatPoll()}wake();var f=ctr.querySelector(".f");if(f)f.focus()}
/* Shorts: hoch/runter, Wischen, Mausrad */
function step(d){if(!sh||busyNext||mini)return;var i=sh.i+d;if(i<0)return;if(i<sh.list.length)return open(sh.list[i],{list:sh.list,i:i,more:sh.more},true);
 if(d>0&&sh.more){var s=sh,v=cur;busyNext=true;s.more().then(function(add){busyNext=false;if(cur!==v)return;if(add.length)step(1);else N.toast("Keine weiteren Shorts")},function(e){busyNext=false;N.toast(e.message)})}else N.toast("Keine weiteren Shorts")}
var ty=null,swiped=false,wheelT=0;
shield.addEventListener("touchstart",function(e){ty=e.touches[0].clientY;swiped=false},{passive:true});
shield.addEventListener("touchend",function(e){if(ty==null)return;var d=ty-e.changedTouches[0].clientY;ty=null;if(Math.abs(d)>60){swiped=true;step(d>0?1:-1)}},{passive:true});
shield.addEventListener("click",function(e){e.stopPropagation();if(swiped){swiped=false;return}if(mini)return expand();paused=!paused;cmd(paused?"pauseVideo":"playVideo");var b=ctr.querySelector(".f");if(b)b.textContent=paused?"▶ Weiter":"⏸ Pause"});
play.addEventListener("wheel",function(e){if(!sh||mini||menu)return;e.preventDefault();if(Date.now()-wheelT<600||Math.abs(e.deltaY)<20)return;wheelT=Date.now();step(e.deltaY>0?1:-1)},{passive:false});
window.addEventListener("keydown",function(e){var k=e.keyCode,d=k==38||k==33||k==427?-1:k==40||k==34||k==428?1:0;
 if(!d||!cur||!sh||mini||menu||$("#dlg").style.display=="block")return;e.preventDefault();e.stopImmediatePropagation();step(d)},true);
function ytApp(id){try{var b=new PalmServiceBridge();b.onservicecallback=function(r){var o={};try{o=JSON.parse(r)}catch(e){}if(o.returnValue)stop();else N.toast("YouTube-App nicht gefunden")};
 N.toast("Öffne in der YouTube-App …");b.call("luna://com.webos.applicationManager/launch",JSON.stringify({id:"youtube.leanback.v4",params:{contentTarget:"https://www.youtube.com/tv?v="+id}}))}catch(e){N.toast("YouTube-App nicht gefunden")}}
function open(v,short,keep){var h=get("hist",[]).filter(function(x){return x.id!=v.id});h.unshift(v);put("hist",h.slice(0,16));
 if(!keep&&!(cur&&mini))ret=document.activeElement;cur=v;paused=muted=menu=mini=false;tracks=null;sh=short||(v._short?{list:[v],i:0}:null);clearTimeout(chatT);play.style.display="block";
 var au=get("audio","");frame.src=PLAYER+"?v="+v.id+(sh?"&s=1":"")+(au?"&hl="+au:"")+"#"+v.id;ctr.innerHTML="";log.innerHTML="";
 var s=v.snippet,ch=s.channelId,live=isLive(v),sub=null,ready=false;title.textContent=s.channelTitle;info.textContent=s.title;
 var p=btn("⏸ Pause",function(){paused=!paused;cmd(paused?"pauseVideo":"playVideo");p.textContent=paused?"▶ Weiter":"⏸ Pause"},ctr);
 if(window.PalmServiceBridge)btn("▶ YouTube-App",function(){ytApp(v.id)},ctr);
 if(sh){btn("▲ Voriges",function(){step(-1)},ctr);btn("▼ Nächstes",function(){step(1)},ctr)}
 else if(!live){btn("‹ 10 s",function(){cmd("seekBy",[-10])},ctr);btn("30 s ›",function(){cmd("seekBy",[30])},ctr)}
 btn("Ton an/aus",function(){muted=!muted;cmd(muted?"mute":"unMute")},ctr);
 var cc=btn("",function(){var l=LANGS[(LANGS.indexOf(get("cc","off"))+1)%LANGS.length];put("cc",l);ccl();applyPrefs()},ctr);function ccl(){cc.textContent="💬 Untertitel: "+NAMES[get("cc","off")]}ccl();
 audioBtn=btn("",audio,ctr);audioLabel();
 btn("⤵ Mini",shrink,ctr);
 btn("📺 Kanal",function(){var c={id:ch,name:s.channelTitle},k=sh?"shorts":"videos";stop();channel(c,{kind:k})},ctr);
 var f=btn("",function(){var l=get("fav",[]),i=l.indexOf(ch);i<0?l.push(ch):l.splice(i,1);put("fav",l);delete cache.fav;fl()},ctr);function fl(){f.textContent=get("fav",[]).indexOf(ch)<0?"☆ Favorit":"★ Favorit"}fl();
 var a=btn("Abonnieren",function(){if(!ready)return;(sub?api("subscriptions",{id:sub},null,"DELETE").then(function(){sub=null;if(bellOn(ch))bell(ch)}):api("subscriptions",{part:"snippet"},{snippet:{resourceId:{kind:"youtube#channel",channelId:ch}}}).then(function(r){sub=r.id})).then(function(){delete cache.subs;al()}).catch(function(e){N.toast(e.message)})},ctr);
 var b=btn("",function(){if(!sub&&!bellOn(ch))return N.toast("Erst abonnieren, dann die Glocke");bell(ch);bl()},ctr);
 function al(){a.textContent=sub?"✓ Abonniert":"Abonnieren";bl()}function bl(){b.textContent=bellOn(ch)?"🔔 Glocke: An":"🔕 Glocke: Aus"}bl();
 api("subscriptions",{part:"id",mine:true,forChannelId:ch}).then(function(r){sub=r.items[0]&&r.items[0].id;ready=true;al()}).catch(function(){});
 var hasChat=live&&(v.liveStreamingDetails||{}).activeLiveChatId;chat.style.display=hasChat?"flex":"none";
 if(hasChat){btn("Chat",function(){var o=chat.style.display=="none";chat.style.display=o?"flex":"none";cls();o?chatPoll():clearTimeout(chatT)},ctr);chatPoll()}
 btn("Schließen",stop,ctr);cls();schedule();wake();p.focus()}
function stop(){cur=null;sh=null;mini=menu=false;clearTimeout(chatT);clearTimeout(hideT);ccT.forEach(clearTimeout);frame.src="about:blank";play.style.display="none";cls();if(ret&&document.body.contains(ret))ret.focus()}
function line(n,t){var p=el("p");p.appendChild(el("b",0,n+":"));p.appendChild(document.createTextNode(t));log.appendChild(p);while(log.children.length>40)log.removeChild(log.firstChild)}
function chatPoll(){var v=cur,id=v&&v.liveStreamingDetails.activeLiveChatId,page="";clearTimeout(chatT);if(!id)return;
 (function next(){var q={liveChatId:id,part:"snippet,authorDetails",maxResults:200};if(page)q.pageToken=page;
  api("liveChat/messages",q).then(function(r){if(cur!==v||chat.style.display=="none")return;page=r.nextPageToken;r.items.forEach(function(m){if(m.snippet.displayMessage)line(m.authorDetails.displayName,m.snippet.displayMessage)});clearTimeout(chatT);chatT=setTimeout(next,Math.max(r.pollingIntervalMillis||0,10000))}).catch(function(e){if(cur===v)line("Info",e.message)})})()}
function send(){var t=inp.value.trim(),id=cur&&(cur.liveStreamingDetails||{}).activeLiveChatId;if(!t||!id)return N.toast("Erst eine Nachricht eingeben");inp.value="";api("liveChat/messages",{part:"snippet"},{snippet:{liveChatId:id,type:"textMessageEvent",textMessageDetails:{messageText:t}}}).then(function(){N.toast("Gesendet ✓")}).catch(function(e){line("Info",e.message)})}
window.addEventListener("keydown",function(e){if(!cur)return;var k=e.keyCode,a=document.activeElement,typing=a===inp&&!inp.readOnly;
 function eat(){e.preventDefault();e.stopImmediatePropagation()}
 if(mini){if(k==415||k==19){eat();paused=k==19;cmd(paused?"pauseVideo":"playVideo")}else if(k==413){eat();stop()}return}
 var back=k==461||k==27||(k==8&&!typing);
 /* beim Tippen schreibt das Feld selbst (Handytastatur, TV-Tastatur, Umlaute) */
 if(typing&&!back){e.stopImmediatePropagation();if(k==13){e.preventDefault();send()}return}
 if(a===inp&&inp.readOnly&&k==13)return; /* App öffnet die Tastatur */
 eat();
 if(menu){if(back)done.querySelector(".f").click();else if(k==13&&a&&a._fn)a._fn();return}
 if(back){if(typing){inp.blur();return}var mn=true;try{mn=JSON.parse(LS.getItem("nct_set")||"{}").mn!==0}catch(x){}return mn&&!sh?shrink():stop()}
 if(k==415||k==19){paused=k==19;cmd(paused?"pauseVideo":"playVideo");return}
 if(k==413)return stop();
 if(sh&&(k==38||k==40||k==33||k==34))return step(k==38||k==33?-1:1);
 if(k==412||k==417)return cmd("seekBy",[k==412?-10:30]);
 var hid=ov.className.indexOf("hid")>-1;wake();if(hid)return;
 if(k==13){if(a&&a._fn)a._fn()}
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
