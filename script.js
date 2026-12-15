(function(){
"use strict";
var DEF={primary:"#173a2c",accent:"#c98a2b",background:"#faf7f0",darkBackground:"#0c1a14"};
var SECS=["about","education","experience","fdps","certificates","nptel","certs","achievements","mentoring","publications","contact"];
var LABELS={fdps:"FDPs",certificates:"Certificates",mentoring:"Mentoring",certs:"Certifications",nptel:"NPTEL",contact:"Contact"};
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var IN_PREVIEW=window.parent!==window&&/[?&]preview=1/.test(location.search);
function $(id){return document.getElementById(id)}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function link(label,url,cls){var a=el("a",cls||null,label);a.href=url;a.target="_blank";a.rel="noopener";return a}
function table(heads,rows){var w=el("div","tw"),t=el("table"),th=el("thead"),h=el("tr");heads.forEach(function(x){h.appendChild(el("th",null,x))});th.appendChild(h);t.appendChild(th);
 var tb=el("tbody");rows.forEach(function(r){var tr=el("tr");r.forEach(function(v){tr.appendChild(el("td",null,v==null?"":String(v)))});tb.appendChild(tr)});t.appendChild(tb);w.appendChild(t);return w}
function hide(id){var s=$(id);if(s)s.style.display="none"}
function clear(ids){ids.forEach(function(i){var n=$(i);if(n)n.textContent=""})}
// ---- colour helpers (theme settings -> CSS variables) ----
function rgb(h){h=String(h||"").replace("#","");if(h.length===3)h=h.replace(/./g,"$&$&");if(!/^[0-9a-fA-F]{6}$/.test(h))return null;var n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]}
function toHex(a){return"#"+a.map(function(v){return("0"+Math.round(v).toString(16)).slice(-2)}).join("")}
function mix(a,b,t){var x=rgb(a),y=rgb(b);if(!x||!y)return a;return toHex([0,1,2].map(function(i){return x[i]*(1-t)+y[i]*t}))}
function rgba(c,a){var x=rgb(c);return"rgba("+x.join(",")+","+a+")"}
function pick(v,d){return rgb(v)?(String(v).charAt(0)==="#"?String(v):"#"+v).toLowerCase():d}
function applyTheme(S){
 var T=S.theme||{},p=pick(T.primary,DEF.primary),a=pick(T.accent,DEF.accent),b=pick(T.background,DEF.background),d=pick(T.darkBackground,DEF.darkBackground);
 var light="",dark="";
 if(p!==DEF.primary)light+="--green-800:"+p+";--green-700:"+mix(p,"#ffffff",.15)+";--green-900:"+mix(p,"#000000",.35)+";--green-100:"+mix(p,"#ffffff",.9)+";--head:"+p+";--link:"+p+";";
 if(a!==DEF.accent){light+="--amber:"+a+";--amber-600:"+mix(a,"#000000",.3)+";--amber-100:"+mix(a,"#ffffff",.88)+";";
  dark+="--amber:"+a+";--amber-600:"+mix(a,"#ffffff",.2)+";--link:"+mix(a,"#ffffff",.2)+";--amber-100:"+mix("#132a20",a,.15)+";"}
 if(b!==DEF.background)light+="--bg:"+b+";--navbg:"+rgba(b,.9)+";";
 if(d!==DEF.darkBackground)dark+="--bg:"+d+";--navbg:"+rgba(d,.9)+";";
 var css=light?":root{"+light+"}":"";
 if(dark)css+=":root[data-theme=dark]{"+dark+"}@media(prefers-color-scheme:dark){:root:not([data-theme=light]){"+dark+"}}";
 var st=$("custom-theme");if(!st){st=document.createElement("style");st.id="custom-theme";document.head.appendChild(st)}
 st.textContent=css;
 var stored=null;try{stored=localStorage.getItem("theme")}catch(e){}
 if(!stored){if(S.defaultMode==="light"||S.defaultMode==="dark")document.documentElement.dataset.theme=S.defaultMode;else delete document.documentElement.dataset.theme}
}
// ---- one-time UI wiring ----
var lb=el("div","lightbox");lb.id="lightbox";lb.setAttribute("role","dialog");lb.setAttribute("aria-modal","true");lb.hidden=true;
var lbi=el("img");lbi.alt="";var lbc=el("button","lbclose","×");lbc.type="button";lbc.setAttribute("aria-label","Close");
var lbcap=el("div","lbcap");lb.appendChild(lbc);lb.appendChild(lbi);lb.appendChild(lbcap);document.body.appendChild(lb);
var lbPrev=null;
function openLB(src,alt,from){lbPrev=from||null;lbi.src=src;lbi.alt=alt;lbcap.textContent=alt;lb.hidden=false;document.body.style.overflow="hidden";lbc.focus()}
function closeLB(){if(lb.hidden)return;lb.hidden=true;lbi.removeAttribute("src");document.body.style.overflow="";if(lbPrev)lbPrev.focus()}
lb.addEventListener("click",closeLB);
document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Esc")closeLB()});
var menu=$("menu"),nav=$("nav"),tt=$("totop"),secs=[];
function closeMenu(){menu.classList.remove("open");$("burger").setAttribute("aria-expanded","false")}
$("burger").onclick=function(){var o=menu.classList.toggle("open");this.setAttribute("aria-expanded",o)};
function onScroll(){nav.classList.toggle("scrolled",scrollY>8);tt.classList.toggle("show",scrollY>500);
 var cur=null,y=scrollY+120;secs.forEach(function(s){if(s.el.offsetTop<=y)cur=s});secs.forEach(function(s){s.a.classList.toggle("active",s===cur)})}
addEventListener("scroll",onScroll,{passive:true});
tt.onclick=function(){scrollTo({top:0,behavior:reduce?"auto":"smooth"})};
$("theme").onclick=function(){var cur=document.documentElement.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=cur==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}};
var fs={selY:"All",selT:"All",q:"",render:null};
var cs={selY:"All",selC:"All",q:"",render:null};
$("csearch").addEventListener("input",function(e){cs.q=e.target.value.trim().toLowerCase();if(cs.render)cs.render()});
$("search").addEventListener("input",function(e){fs.q=e.target.value.trim().toLowerCase();if(fs.render)fs.render()});
var ty={words:[],wi:0,ci:0,del:false,timer:0};
function tick(){var words=ty.words,e=$("typed");if(!words.length){e.textContent="";return}
 var w=words[ty.wi%words.length];
 if(reduce||IN_PREVIEW&&false){e.textContent=w;ty.wi=(ty.wi+1)%words.length;ty.timer=setTimeout(tick,2200);return}
 e.textContent=w.slice(0,ty.ci);
 if(!ty.del&&ty.ci<w.length){ty.ci++;ty.timer=setTimeout(tick,85)}
 else if(!ty.del){ty.del=true;ty.timer=setTimeout(tick,1400)}
 else if(ty.ci>0){ty.ci--;ty.timer=setTimeout(tick,40)}
 else{ty.del=false;ty.wi=(ty.wi+1)%words.length;ty.timer=setTimeout(tick,250)}}
