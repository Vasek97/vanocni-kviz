window.seqOf=function(x){if(!x||x.type!=="Seřaď chronologicky")return null;const it=(x.ord||[]).map(t=>String(t==null?"":t).trim()).filter(Boolean);if(it.length<2)return null;
 let h=7;for(const c of String(x.id||"")+"seq")h=(h*31+c.charCodeAt(0))%2147483647;let s=h||7;const r=()=>(s=s*16807%2147483647)/2147483647;
 const ix=it.map((_,i)=>i);for(let i=ix.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]]}if(ix.every((v,i)=>v===i))ix.push(ix.shift());
 const items=ix.map((k,p)=>({l:"ABCDEF"[p],t:it[k],k}));return{items:items.map(o=>({l:o.l,t:o.t})),ans:it.map((_,k)=>items.find(o=>o.k===k).l).join("")}};
window.seqNorm=v=>String(v||"").toUpperCase().replace(/[^A-F]/g,"");
window.QuizEngine=function(root,D,url){
const normA=s=>String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const levA=(a,b)=>{if(a===b)return 0;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
const numA=s=>{const m=String(s==null?"":s).replace(/(\d)\s+(?=\d{3}\b)/g,"$1").match(/-?\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(",",".")):null};
const STOPA=new Set(["a","v","ve","na","do","z","ze","u","k","ke","s","se","o","asi","cca","zhruba","je","to","ten","ta","jsme","byl","byla","bylo"]);
function autoCheck(type,ans,correct){const A=normA(ans);if(!A)return false;
 if(type==="Kolik?"){const a=numA(ans),c=numA(correct);if(a!=null&&c!=null)return a===c}
 const strip=s=>s.split(" ").filter(w=>!STOPA.has(w)).join(" ");
 return String(correct).split(/\s*(?:\/|;|\||\bnebo\b)\s*/i).map(normA).filter(Boolean).some(c=>{
  const a2=strip(A)||A,c2=strip(c)||c;
  if(A===c||a2===c2||A.replace(/ /g,"")===c.replace(/ /g,""))return true;
  const L=c2.length,tol=L<=3?0:L<=6?1:L<=12?2:3;if(levA(a2,c2)<=tol)return true;
  const words=c2.split(" ");if(words.length>1&&a2.split(" ").length>=words.length){}
  return words.length>=1&&c2.length>=4&&(" "+a2+" ").includes(" "+c2+" ")})}

const CH=["Kvízová A/B/C/D","Pravda / lež","Kdo to řekl?","Kdo z nás?","Fotka zblízka","Kde jsme byli?","Emoji hádanka","Co bylo dřív?"];
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const TJ=String(D.tajenka||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"");
const AB="ABCDEFGHIJKLMNOPRSTUVZ";
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%2147483647;return h||7};
const qs=(D.qs||[]).filter(x=>String(x.q||"").trim()&&String(x.a||"").trim()).map(x=>{const o=Object.assign({},x);if(o.media&&o.media.kind==="video")o.media=null;return o});
let k=0;
qs.forEach(x=>{const ws=(x.w||[]).filter(w=>String(w||"").trim());const isC=CH.includes(x.type)&&(x.type==="Pravda / lež"||ws.length>0);x.choice=isC;x.seq=window.seqOf(x);if(!isC)return;
 let s=hash(x.id);const r=()=>(s=s*16807%2147483647)/2147483647;
 x.ti=k<TJ.length?k:-1;const L=k<TJ.length?TJ[k]:AB[Math.floor(r()*AB.length)];k++;
 let o=x.type==="Pravda / lež"?["Pravda","Lež"].map(t=>({t,ok:t===x.a})):[{t:x.a,ok:true}].concat(ws.map(t=>({t})));
 if(x.type!=="Pravda / lež")for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}
 const used=new Set([L]);o.forEach(q=>{if(q.ok){q.l=L;return}let l;do{l=AB[Math.floor(r()*AB.length)]}while(used.has(l));used.add(l);q.l=l});x.o=o});
