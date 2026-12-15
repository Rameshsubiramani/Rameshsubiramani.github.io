(function(){
"use strict";
var OWNER="Rameshsubiramani",REPO="Rameshsubiramani.github.io",BRANCH="main",PATH="data/profile.json",API="https://api.github.com",KEY="profile_admin_token";
var SECTIONS=[["about","About"],["education","Education"],["experience","Experience"],["fdps","FDPs & Certifications"],["certificates","Certificates (view & download)"],["nptel","NPTEL"],["certs","Certifications"],["achievements","Achievements"],["mentoring","Mentoring & Conferences"],["publications","Publications"],["contact","Contact & Links"]];
var DEFCOL={primary:"#173a2c",accent:"#c98a2b",background:"#faf7f0",darkBackground:"#0c1a14"};
var state={data:null,sha:null,token:null,dirty:false,tab:"profile",uploads:{},busy:false,remoteLoaded:false};
var uid=0;
function $(id){return document.getElementById(id)}
function h(tag,p){var e=document.createElement(tag);p=p||{};
 for(var k in p){var v=p[k];if(v==null)continue;
  if(k==="class")e.className=v;else if(k==="text")e.textContent=v;else if(k==="for")e.htmlFor=v;
  else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),v);
  else if(k==="list"||k==="aria-label"||k==="placeholder"||k==="accept")e.setAttribute(k,v);
  else if(k in e){try{e[k]=v}catch(x){e.setAttribute(k,v)}}else e.setAttribute(k,v)}
 for(var i=2;i<arguments.length;i++){add(e,arguments[i])}return e}
function add(e,c){if(c==null||c===false)return;if(Array.isArray(c)){c.forEach(function(n){add(e,n)});return}e.appendChild(typeof c==="string"?document.createTextNode(c):c)}
// ---------- data helpers ----------
function arr(o,k){if(!Array.isArray(o[k]))o[k]=[];return o[k]}
function obj(o,k){if(!o[k]||typeof o[k]!=="object"||Array.isArray(o[k]))o[k]={};return o[k]}
function normalize(d){
 if(!d||typeof d!=="object"||Array.isArray(d))throw new Error("Profile data must be a JSON object.");
 var S=obj(d,"settings");if(typeof S.siteTitle!=="string")S.siteTitle="";if(!["auto","light","dark"].includes(S.defaultMode))S.defaultMode="auto";
 var T=obj(S,"theme");Object.keys(DEFCOL).forEach(function(k){if(typeof T[k]!=="string"||!/^#[0-9a-fA-F]{6}$/.test(T[k]))T[k]=DEFCOL[k]});
 arr(S,"typingWords");
 var secs=arr(S,"sections"),seen={};S.sections=secs.filter(function(s){return s&&SECTIONS.some(function(x){return x[0]===s.id})&&!seen[s.id]&&(seen[s.id]=1)}).map(function(s){return{id:s.id,visible:s.visible!==false}});
 SECTIONS.forEach(function(x){if(!seen[x[0]])S.sections.push({id:x[0],visible:true})});
 obj(d,"site");var P=obj(d,"person");["name","altName","initials","photo","title","institution","secondary","location","badge","tagline"].forEach(function(k){if(typeof P[k]!=="string")P[k]=""});
 ["interests","about","education","experience","certifications","achievements","fdps"].forEach(function(k){arr(d,k)});
 var m=obj(d,"mentoring");if(typeof m.intro!=="string")m.intro="";arr(m,"entries");
 var cf=obj(d,"certificates");if(typeof cf.intro!=="string")cf.intro="";arr(cf,"items");
 var pb=obj(d,"publications");if(typeof pb.note!=="string")pb.note="";arr(pb,"items");
 var c=obj(d,"contact");["email","phone","address"].forEach(function(k){if(typeof c[k]!=="string")c[k]=""});arr(c,"links");
 return d}
function validate(d){var e=[];if(!d.person||!String(d.person.name||"").trim())e.push("Name is required (Profile tab).");
 if(!Array.isArray(d.fdps))e.push("FDP list is missing.");
 (d.settings.sections||[]).length||e.push("Section list is empty.");return e}
function clone(o){return JSON.parse(JSON.stringify(o))}
function previewData(){var d=clone(state.data),map=state.uploads;
 function walk(v){if(typeof v==="string")return map[v]||v;if(Array.isArray(v))return v.map(walk);if(v&&typeof v==="object"){Object.keys(v).forEach(function(k){v[k]=walk(v[k])});}return v}
 return walk(d)}
function b64(s){var b=new TextEncoder().encode(s),bin="";for(var i=0;i<b.length;i+=0x8000)bin+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(bin)}
function unb64(s){var bin=atob(s.replace(/\s/g,"")),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder().decode(u)}
function monthYear(){return new Date().toLocaleString("en-US",{month:"long",year:"numeric"})}
// ---------- status / messages ----------
function updateStatus(){var p=$("pill");
 if(state.dirty){p.textContent="● Unsaved changes";p.className="pill dirty"}
 else if(state.token){p.textContent="✓ Connected · all saved";p.className="pill ok"}
 else{p.textContent="Not connected · editing only";p.className="pill"}
 $("btnLogout").hidden=!state.token;}
function showMsg(kind,content,buttons){var m=$("msg");m.textContent="";var d=h("div",{class:"m "+kind});add(d,content);(buttons||[]).forEach(function(b){add(d,h("button",{class:"btn sm",type:"button",text:b[0],onclick:b[1]}))});m.appendChild(d);d.scrollIntoView({block:"nearest",behavior:"smooth"})}
function clearMsg(){$("msg").textContent=""}
var ptimer=0;
function schedulePreview(){clearTimeout(ptimer);ptimer=setTimeout(sendPreview,250)}
function sendPreview(){var f=$("preview");if(!f||!f.contentWindow||!state.data||!previewReady)return;f.contentWindow.postMessage({type:"profile-preview",data:previewData()},location.origin)}
var previewReady=false;
window.addEventListener("message",function(e){if(e.origin!==location.origin)return;if(e.data&&e.data.type==="preview-ready"){previewReady=true;sendPreview()}});
function touch(){state.dirty=true;updateStatus();schedulePreview()}
window.addEventListener("beforeunload",function(e){if(state.dirty){e.preventDefault();e.returnValue=""}});
// ---------- GitHub API ----------
function gh(method,path,body){
 var url=API+"/repos/"+OWNER+"/"+REPO+"/contents/"+path+(method==="GET"?"?ref="+BRANCH+"&t="+Date.now():"");
 var opt={method:method,headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+state.token,"X-GitHub-Api-Version":"2022-11-28"}};
 if(body){opt.body=JSON.stringify(body);opt.headers["Content-Type"]="application/json"}
 return fetch(url,opt).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok){var e=new Error(j.message||("HTTP "+r.status));e.status=r.status;throw e}return j})},function(){var e=new Error("network");e.status=0;throw e})}