var io=null;
function count(b){var to=+b.dataset.to,t0=null;if(reduce||IN_PREVIEW){b.textContent=to;return}
 function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/1200,1);b.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
// ---- render everything from a profile object ----
function render(P){
 var keepY=window.scrollY;
 var S=P.settings||{},pr=P.person||{},c=P.contact||{},all=P.fdps||[];
 applyTheme(S);
 document.title=S.siteTitle||(P.site&&P.site.title)||pr.name||"Profile";
 clear(["stats","herolinks","aboutbody","chips","edubody","expbody","yearfilter","typefilter","fdpbody","cyearfilter","ccatfilter","certfilebody","nptelbody","certbody","achbody","mentorbody","pubbody","contactbody","menu"]);
 // section order, visibility, zebra background
 var order=[],seen={};(S.sections||[]).forEach(function(o){if(o&&SECS.indexOf(o.id)>=0&&!seen[o.id]){seen[o.id]=1;order.push({id:o.id,visible:o.visible!==false})}});
 SECS.forEach(function(id){if(!seen[id])order.push({id:id,visible:true})});
 var main=$("top");
 order.forEach(function(o,i){var s=$(o.id);if(!s)return;main.appendChild(s);s.classList.toggle("alt",i%2===1);s.style.display=o.visible?"":"none"});
 // hero
 var ini=pr.initials||"";
 $("mono").textContent=ini;$("brand").textContent=pr.name||"";$("brandsub").textContent="Academic Profile";
 $("badge").textContent=pr.badge||"";$("name").textContent=pr.name||"";
 $("role").textContent=[pr.title,pr.institution].filter(Boolean).join(", ");
 $("role2").textContent=pr.secondary||"";$("loc").textContent=pr.location?"📍 "+pr.location:"";
 $("tag").textContent=pr.tagline||"";
 var ph=$("photo");ph.textContent=ini;
 if(pr.photo){var img=new Image();img.alt=pr.name||"";img.onload=function(){ph.textContent="";ph.appendChild(img)};img.src=pr.photo}
 var hl=$("herolinks");var hb=el("a","btn btn-primary","View FDPs & certifications");hb.href="#fdps";hl.appendChild(hb);
 (c.links||[]).forEach(function(l){hl.appendChild(link(l.label,l.url,"btn btn-ghost"))});
 clearTimeout(ty.timer);ty.words=(S.typingWords&&S.typingWords.length?S.typingWords:pr.typing)||[];ty.wi=0;ty.ci=0;ty.del=false;tick();
 // data for stats
 var nptelRows=all.filter(function(x){return x.type==="NPTEL"}).sort(function(a,b){return a.year<b.year?1:-1});
 var certs=P.certifications||[];
 [["Programmes",all.length],["Certificate files",((P.certificates||{}).items||[]).filter(function(x){return x&&x.file}).length],["NPTEL Courses",nptelRows.length],["Certifications",certs.length]].forEach(function(s){if(!s[1])return;var d=el("div","stat rv");var b=el("b",null,"0");b.dataset.to=s[1];d.appendChild(b);d.appendChild(el("span",null,s[0]));$("stats").appendChild(d)});
 // about
 var ab=$("aboutbody");(P.about||[]).forEach(function(t){ab.appendChild(el("p",null,t))});
 var ch=$("chips");(P.interests||[]).forEach(function(t){ch.appendChild(el("span",null,t))});
 if(!(P.about||[]).length&&!(P.interests||[]).length)hide("about");
 function timeline(host,items,build){items.forEach(function(it){var d=el("div","tl rv");build(d,it);host.appendChild(d)})}
 if((P.education||[]).length)timeline($("edubody"),P.education,function(d,e){d.appendChild(el("div","when",e.period));d.appendChild(el("h3",null,e.degree));d.appendChild(el("div","muted",e.institution))});else hide("education");
 if((P.experience||[]).length)timeline($("expbody"),P.experience,function(d,e){d.appendChild(el("div","when",e.period));d.appendChild(el("h3",null,e.role));d.appendChild(el("div","muted",[e.org,e.type,e.location].filter(Boolean).join(" · ")));if(e.detail)d.appendChild(el("p",null,e.detail))});else hide("experience");
 // fdps
 var years=[],types=[];all.forEach(function(x){if(years.indexOf(x.year)<0)years.push(x.year);if(types.indexOf(x.type)<0)types.push(x.type)});
 years.sort();
 if(fs.selY!=="All"&&years.indexOf(fs.selY)<0)fs.selY="All";
 if(fs.selT!=="All"&&types.indexOf(fs.selT)<0)fs.selT="All";
 function chips(host,vals,get,set){host.textContent="";["All"].concat(vals).forEach(function(v){var b=el("button","chip"+(get()===v?" on":""),v);b.type="button";b.onclick=function(){set(v);fs.render()};host.appendChild(b)})}
 fs.render=function(){
  chips($("yearfilter"),years,function(){return fs.selY},function(v){fs.selY=v});
  chips($("typefilter"),types,function(){return fs.selT},function(v){fs.selT=v});
  var b=$("fdpbody");b.textContent="";var n=0;
  years.forEach(function(y){if(fs.selY!=="All"&&fs.selY!==y)return;
   var rows=all.filter(function(x){return x.year===y&&(fs.selT==="All"||x.type===fs.selT)&&(!fs.q||[x.title,x.org,x.type,x.duration,x.mode].join(" ").toLowerCase().indexOf(fs.q)>=0)});if(!rows.length)return;n+=rows.length;
   b.appendChild(el("h3",null,"Academic Year "+y+" ("+rows.length+")"));
   b.appendChild(table(["#","Title","Type","Organised by","Duration","Days","Mode"],rows.map(function(r,i){return[i+1,r.title,r.type,r.org,r.duration,r.days,r.mode]})))});
  if(!n)b.appendChild(el("p","muted","No entries match your filter."))};
 if(all.length)fs.render();else hide("fdps");
 if(nptelRows.length)$("nptelbody").appendChild(table(["Course","Duration","Score (%)","Notes","Academic year"],nptelRows.map(function(r){return[String(r.title||"").replace(/ \(NPTEL Online.*\)$/,""),r.duration,r.score||"",r.note||"",r.year]})));else hide("nptel");
 // certs, achievements
 if(certs.length)certs.forEach(function(x){var d=el("div","card rv");d.appendChild(el("h3",null,x.title));d.appendChild(el("div","sub",x.issuer));d.appendChild(el("span","tag",x.date));$("certbody").appendChild(d)});else hide("certs");
 var ach=P.achievements||[];
 if(ach.length)ach.forEach(function(x){var d=el("div","card ach rv");
  if(x.image){var b=el("button","thumb");b.type="button";b.setAttribute("aria-label","Enlarge certificate: "+x.title);
   var im=el("img");im.src=x.image;im.alt=(x.title||"Certificate")+" certificate";im.loading="lazy";b.appendChild(im);
   b.appendChild(el("span","zoom","⤢ Click to enlarge"));b.onclick=function(){openLB(x.image,im.alt,b)};d.appendChild(b)}
  d.appendChild(el("h3",null,"🏅 "+x.title));if(x.issuer)d.appendChild(el("div","sub",x.issuer));
  if(x.detail)d.appendChild(el("div","sub",x.detail));
  if(x.criteria){var cr=el("p","crit");cr.appendChild(el("b",null,"Criteria: "));cr.appendChild(document.createTextNode(x.criteria));d.appendChild(cr)}
  $("achbody").appendChild(d)});else hide("achievements");
 // mentoring
 var m=P.mentoring||{},mb=$("mentorbody");if(m.intro)mb.appendChild(el("p",null,m.intro));
 (m.entries||[]).forEach(function(e){var d=el("div","card rv");d.appendChild(el("h3",null,e.event));d.appendChild(el("div","sub",[e.date,e.venue].filter(Boolean).join(" · ")));if(e.detail)d.appendChild(el("p",null,e.detail));mb.appendChild(d)});
 var confs=all.filter(function(x){return x.type==="Conference"||x.type==="Workshop"});
 if(confs.length){mb.appendChild(el("h3",null,"Conferences & workshops attended"));mb.appendChild(table(["Event","Organised by","Date"],confs.map(function(r){return[r.title,r.org,r.duration]})))}
 if(!m.intro&&!(m.entries||[]).length&&!confs.length)hide("mentoring");
 // publications
 var pb=P.publications||{},pe=$("pubbody");
 if((pb.items||[]).length){var ol=el("ol");pb.items.forEach(function(p){var li=el("li",null,[p.authors,p.title,p.venue,p.year].filter(Boolean).join(". "));if(p.link){li.appendChild(document.createTextNode(" "));li.appendChild(link("[link]",p.link))}ol.appendChild(li)});pe.appendChild(ol)}else hide("publications");
 // contact
 var cb=$("contactbody"),any=false;
 if(c.address){cb.appendChild(el("p",null,c.address));any=true}
 if(c.email){var p1=el("p",null,"Email: ");var a=el("a",null,c.email);a.href="mailto:"+c.email;p1.appendChild(a);cb.appendChild(p1);any=true}
 if(c.phone){cb.appendChild(el("p",null,"Phone: "+c.phone));any=true}
 if((c.links||[]).length){var bt=el("div","btns");c.links.forEach(function(l){bt.appendChild(link(l.label,l.url,"btn btn-primary"))});cb.appendChild(bt);any=true}
 if(!any)hide("contact");
 var ft=$("foot");ft.textContent="© "+new Date().getFullYear()+" "+(pr.name||"")+" · Last updated "+((P.site&&P.site.updated)||"")+" · ";
 var ea=el("a",null,"Edit");ea.href="admin/";ft.appendChild(ea);
 // certificate files (view / download)
 var CF=P.certificates||{},cf=(CF.items||[]).filter(function(x){return x&&x.file});
 $("certintro").textContent=CF.intro||"";
 if(cf.length){
  var cyears=[],ccats=[];cf.forEach(function(x){var y=x.year||"Other",c=x.category||"Other";if(cyears.indexOf(y)<0)cyears.push(y);if(ccats.indexOf(c)<0)ccats.push(c)});cyears.sort();
  if(cs.selY!=="All"&&cyears.indexOf(cs.selY)<0)cs.selY="All";
  if(cs.selC!=="All"&&ccats.indexOf(cs.selC)<0)cs.selC="All";
  function cchips(host,vals,get,set){host.textContent="";["All"].concat(vals).forEach(function(v){var b=el("button","chip"+(get()===v?" on":""),v);b.type="button";b.onclick=function(){set(v);cs.render()};host.appendChild(b)})}
  function fname(p){return String(p).split("/").pop()}
  function certCard(x){var d=el("article","card cf"),href=encodeURI(x.file);
   var t=el("a","cthumb");t.href=href;t.target="_blank";t.rel="noopener";t.setAttribute("aria-label","View certificate: "+x.title);
   if(x.thumb){var im=el("img");im.src=encodeURI(x.thumb);im.alt=x.title+" certificate preview";im.loading="lazy";t.appendChild(im)}else t.appendChild(el("span","cph",(x.format||"FILE")));
   d.appendChild(t);var b=el("div","cbody");b.appendChild(el("h4",null,x.title));
   if(x.org)b.appendChild(el("div","sub",x.org));
   var meta=[x.date,x.kind].filter(Boolean).join(" · ");if(meta)b.appendChild(el("div","cmeta",meta));
   var a=el("div","cacts");var v=link("View",href,"btn btn-primary btn-sm");a.appendChild(v);
   var dl=el("a","btn btn-ghost btn-sm","Download");dl.href=href;dl.setAttribute("download",fname(x.file));a.appendChild(dl);
   var fm=[x.format,x.size].filter(Boolean).join(" · ");if(fm)a.appendChild(el("span","cfmt",fm));
   b.appendChild(a);d.appendChild(b);return d}
  cs.render=function(){
   cchips($("cyearfilter"),cyears,function(){return cs.selY},function(v){cs.selY=v});
   cchips($("ccatfilter"),ccats,function(){return cs.selC},function(v){cs.selC=v});
   var host=$("certfilebody");host.textContent="";var n=0;
   cyears.forEach(function(y){if(cs.selY!=="All"&&cs.selY!==y)return;
    var rows=cf.filter(function(x){return(x.year||"Other")===y&&(cs.selC==="All"||(x.category||"Other")===cs.selC)&&(!cs.q||[x.title,x.org,x.kind,x.category,x.date].join(" ").toLowerCase().indexOf(cs.q)>=0)});if(!rows.length)return;n+=rows.length;
    host.appendChild(el("h3",null,"Academic Year "+y+" ("+rows.length+")"));
    ccats.forEach(function(c){var rr=rows.filter(function(x){return(x.category||"Other")===c});if(!rr.length)return;
     host.appendChild(el("h4","ccat",c+" ("+rr.length+")"));var g=el("div","cards cgrid");rr.forEach(function(x){g.appendChild(certCard(x))});host.appendChild(g)})});
   if(!n)host.appendChild(el("p","muted","No certificates match your filter."))};
  cs.render()}else hide("certificates");
 // nav from visible sections
 secs=[];
 order.forEach(function(o){var s=$(o.id);if(!s||s.style.display==="none")return;var h=s.querySelector("h2");if(!h)return;
  var a=el("a",null,LABELS[o.id]||h.textContent);a.href="#"+o.id;a.onclick=closeMenu;menu.appendChild(a);secs.push({el:s,a:a})});
 onScroll();
 // reveal + counters
 if(io){io.disconnect();io=null}
 var rv=document.querySelectorAll(".rv,.timeline");
 if(IN_PREVIEW||!("IntersectionObserver" in window)){rv.forEach(function(n){n.classList.add("in")});document.querySelectorAll("b[data-to]").forEach(function(b){count(b)})}
 else{io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");var b=e.target.querySelector("b[data-to]");if(b)count(b);io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll(".rv").forEach(function(n,i){n.style.transitionDelay=(i%4)*70+"ms";io.observe(n)});
  document.querySelectorAll(".timeline").forEach(function(t){io.observe(t)})}
 if(IN_PREVIEW)window.scrollTo(0,keepY);
}
// ---- load data: profile.json first, data/profile.js as fallback ----
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function load(){
 return fetch("data/profile.json",{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})
  .catch(function(){return loadScript("data/profile.js").then(function(){return window.PROFILE})});
}
if(IN_PREVIEW){
 addEventListener("message",function(e){if(e.origin!==location.origin||e.source!==window.parent)return;var m=e.data;if(m&&m.type==="profile-preview"&&m.data&&typeof m.data==="object")render(m.data)});
}
var started=false;
load().then(function(P){if(!started){started=true;render(P)}}).catch(function(){$("name").textContent="Could not load profile data."}).then(function(){
 if(IN_PREVIEW)window.parent.postMessage({type:"preview-ready"},location.origin)});
})();
