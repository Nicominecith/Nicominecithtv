/* Emojis -> SVG: UI-Symbole eingebaut (offline), alle anderen als Twemoji-SVG */
(function(){
var F='fill="currentColor"',S='fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
function p(d,a){return '<path '+(a||S)+' d="'+d+'"/>'}
var star="M12 2l3 6.5 7 .8-5.2 4.8 1.4 6.9-6.2-3.5L5.8 21l1.4-6.9L2 9.3l7-.8z",x=p("M5 5l14 14M19 5L5 19");
var I={"✓":p("M4 13l5 5L20 6"),"✗":x,"✕":x,"＋":p("M12 4v16M4 12h16"),"★":p(star,F),"⭐":p(star,'fill="#ffc83d"'),"☆":p(star,'fill="none" stroke="currentColor" stroke-width="2"'),
"▶":p("M7 4l13 8-13 8z",F),"⏸":p("M6 4h4v16H6zM14 4h4v16h-4z",F),"⏩":p("M3 5l9 7-9 7zM12 5l9 7-9 7z",F),"▲":p("M12 5l9 14H3z",F),"▼":p("M12 19L3 5h18z",F),
"→":p("M4 12h16M14 6l6 6-6 6"),"←":p("M20 12H4M10 6l-6 6 6 6"),"↑":p("M12 20V4M6 10l6-6 6 6"),"↓":p("M12 4v16M6 14l6 6 6-6"),"⬆":p("M12 20V4M6 10l6-6 6 6"),"⬇":p("M12 4v16M6 14l6 6 6-6"),"⇅":p("M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"),"↪":p("M4 20v-6a5 5 0 0 1 5-5h11M15 4l5 5-5 5"),
"□":p("M5 5h14v14H5z"),"🔒":p("M5 11h14v10H5z",F)+p("M8 11V8a4 4 0 0 1 8 0v3"),"🔔":p("M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 22h4"),"🌙":p("M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z",F),
"⏱":p("M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v4l3 2M9 2h6"),"👁":p("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"),"🔎":p("M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l6 6"),
"🛡":p("M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"),"🎬":p("M3 10h18v11H3zM3 10l1-5 17-2 1 4z"),"📶":p("M4 20v-4M10 20v-9M16 20V8M21 20V4"),"🔴":'<circle cx="12" cy="12" r="9" fill="#e91916"/>'};
var U="(?:\\ud83c[\\udde6-\\uddff]\\ud83c[\\udde6-\\uddff]|(?:[\\ud83c-\\ud83e][\\udc00-\\udfff]|[\\u2190-\\u21ff\\u2300-\\u23ff\\u25a0-\\u27bf\\u2b00-\\u2bff\\uff0b])\\ufe0f?(?:\\ud83c[\\udffb-\\udfff])?)";
var R=new RegExp(U+"(?:\\u200d"+U+")*","g");
function code(s){if(s.indexOf("\u200d")<0)s=s.replace(/\ufe0f/g,"");var o=[],i=0,c;while(i<s.length){c=s.charCodeAt(i++);if(c>=0xd800&&c<0xdc00)c=(c-0xd800)*1024+s.charCodeAt(i++)-0xdc00+65536;o.push(c.toString(16))}return o.join("-")}
function icon(m){var k=m.replace(/\ufe0f/g,""),e;
 if(I[k]){e=document.createElement("span");e.className="ico";e.innerHTML='<svg viewBox="0 0 24 24">'+I[k]+'</svg>'}
 else{e=document.createElement("img");e.className="ico";e.alt=m;e.onerror=function(){if(e.parentNode)e.parentNode.removeChild(e)};e.src="https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/"+code(m)+".svg"}
 return e}
function txt(n){var t=n.nodeValue,par=n.parentNode,m,last=0;if(!par||/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(par.nodeName)||par.namespaceURI!="http://www.w3.org/1999/xhtml")return;
 R.lastIndex=0;if(!R.test(t))return;R.lastIndex=0;var f=document.createDocumentFragment();
 while((m=R.exec(t))){f.appendChild(document.createTextNode(t.slice(last,m.index)));f.appendChild(icon(m[0]));last=m.index+m[0].length}
 f.appendChild(document.createTextNode(t.slice(last)));par.replaceChild(f,n)}
function walk(e){if(e.nodeType==3)return txt(e);if(e.nodeType!=1||e.className=="ico")return;[].slice.call(e.childNodes).forEach(walk)}
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type=="characterData")walk(m.target);else [].slice.call(m.addedNodes).forEach(walk)})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
document.addEventListener("DOMContentLoaded",function(){walk(document.body)});
var st=document.createElement("style");st.textContent=".ico{display:inline-block;width:1.05em;height:1.05em;vertical-align:-.17em}.ico svg{width:100%;height:100%;display:block}";document.documentElement.appendChild(st);
})();
