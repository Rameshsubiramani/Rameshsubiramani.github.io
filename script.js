(function(){
"use strict";
var P=window.PROFILE||{};
function $(id){return document.getElementById(id)}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function link(label,url){var a=el("a",null,label);a.href=url;a.target="_blank";a.rel="noopener";return a}
function placeholder(t){return el("p","ph",t)}
function table(heads,rows){var w=el("div","tw"),t=el("table"),h=el("tr");heads.forEach(function(x){h.appendChild(el("th",null,x))});t.appendChild(h);
 rows.forEach(function(r){var tr=el("tr");r.forEach(function(v){tr.appendChild(el("td",null,v==null?"":String(v)))});t.appendChild(tr)});w.appendChild(t);return w}
var pr=P.person||{};
document.title=(P.site&&P.site.title)||pr.name;
$("brand").textContent=pr.name||"Profile";
var ph=$("photo");
ph.textContent=pr.initials||"";
if(pr.photo){var img=new Image();img.alt=pr.name||"";img.onload=function(){ph.textContent="";ph.appendChild(img)};img.src=pr.photo}
$("name").textContent=pr.name||"";
$("role").textContent=[pr.title,pr.department].filter(Boolean).join(", ");
$("inst").textContent=[pr.institution,pr.location].filter(Boolean).join(" · ");
$("tag").textContent=pr.tagline||"";
var c=P.contact||{};
(c.links||[]).forEach(function(l){$("herolinks").appendChild(link(l.label,l.url))});
var all=P.fdps||[];
function count(t){return all.filter(function(x){return x.type===t}).length}
[["Programmes",all.length],["NPTEL",count("NPTEL")],["FDP / ATAL",count("FDP")+count("ATAL FDP")]].forEach(function(s){var d=el("div","stat");d.appendChild(el("b",null,s[1]));d.appendChild(el("span",null,s[0]));$("stats").appendChild(d)});
(P.about||[]).forEach(function(t){var p=el("p",null,t);if(/^\(.*\)$/.test(t))p.className="ph";$("aboutbody").appendChild(p)});
if((P.interests||[]).length){$("aboutbody").appendChild(el("p",null,"Research interests: "+P.interests.join(", ")))}
var ed=P.education||{},eb=$("edubody");
if(ed.note)eb.appendChild(placeholder(ed.note));
if((ed.degrees||[]).length){eb.appendChild(el("h3",null,"Degrees"));eb.appendChild(table(["Degree","Institution","Year"],ed.degrees.map(function(d){return[d.degree,d.institution,d.year]})))}
if((ed.coursework||[]).length){eb.appendChild(el("h3",null,"M.E. course work completed"));eb.appendChild(table(["Course code","Course","Grade"],ed.coursework.map(function(d){return[d.code,d.title,d.grade]})))}
(P.teaching||[]).forEach(function(t){var d=el("div","card");d.appendChild(el("h3",null,(t.code?t.code+" · ":"")+t.title));
 d.appendChild(el("div","muted",[t.level,t.institution].filter(Boolean).join(" — ")));if(t.detail)d.appendChild(el("p",null,t.detail));$("teachbody").appendChild(d)});
var years=[],types=[];all.forEach(function(x){if(years.indexOf(x.year)<0)years.push(x.year);if(types.indexOf(x.type)<0)types.push(x.type)});
years.sort();var selY="All",selT="All";
function chips(host,vals,get,set){host.textContent="";["All"].concat(vals).forEach(function(v){var b=el("button","chip"+(get()===v?" on":""),v);b.type="button";b.onclick=function(){set(v);renderF()};host.appendChild(b)})}
function renderF(){
 chips($("yearfilter"),years,function(){return selY},function(v){selY=v});
 chips($("typefilter"),types,function(){return selT},function(v){selT=v});
 var b=$("fdpbody");b.textContent="";var n=0;
 years.forEach(function(y){if(selY!=="All"&&selY!==y)return;
  var rows=all.filter(function(x){return x.year===y&&(selT==="All"||x.type===selT)});if(!rows.length)return;n+=rows.length;
  b.appendChild(el("h3",null,"Academic Year "+y+" ("+rows.length+")"));
  b.appendChild(table(["#","Title","Type","Organised by","Duration","Days","Mode"],rows.map(function(r,i){return[i+1,r.title,r.type,r.org,r.duration,r.days,r.mode]})))});
 if(!n)b.appendChild(placeholder("No entries match this filter."))}
renderF();
var np=all.filter(function(x){return x.type==="NPTEL"}).sort(function(a,b){return a.year<b.year?1:-1});
if(np.length)$("nptelbody").appendChild(table(["Course","Duration","Score (%)","Notes","Academic year"],np.map(function(r){return[r.title.replace(/ \(NPTEL Online.*\)$/,""),r.duration,r.score||"",r.note||"",r.year]})));
$("nptelbody").appendChild(el("p","muted","Scores are shown only where recorded; add \"score\" to an entry in data/profile.js."));
var m=P.mentoring||{},mb=$("mentorbody");if(m.intro)mb.appendChild(el("p",null,m.intro));
(m.entries||[]).forEach(function(e){var d=el("div","card");d.appendChild(el("h3",null,e.event));d.appendChild(el("div","muted",[e.date,e.venue].filter(Boolean).join(" · ")));if(e.detail)d.appendChild(el("p",null,e.detail));mb.appendChild(d)});
var confs=all.filter(function(x){return x.type==="Conference"||x.type==="Workshop"});
if(confs.length){mb.appendChild(el("h3",null,"Conferences & workshops attended"));mb.appendChild(table(["Event","Organised by","Date"],confs.map(function(r){return[r.title,r.org,r.duration]})))}
var pb=P.publications||{},pe=$("pubbody");
if((pb.items||[]).length){var ol=el("ol");pb.items.forEach(function(p){var li=el("li",null,[p.authors,p.title,p.venue,p.year].filter(Boolean).join(". "));if(p.link){li.appendChild(document.createTextNode(" "));li.appendChild(link("[link]",p.link))}ol.appendChild(li)});pe.appendChild(ol)}
else pe.appendChild(placeholder(pb.note||"No publications listed yet."));
var cb=$("contactbody");
if(c.address)cb.appendChild(el("p",null,c.address));
if(c.email){var p1=el("p",null,"Email: ");var a=el("a",null,c.email);a.href="mailto:"+c.email;p1.appendChild(a);cb.appendChild(p1)}
else cb.appendChild(placeholder("Email not added yet — set contact.email in data/profile.js."));
if(c.phone)cb.appendChild(el("p",null,"Phone: "+c.phone));
var lp=el("p");(c.links||[]).forEach(function(l){lp.appendChild(link(l.label,l.url));lp.appendChild(document.createTextNode("  "))});cb.appendChild(lp);
$("foot").textContent="© "+new Date().getFullYear()+" "+(pr.name||"")+" · Last updated "+((P.site&&P.site.updated)||"");
$("theme").onclick=function(){var cur=document.documentElement.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=cur==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}};
})();
