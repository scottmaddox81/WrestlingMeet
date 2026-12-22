(async()=>{
const V=17,C=s=>String(s||"").replace(/\s+/g," ").trim(),H=location.hostname;
const box=document.createElement("div");box.style.cssText="position:fixed;z-index:2147483647;left:10px;right:10px;top:10px;background:#fff;color:#16201a;border:2px solid #1d7a3e;border-radius:12px;padding:14px;font:16px/1.4 -apple-system,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3)";
const say=h=>{box.innerHTML=h;if(!box.isConnected)document.body.appendChild(box)};
const btn="background:#1d7a3e;color:#fff;border:0;border-radius:8px;padding:10px 14px;font-weight:600;font-size:15px;margin:8px 8px 0 0";
say("<b>Grab results v"+V+"</b><br>Reading brackets…");
const RES=s=>{s=C(s);let m;
if(!s)return null;
if(/^DFF|^NC\b/i.test(s))return{t:"",d:""};
if(m=s.match(/^TF\s*(.*)$/i))return{t:"TF",d:C(m[1].replace(/[()]/g," "))};
if(m=s.match(/^MD\s*(.*)$/i))return{t:"MD",d:C(m[1])};
if(m=s.match(/^(?:F|Fall|PIN)\b\s*(.*)$/i))return{t:"FALL",d:C(m[1])};
if(/^M?FF|^FOR/i.test(s))return{t:"FORF",d:""};
if(m=s.match(/^(?:INJ|DEF|Inj\.?)\b\s*(.*)$/i))return{t:"DEF",d:C(m[1])};
if(m=s.match(/^DQ\b\s*(.*)$/i))return{t:"DQ",d:C(m[1])};
if(/^BYE/i.test(s))return{t:"BYE",d:""};
if(m=s.match(/^(Dec|SV-?\d*|TB-?\d*|UTB|OT)\b\s*(.*)$/i))return{t:"DEC",d:C((/^dec/i.test(m[1])?"":m[1]+" ")+m[2])};
return{t:"DEC",d:s}};
let SC=null;const plNum=s=>{s=C(s).toUpperCase();if(s==="CHAMPION")return 1;const m=s.match(/^(\d+)(ST|ND|RD|TH)$/);return m?+m[1]:0};
const pool=async(items,f,n,lab)=>{const out=[];let i=0,done=0;await Promise.all(Array.from({length:n},async()=>{while(i<items.length){const k=i++;try{out[k]=await f(items[k])}catch(e){out[k]=null}done++;say("<b>Grab results v"+V+"</b><br>"+(lab||"Reading brackets")+"… "+done+" of "+items.length)}}));return out};
const getDoc=async u=>{const r=await fetch(u,{credentials:"include"});if(!r.ok)throw 0;return r.text()};
let D;
const isU=/usabracketing\.com$/.test(H)||!!document.querySelector("select[name=weight],table[cellpadding='0'],[href*=boutClicked]"),isF=!isU&&(/flowrestling|floarena/.test(H)||!!self.__next_f||document.documentElement.dataset.vertical==="flowrestling");
/* USA Bracketing dual meet page: one row per weight with a "Winner, TEAM over Loser, TEAM (result)" summary and each team's points. */
const usabTok=(document.querySelector("meta[name=csrf-token]")||{}).content||"";
const usabPost=id=>window.jQuery&&jQuery.post?new Promise((ok,no)=>jQuery.post("/api/dashboard/score_summary",{bout_id:id}).done(ok).fail(no)):fetch("/api/dashboard/score_summary",{method:"POST",credentials:"include",headers:{"Content-Type":"application/x-www-form-urlencoded","X-CSRF-TOKEN":usabTok,"X-Requested-With":"XMLHttpRequest"},body:"bout_id="+encodeURIComponent(id)}).then(r=>r.json());
const usabX=(j,an,bn)=>{if(!j||j.status!=="success"||!Array.isArray(j.scores)||!j.bout)return null;const w1=j.bout.wrestler1||{},ln=C(w1.last_name).toLowerCase(),fn=C(w1.first_name).toLowerCase();const has=n=>{n=C(n).toLowerCase();return !!ln&&n.endsWith(ln)&&(!fn||n.startsWith(fn[0]))};const s1=has(an)?"a":has(bn)?"b":"";if(!s1)return null;const s2=s1==="a"?"b":"a";
return j.scores.map(e=>{const q=[C(e.period&&e.period.name),e.clock_seconds==null?null:+e.clock_seconds];const r=[];if(e.score1&&e.score1.id!=null)r.push(q.concat([s1,C(e.score1.name),+e.score1.points||0]));if(e.score2&&e.score2.id!=null)r.push(q.concat([s2,C(e.score2.name),+e.score2.points||0]));if(e.comment!=null)r.push(q.concat(["",C(e.comment),0]));return r}).flat()};
const dualT=isU&&[...document.querySelectorAll("table")].find(t=>t.rows.length>2&&t.rows[0].cells.length>=4&&/^weight$/i.test(C(t.rows[0].cells[0].textContent))&&/summary/i.test(C(t.rows[0].cells[1].textContent)));
if(dualT){const ab=[C(dualT.rows[0].cells[2].textContent),C(dualT.rows[0].cells[3].textContent)];
const h2=document.querySelector("main h2"),tt=C(h2?h2.textContent:"").replace(/^[^:]*:\s*/,"").split(/\s+vs\.?\s+/i);const full=[tt[0]||ab[0],tt[1]||ab[1]];
const rows=[];let fin=[0,0];[...dualT.rows].slice(1).forEach(tr=>{const c=[...tr.cells];if(c.length<3)return;if(/final/i.test(C(c[0].textContent))){fin=[+C(c[c.length-2].textContent)||0,+C(c[c.length-1].textContent)||0];return}if(c.length<4)return;
const a=c[0].querySelector("[href*=boutClicked]"),bm=a&&a.getAttribute("href").match(/boutClicked\('([^']+)'/);const w=C(c[0].textContent),sm=C(c[1].textContent),p=[+C(c[2].textContent)||0,+C(c[3].textContent)||0];
const row={w,bid:bm?bm[1]:"",n1:"",n2:"",win:"",t:"",d:"",p,txt:sm};let m=sm.match(/^(.*?),\s*([^,]+?)\s+over\s+(.*?),\s*([^,(]+?)\s*\((.*)\)\s*$/i);
if(m){const wi=ab.indexOf(C(m[2]))>=0?ab.indexOf(C(m[2])):(p[0]>p[1]?0:p[1]>p[0]?1:-1);if(wi>=0){const W=C(m[1]),L=C(m[3]);row.n1=wi===0?W:L;row.n2=wi===0?L:W;row.win=wi===0?"a":"b";const r=RES(m[5])||{t:"",d:""};row.t=r.t||"DEC";row.d=C(r.d.replace(/\(\s*\)/g,""))}}
else if(m=sm.match(/^(.*?),\s*([^,]+?)\s+(?:received a |won by |by )?(forfeit|ff|bye)/i)){const wi=ab.indexOf(C(m[2]))>=0?ab.indexOf(C(m[2])):(p[0]>p[1]?0:1);if(wi===0)row.n1=C(m[1]);else row.n2=C(m[1]);row.win=wi===0?"a":"b";row.t="FORF"}
else if(/double forfeit|dff/i.test(sm))row.win="dff";rows.push(row)});
const todo=rows.filter(r=>r.bid&&r.t&&r.t!=="FORF");let ok=0;await pool(todo,async r=>{const x=usabX(await usabPost(r.bid),r.n1,r.n2);if(x){r.x=x;ok++}},4,"Getting scoring");SC={asked:todo.length,ok};
const hd=document.querySelector("header h1"),dm=C(hd?hd.textContent:"").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
D={v:V,kind:"dualResults",site:"USA Bracketing",source:location.href.split("?")[0],event:C(hd&&hd.querySelector("div")?hd.querySelector("div").textContent:document.title),date:dm?dm[3]+"-"+dm[1].padStart(2,"0")+"-"+dm[2].padStart(2,"0"):"",teams:full,abbr:ab,rows,final:fin,scoring:SC,saved:new Date().toISOString()};
const T=JSON.stringify(D);say("<b>Grab results v"+V+"</b><br>Dual meet: "+full[0]+" "+fin[0]+", "+full[1]+" "+fin[1]+"<br>"+rows.filter(r=>r.win).length+" bouts, scoring for "+ok+" of "+todo.length+".<br><span style='font-size:14px;color:#5d6a62'>In the scorer: Import results, Paste.</span><br><button style='"+btn+"' id='grC'>Copy</button><button style='"+btn+"' id='grF'>Save file</button><button style='"+btn.replace("#1d7a3e","#5d6a62")+"' id='grX'>Close</button><div id='grM' style='font-size:14px;margin-top:6px'></div>");
const msg=t=>box.querySelector("#grM").textContent=t;const name="dual-"+(full.join(" vs ").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")||"meet")+".json";
box.querySelector("#grC").onclick=()=>{const ok2=()=>msg("Copied. Now paste it in the scorer.");const fb=()=>{const ta=document.createElement("textarea");ta.value=T;ta.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok2()}catch(e){msg("Couldn't copy. Use Save file.")}ta.remove()};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(T).then(ok2,fb):fb()};
box.querySelector("#grF").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([T],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();a.remove();msg("Saved "+name+".")};
box.querySelector("#grX").onclick=()=>box.remove();return}
if(isU){
/* USA Bracketing: each weight's bracket is a grid table. Names sit on lines, results sit just under the winner's line, bout numbers sit beside each bracket box. */
const parse=(doc,label)=>{
const ppl={};
const parts=td=>{const a=[""];const walk=n=>{n.childNodes.forEach(c=>{if(c.nodeType===3)a[a.length-1]+=c.nodeValue;else if(c.nodeName==="BR")a.push("");else walk(c)})};walk(td);return a.map(C).filter(Boolean)};
const grids=[...doc.querySelectorAll("table")].filter(t=>t.getAttribute("cellpadding")==="0"&&!t.parentElement.closest("table[cellpadding='0']"));
const bouts=[];let maxPl=0;
/* Finals (1st and 3rd place) can straddle two grids: one finalist in each half, the place label with the winner beside them. */
const X=[],XB=[],GL=[];
grids.forEach((g,gi)=>{
const occ=new Set(),L={},R={},P={},N=[];GL[gi]=L;
[...g.rows].forEach((tr,r)=>{let c=0;[...tr.cells].forEach(td=>{while(occ.has(r+","+c))c++;const rs=td.rowSpan||1,cs=td.colSpan||1;for(let i=0;i<rs;i++)for(let j=0;j<cs;j++)occ.add((r+i)+","+(c+j));
let ent="";td.querySelectorAll("table td").forEach(x=>{const al=x.getAttribute("align"),va=x.getAttribute("valign"),p0=parts(x),p=p0.length>1&&/^mat\s*\d+$/i.test(p0[0])?p0.slice(1):p0;/* Brackets that show the mat put "Mat 1" above the bout number. */if(!p.length)return;const sp=x.querySelector("span[class^='my-']"),id=sp?sp.className.replace(/^my-/,"").split(" ")[0]:"";const col=c+cs-1;
if(va!=="center"&&al!=="right"&&!id&&ent&&!/^(bye|_|loser of)/i.test(p[0])&&!plNum(p[0])&&!/^(F|Fall|TF|MD|Dec|SV|TB|UTB|OT|M?FF|DFF|Inj|DEF|DQ|NC)\b/i.test(p[0])&&!/^\d+$/.test(p[0])&&ppl[ent]&&!ppl[ent].t){ppl[ent].t=p[0];return}
if(va==="bottom"&&al!=="right"){const e={p,id};if(id&&!/,/.test(p[0])){ent=id;let t="",n=p[0].replace(/^\(\d+\)\s*/,"");const tm=n.match(/\s*\(([^()]*[A-Za-z][^()]*)\)\s*$/);if(tm&&!/^\d+-\d+$/.test(tm[1])){t=tm[1];n=n.slice(0,tm.index)}else if(p[1]&&!/^[A-Z0-9 .&'-]{2,6}$/.test(p[1]))t=p[1];
{const rc=n.search(/\s*\(\d+-\d+\)/);n=rc>=0?n.slice(0,rc):n.replace(/\s+(Fr|So|Jr|Sr)\.$/,"");if(!ppl[id]||!ppl[id].t)ppl[id]={n:C(n),t:C(t)}}}L[col+"|"+(r+rs)]=e}
else if(va==="center"&&plNum(p[0])){const k=plNum(p[0]);X.push({g:gi,pl:k,id,res:p.slice(3).join(" ")||""});maxPl=Math.max(maxPl,k)}
else if(va==="top"&&al==="center"){const k=plNum(p[0]);if(k){P[col+"|"+r]=k;maxPl=Math.max(maxPl,k)}else R[col+"|"+r]=p.join(" ")}
else if((al==="right"||(al==="left"&&va==="center"))&&/^(\d+|_)$/.test(p[0])){const oc=x.querySelector("[onclick*=boutClicked]"),bm=oc&&oc.getAttribute("onclick").match(/boutClicked\('([^']+)'/);N.push({n:p[0],r,c,rs,cs,bid:bm?bm[1]:"",dir:al==="left"?-1:1})}});c+=cs})});
N.forEach(b=>{const col=b.c+b.cs-1,A=L[col+"|"+b.r],B=L[col+"|"+(b.r+b.rs)];if(A&&!B)XB.push({g:gi,n:b.n,bid:b.bid,A,col});if(!A||!B)return;/* The winner's line is the nearest one past the box: to the right, or to the left on the mirrored half of a placement bracket (numbers aligned left). */
let W=null,wy=0,wx=0;for(let d=1;d<=3&&!W;d++){const x=col+d*(b.dir||1);for(let y=b.r+1;y<=b.r+b.rs;y++)if(L[x+"|"+y]){W=L[x+"|"+y];wy=y;wx=x;break}}
bouts.push({g:gi,n:b.n,bid:b.bid,A,B,W,res:W?(R[wx+"|"+wy]||W.p[2]||""):"",pl:W?P[wx+"|"+wy]||0:0})})});
X.forEach(lab=>{const xb=XB.find(q=>q.g===lab.g),PL=GL[lab.g^1];if(!xb||!PL)return;
const B=Object.entries(PL).filter(([k])=>+k.split("|")[0]===xb.col).map(([k,v])=>({r:+k.split("|")[1],v})).sort((x,y)=>x.r-y.r)[0];if(!B)return;
const W=lab.id&&xb.A.id===lab.id?xb.A:lab.id&&B.v.id===lab.id?B.v:null;bouts.push({g:lab.g,n:xb.n,bid:xb.bid,A:xb.A,B:B.v,W,res:lab.res,pl:lab.pl})});
/* State finals brackets put the draw position before the name ("D1 Connor Maddox") and the grade after the school ("Westfield (10)"). */
Object.values(ppl).forEach(q=>{q.n=q.n.replace(/^[A-Z]\d{1,2}\s+(?=\S)/,"");q.t=q.t.replace(/\s*\((?:[6-9]|1[0-2])\)$/,"")});
const who=e=>{if(!e)return{n:"",t:""};if(e.id&&ppl[e.id])return /forfeit/i.test(ppl[e.id].n)?{n:"Forfeit",t:ppl[e.id].t}:ppl[e.id];let s=e.p[0].replace(/^\(\d+\)\s*/,"");const k=s.lastIndexOf(",");if(k>0)s=s.slice(0,k);return{n:/forfeit/i.test(s)?"Forfeit":C(s),t:""}};
const same=(x,y)=>x&&y&&(x.id&&y.id?x.id===y.id:C(x.p[0]).split(",")[0]===C(y.p[0]).split(",")[0]);
const isBye=e=>!!e&&/^bye$/i.test(C(e.p[0]));const out=bouts.map(b=>{const a=who(b.A),c=who(b.B);if(isBye(b.A)!==isBye(b.B)&&b.W){const me=isBye(b.A)?b.B:b.A,x=who(me);return{n:"",br:b.g?"cons":"champ",a:x.n,at:x.t,b:"",bt:"",win:"a",t:"BYE",d:"",pl:0,k:0,next:1}}if(isBye(b.A)||isBye(b.B)||b.n==="_")return{win:""};const win=!b.W||/forfeit/i.test(who(b.W).n)?"":same(b.W,b.A)?"a":same(b.W,b.B)?"b":"";const r=RES(b.res)||{t:"",d:""};return{n:b.n,bid:b.bid,br:b.pl?"place":b.g?"cons":"champ",a:a.n,at:a.t,b:c.n,bt:c.t,win,t:r.t,d:r.d,pl:b.pl,k:+b.n}}).filter(b=>b.win);
out.forEach(b=>{if(b.next){const nx=out.filter(o=>!o.next&&(o.a===b.a||o.b===b.a)&&o.br===b.br).sort((x,y)=>x.k-y.k)[0];b.k=nx?nx.k-.5:0;delete b.next}});
return{w:label,bouts:out,maxPl}};
const sel=document.querySelector("select[name=weight]");const opts=sel?[...sel.options].filter(o=>o.value):[];const cur=opts.find(o=>o.selected);const div=cur?C(cur.text).split(" - ")[0]:"";
const list=opts.filter(o=>!div||C(o.text).split(" - ")[0]===div).map(o=>({u:o.value,label:C(o.text).split(" - ").pop()}));
if(!list.length)list.push({u:location.href,label:C(document.title).split(" - ").pop()});
const docs=await pool(list,async x=>x.u===location.href||(cur&&x.u===cur.value)?document:new DOMParser().parseFromString(await getDoc(x.u),"text/html"),4);
const ws=list.map((x,i)=>docs[i]?parse(docs[i],x.label):null);
const ev=document.querySelector("h1 a");
const ALL=ws.filter(Boolean);let team="";try{team=localStorage.getItem("grabResultsTeam")||""}catch(e){}
/* Scoring for a team, or for wrestlers by name (events like nationals list states, not clubs). */
const findU=q=>{const ks=q.split(",").map(x=>C(x).toLowerCase()).filter(Boolean),out=[];ALL.forEach(w=>w.bouts.forEach(b=>{if(!b.bid||b.t==="FORF")return;const hit=ks.some(k=>[b.at,b.bt,b.a,b.b].some(v=>C(v).toLowerCase()===k));if(hit)out.push(b)}));return out};
team=C(prompt("Grab results: also get the move-by-move scoring? Type your team as this bracket spells it, or wrestlers' full names separated by commas. Leave blank to skip.",team||"Westfield"));
let todoU=team?findU(team):[];for(let n=0;team&&!todoU.length&&n<3;n++){team=C(prompt("No matches found for \""+team+"\". This event may list wrestlers by state or club, not school. Type a wrestler's full name (or several, separated by commas), or leave blank to skip.",""));if(team)todoU=findU(team)}
try{if(team)localStorage.setItem("grabResultsTeam",team)}catch(e){}
if(team){const todo=todoU;
const tok=(document.querySelector("meta[name=csrf-token]")||{}).content||"";
const post=id=>window.jQuery&&jQuery.post?new Promise((ok,no)=>jQuery.post("/api/dashboard/score_summary",{bout_id:id}).done(ok).fail(no)):fetch("/api/dashboard/score_summary",{method:"POST",credentials:"include",headers:{"Content-Type":"application/x-www-form-urlencoded","X-CSRF-TOKEN":tok,"X-Requested-With":"XMLHttpRequest"},body:"bout_id="+encodeURIComponent(id)}).then(r=>r.json());
let got=0;await pool(todo,async b=>{const j=await post(b.bid);if(!j||j.status!=="success"||!Array.isArray(j.scores)||!j.bout)return;
const w1=j.bout.wrestler1||{},ln=C(w1.last_name).toLowerCase(),fn=C(w1.first_name).toLowerCase();const hasA=n=>{n=C(n).toLowerCase();return !!ln&&n.endsWith(ln)&&(!fn||n.startsWith(fn[0]))};
const s1=hasA(b.a)?"a":hasA(b.b)?"b":"";if(!s1)return;const s2=s1==="a"?"b":"a";
b.x=j.scores.map(e=>{const q=[C(e.period&&e.period.name),e.clock_seconds==null?null:+e.clock_seconds];const r=[];if(e.score1&&e.score1.id!=null)r.push(q.concat([s1,C(e.score1.name),+e.score1.points||0]));if(e.score2&&e.score2.id!=null)r.push(q.concat([s2,C(e.score2.name),+e.score2.points||0]));if(e.comment!=null)r.push(q.concat(["",C(e.comment),0]));return r}).flat();got++},4,"Getting scoring");
say("<b>Grab results</b><br>Scoring for "+got+" of "+todo.length+" "+team+" matches.")}
D={v:V,kind:"bracketResults",site:"USA Bracketing",source:location.href,event:C(ev?ev.textContent:document.title.split(" - ")[0]),date:"",division:div,places:Math.max(0,...ws.filter(Boolean).map(w=>w.maxPl)),weights:ws.filter(Boolean).map(w=>({w:w.w,bouts:w.bouts})),missed:ws.filter(w=>!w).length};
}else if(isF){
/* FloWrestling/FloArena: each bracket page carries its bouts as data inside the page. */
const flight=html=>{const a=[];const re=/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;let m;while(m=re.exec(html)){try{a.push(JSON.parse(m[1]))}catch(e){}}return a.join("")};
const grab=(t,key)=>{const i=t.indexOf('"'+key+'":');if(i<0)return null;let j=t.indexOf(":",i)+1;const o=t[j];const cl=o==="["?"]":"}";let d=0,s=false;for(let k=j;k<t.length;k++){const ch=t[k];if(s){if(ch==="\\")k++;else if(ch==='"')s=false;continue}if(ch==='"')s=true;else if(ch===o)d++;else if(ch===cl){d--;if(!d){try{return JSON.parse(t.slice(j,k+1))}catch(e){return null}}}}return null};
/* Flo switches pages without reloading, so the page's own data can still be the first event you opened. Read the current address fresh. */
let curT="";try{curT=flight(await getDoc(location.href))}catch(e){}
if(!/"bouts":\[/.test(curT))curT=(self.__next_f||[]).filter(x=>x&&x[0]===1).map(x=>x[1]).join("")||flight(document.documentElement.outerHTML);
const selId=new URLSearchParams(location.search).get("bracket")||((curT.match(/"selectedBracketId":"([^"]+)"/)||[])[1]);
const opts=grab(curT,"bracketOptions")||{};let list=[],divName="";
const divs=grab(curT,"divisions");
Object.entries(opts).forEach(([dv,arr])=>{if(Array.isArray(arr)&&arr.some(o=>o.bracketId===selId)){list=arr.filter(o=>!o.isDisabled);try{const all=Object.values(divs.divisionContent.divisions).flat();const f=all.find(x=>x.divisionId===dv);divName=f?f.text:""}catch(e){}}});
if(!list.length&&selId)list=[{bracketId:selId,text:(curT.match(/"bracketName":"([^"]+)"/)||[])[1]||""}];
const base=location.origin+location.pathname;
const texts=await pool(list,async o=>o.bracketId===selId?curT:flight(await getDoc(base+"?bracket="+encodeURIComponent(o.bracketId))),4);
/* Flo dual meet events: each bracket "bout" is a whole dual between two teams. Its 14 matches only load when you open the dual, so watch for that once, then ask the same way for the team's other duals. */
if(/"participantType":"team"/.test(curT)){
const EVm=curT.match(/"eventName":"((?:[^"\\]|\\.)*)"/),EVd=curT.match(/"eventStartDate":"(\d{4}-\d\d-\d\d)/);let EVN=C(document.title.split(" - ")[0]);try{if(EVm)EVN=C(JSON.parse('"'+EVm[1]+'"'))}catch(e){}const EVD=EVd?EVd[1]:"";
const seen={},duals=[];list.forEach((o,i)=>{const bs=grab(texts[i]||"","bouts");if(Array.isArray(bs))bs.forEach(b=>{if(!b||!b.top||!b.bottom||seen[b.id])return;seen[b.id]=1;duals.push({id:String(b.id||""),n:C(b.matchNumber),round:C(b.roundName),mat:C(o.text),A:C(b.top.name||b.top.displayName),B:C(b.bottom.name||b.bottom.displayName),fa:+b.top.score||0,fb:+b.bottom.score||0,done:!!(b.top.winner||b.bottom.winner)||b.state==="completed"})})});
const teams=[...new Set(duals.flatMap(d=>[d.A,d.B]).filter(Boolean))].sort();
let who="";try{who=localStorage.getItem("grabResultsTeam")||""}catch(e){}
const isT=(t,k)=>{t=C(t).toLowerCase();return !!k&&(t===k||t.startsWith(k+" "))};
who=C(prompt("Grab results: this is a dual meet event. Which team's duals? Type the team as Flo spells it.",who||"Westfield"));
let mine=duals.filter(d=>d.done&&(isT(d.A,who.toLowerCase())||isT(d.B,who.toLowerCase())));
if(!who||!mine.length){say("<b>Grab results v"+V+"</b><br>"+(who?"No finished duals found for "+who+".":"No team typed.")+"<br><span style='font-size:14px;color:#5d6a62'>Teams here: "+teams.join(", ")+"</span><br><button style='"+btn+"' id='grX'>Close</button>");box.querySelector("#grX").onclick=()=>box.remove();return}
try{localStorage.setItem("grabResultsTeam",who)}catch(e){}
/* Reading one dual's matches from whatever the page loads: any list of bouts that each carry a weight and two sides. */
const roots=t=>{const out=[];t=String(t||"");try{out.push(JSON.parse(t))}catch(e){t.split("\n").forEach(line=>{const i=line.indexOf(":");if(i<0)return;try{out.push(JSON.parse(line.slice(i+1)))}catch(e2){}})}return out};
const SK=[["top","bottom"],["topParticipant","bottomParticipant"],["topAthlete","bottomAthlete"],["topWrestler","bottomWrestler"],["home","away"],["participant1","participant2"],["wrestler1","wrestler2"],["athlete1","athlete2"]];
const sidesOf=x=>{for(const[a,b]of SK)if(x[a]&&x[b]&&typeof x[a]==="object"&&typeof x[b]==="object")return[x[a],x[b]];return null};
const nmOf=o=>{if(!o||typeof o!=="object")return"";let s=o.displayName||o.name||o.fullName||"";if(!s&&(o.firstName||o.lastName))s=(o.firstName||"")+" "+(o.lastName||"");if(s&&typeof s==="string")return C(s);for(const k of["athlete","wrestler","participant","entry","person"])if(o[k]){const x=nmOf(o[k]);if(x)return x}return""};
const tmOf=o=>{if(!o||typeof o!=="object")return"";const t=o.team||o.teamName||o.displayTeamName||o.schoolName||"";if(typeof t==="string")return C(t);if(t&&typeof t==="object")return C(t.name||t.displayName||"");for(const k of["athlete","wrestler","participant","entry"])if(o[k]){const x=tmOf(o[k]);if(x)return x}return""};
const num3=v=>{const m=String(v==null?"":v).match(/\b(\d{2,3})\b/);return m&&+m[1]>=60&&+m[1]<=300?+m[1]:0};
const wtOf=(x,d)=>{if(!x||typeof x!=="object"||d>2)return 0;for(const[k,v]of Object.entries(x)){if(!/weight/i.test(k))continue;if(typeof v==="number"||typeof v==="string"){const w=num3(v);if(w)return w}else if(v&&typeof v==="object"){const w=num3(v.name||v.text||v.label||v.displayName||v.value||v.weight)||wtOf(v,d+1);if(w)return w}}return 0};
const prims=(o,d,out)=>{if(o==null||d>3)return out;if(typeof o!=="object"){if(typeof o==="string"&&o.length<60||typeof o==="number")out.add(String(o));return out}Object.values(o).forEach(v=>prims(v,d+1,out));return out};
const deepKey=(o,re,d)=>{if(!o||typeof o!=="object"||d>2)return undefined;for(const[k,v]of Object.entries(o))if(re.test(k)&&(typeof v!=="object"||v===null))return v;for(const v of Object.values(o))if(v&&typeof v==="object"&&!Array.isArray(v)){const r=deepKey(v,re,d+1);if(r!==undefined)return r}return undefined};
const isWin=(x,s,i,o)=>{const b=deepKey(s,/^(is_?)?(winner|won|win|victor)$|^isWinning$|^winning$/i,0);if(b===true||b==="true"||b===1)return true;if(b===false||b==="false"||b===0)return false;
const ps=prims(s,0,new Set),po=prims(o,0,new Set);for(const[k,v]of Object.entries(x)){if(!/winner|winning|victor/i.test(k)||/type|method|label|name$/i.test(k))continue;if(v==null)continue;
if(typeof v==="object"){const vs=[...prims(v,1,new Set)];if(vs.some(z=>ps.has(z)&&!po.has(z)))return true;continue}const z=String(v),zl=z.toLowerCase();
if(zl===(i?"bottom":"top")||zl===(i?"away":"home")||zl===String(i+1))return true;if(ps.has(z)&&!po.has(z))return true}return false};
const scoreOf=(x,s,i)=>{const P=i?"(bottom|away)":"(top|home)";for(const re of[new RegExp("^"+P+"(Wrestler|Athlete|Participant)?Score$","i"),new RegExp("^"+P+"(?!.*team).*score$","i")]){const k=Object.keys(x).find(k=>re.test(k));if(k&&x[k]!=null&&x[k]!==""&&!isNaN(+x[k]))return +x[k]}const v=deepKey(s,/^(score|points|matchScore|finalScore|totalPoints|totalScore)$/i,0);if(v!=null&&v!==""&&!isNaN(+v))return +v;return null};
const boutsIn=t=>{let best=null;const vis=new Set();const walk=(o,d)=>{if(!o||typeof o!=="object"||d>14||vis.has(o))return;vis.add(o);if(Array.isArray(o)){const ok=o.filter(x=>x&&typeof x==="object"&&!Array.isArray(x)&&sidesOf(x)&&wtOf(x,0));if(ok.length>=3&&(!best||ok.length>best.length))best=ok;o.forEach(x=>walk(x,d+1));return}Object.values(o).forEach(v=>walk(v,d+1))};roots(t).forEach(r=>walk(r,0));return best};
const rowOf=(x,d)=>{const sd=sidesOf(x);let[a,b]=sd;let ia=0;const ta=tmOf(a),tb=tmOf(b);if((ta&&isT(ta,d.B.toLowerCase())&&!isT(ta,d.A.toLowerCase()))||(tb&&isT(tb,d.A.toLowerCase())&&!isT(tb,d.B.toLowerCase()))){[a,b]=[b,a];ia=1}
const sideOfId=v=>{if(v==null||v==="")return -1;for(const[k,z]of Object.entries(x)){if(/winner/i.test(k)||z!==v)continue;if(/^(top|home)/i.test(k))return 0;if(/^(bottom|away)/i.test(k))return 1}return -1};
let wi=-1;for(const[k,v]of Object.entries(x))if(/^winner.*id$/i.test(k)&&wi<0)wi=sideOfId(v);
if(wi<0){const tp=+x.topTeamScore,bp=+x.bottomTeamScore;if(!isNaN(tp)&&!isNaN(bp)&&tp!==bp&&(tp===0||bp===0))wi=tp>bp?0:1}
let wa,wb;if(wi>=0){wa=(wi===0)!==!!ia;wb=!wa}else{wa=isWin(x,a,ia,b);wb=isWin(x,b,1-ia,a)}let lab=x.winType||x.resultLabel||x.result||x.resultType||x.decisionType||x.victoryType||"";if(lab&&typeof lab==="object")lab=lab.abbreviation||lab.shortName||lab.name||lab.code||"";lab=C(lab).toUpperCase();
const r=RES(lab==="F"?"F":lab)||{t:"",d:""};const ck=x.clock&&typeof x.clock==="object"?x.clock:{};let tm=C(ck.time||x.time||x.fallTime||"");if(!/^\d+:\d\d$/.test(tm)){const tv=deepKey(x,/^(fallTime|time|clockTime|resultTime|elapsed)$/i,0);tm=/^\d+:\d\d$/.test(C(tv))?C(tv):""}
let sa=scoreOf(x,a,ia),sb=scoreOf(x,b,1-ia);const resSc=String(x.result||"").match(/(\d+)\s*-\s*(\d+)/);sa=+sa||0;sb=+sb||0;
let win=wa&&!wb?"a":wb&&!wa?"b":"";if(win&&!sa&&!sb&&resSc){const hi=+resSc[1],lo=+resSc[2];if(win==="a"){sa=hi;sb=lo}else{sa=lo;sb=hi}}if(!win&&/^DFF/.test(lab))win="dff";if(!win&&r.t==="FORF"){const na=nmOf(a),nb=nmOf(b);if(!na&&nb)win="b";else if(na&&!nb)win="a"}if(!win&&["DEC","MD","TF"].includes(r.t)&&sa!==sb)win=sa>sb?"a":"b";
let dd="";const W=win==="a"?[sa,sb]:[sb,sa];if(["DEC","MD","TF"].includes(r.t)&&(sa||sb))dd=W[0]+"-"+W[1];if((r.t==="FALL"||r.t==="TF")&&tm)dd=C(dd+" "+tm);if(r.t==="DEC"&&/^(SV|TB|UTB|OT)/i.test(ck.period||""))dd=C(dd+" "+ck.period);if(!dd&&r.d&&r.t!=="DEC")dd=r.d;
return{id:String(x.id||x.boutId||""),w:String(wtOf(x,0)),n1:nmOf(a),n2:nmOf(b),win,t:win==="dff"?"":(r.t||"DEC"),d:dd,p:[0,0],txt:lab}};
/* Backup: read the dual that's open on screen, row by row. */
const domRows=()=>{const leaf=[...document.querySelectorAll("body *")].filter(e=>!e.children.length);const tag=leaf.find(e=>/^Dual\s*#\s*\d+$/i.test(C(e.textContent)));if(!tag)return null;const n=C(tag.textContent).replace(/\D/g,"");
let p=tag;while(p&&p!==document.body&&(String(p.innerText||"").match(/\b\d{2,3}\s*lbs\b/gi)||[]).length<3)p=p.parentElement;if(!p||p===document.body)return null;
const badges=[...p.querySelectorAll("*")].filter(e=>!e.children.length&&/^\d{2,3}\s*lbs$/i.test(C(e.textContent)));const cnt=e=>badges.filter(x=>e.contains(x)).length;
const resRe=/^(F|FALL|PIN|TF|MD|DEC|M?FF|FOR|DFF|INJ|DEF|DQ|NC|SV|TB|UTB|OT|BYE)\b/i;
const sat=bx=>{let best=0;[bx,...bx.querySelectorAll("*")].forEach(e=>{const cn=String(e.className&&e.className.baseVal!=null?e.className.baseVal:e.className||"");if(/winner/i.test(cn)){best=2;return}const cs=getComputedStyle(e);const bl=parseFloat(cs.borderLeftWidth)>0&&cs.borderLeftStyle!=="none",bt=parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=="none";for(const c of[bl?cs.borderLeftColor:"",bt?cs.borderTopColor:"",cs.backgroundColor]){const m=String(c).match(/\d+(\.\d+)?/g);if(!m||m.length<3||(m[3]!=null&&+m[3]<0.2))continue;const v=m.slice(0,3).map(Number);if(Math.max(...v)-Math.min(...v)>70)best=Math.max(best,1)}});return best};
const rows=badges.map(bd=>{let r=bd;while(r.parentElement&&r.parentElement!==p&&cnt(r.parentElement)===1)r=r.parentElement;
const lines=[...r.querySelectorAll("*")].filter(e=>!e.children.length).map(e=>C(e.textContent)).filter(Boolean);const rest=lines.filter(x=>x!=="-"&&!/^\d{2,3}\s*lbs$/i.test(x));const lab=C(rest.find(x=>resRe.test(x))||"");const names=rest.filter(x=>x!==lab&&!/^\d+$/.test(x)&&!/^(w|winner)$/i.test(x));const sc=rest.filter(x=>/^\d+$/.test(x)).map(Number);
const els=names.slice(0,2).map(nm=>[...r.querySelectorAll("*")].find(e=>!e.children.length&&C(e.textContent)===nm));
const box=(e,o)=>{let q=e;while(q&&q.parentElement&&q.parentElement!==r&&!(o&&q.parentElement.contains(o)))q=q.parentElement;return q};
const bx=[els[0]&&box(els[0],els[1]),els[1]&&box(els[1],els[0])];const s0=bx[0]?sat(bx[0]):0,s1=bx[1]?sat(bx[1]):0;
const rr=RES(lab)||{t:"",d:""};const sa=sc[0]||0,sb=sc[1]||0;
let win=s0>s1?"a":s1>s0?"b":"";if(!win&&/^DFF/i.test(lab))win="dff";if(!win&&sa!==sb)win=sa>sb?"a":"b";
let dd="";const W=win==="a"?[sa,sb]:[sb,sa];if(["DEC","MD","TF"].includes(rr.t)&&(sa||sb))dd=W[0]+"-"+W[1];if((rr.t==="FALL"||rr.t==="TF")&&rr.d)dd=C(dd+" "+rr.d);
return{w:C(bd.textContent).replace(/\D/g,""),n1:names[0]||"",n2:names[1]||"",win,t:win==="dff"?"":(rr.t||"DEC"),d:dd,p:[0,0],txt:lab,how:s0!==s1?"style":"score"}});
return{n,rows}};
const PTS={FALL:6,FORF:6,DEF:6,DQ:6,TF:5,MD:4,DEC:3};
const mk=(d,rows,how)=>{/* Any match still missing a winner: if only one way of filling them in gives Flo's final team score, use it. */
const unk=rows.filter(r=>!r.win&&PTS[r.t]);if(unk.length&&unk.length<=16){const kn=[0,0];rows.forEach(r=>{const q=PTS[r.t]||0;if(r.win==="a")kn[0]+=q;else if(r.win==="b")kn[1]+=q});let sol=null,cnt=0;for(let m=0;m<(1<<unk.length)&&cnt<2;m++){let A=kn[0],B=kn[1];unk.forEach((r,k)=>{if(m>>k&1)B+=PTS[r.t];else A+=PTS[r.t]});if(A===d.fa&&B===d.fb){cnt++;sol=m}}
if(cnt===1)unk.forEach((r,k)=>{r.win=sol>>k&1?"b":"a";r.how="team score"})}
rows.forEach(r=>{const q=PTS[r.t]||0;r.p=r.win==="a"?[q,0]:r.win==="b"?[0,q]:[0,0]});const tot=rows.reduce((s,r)=>[s[0]+r.p[0],s[1]+r.p[1]],[0,0]);
return{v:V,kind:"dualResults",site:"FloWrestling",source:location.origin+location.pathname+"#dual-"+(d.id||d.n),event:EVN+(d.round?" · "+d.round:""),date:EVD,teams:[d.A,d.B],abbr:[d.A,d.B],rows:rows.filter(r=>r.w),final:[d.fa,d.fb],scoring:null,how,adds:tot[0]===d.fa&&tot[1]===d.fb,saved:new Date().toISOString()}};
/* Watch what the page loads when a dual opens. */
const of=window.fetch;let done;const got=new Promise(r=>done=r);
window.fetch=function(u,o){const pr=of.apply(this,arguments);try{const url=typeof u==="string"?u:(u&&u.url)||String(u);const h={};const hs=(o&&o.headers)||(u&&u.headers);if(hs)new Headers(hs).forEach((v,k)=>{h[k]=v});const body=o&&o.body!=null?o.body:null;const meth=(o&&o.method)||(u&&u.method)||"GET";
pr.then(r=>r.clone().text().then(t=>{const bs=boutsIn(t);if(bs)done({url,h,body,meth,bs})},()=>{}),()=>{})}catch(e){}return pr};
say("<b>Grab results v"+V+"</b><br>Found "+mine.length+" "+who+" dual"+(mine.length===1?"":"s")+": "+mine.map(d=>"#"+d.n+" vs "+(isT(d.A,who.toLowerCase())?d.B:d.A)).join(", ")+".<br><b>Now tap one of them on the bracket</b> so its matches open (switch mats if you need to). If one is already open, close it and tap it again.<br><button style='"+btn+"' id='grO'>Use the one that's open</button><button style='"+btn.replace("#1d7a3e","#5d6a62")+"' id='grS'>Cancel</button>");box.style.top="auto";box.style.bottom="10px";
const cap=await Promise.race([got,new Promise(r=>{box.querySelector("#grO").onclick=()=>r("dom");box.querySelector("#grS").onclick=()=>r(null)})]);window.fetch=of;box.style.top="10px";box.style.bottom="auto";
if(!cap){box.remove();return}
const outD=[],fails=[];let info="";
if(cap==="dom"){const dr=domRows();const d=dr&&mine.find(x=>x.n===dr.n)||dr&&duals.find(x=>x.n===dr.n);if(!dr||!dr.rows.length||!d){say("<b>Grab results v"+V+"</b><br>Couldn't find an open dual on the page. Tap a dual so its matches show, then tap the bookmark again.<br><button style='"+btn+"' id='grX'>Close</button>");box.querySelector("#grX").onclick=()=>box.remove();return}outD.push(mk(d,dr.rows,"screen"));info="Read from the screen."}
else{let bodyT=typeof cap.body==="string"?cap.body:"",form=0;if(!bodyT&&cap.body&&cap.body.forEach){const f=[];cap.body.forEach((v,k)=>f.push([k,String(v)]));bodyT=JSON.stringify(f);form=1}
const inReq=d=>!!d.id&&(bodyT.includes(d.id)||cap.url.includes(d.id));let d0=duals.find(inReq);
if(!d0){await new Promise(r=>setTimeout(r,800));const dr=domRows();if(dr)d0=duals.find(x=>x.n===dr.n)}
if(!d0&&mine.length===1)d0=mine[0];
if(!d0){say("<b>Grab results v"+V+"</b><br>Got the matches but couldn't tell which dual they belong to. Close the dual, tap the bookmark again, and use the one that's open.<br><button style='"+btn+"' id='grX'>Close</button>");box.querySelector("#grX").onclick=()=>box.remove();return}
outD.push(mk(d0,cap.bs.map(x=>rowOf(x,d0)),"data"));try{const rx=cap.bs.find(x=>!/FOR/i.test(JSON.stringify(x).slice(0,0)+String(x.winType||"")))||cap.bs[0];outD[0].raw=JSON.stringify(rx).slice(0,4000)}catch(e){}
const rest=mine.filter(d=>d.id!==d0.id);
if(rest.length&&inReq(d0)){await pool(rest,async d=>{const sw=s=>s.split(d0.id).join(d.id);let body=null;if(cap.body!=null){body=sw(bodyT);if(form){const fd=new FormData;JSON.parse(body).forEach(([k,v])=>fd.append(k,v));body=fd}}
const r=await of(sw(cap.url),{method:cap.meth,credentials:"include",headers:cap.h,body:cap.meth==="GET"?undefined:body});const bs=boutsIn(await r.text());if(!bs){fails.push(d);return}outD.push(mk(d,bs.map(x=>rowOf(x,d)),"data"))},3,"Getting duals")}
else fails.push(...rest)}
/* Move-by-move scoring: Flo loads it when a match is opened. Watch for that once (you tap a match in the open dual), then ask the same way for every other match. */
const scR=[];outD.forEach(D=>D.rows.forEach(r=>{if(r.id&&(r.win==="a"||r.win==="b")&&r.t!=="FORF")scR.push(r)}));let SCD=null;
if(scR.length){const rsc=t=>{for(const line of String(t).split("\n")){const i=line.indexOf(":");if(i<0)continue;try{const j=JSON.parse(line.slice(i+1));if(j&&j.bout&&Array.isArray(j.transcript))return j}catch(e){}}return null};
const of2=window.fetch;let dn;const gt=new Promise(r=>dn=r);
window.fetch=function(u,o){const pr=of2.apply(this,arguments);try{const h={};if(o&&o.headers)new Headers(o.headers).forEach((v,k)=>{h[k]=v});if(o&&o.body!=null)pr.then(r=>r.clone().text().then(t=>{const j=rsc(t);if(j)dn({url:typeof u==="string"?u:u.url,h,body:o.body,meth:o.method||"POST",j})},()=>{}),()=>{})}catch(e){}return pr};
say("<b>Grab results v"+V+"</b><br>Got "+outD.length+" dual"+(outD.length===1?"":"s")+". <b>For takedowns, escapes and near falls, tap any finished match in the open dual</b> so its scoring shows. The rest will follow.<br><button style='"+btn.replace("#1d7a3e","#5d6a62")+"' id='grS'>Skip scoring</button>");box.style.top="auto";box.style.bottom="10px";
const c2=await Promise.race([gt,new Promise(r=>box.querySelector("#grS").onclick=()=>r(null))]);window.fetch=of2;box.style.top="10px";box.style.bottom="auto";
SCD={asked:scR.length,ok:0,tapped:!!c2};
if(c2){const cid=String(c2.j.bout.id||"");let bodyT=typeof c2.body==="string"?c2.body:"",form=0;if(!bodyT&&c2.body&&c2.body.forEach){const f=[];c2.body.forEach((v,k)=>f.push([k,String(v)]));bodyT=JSON.stringify(f);form=1}
const key=[cid,...scR.map(r=>r.id)].find(k=>k&&(bodyT.includes(k)||c2.url.includes(k)))||"";SCD.key=key?(key===cid?"result id":"dual match id"):"none";
const last=n=>C(n).toLowerCase().split(" ").pop();
if(key)await pool(scR,async r=>{let j;if(r.id===key||r.id===cid)j=c2.j;else{const sw=x=>x.split(key).join(r.id);let body=sw(bodyT);if(form){const fd=new FormData;JSON.parse(body).forEach(([k,v])=>fd.append(k,v));body=fd}
const rs=await of2(sw(c2.url),{method:c2.meth,credentials:"include",headers:c2.h,body});j=rsc(await rs.text());if(!j)return;const jid=String(j.bout.id||"");if(key===cid?jid!==r.id:jid===cid)return}
const ta=j.topAthlete||{},tl=C(ta.lastName||"").toLowerCase()||last((ta.firstName||"")+" "+(ta.lastName||""));const top=tl&&last(r.n2)===tl&&last(r.n1)!==tl?"b":"a",bot=top==="a"?"b":"a";
const x=[];j.transcript.forEach(e=>{[[e.topEventParticipantEntry,top],[e.bottomEventParticipantEntry,bot]].forEach(([en,sd])=>{if(!en||en.isNotice)return;const id=String(en.entryTypeId||"");let nm=C(en.entryTypeName);const nf=id.match(/near-?fall-(\d)/i);if(nf)nm="Nearfall "+nf[1];
const pm=String(e.periodType||"").match(/^period-(\d)$/);x.push([en.isChoice&&pm?"Choice "+pm[1]:C(e.periodName),e.clock==null?null:+e.clock,sd,nm,+en.points||0])})});
r.x=x;SCD.ok++},4,"Getting scoring")}}
outD.forEach(D=>{D.scoring=SCD});
outD.sort((a,b)=>a.source.localeCompare(b.source));
const T=JSON.stringify(outD.length===1?outD[0]:{v:V,kind:"dualSet",site:"FloWrestling",event:EVN,date:EVD,duals:outD,saved:new Date().toISOString()});
const line=x=>x.teams[0]+" "+x.final[0]+", "+x.teams[1]+" "+x.final[1]+" · "+x.rows.length+" bouts"+(x.adds?"":" <span style='color:#a86400'>(points don't add up, check it)</span>");
say("<b>Grab results v"+V+"</b><br>"+outD.map(line).join("<br>")+(fails.length?"<br><span style='color:#a86400'>Couldn't get: "+fails.map(d=>"#"+d.n).join(", ")+". Open each one and grab it on its own.</span>":"")+(SCD?"<br>Scoring: "+(SCD.tapped?SCD.ok+" of "+SCD.asked+" matches":"skipped"):"")+(info?"<br><span style='font-size:14px;color:#5d6a62'>"+info+"</span>":"")+"<br><span style='font-size:14px;color:#5d6a62'>In the scorer: Import results, Paste.</span><br><button style='"+btn+"' id='grC'>Copy</button><button style='"+btn+"' id='grF'>Save file</button><button style='"+btn.replace("#1d7a3e","#5d6a62")+"' id='grX'>Close</button><div id='grM' style='font-size:14px;margin-top:6px'></div>");
const msg=t=>box.querySelector("#grM").textContent=t;const name="duals-"+(EVN.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")||"event")+".json";
box.querySelector("#grC").onclick=()=>{const ok2=()=>msg("Copied. Now paste it in the scorer.");const fb=()=>{const ta=document.createElement("textarea");ta.value=T;ta.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok2()}catch(e){msg("Couldn't copy. Use Save file.")}ta.remove()};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(T).then(ok2,fb):fb()};
box.querySelector("#grF").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([T],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();a.remove();msg("Saved "+name+".")};
box.querySelector("#grX").onclick=()=>box.remove();return}
let maxPl=0;
const ws=list.map((o,i)=>{const t=texts[i];if(!t)return null;const bouts=grab(t,"bouts");if(!Array.isArray(bouts))return null;
const by={};bouts.forEach(b=>by[b.id]=b);const cons=new Set();bouts.forEach(b=>{if(b.loserTo)cons.add(b.loserTo)});let ch=true;while(ch){ch=false;bouts.forEach(b=>{if(cons.has(b.id)&&b.winnerTo&&!cons.has(b.winnerTo)){cons.add(b.winnerTo);ch=true}})}
/* Bout numbers jump around between days, so order a wrestler's matches by round: a bout comes after every bout that feeds it. */const feed={};bouts.forEach(b=>[b.winnerTo,b.loserTo].forEach(t=>{if(t)(feed[t]=feed[t]||[]).push(b.id)}));const dm={};const dep=b=>{if(dm[b.id]!=null)return dm[b.id];dm[b.id]=0;let d=0;(feed[b.id]||[]).forEach(i=>{if(by[i])d=Math.max(d,dep(by[i])+1)});return dm[b.id]=d};
const out=[];bouts.forEach(b=>{const T=b.top,B=b.bottom;if(!T&&!B)return;const pl=parseInt(b.placementLabel)||0;if(pl)maxPl=Math.max(maxPl,pl);
const br=pl?"place":cons.has(b.id)?"cons":"champ";const k=dep(b)*1e5+(+b.matchNumber||0);
if(!T||!B){const x=T||B;if(b.state==="bye"||/BYE/i.test(b.winType||""))out.push({n:"",br,a:C(x.name||x.displayName),at:C(x.team),b:"",bt:"",win:"a",t:"BYE",d:"",pl:0,k});return}
if(!(T.winner||B.winner))return;const W=T.winner?T:B,Lz=T.winner?B:T;const wt=String(b.winType||"").toUpperCase();
const r=RES(wt==="F"?"F":wt)||{t:"DEC",d:""};const ck=b.clock||{};let d="";
if(["DEC","MD","TF"].includes(r.t)&&(W.score||Lz.score))d=W.score+"-"+Lz.score;
if((r.t==="FALL"||r.t==="TF")&&ck.time)d=C(d+" "+ck.time);
if(r.t==="DEC"&&/^(SV|TB|UTB|OT)/i.test(ck.period||""))d=C(d+" "+ck.period);
if(!r.t)return;out.push({id:b.id,n:C(b.matchNumber),br,a:C(T.name||T.displayName),at:C(T.team),b:C(B.name||B.displayName),bt:C(B.team),win:T.winner?"a":"b",t:r.t,d,pl,k})});
return{w:C(o.text),bouts:out}});
/* Move-by-move scoring: Flo loads it when a match is opened. Watch for that once (you tap a match), then ask the same way for each of your matches. */
let who="";try{who=localStorage.getItem("grabResultsWho")||""}catch(e){}
who=C(prompt("Grab results: also get the move-by-move scoring? Type your team as this bracket spells it, or wrestlers' names separated by commas. Leave blank to skip.",who||"Westfield"));try{localStorage.setItem("grabResultsWho",who)}catch(e){}
const find=w=>{const keys=w.toLowerCase().split(/\s*,\s*/).filter(Boolean),t=[];ws.forEach(x=>x&&x.bouts.forEach(b=>{if(b.id&&b.t!=="BYE"&&b.t!=="FORF"&&[b.a,b.at,b.b,b.bt].some(v=>keys.includes(C(v).toLowerCase())))t.push(b)}));return t};
let todo=who?find(who):[];for(let n=0;who&&!todo.length&&n<3;n++){who=C(prompt("No matches found for \""+who+"\" in this event. This event may list wrestlers by state or club, not school. Type a wrestler's full name (or several, separated by commas), or leave blank to skip.",""));if(who){todo=find(who);try{localStorage.setItem("grabResultsWho",who)}catch(e){}}}
if(who){
const rsc=t=>{for(const line of String(t).split("\n")){const i=line.indexOf(":");if(i<0)continue;try{const j=JSON.parse(line.slice(i+1));if(j&&j.bout&&Array.isArray(j.transcript))return j}catch(e){}}return null};
if(todo.length){const of=window.fetch;let done;const got=new Promise(r=>done=r);
window.fetch=function(u,o){const pr=of.apply(this,arguments);try{const h={};if(o&&o.headers)new Headers(o.headers).forEach((v,k)=>{h[k]=v});if(h["next-action"]&&o&&o.body!=null)pr.then(r=>r.clone().text().then(t=>{const j=rsc(t);if(j)done({url:typeof u==="string"?u:u.url,h,body:o.body,j})},()=>{}),()=>{})}catch(e){}return pr};
say("<b>Grab results</b><br>Found "+todo.length+" matches for "+who+". <b>Now tap any finished match on the bracket</b> so its scoring opens, and the rest will follow.<br><button style='"+btn.replace("#1d7a3e","#5d6a62")+"' id='grS'>Skip scoring</button>");box.style.top="auto";box.style.bottom="10px";
const cap=await Promise.race([got,new Promise(r=>box.querySelector("#grS").onclick=()=>r(null))]);window.fetch=of;box.style.top="10px";box.style.bottom="auto";
SC={asked:todo.length,tapped:!!cap,ok:0,fail:0};
if(cap){const cid=String(cap.j.bout.id||""),cnum=String(cap.j.bout.boutNumber||"");let ok=0;
/* The page may ask by the bracket's own bout id, the match id it gets back, or the bout number. Find which one is in the request. */
let bodyT=typeof cap.body==="string"?cap.body:"";if(!bodyT&&cap.body&&cap.body.forEach){const f=[];cap.body.forEach((v,k)=>f.push([k,String(v)]));bodyT=JSON.stringify(f);SC.form=1}
const mine=[];ws.forEach(w=>w&&w.bouts.forEach(b=>{if(b.id&&b.n===cnum)mine.push(b.id)}));
const key=[cid,...mine].find(k=>k&&bodyT.includes(k))||"";SC.key=key?(key===cid?"result id":"bracket id"):(cnum&&bodyT.includes('"'+cnum+'"')?"number":"none");SC.body=bodyT.slice(0,300);SC.hdr=Object.keys(cap.h).join(",");
await pool(todo,async b=>{let bt=bodyT;if(key&&key!==cid)bt=bt.split(key).join(b.id);else if(key)bt=bt.split(key).join(b.id);else if(SC.key==="number")bt=bt.split('"'+cnum+'"').join('"'+b.n+'"');else{SC.fail++;return}
let body=bt;if(SC.form){const fd=new FormData;JSON.parse(bt).forEach(([k,v])=>fd.append(k,v));body=fd}
const r=await of(cap.url,{method:"POST",credentials:"include",headers:cap.h,body});const txt=await r.text();const j=rsc(txt);if(!j||!j.bout||(j.bout.id!==b.id&&String(j.bout.boutNumber||"")!==b.n)){SC.fail++;if(!SC.sample)SC.sample=r.status+" "+txt.slice(0,300);return}SC.ok++;
const tn=C(((j.topAthlete||{}).firstName||"")+" "+((j.topAthlete||{}).lastName||"")).toLowerCase(),top=tn&&tn===C(b.b).toLowerCase()?"b":"a",bot=top==="a"?"b":"a";
const x=[];j.transcript.forEach(e=>{[[e.topEventParticipantEntry,top],[e.bottomEventParticipantEntry,bot]].forEach(([en,sd])=>{if(!en||en.isNotice)return;const id=String(en.entryTypeId||"");let nm=C(en.entryTypeName);const nf=id.match(/near-?fall-(\d)/i);if(nf)nm="Nearfall "+nf[1];
const pm=String(e.periodType||"").match(/^period-(\d)$/);x.push([en.isChoice&&pm?"Choice "+pm[1]:C(e.periodName),e.clock==null?null:+e.clock,sd,nm,+en.points||0])})});
b.x=x;ok++},4,"Getting scoring");
say("<b>Grab results</b><br>Scoring for "+ok+" of "+todo.length+" matches.")}}}else SC={asked:0,who}
const ev=curT.match(/"eventName":"((?:[^"\\]|\\.)*)"/),dt=curT.match(/"eventStartDate":"(\d{4}-\d\d-\d\d)/);
D={scoring:SC,v:V,kind:"bracketResults",site:"FloWrestling",source:location.href,event:ev?C(JSON.parse('"'+ev[1]+'"')):C(document.title.split(" - ")[0]),date:dt?dt[1]:"",division:divName,places:maxPl,weights:ws.filter(Boolean),missed:ws.filter(w=>!w).length};
}else{say("<b>Grab results</b><br>Open a bracket page on USA Bracketing or FloWrestling first.<br><button style='"+btn+"' id='grX'>Close</button>");box.querySelector("#grX").onclick=()=>box.remove();return}
const nb=D.weights.reduce((a,w)=>a+w.bouts.length,0);
if(!nb){say("<b>Grab results</b><br>No finished matches found on this page. Open one weight's bracket (not the event home page) and try again.<br><button style='"+btn+"' id='grX'>Close</button>");box.querySelector("#grX").onclick=()=>box.remove();return}
D.saved=new Date().toISOString();
const T=JSON.stringify(D);
const name="results-"+(D.event.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")||"event")+".json";
say("<b>Grab results v"+V+"</b><br>"+D.event+(D.division?" · "+D.division:"")+"<br>"+D.weights.length+" weights, "+nb+" matches"+(D.missed?" ("+D.missed+" weights couldn't be read)":"")+"."+(D.scoring&&D.scoring.asked?"<br>Scoring: "+(D.scoring.tapped===false?"skipped":D.scoring.ok+" of "+D.scoring.asked+" matches"):"")+"<br><span style='font-size:14px;color:#5d6a62'>In the scorer: Tournaments → Import results → Paste.</span><br><button style='"+btn+"' id='grC'>Copy</button><button style='"+btn+"' id='grF'>Save file</button><button style='"+btn.replace("#1d7a3e","#5d6a62")+"' id='grX'>Close</button><div id='grM' style='font-size:14px;margin-top:6px'></div>");
const msg=t=>box.querySelector("#grM").textContent=t;
box.querySelector("#grC").onclick=()=>{const ok=()=>msg("Copied. Now paste it in the scorer.");const fb=()=>{const ta=document.createElement("textarea");ta.value=T;ta.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok()}catch(e){msg("Couldn't copy. Use Save file.")}ta.remove()};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(T).then(ok,fb):fb()};
box.querySelector("#grF").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([T],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();a.remove();msg("Saved "+name+". In the scorer use Open file.")};
box.querySelector("#grX").onclick=()=>box.remove();
})()