let cur=-1,score=0,got=Array(TJ.length).fill(""),done=false;
const bar=()=>`<div class="qbar"><small>${cur<0?"":`Otázka ${Math.min(cur+1,qs.length)} z ${qs.length} · `}body ${score}</small>${TJ.length?`<div class="taj">${got.map(c=>`<span>${esc(c)}</span>`).join("")}</div>`:""}<div class="prog"><i style="width:${Math.max(0,cur)/Math.max(1,qs.length)*100}%"></i></div></div>`;
function media(x){const m=x.media;if(!m||!m.id)return"";const u=esc(url(m.id));
 if(m.kind==="video")return`<div class="mz"><video id="qv" playsinline preload="metadata" src="${u}"></video><button class="vbtn" id="vb">▶ Přehrát</button></div>`;
 const z=x.type==="Fotka zblízka"?(+m.zoom||1):1;return`<div class="mz"><img id="qi" alt="" src="${u}" style="transform-origin:${+m.fx||50}% ${+m.fy||50}%;transform:scale(${z})"></div>`}
function view(){done=false;
 if(cur<0){root.innerHTML=`<div class="qz">${bar()}<div class="qcard center"><p class="qt">${esc(D.title||"Vánoční kvíz")}</p><p class="note">${qs.length} otázek z našeho roku${TJ.length?". Ze správných odpovědí poskládáš tajenku.":"."}</p><button class="btn" id="go"${qs.length?"":" disabled"}>Začít</button>${qs.length?"":`<p class="note">Zatím tu nejsou žádné vyplněné otázky.</p>`}</div></div>`;root.querySelector("#go").onclick=()=>{cur=0;view()};return}
 if(cur>=qs.length){const nC=qs.length;const ok=TJ.length&&got.join("")===TJ;root.innerHTML=`<div class="qz">${bar()}<div class="qcard center"><div class="big">${score}/${nC}</div><p class="qt">${TJ.length?(ok?"Tajenka je správně!":"Tvoje tajenka: "+esc(got.join("")||"?")):"Hotovo!"}</p><p class="note">Veselé Vánoce!</p><button class="btn" id="again">Hrát znovu</button></div></div>`;root.querySelector("#again").onclick=()=>{cur=-1;score=0;got=Array(TJ.length).fill("");view()};return}
 const x=qs[cur];let b=`<div class="qtype">${esc(x.type)}${x.month?" · "+esc(x.month):""}</div>${media(x)}<p class="qt">${esc(x.q)}</p>`;
 if(x.emoji)b+=`<div class="emo">${esc(x.emoji)}</div>`;
 if(x.choice)b+=x.o.map((o,j)=>`<button class="opt" data-j="${j}"><b>${esc(o.l)}</b><span>${esc(o.t)}</span></button>`).join("");
 else if(x.seq)b+=`<p class="note" style="margin:0">Ťukej na události od nejdřívější po nejpozdější.</p>${x.seq.items.map((o,j)=>`<button class="opt" data-s="${j}"><b>${esc(o.l)}</b><span>${esc(o.t)}</span></button>`).join("")}<div class="ans" id="sp" style="font:800 24px/1.2 'Baloo 2',sans-serif;letter-spacing:4px;text-align:center">${x.seq.items.map(()=>"_").join(" ")}</div><div style="display:grid;grid-template-columns:1fr 2fr;gap:10px"><button class="btn sec" id="sb">Vrátit</button><button class="btn" id="sg" disabled>Odeslat pořadí</button></div><div class="ans" id="res" hidden></div>`;
 else b+=`<form id="of" style="display:grid;gap:10px"><input class="inp" id="oi" placeholder="${x.type==="Kolik?"?"Tvůj odhad":"Tvoje odpověď"}" autocomplete="off"><button class="btn sec" id="show">Odeslat odpověď</button></form><div id="self" hidden><div class="ans" id="res"></div><button class="btn sec" id="fix" style="margin-top:10px;width:100%" hidden>Měl/a jsem to správně, uznat</button></div>`;
 b+=`<button class="btn" id="next" disabled>Další</button>`;
 root.innerHTML=`<div class="qz">${bar()}<div class="qcard">${b}</div></div>`;
 const nx=root.querySelector("#next"),img=root.querySelector("#qi"),v=root.querySelector("#qv"),vb=root.querySelector("#vb");
 const reveal=()=>{done=true;nx.disabled=false;if(img)img.style.transform="scale(1)";if(v&&vb&&x.media.stop>0){vb.hidden=false;vb.textContent="▶ Přehrát dál"}};
 if(v){const m=x.media,st=+m.start||0,sp=+m.stop||0;let phase=0;
  v.addEventListener("loadedmetadata",()=>{try{v.currentTime=st}catch(e){}});
  v.addEventListener("timeupdate",()=>{if(phase===1&&sp>0&&v.currentTime>=sp){v.pause();phase=2;vb.hidden=true;const t=document.createElement("div");t.className="stoptag";t.textContent="Stop! Co bude dál?";v.parentNode.appendChild(t)}});
  v.addEventListener("ended",()=>{vb.hidden=false;vb.textContent="↺ Znovu"});
  vb.onclick=()=>{const tg=v.parentNode.querySelector(".stoptag");if(phase===2&&!done)return;if(tg)tg.remove();
   if(phase===0||vb.textContent==="↺ Znovu"){try{v.currentTime=st}catch(e){}phase=1}else phase=3;vb.hidden=true;v.play().catch(()=>{vb.hidden=false})}}
 root.querySelectorAll(".opt").forEach(el=>el.onclick=()=>{if(done)return;const o=x.o[+el.dataset.j];
  root.querySelectorAll(".opt").forEach((e2,j)=>{if(x.o[j].ok)e2.classList.add("ok");else if(e2===el)e2.classList.add("no")});
  if(o.ok)score++;if(x.ti>=0)got[x.ti]=o.l;root.querySelector(".taj")&&(root.querySelector(".taj").innerHTML=got.map(c=>`<span>${esc(c)}</span>`).join(""));root.querySelector(".qbar small").textContent=`Otázka ${cur+1} z ${qs.length} · body ${score}`;reveal()});
 if(x.seq){let pick=[];const btn=[...root.querySelectorAll("[data-s]")],n=x.seq.items.length;
  const upd=()=>{root.querySelector("#sp").textContent=Array.from({length:n},(_,i)=>pick[i]!=null?x.seq.items[pick[i]].l:"_").join(" ");btn.forEach((el,j)=>{const p=pick.indexOf(j);el.querySelector("b").textContent=p>=0?String(p+1)+".":x.seq.items[j].l;el.style.opacity=p>=0?".55":""});root.querySelector("#sg").disabled=pick.length<n};
  btn.forEach((el,j)=>el.onclick=()=>{if(done||pick.includes(j))return;pick.push(j);upd()});
  root.querySelector("#sb").onclick=()=>{if(done)return;pick.pop();upd()};
  root.querySelector("#sg").onclick=()=>{if(done||pick.length<n)return;const mine=pick.map(j=>x.seq.items[j].l).join("");const ok=mine===x.seq.ans;if(ok)score++;
   btn.forEach((el,j)=>{el.style.opacity="";el.querySelector("b").textContent=x.seq.items[j].l;const pos=x.seq.ans.indexOf(x.seq.items[j].l);el.classList.add(pick[pos]===j?"ok":"no")});
   root.querySelector("#sb").hidden=true;root.querySelector("#sg").hidden=true;const rs=root.querySelector("#res");rs.hidden=false;
   rs.textContent=(ok?"Správně! ":"Vedle. Tvoje pořadí "+mine.split("").join(" ")+". ")+"Správně je "+x.seq.ans.split("").join(" ")+": "+x.seq.ans.split("").map(l=>x.seq.items.find(o=>o.l===l).t).join(" → ");
   root.querySelector(".qbar small").textContent=`Otázka ${cur+1} z ${qs.length} · body ${score}`;reveal()}}
 const of=root.querySelector("#of");if(of)of.onsubmit=e=>{e.preventDefault();if(done)return;const v=root.querySelector("#oi").value.trim();if(!v)return;
  let ok=autoCheck(x.type,v,x.a);if(!ok&&x.type==="Kolik?"){const a=numA(v),c=numA(x.a);if(a!=null&&c!=null&&Math.abs(a-c)<=Math.abs(c)*0.1)ok=true}
  if(ok)score++;root.querySelector("#oi").disabled=true;root.querySelector("#show").hidden=true;root.querySelector("#self").hidden=false;
  root.querySelector("#res").textContent=(ok?"Správně! ":"Vedle. ")+"Správná odpověď: "+x.a;const fx=root.querySelector("#fix");fx.hidden=ok;
  fx.onclick=()=>{score++;fx.hidden=true;root.querySelector("#res").textContent="Uznáno. Správná odpověď: "+x.a;root.querySelector(".qbar small").textContent=`Otázka ${cur+1} z ${qs.length} · body ${score}`};
  root.querySelector(".qbar small").textContent=`Otázka ${cur+1} z ${qs.length} · body ${score}`;reveal()};
 nx.onclick=()=>{cur++;view();window.scrollTo(0,0)};
}
view();
return{restart(){cur=-1;score=0;got=Array(TJ.length).fill("");view()},count:qs.length,letters:k,tj:TJ.length};
};
