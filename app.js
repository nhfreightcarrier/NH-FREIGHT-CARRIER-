const DOCS = ["TAX","FITNESS","INSURANCE","POLLUTION","PERMIT","NATIONAL PERMIT"];
const $ = id => document.getElementById(id);
const load = (key, fallback=[]) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
let vehicles = load("nh_vehicles"), recipients = load("nh_recipients");
const save = () => { localStorage.setItem("nh_vehicles",JSON.stringify(vehicles)); localStorage.setItem("nh_recipients",JSON.stringify(recipients)); render(); };
const dateOnly = d => new Date(d.getFullYear(),d.getMonth(),d.getDate());
const parseDate = s => { if(!s) return null; const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
const fmt = s => s ? parseDate(s).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "Not entered";
function daysLeft(s){if(!s)return null;return Math.round((dateOnly(parseDate(s))-dateOnly(new Date()))/86400000);}
function statusFor(s){const n=daysLeft(s);if(n===null)return ["Not entered",""];if(n<0)return ["Expired","expired"];if(n<=7)return [n===0?"Expires today":`Due in ${n} day${n===1?"":"s"}`,"soon"];return ["Active","ok"];}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function id(){return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random());}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600);}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));$(name+"Page").classList.add("active-page");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));$("pageTitle").textContent=({dashboard:"Dashboard",vehicles:"Vehicle & Documents",recipients:"SMS Recipients",alerts:"Alert Schedule"})[name];}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.goto)));
$("todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"});
$("docTags").innerHTML=DOCS.map(d=>`<span>${d}</span>`).join("");
function render(){
  const all=vehicles.flatMap(v=>DOCS.map(d=>({vehicle:v.number,doc:d,date:v.docs[d]})).filter(x=>x.date));
  $("totalVehicles").textContent=vehicles.length;
  $("activeDocs").textContent=all.filter(x=>daysLeft(x.date)>7).length;
  $("soonDocs").textContent=all.filter(x=>daysLeft(x.date)>=0&&daysLeft(x.date)<=7).length;
  $("expiredDocs").textContent=all.filter(x=>daysLeft(x.date)<0).length;
  const attention=all.filter(x=>daysLeft(x.date)<=7).sort((a,b)=>daysLeft(a.date)-daysLeft(b.date));
  $("attentionRows").innerHTML=attention.map(x=>{const [s,c]=statusFor(x.date);const n=daysLeft(x.date);return `<tr><td><b>${esc(x.vehicle)}</b></td><td>${esc(x.doc)}</td><td>${fmt(x.date)}</td><td>${n<0?`${Math.abs(n)} days overdue`:n===0?"Today":`${n} days`}</td><td><span class="status ${c}">${s}</span></td></tr>`}).join("");
  $("emptyAttention").style.display=attention.length?"none":"block";
  const q=($("vehicleSearch").value||"").toLowerCase();
  const filtered=vehicles.filter(v=>v.number.toLowerCase().includes(q));
  $("vehicleCards").innerHTML=filtered.map(v=>`<article class="vehicle-card"><div class="vehicle-card-head"><h3>${esc(v.number)}</h3><div class="vehicle-actions"><button class="mini" onclick="editVehicle('${v.id}')">Edit</button><button class="mini" onclick="deleteVehicle('${v.id}')">Delete</button></div></div>${DOCS.map(d=>{const date=v.docs[d];const [s,c]=statusFor(date);return `<div class="doc-line"><span>${d}</span><small>${fmt(date)}</small><span class="status ${c}">${s}</span></div>`}).join("")}</article>`).join("");
  $("emptyVehicles").style.display=filtered.length?"none":"block";
  $("recipientRows").innerHTML=recipients.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.mobile)}</td><td>${esc(r.role)}</td><td><button class="mini" onclick="deleteRecipient('${r.id}')">Remove</button></td></tr>`).join("");
}
function buildDocFields(values={}){$("documentFields").innerHTML=DOCS.map(d=>`<label>${d} Expiry Date<input type="date" data-doc="${d}" value="${values[d]||""}"></label>`).join("");}
function openVehicle(v){$("vehicleForm").reset();$("editingVehicleId").value=v?.id||"";$("vehicleDialogTitle").textContent=v?"Edit Vehicle":"Add Vehicle";$("vehicleNumber").value=v?.number||"";buildDocFields(v?.docs||{});$("vehicleDialog").showModal();}
$("addVehicleBtn").addEventListener("click",()=>openVehicle());$("quickAddBtn").addEventListener("click",()=>{showPage("vehicles");openVehicle();});
$("closeVehicle").addEventListener("click",()=>$("vehicleDialog").close());$("cancelVehicle").addEventListener("click",()=>$("vehicleDialog").close());
$("vehicleForm").addEventListener("submit",e=>{e.preventDefault();const number=$("vehicleNumber").value.trim().toUpperCase();if(!number)return;const editId=$("editingVehicleId").value;const duplicate=vehicles.some(v=>v.number===number&&v.id!==editId);if(duplicate){toast("This vehicle number already exists.");return;}const docs={};document.querySelectorAll("[data-doc]").forEach(i=>docs[i.dataset.doc]=i.value);if(editId){const v=vehicles.find(x=>x.id===editId);v.number=number;v.docs=docs;}else vehicles.push({id:id(),number,docs});$("vehicleDialog").close();save();toast("Vehicle details saved.");});
window.editVehicle=vid=>{const v=vehicles.find(x=>x.id===vid);if(v)openVehicle(v);};
window.deleteVehicle=vid=>{const v=vehicles.find(x=>x.id===vid);if(v&&confirm(`Delete ${v.number} and its document dates?`)){vehicles=vehicles.filter(x=>x.id!==vid);save();toast("Vehicle deleted.");}};
$("vehicleSearch").addEventListener("input",render);
$("recipientForm").addEventListener("submit",e=>{e.preventDefault();const name=$("recipientName").value.trim(),mobile=$("recipientMobile").value.trim(),role=$("recipientRole").value;if(!/^[6-9]\d{9}$/.test(mobile)){toast("Enter a valid 10-digit Indian mobile number.");return;}if(recipients.some(r=>r.mobile===mobile)){toast("This mobile number is already added.");return;}recipients.push({id:id(),name,mobile,role});$("recipientForm").reset();save();toast("SMS recipient added.");});
window.deleteRecipient=rid=>{recipients=recipients.filter(r=>r.id!==rid);save();toast("Recipient removed.");};
$("exportBtn").addEventListener("click",()=>{const rows=[["Vehicle Number","Document","Expiry Date"],...vehicles.flatMap(v=>DOCS.map(d=>[v.number,d,v.docs[d]||""]))];const csv=rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="NH_Vehicle_Document_Expiry.csv";a.click();URL.revokeObjectURL(a.href);});
render();