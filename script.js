(function(){
"use strict";
var P=window.PROFILE||{};
function $(id){return document.getElementById(id)}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function link(label,url,cls){var a=el("a",cls||null,label);a.href=url;a.target="_blank";a.rel="noopener";return a}
function table(heads,rows){var w=el("div","tw"),t=el("table"),th=el("thead"),h=el("tr");heads.forEach(function(x){h.appendChild(el("th",null,x))});th.appendChild(h);t.appendChild(th);
 var tb=el("tbody");rows.forEach(function(r){var tr=el("tr");r.forEach(function(v){tr.appendChild(el("td",null,v==null?"":String(v)))});tb.appendChild(tr)});t.appendChild(tb);w.appendChild(t);return w}
function hide(id){var s=$(id);if(s)s.style.display="none"}
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var pr=P.person||{},c=P.contact||{},all=P.fdps||[];
document.title=(P.site&&P.site.title)||pr.name;
// brand / hero
var ini=pr.initials||"";
$("mono").textContent=ini;$("brand").textContent=pr.name||"";$("brandsub").textContent="Academic Profile";
$("badge").textContent=pr.badge||"";$("name").textContent=pr.name||"";
$("role").textContent=[pr.title,pr.institution].filter(Boolean).join(", ");
$("role2").textContent=pr.secondary||"";$("loc").textContent=pr.location?"📍 "+pr.location:"";
$("tag").textContent=pr.tagline||"";
var ph=$("photo");ph.textContent=ini;
if(pr.photo){var img=new Image();img.alt=pr.name||"";img.onload=function(){ph.textContent="";ph.appendChild(img)};img.src=pr.photo}
var hl=$("herolinks");hl.appendChild(Object.assign(el("a","btn btn-primary","View FDPs & certifications"),{href:"#fdps"}));
(c.links||[]).forEach(function(l){hl.appendChild(link(l.label,l.url,"btn btn-ghost"))});
// typing
var words=pr.typing||[],wi=0,ci=0,del=false,ty=$("typed");
function tick(){if(!words.length)return;var w=words[wi];
 if(reduce){ty.textContent=w;wi=(wi+1)%words.length;setTimeout(tick,2200);return}
 ty.textContent=w.slice(0,ci);
 if(!del&&ci<w.length){ci++;setTimeout(tick,85)}
 else if(!del){del=true;setTimeout(tick,1400)}
 else if(ci>0){ci--;setTimeout(tick,40)}
 else{del=false;wi=(wi+1)%words.length;setTimeout(tick,250)}}
tick();
// sections
var nptelRows=all.filter(function(x){return x.type==="NPTEL"}).sort(function(a,b){return a.year<b.year?1:-1});
var certs=P.certifications||[];
var stats=[["Programmes",all.length],["NPTEL Courses",nptelRows.length],["Certifications",certs.length]];
stats.forEach(function(s){if(!s[1])return;var d=el("div","stat rv");var b=el("b",null,"0");b.dataset.to=s[1];d.appendChild(b);d.appendChild(el("span",null,s[0]));$("stats").appendChild(d)});
var ab=$("aboutbody");(P.about||[]).forEach(function(t){ab.appendChild(el("p",null,t))});if(!(P.about||[]).length)hide("about");
var ch=$("chips");(P.interests||[]).forEach(function(t){ch.appendChild(el("span",null,t))});
function timeline(host,items,build){items.forEach(function(it){var d=el("div","tl rv");build(d,it);host.appendChild(d)})}
if((P.education||[]).length)timeline($("edubody"),P.education,function(d,e){d.appendChild(el("div","when",e.period));d.appendChild(el("h3",null,e.degree));d.appendChild(el("div","muted",e.institution))});else hide("education");
if((P.experience||[]).length)timeline($("expbody"),P.experience,function(d,e){d.appendChild(el("div","when",e.period));d.appendChild(el("h3",null,e.role));d.appendChild(el("div","muted",[e.org,e.type,e.location].filter(Boolean).join(" · ")));if(e.detail)d.appendChild(el("p",null,e.detail))});else hide("experience");
// fdps
var years=[],types=[];all.forEach(function(x){if(years.indexOf(x.year)<0)years.push(x.year);if(types.indexOf(x.type)<0)types.push(x.type)});
years.sort();var selY="All",selT="All",q="";
function chips(host,vals,get,set){host.textContent="";["All"].concat(vals).forEach(function(v){var b=el("button","chip"+(get()===v?" on":""),v);b.type="button";b.onclick=function(){set(v);renderF()};host.appendChild(b)})}
function renderF(){
 chips($("yearfilter"),years,function(){return selY},function(v){selY=v});
 chips($("typefilter"),types,function(){return selT},function(v){selT=v});
 var b=$("fdpbody");b.textContent="";var n=0;
 years.forEach(function(y){if(selY!=="All"&&selY!==y)return;
  var rows=all.filter(function(x){return x.year===y&&(selT==="All"||x.type===selT)&&(!q||[x.title,x.org,x.type,x.duration,x.mode].join(" ").toLowerCase().indexOf(q)>=0)});if(!rows.length)return;n+=rows.length;
  b.appendChild(el("h3",null,"Academic Year "+y+" ("+rows.length+")"));
  b.appendChild(table(["#","Title","Type","Organised by","Duration","Days","Mode"],rows.map(function(r,i){return[i+1,r.title,r.type,r.org,r.duration,r.days,r.mode]})))});
 if(!n)b.appendChild(el("p","muted","No entries match your filter."))}
if(all.length){renderF();$("search").addEventListener("input",function(e){q=e.target.value.trim().toLowerCase();renderF()})}else hide("fdps");
if(nptelRows.length)$("nptelbody").appendChild(table(["Course","Duration","Score (%)","Notes","Academic year"],nptelRows.map(function(r){return[r.title.replace(/ \(NPTEL Online.*\)$/,""),r.duration,r.score||"",r.note||"",r.year]})));else hide("nptel");
// certs, achievements
if(certs.length)certs.forEach(function(x){var d=el("div","card rv");d.appendChild(el("h3",null,x.title));d.appendChild(el("div","sub",x.issuer));d.appendChild(el("span","tag",x.date));$("certbody").appendChild(d)});else hide("certs");
var ach=P.achievements||[];
if(ach.length)ach.forEach(function(x){var d=el("div","card ach rv");
 if(x.image){var b=el("button","thumb");b.type="button";b.setAttribute("aria-label","Enlarge certificate: "+x.title);
  var im=el("img");im.src=x.image;im.alt=(x.title||"Certificate")+" certificate";im.loading="lazy";b.appendChild(im);
  b.appendChild(el("span","zoom","⤢ Click to enlarge"));b.onclick=function(){openLB(x.image,im.alt,b)};d.appendChild(b)}
 d.appendChild(el("h3",null,"🏅 "+x.title));if(x.issuer)d.appendChild(el("div","sub",x.issuer));
 if(x.detail)d.appendChild(el("div","sub",x.detail));
 if(x.criteria){var c=el("p","crit");c.appendChild(el("b",null,"Criteria: "));c.appendChild(document.createTextNode(x.criteria));d.appendChild(c)}
 $("achbody").appendChild(d)});else hide("achievements");
// lightbox
var lb=el("div","lightbox");lb.id="lightbox";lb.setAttribute("role","dialog");lb.setAttribute("aria-modal","true");lb.hidden=true;
var lbi=el("img");lbi.alt="";var lbc=el("button","lbclose","×");lbc.type="button";lbc.setAttribute("aria-label","Close");
var lbcap=el("div","lbcap");lb.appendChild(lbc);lb.appendChild(lbi);lb.appendChild(lbcap);document.body.appendChild(lb);
var lbPrev=null;
function openLB(src,alt,from){lbPrev=from||null;lbi.src=src;lbi.alt=alt;lbcap.textContent=alt;lb.hidden=false;document.body.style.overflow="hidden";lbc.focus()}
function closeLB(){if(lb.hidden)return;lb.hidden=true;lbi.removeAttribute("src");document.body.style.overflow="";if(lbPrev)lbPrev.focus()}
lb.addEventListener("click",closeLB);
document.addEventListener("keydown",function(e){if(e.key==="Escape"||e.key==="Esc")closeLB()});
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
$("foot").textContent="© "+new Date().getFullYear()+" "+(pr.name||"")+" · Last updated "+((P.site&&P.site.updated)||"");
// nav from visible sections
var menu=$("menu"),secs=[];
document.querySelectorAll("main section[id]").forEach(function(s){if(s.style.display==="none")return;var h=s.querySelector("h2");if(!h)return;
 var label=({fdps:"FDPs",mentoring:"Mentoring",certs:"Certifications",nptel:"NPTEL",contact:"Contact"})[s.id]||h.textContent;
 var a=el("a",null,label);a.href="#"+s.id;a.onclick=function(){closeMenu()};menu.appendChild(a);secs.push({el:s,a:a})});
function closeMenu(){menu.classList.remove("open");$("burger").setAttribute("aria-expanded","false")}
$("burger").onclick=function(){var o=menu.classList.toggle("open");this.setAttribute("aria-expanded",o)};
// scroll behaviours
var nav=$("nav"),tt=$("totop");
function onScroll(){nav.classList.toggle("scrolled",scrollY>8);tt.classList.toggle("show",scrollY>500);
 var cur=null,y=scrollY+120;secs.forEach(function(s){if(s.el.offsetTop<=y)cur=s});secs.forEach(function(s){s.a.classList.toggle("active",s===cur)})}
addEventListener("scroll",onScroll,{passive:true});onScroll();
tt.onclick=function(){scrollTo({top:0,behavior:reduce?"auto":"smooth"})};
// reveal + counters
function count(b){var to=+b.dataset.to,t0=null;if(reduce){b.textContent=to;return}
 function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/1200,1);b.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
var tls=document.querySelectorAll(".timeline");
if("IntersectionObserver" in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");var b=e.target.querySelector("b[data-to]");if(b)count(b);io.unobserve(e.target)}})},{threshold:.12});
 document.querySelectorAll(".rv").forEach(function(n,i){n.style.transitionDelay=(i%4)*70+"ms";io.observe(n)});
 tls.forEach(function(t){io.observe(t)});
}else{document.querySelectorAll(".rv,.timeline").forEach(function(n){n.classList.add("in")});document.querySelectorAll("b[data-to]").forEach(function(b){b.textContent=b.dataset.to})}
// theme
$("theme").onclick=function(){var cur=document.documentElement.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=cur==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}};
})();