function explain(e,what){
 if(e.status===0)return "Network problem — check your internet connection and try again. Nothing was "+what+".";
 if(e.status===401)return "GitHub did not accept this token (wrong, revoked or expired). Click Log out, create a new token and paste it again.";
 if(e.status===403)return "The token is not allowed to do that. Make sure it has Repository access to "+REPO+" and Contents: Read and write. (GitHub said: "+e.message+")";
 if(e.status===404)return "GitHub could not find "+OWNER+"/"+REPO+" or the file, or this token has no access to that repository. Check the token's repository access.";
 if(e.status===409||(e.status===422&&/sha/i.test(e.message)))return "CONFLICT";
 return "GitHub error "+e.status+": "+e.message}
function getRemote(){return gh("GET",PATH).then(function(j){return{sha:j.sha,data:JSON.parse(unb64(j.content))}})}
// ---------- load / connect ----------
function rebuild(){renderTabs();renderPanel();schedulePreview()}
function loadPublic(){return fetch("../data/profile.json",{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(function(d){state.data=normalize(d);state.remoteLoaded=true;state.dirty=false;updateStatus();rebuild()}).catch(function(e){showMsg("err","Could not load data/profile.json ("+e.message+"). Use Import in the Backup tab, or check your connection.")})}
function connect(silent){
 var t=state.token||$("token").value.trim();if(!t){showMsg("err","Paste your GitHub token first.");return Promise.resolve()}
 state.token=t;$("btnConnect").disabled=true;
 return getRemote().then(function(r){state.sha=r.sha;
  if($("remember").checked){try{localStorage.setItem(KEY,t)}catch(e){}}else{try{localStorage.removeItem(KEY)}catch(e){}}
  $("token").value="";$("connect").hidden=true;
  if(!state.dirty){state.data=normalize(r.data);state.remoteLoaded=true;rebuild()}
  updateStatus();if(!silent)showMsg("ok","Connected. You can now save changes and upload images.");
 }).catch(function(e){state.token=null;try{if(e.status===401)localStorage.removeItem(KEY)}catch(x){}
  var m=explain(e,"loaded");showMsg("err",m==="CONFLICT"?"Unexpected conflict while connecting.":m);updateStatus();$("connect").hidden=false;
 }).then(function(){$("btnConnect").disabled=false})}
function logout(){state.token=null;state.sha=null;try{localStorage.removeItem(KEY)}catch(e){}
 $("token").value="";$("remember").checked=false;$("connect").hidden=false;updateStatus();showMsg("info","Logged out. The token was removed from this browser.")}
// ---------- save ----------
function save(overwrite){
 if(!state.token){showMsg("info","Connect with your GitHub token first (box above) — then press Save again.");$("connect").hidden=false;$("connect").scrollIntoView({behavior:"smooth"});return}
 if(!state.data)return;var errs=validate(state.data);if(errs.length){showMsg("err",errs.join(" "));return}
 if(state.busy)return;state.busy=true;$("btnSave").disabled=true;$("btnSave").textContent="Saving…";
 state.data.site.updated=monthYear();
 var json=JSON.stringify(state.data,null,2)+"\n";
 var pre=state.sha&&!overwrite?Promise.resolve():getRemote().then(function(r){state.sha=r.sha});
 pre.then(function(){return gh("PUT",PATH,{message:"Update profile via admin",content:b64(json),sha:state.sha,branch:BRANCH})})
 .then(function(res){state.sha=res.content.sha;state.dirty=false;updateStatus();
  var url=res.commit&&res.commit.html_url;
  showMsg("ok",["Saved — live in ~1 minute. ",h("a",{href:"../",target:"_blank",rel:"noopener",text:"Open the site ↗"}),url?" · ":"",url?h("a",{href:url,target:"_blank",rel:"noopener",text:"View the change on GitHub ↗"}):null])})
 .catch(function(e){var m=explain(e,"saved");
  if(m==="CONFLICT")showMsg("err","Someone (or another device) changed the profile after you opened this page, so GitHub refused the save to protect those edits.",[["Overwrite with my version",function(){clearMsg();save(true)}],["Load latest (discard my edits)",function(){clearMsg();reloadLatest(true)}]]);
  else showMsg("err",m)})
 .then(function(){state.busy=false;$("btnSave").disabled=false;$("btnSave").textContent="💾 Save"})}
function reloadLatest(force){
 if(state.dirty&&!force&&!confirm("Discard your unsaved changes and reload the saved version?"))return;
 var p=state.token?getRemote().then(function(r){state.sha=r.sha;return r.data}):fetch("../data/profile.json",{cache:"no-store"}).then(function(r){return r.json()});
 p.then(function(d){state.data=normalize(d);state.dirty=false;updateStatus();rebuild();showMsg("ok","Loaded the latest saved version.")}).catch(function(e){showMsg("err",e.status!=null?explain(e,"loaded"):"Could not reload: "+e.message)})}
// ---------- image upload ----------
function resizeToJpeg(file,max){return new Promise(function(res,rej){var url=URL.createObjectURL(file),img=new Image();
 img.onload=function(){var w=img.naturalWidth,hh=img.naturalHeight,s=Math.min(1,max/Math.max(w,hh));var cw=Math.round(w*s),ch=Math.round(hh*s);
  var cv=document.createElement("canvas");cv.width=cw;cv.height=ch;var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cw,ch);cx.drawImage(img,0,0,cw,ch);URL.revokeObjectURL(url);
  var q=.86,data=cv.toDataURL("image/jpeg",q);while(data.length>330000*1.37&&q>.5){q-=.06;data=cv.toDataURL("image/jpeg",q)}
  res({dataUrl:data,w:cw,h:ch})};
 img.onerror=function(){URL.revokeObjectURL(url);rej(new Error("That file could not be read as an image."))};img.src=url})}
function slug(n){return String(n||"image").replace(/\.[^.]+$/,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"image"}
function uploadImage(file){
 if(!state.token){showMsg("info","Connect with your GitHub token first to upload images.");$("connect").hidden=false;$("connect").scrollIntoView({behavior:"smooth"});return Promise.reject(new Error("no token"))}
 return resizeToJpeg(file,1000).then(function(r){var name="assets/uploads/"+slug(file.name)+"-"+Date.now().toString(36)+".jpg";
  return gh("PUT",name,{message:"Upload image via admin",content:r.dataUrl.split(",")[1],branch:BRANCH}).then(function(){state.uploads[name]=r.dataUrl;return name})})
 .catch(function(e){if(e.message!=="no token")showMsg("err",e.status!=null?explain(e,"uploaded"):e.message);throw e})}
// ---------- form builders ----------
function readB64(file){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){var u=new Uint8Array(r.result),bin="";for(var i=0;i<u.length;i+=0x8000)bin+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));res(btoa(bin))};r.onerror=function(){rej(new Error("Could not read that file."))};r.readAsArrayBuffer(file)})}
function sizeTxt(n){return n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"}
function uploadCert(file){
 if(!state.token){showMsg("info","Connect with your GitHub token first to upload files.");$("connect").hidden=false;$("connect").scrollIntoView({behavior:"smooth"});return Promise.reject(new Error("no token"))}
 var stamp=Date.now().toString(36);
 if(/\.pdf$/i.test(file.name)||file.type==="application/pdf"){
  if(file.size>25*1048576){showMsg("err","That PDF is larger than 25 MB. Please compress it first.");return Promise.reject(new Error("too large"))}
  return readB64(file).then(function(c){var name="certificates/uploads/"+slug(file.name)+"-"+stamp+".pdf";
   return gh("PUT",name,{message:"Upload certificate via admin",content:c,branch:BRANCH}).then(function(){return{path:name,format:"PDF",size:sizeTxt(file.size)}})})}
 return resizeToJpeg(file,2000).then(function(r){var name="certificates/uploads/"+slug(file.name)+"-"+stamp+".jpg";
  return gh("PUT",name,{message:"Upload certificate via admin",content:r.dataUrl.split(",")[1],branch:BRANCH}).then(function(){state.uploads[name]=r.dataUrl;return{path:name,format:"JPG",size:sizeTxt(Math.round(r.dataUrl.length*.73)),image:true}})})
 .catch(function(e){if(e.message!=="no token"&&e.message!=="too large")showMsg("err",e.status!=null?explain(e,"uploaded"):e.message);throw e})}
function certFileField(o,label){var wrap=h("div",{class:"fld wide"});wrap.appendChild(h("label",{text:label}));
 var path=h("input",{type:"text",value:o.file||"",placeholder:"certificates/AY_…/file.pdf (filled automatically on upload)"}),fileIn=h("input",{type:"file",accept:"application/pdf,.pdf,image/*",hidden:true}),status=h("small",{class:"hint"});
 path.addEventListener("input",function(){o.file=path.value.trim();touch()});
 var up=h("button",{class:"btn sm primary",type:"button",text:"⬆ Upload PDF or image",onclick:function(){fileIn.click()}});
 var view=h("a",{class:"btn sm",href:o.file?"../"+o.file:"#",target:"_blank",rel:"noopener",text:"Open current file ↗"});
 fileIn.addEventListener("change",function(){var f=fileIn.files&&fileIn.files[0];if(!f)return;status.textContent="Uploading…";up.disabled=true;
  uploadCert(f).then(function(r){o.file=r.path;o.format=r.format;o.size=r.size;if(r.image)o.thumb=r.path;path.value=r.path;view.href="../"+r.path;status.textContent="Uploaded ✓ (live after the next Save, about 1 minute)";touch()}).catch(function(){status.textContent=""}).then(function(){up.disabled=false;fileIn.value=""})});
 wrap.appendChild(h("div",{class:"ctl"},path,h("div",{class:"toolbar"},up,view),status,fileIn));return wrap}
function F(o,key,label,type,opts){opts=opts||{};var id="f"+(++uid),wrap=h("div",{class:"fld"+(opts.wide?" wide":"")}),inp,val=o[key]==null?"":o[key];
 wrap.appendChild(h("label",{for:id,text:label}));
 if(type==="image")return imageField(o,key,label,opts);
 if(type==="certfile")return certFileField(o,label);
 if(type==="color")return colorField(o,key,label,opts);
 if(type==="lines"){var a=arr(o,key);inp=h("textarea",{id:id,rows:opts.rows||4,value:a.join("\n"),placeholder:opts.placeholder||"One per line"});
  inp.addEventListener("input",function(){var l=inp.value.split("\n").map(function(s){return s.trim()}).filter(Boolean);a.splice.apply(a,[0,a.length].concat(l));touch();if(opts.onchange)opts.onchange(l)});
  wrap.appendChild(inp);wrap.classList.add("wide");return wrap}
 if(type==="textarea")inp=h("textarea",{id:id,rows:opts.rows||3,value:val});
 else if(type==="select")inp=h("select",{id:id},opts.options.map(function(op){return h("option",{value:op[0],text:op[1],selected:op[0]===val})}));
 else{inp=h("input",{id:id,type:type||"text",value:val});if(opts.list)inp.setAttribute("list",opts.list)}
 inp.addEventListener("input",function(){o[key]=inp.value;touch();if(opts.onchange)opts.onchange(inp.value)});
 wrap.appendChild(inp);if(type==="textarea"||opts.wide)wrap.classList.add("wide");return wrap}
function colorField(o,key,label,opts){var wrap=h("div",{class:"fld"}),id="f"+(++uid);wrap.appendChild(h("label",{for:id,text:label}));
 var pick=h("input",{id:id,type:"color",value:o[key]}),txt=h("input",{type:"text",value:o[key],maxLength:7,"aria-label":label+" hex"});
 function set(v,from){if(!/^#[0-9a-fA-F]{6}$/.test(v))return;o[key]=v.toLowerCase();if(from!=="p")pick.value=o[key];if(from!=="t")txt.value=o[key];touch()}
 pick.addEventListener("input",function(){set(pick.value,"p")});txt.addEventListener("input",function(){set(txt.value,"t")});
 var reset=h("button",{class:"btn sm",type:"button",text:"Reset",onclick:function(){set(DEFCOL[key])}});
 wrap.appendChild(h("div",{class:"colorf"},pick,txt,reset));return wrap}
function imageField(o,key,label,opts){var wrap=h("div",{class:"fld wide"});wrap.appendChild(h("label",{text:label}));
 var th=h("img",{alt:""}),no=h("div",{class:"noimg",text:"No image"}),box=h("div",{class:"imgf"}),path=h("input",{type:"text",value:o[key]||"",placeholder:"assets/uploads/…jpg (filled automatically)"}),fileIn=h("input",{type:"file",accept:"image/*",hidden:true}),status=h("small",{class:"hint"});
 function show(){var p=o[key];if(p){th.src=state.uploads[p]||("../"+p);th.style.display="";no.style.display="none"}else{th.style.display="none";no.style.display=""}}
 th.onerror=function(){th.style.display="none";no.style.display="";no.textContent="Not found"};
 path.addEventListener("input",function(){o[key]=path.value.trim();show();touch()});
 var up=h("button",{class:"btn sm primary",type:"button",text:"⬆ Upload / change image",onclick:function(){fileIn.click()}});
 var rm=h("button",{class:"btn sm",type:"button",text:"Remove",onclick:function(){o[key]="";path.value="";show();touch()}});
 fileIn.addEventListener("change",function(){var f=fileIn.files&&fileIn.files[0];if(!f)return;status.textContent="Resizing and uploading…";up.disabled=true;
  uploadImage(f).then(function(name){o[key]=name;path.value=name;status.textContent="Uploaded ✓ (the live site shows it after the next save/deploy, ~1 min)";show();touch()}).catch(function(){status.textContent=""}).then(function(){up.disabled=false;fileIn.value=""})});
 box.appendChild(th);box.appendChild(no);box.appendChild(h("div",{class:"ctl"},path,h("div",{class:"toolbar"},up,rm),status,fileIn));wrap.appendChild(box);show();return wrap}
function fieldGrid(o,fields){var g=h("div",{class:"grid"});fields.forEach(function(f){g.appendChild(F(o,f[0],f[1],f[2],f[3]))});return g}
function btn(txt,cls,fn,title){return h("button",{class:"ib "+(cls||""),type:"button",text:txt,title:title||"",onclick:function(e){e.preventDefault();e.stopPropagation();fn()}})}
function listEditor(cfg){
 var root=h("div"),list=h("div"),opened=new WeakSet(),q="";
 function render(){list.textContent="";var a=cfg.arr,vis=[];
  a.forEach(function(it,i){if((!cfg.filter||cfg.filter(it))&&(!q||JSON.stringify(it).toLowerCase().indexOf(q)>=0))vis.push(i)});
  if(!vis.length)list.appendChild(h("div",{class:"empty",text:q?"Nothing matches your search.":"Nothing here yet. Use “Add” to create the first item."}));
  vis.forEach(function(idx,pos){var it=a[idx];
   var ttl=h("span",{class:"ttl",text:cfg.title(it)||"(untitled)"});
   var d=h("details",{class:"item"});if(opened.has(it))d.open=true;
   var sum=h("summary",null,h("span",{class:"num",text:String(pos+1)}),ttl,h("span",{class:"acts"},
    btn("↑","",function(){if(pos>0){var n=vis[pos-1];var t=a[idx];a[idx]=a[n];a[n]=t;touch();render()}},"Move up"),
    btn("↓","",function(){if(pos<vis.length-1){var n=vis[pos+1];var t=a[idx];a[idx]=a[n];a[n]=t;touch();render()}},"Move down"),
    btn("✕","del",function(){if(confirm("Delete “"+(cfg.title(it)||"this item")+"”?")){a.splice(idx,1);touch();render()}},"Delete")));
   var body=h("div",{class:"body"});var built=false;
   function build(){if(built)return;built=true;cfg.fields.forEach(function(f){});body.appendChild(fieldGrid(it,cfg.fields.map(function(f){var o=Object.assign({},f[3]||{});o.onchange=function(){ttl.textContent=cfg.title(it)||"(untitled)"};return[f[0],f[1],f[2],o]})))}
   d.addEventListener("toggle",function(){if(d.open){opened.add(it);build()}else opened.delete(it)});if(d.open)build();
   d.appendChild(sum);d.appendChild(body);list.appendChild(d)})}
 var tb=h("div",{class:"toolbar"});
 tb.appendChild(h("button",{class:"btn primary sm",type:"button",text:"＋ "+(cfg.addLabel||"Add"),onclick:function(){var n=cfg.blank();cfg.arr.push(n);opened.add(n);touch();q="";if(si)si.value="";render();var last=list.lastElementChild;if(last)last.scrollIntoView({block:"center",behavior:"smooth"})}}));
 var si=null;if(cfg.search){si=h("input",{type:"search",placeholder:"Search…","aria-label":"Search list"});si.addEventListener("input",function(){q=si.value.trim().toLowerCase();render()});tb.appendChild(si)}
 root.appendChild(tb);root.appendChild(list);render();return root}
function stringList(a,label,rows){var root=h("div"),list=h("div");
 function render(){list.textContent="";if(!a.length)list.appendChild(h("div",{class:"empty",text:"Nothing here yet."}));
  a.forEach(function(t,i){var ta=h("textarea",{rows:rows||3,value:t});ta.addEventListener("input",function(){a[i]=ta.value;touch()});
   list.appendChild(h("div",{class:"sec"},h("div",{style:"flex:1"},ta),h("span",{class:"acts",style:"display:flex;gap:4px"},
    btn("↑","",function(){if(i>0){var x=a[i];a[i]=a[i-1];a[i-1]=x;touch();render()}}),btn("↓","",function(){if(i<a.length-1){var x=a[i];a[i]=a[i+1];a[i+1]=x;touch();render()}}),btn("✕","del",function(){a.splice(i,1);touch();render()}))))})}
 root.appendChild(h("div",{class:"toolbar"},h("button",{class:"btn primary sm",type:"button",text:"＋ Add "+label,onclick:function(){a.push("");touch();render()}})));root.appendChild(list);render();return root}
// ---------- tabs ----------
function yearsList(){var y=[];(state.data.fdps||[]).forEach(function(x){if(x.year&&y.indexOf(x.year)<0)y.push(x.year)});return y.sort()}
function typesList(){var y=[];(state.data.fdps||[]).forEach(function(x){if(x.type&&y.indexOf(x.type)<0)y.push(x.type)});return y.sort()}
function dl(id,vals){return h("datalist",{id:id},vals.map(function(v){return h("option",{value:v})}))}
function fdpFields(){return[["title","Title","text",{wide:true}],["year","Academic year (July–June, e.g. 2026–2027)","text",{list:"dlYears"}],["type","Type","text",{list:"dlTypes"}],["org","Organised by","text",{wide:true}],["duration","Duration / dates","text"],["days","No. of days","text"],["mode","Mode (Online/Offline)","text"],["score","Score % (NPTEL)","text"],["note","Note (e.g. Elite certificate)","text"]]}
var TABS=[
["profile","Profile",function(p,d){
 p.appendChild(h("h2",{text:"Profile & hero"}));
 p.appendChild(fieldGrid(d.person,[["name","Name (headline)","text"],["altName","Also known as","text"],["initials","Initials (shown if no photo)","text"],["badge","Hero badge text","text"],["title","Title / position","text",{wide:true}],["institution","Institution","text",{wide:true}],["secondary","Second role line","text",{wide:true}],["location","Location","text"],["tagline","Tagline","textarea",{wide:true,rows:2}],["photo","Profile photo","image"]]));
 p.appendChild(h("h3",{text:"Research interests (shown as chips in About)"}));p.appendChild(F(d,"interests","Interests","lines",{rows:3}))}],
["about","About",function(p,d){p.appendChild(h("h2",{text:"About paragraphs"}));p.appendChild(stringList(d.about,"paragraph",4))}],
["education","Education",function(p,d){p.appendChild(h("h2",{text:"Education timeline"}));p.appendChild(listEditor({arr:d.education,addLabel:"Add education",title:function(i){return i.degree},blank:function(){return{degree:"",institution:"",period:""}},fields:[["degree","Degree","text",{wide:true}],["institution","Institution","text",{wide:true}],["period","Period (e.g. 2014 – 2018)","text"]]}))}],
["experience","Experience",function(p,d){p.appendChild(h("h2",{text:"Experience timeline"}));p.appendChild(listEditor({arr:d.experience,addLabel:"Add experience",title:function(i){return i.role+(i.org?" — "+i.org:"")},blank:function(){return{role:"",org:"",type:"Full-time",period:"",location:"",detail:""}},fields:[["role","Role","text"],["org","Organisation","text"],["type","Type","text"],["period","Period","text"],["location","Location","text"],["detail","Details","textarea",{wide:true}]]}))}],
["fdps","FDPs",function(p,d){p.appendChild(h("h2",{text:"FDPs, workshops, conferences & certifications"}));p.appendChild(h("p",{class:"hint",text:"Every row of the year-wise table. Type “NPTEL” rows also appear in the NPTEL table, “Conference”/“Workshop” rows in Mentoring & Conferences."}));
 p.appendChild(dl("dlYears",yearsList()));p.appendChild(dl("dlTypes",typesList()));
 p.appendChild(listEditor({arr:d.fdps,addLabel:"Add programme",search:true,title:function(i){return(i.year?"["+i.year+"] ":"")+i.title},blank:function(){var y=yearsList();return{year:y[y.length-1]||"",title:"",type:"FDP",org:"",duration:"",days:"",mode:""}},fields:fdpFields()}))}],
["certificates","Certificates",function(p,d){p.appendChild(h("h2",{text:"Certificates (view & download)"}));p.appendChild(h("p",{class:"hint",text:"Each item becomes a card with a preview, a View button and a Download button, grouped by academic year and category. Upload a PDF or image, then press Save."}));
 p.appendChild(fieldGrid(d.certificates,[["intro","Intro text above the list","textarea",{wide:true,rows:2}]]));
 function vals(k){var a=[];(d.certificates.items||[]).forEach(function(x){if(x[k]&&a.indexOf(x[k])<0)a.push(x[k])});return a.sort()}
 p.appendChild(dl("dlCy",vals("year").concat(yearsList().filter(function(y){return vals("year").indexOf(y)<0}))));p.appendChild(dl("dlCc",vals("category")));
 p.appendChild(listEditor({arr:d.certificates.items,addLabel:"Add certificate",search:true,title:function(i){return(i.year?"["+i.year+"] ":"")+i.title},blank:function(){var y=yearsList();return{year:y[y.length-1]||"",category:"",title:"",org:"",date:"",kind:"",file:"",thumb:"",format:"",size:""}},
  fields:[["title","Title","text",{wide:true}],["year","Academic year (e.g. 2026–2027)","text",{list:"dlCy"}],["category","Category","text",{list:"dlCc"}],["org","Organiser / issuer","text",{wide:true}],["date","Date / period","text"],["kind","Short note (type, score…)","text"],["file","Certificate file","certfile"],["thumb","Preview image","image"],["format","Format label (PDF/JPG)","text"],["size","Size label (e.g. 320 KB)","text"]]}))}],
["nptel","NPTEL",function(p,d){p.appendChild(h("h2",{text:"NPTEL courses"}));p.appendChild(h("p",{class:"hint",text:"These are the FDP rows whose Type is “NPTEL”. Add the score and a note here."}));
 p.appendChild(dl("dlYears",yearsList()));p.appendChild(dl("dlTypes",typesList()));
 p.appendChild(listEditor({arr:d.fdps,filter:function(i){return i.type==="NPTEL"},addLabel:"Add NPTEL course",search:true,title:function(i){return i.title},blank:function(){var y=yearsList();return{year:y[y.length-1]||"",title:"",type:"NPTEL",org:"NPTEL (MoE, Govt. of India)",duration:"",days:"",mode:"Online"}},fields:fdpFields()}))}],
["certs","Certifications",function(p,d){p.appendChild(h("h2",{text:"Certifications"}));p.appendChild(listEditor({arr:d.certifications,addLabel:"Add certification",title:function(i){return i.title},blank:function(){return{title:"",issuer:"",date:""}},fields:[["title","Title","text",{wide:true}],["issuer","Issuer","text"],["date","Date (e.g. Feb 2026)","text"]]}))}],
["achievements","Achievements",function(p,d){p.appendChild(h("h2",{text:"Achievements (with certificate image)"}));p.appendChild(listEditor({arr:d.achievements,addLabel:"Add achievement",title:function(i){return i.title},blank:function(){return{title:"",issuer:"",criteria:"",image:"",detail:""}},fields:[["title","Title","text",{wide:true}],["issuer","Issuer line","text",{wide:true}],["criteria","Criteria","textarea",{wide:true}],["detail","Extra detail (optional)","text",{wide:true}],["image","Certificate image","image"]]}))}],
["mentoring","Mentoring",function(p,d){p.appendChild(h("h2",{text:"Student mentoring & conferences"}));p.appendChild(fieldGrid(d.mentoring,[["intro","Intro text","textarea",{wide:true,rows:2}]]));p.appendChild(h("h3",{text:"Events"}));
 p.appendChild(listEditor({arr:d.mentoring.entries,addLabel:"Add event",title:function(i){return i.event},blank:function(){return{event:"",date:"",venue:"",detail:""}},fields:[["event","Event","text",{wide:true}],["date","Date","text"],["venue","Venue","text"],["detail","Details","textarea",{wide:true}]]}))}],
["publications","Publications",function(p,d){p.appendChild(h("h2",{text:"Publications"}));p.appendChild(h("p",{class:"hint",text:"The Publications section appears on the site only when it has at least one item."}));
 p.appendChild(listEditor({arr:d.publications.items,addLabel:"Add publication",title:function(i){return i.title},blank:function(){return{title:"",authors:"",venue:"",year:"",link:""}},fields:[["title","Title","text",{wide:true}],["authors","Authors","text",{wide:true}],["venue","Journal / conference","text"],["year","Year","text"],["link","Link (URL)","url",{wide:true}]]}))}],
["contact","Contact",function(p,d){p.appendChild(h("h2",{text:"Contact & links"}));p.appendChild(fieldGrid(d.contact,[["email","Email (leave empty to hide)","email"],["phone","Phone (leave empty to hide)","tel"],["address","Address","textarea",{wide:true,rows:2}]]));p.appendChild(h("h3",{text:"Links (shown in the hero and Contact section)"}));
 p.appendChild(listEditor({arr:d.contact.links,addLabel:"Add link",title:function(i){return i.label},blank:function(){return{label:"",url:""}},fields:[["label","Label","text"],["url","URL","url",{wide:true}]]}))}],
["settings","Settings",function(p,d){var S=d.settings;p.appendChild(h("h2",{text:"Site settings"}));
 p.appendChild(fieldGrid(S,[["siteTitle","Browser tab / site title","text",{wide:true}],["defaultMode","Default mode (visitors can still toggle)","select",{options:[["auto","Automatic (follow device)"],["light","Light"],["dark","Dark"]]}]]));
 p.appendChild(h("h3",{text:"Theme colours"}));p.appendChild(fieldGrid(S.theme,[["primary","Primary (headings, buttons)","color"],["accent","Accent (highlights)","color"],["background","Background (light mode)","color"],["darkBackground","Background (dark mode)","color"]]));
 p.appendChild(h("h3",{text:"Hero typing words"}));p.appendChild(F(S,"typingWords","Words that type out after “I am a …”","lines",{rows:5}));
 p.appendChild(h("h3",{text:"Sections: order and visibility"}));var list=h("div");
 function lab(id){return SECTIONS.filter(function(x){return x[0]===id})[0][1]}
 function r(){list.textContent="";S.sections.forEach(function(s,i){var cb=h("input",{type:"checkbox",checked:s.visible,"aria-label":"Show "+lab(s.id)});cb.addEventListener("change",function(){s.visible=cb.checked;touch()});
  list.appendChild(h("div",{class:"sec"},cb,h("b",{text:lab(s.id)}),btn("↑","",function(){if(i>0){var x=S.sections[i];S.sections[i]=S.sections[i-1];S.sections[i-1]=x;touch();r()}}),btn("↓","",function(){if(i<S.sections.length-1){var x=S.sections[i];S.sections[i]=S.sections[i+1];S.sections[i+1]=x;touch();r()}})))})}
 r();p.appendChild(list);p.appendChild(h("p",{class:"hint",text:"Tip: sections with no content are hidden automatically."}))}],
["backup","Backup",function(p,d){p.appendChild(h("h2",{text:"Export / Import / Reset"}));p.appendChild(h("p",{class:"hint",text:"Export downloads a backup of everything you see here. Import loads a backup into the editor (it is not saved until you press Save)."}));
 var fi=h("input",{type:"file",accept:"application/json,.json",hidden:true});
 fi.addEventListener("change",function(){var f=fi.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){try{var j=normalize(JSON.parse(rd.result));var e=validate(j);if(e.length)throw new Error(e.join(" "));state.data=j;touch();rebuild();showMsg("ok","Backup imported into the editor. Review it, then press Save to publish.")}catch(x){showMsg("err","That file is not a valid profile backup: "+x.message)}fi.value=""};rd.readAsText(f)});
 p.appendChild(h("div",{class:"toolbar"},
  h("button",{class:"btn primary",type:"button",text:"⬇ Export JSON",onclick:function(){var blob=new Blob([JSON.stringify(state.data,null,2)+"\n"],{type:"application/json"}),a=h("a",{href:URL.createObjectURL(blob),download:"profile-backup-"+new Date().toISOString().slice(0,10)+".json"});document.body.appendChild(a);a.click();a.remove()}}),
  h("button",{class:"btn",type:"button",text:"⬆ Import JSON",onclick:function(){fi.click()}}),fi,
  h("button",{class:"btn danger",type:"button",text:"↺ Discard changes & reload saved version",onclick:function(){reloadLatest(false)}})))}],
["raw","Advanced: raw JSON",function(p,d){p.appendChild(h("h2",{text:"Advanced: raw JSON"}));p.appendChild(h("p",{class:"hint",text:"For experts: edit the whole data file directly. Press “Apply to editor” to use your changes."}));
 var ta=h("textarea",{class:"raw",spellcheck:false,value:JSON.stringify(d,null,2)}),err=h("div",{class:"hint"});
 p.appendChild(ta);p.appendChild(err);
 p.appendChild(h("div",{class:"toolbar"},h("button",{class:"btn primary",type:"button",text:"Apply to editor",onclick:function(){try{var j=normalize(JSON.parse(ta.value));var e=validate(j);if(e.length)throw new Error(e.join(" "));state.data=j;touch();ta.value=JSON.stringify(j,null,2);err.textContent="Applied ✓";schedulePreview()}catch(x){err.textContent="⚠ "+x.message;err.style.color="#b3261e"}}}),
  h("button",{class:"btn",type:"button",text:"Format",onclick:function(){try{ta.value=JSON.stringify(JSON.parse(ta.value),null,2);err.textContent="Valid JSON ✓";err.style.color=""}catch(x){err.textContent="⚠ "+x.message;err.style.color="#b3261e"}}})))}]
];
function renderTabs(){var n=$("tabs");n.textContent="";TABS.forEach(function(t){n.appendChild(h("button",{class:"tab"+(state.tab===t[0]?" on":""),type:"button",text:t[1],onclick:function(){state.tab=t[0];renderTabs();renderPanel();window.scrollTo({top:0})}}))})}
function renderPanel(){var p=$("panel");p.textContent="";if(!state.data){p.textContent="Loading…";return}var t=TABS.filter(function(x){return x[0]===state.tab})[0];t[2](p,state.data)}
// ---------- wiring ----------
function isDesk(){return window.matchMedia("(min-width:1100px)").matches}
$("btnPreview").onclick=function(){if(isDesk())document.body.classList.toggle("has-preview");else document.body.classList.add("show-preview");sendPreview()};
$("closePrev").onclick=function(){document.body.classList.remove("show-preview")};
$("btnSave").onclick=function(){save(false)};
$("btnConnect").onclick=function(){connect(false)};
$("token").addEventListener("keydown",function(e){if(e.key==="Enter")connect(false)});
$("btnLogout").onclick=logout;
if(isDesk())document.body.classList.add("has-preview");
var stored=null;try{stored=localStorage.getItem(KEY)}catch(e){}
updateStatus();
if(stored){state.token=stored;$("remember").checked=true;$("connect").hidden=true;loadPublic().then(function(){return connect(true)})}
else loadPublic();
window.__admin={state:state,normalize:normalize,validate:validate,previewData:previewData,rebuild:rebuild,touch:touch,json:function(){return JSON.stringify(state.data,null,2)}};
})();
