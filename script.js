"use strict";
const $ = id => document.getElementById(id);
const root = document.documentElement;
const settings = $("settingsDialog"), commandsDialog = $("commandsDialog");
const defaults = {accent:"#9aafff",background:"#0b101c",motion:true};
const presets = [
 {name:"Midnight",accent:"#9aafff",background:"#0b101c"},
 {name:"Ocean",accent:"#55c7e8",background:"#07141d"},
 {name:"Amethyst",accent:"#b6a2f8",background:"#151124"},
 {name:"Emerald",accent:"#6ad6b0",background:"#0b1817"},
 {name:"Amber",accent:"#edb978",background:"#1b1512"},
 {name:"Cloud",accent:"#435bd7",background:"#edf1f8"}
];
const isHex = v => typeof v==="string" && /^#[0-9a-f]{6}$/i.test(v);
const themeKey="vortexx-theme", notesKey="vortexx-notes";
let theme={...defaults}, storageWorks=true, timer;
try {
 const prev=JSON.parse(localStorage.getItem(themeKey)||"null");
 if(prev && isHex(prev.accent) && isHex(prev.background)){
  theme={...prev,motion:prev.motion!==false};
  if(prev.accent==="#a78bfa"&&prev.background==="#090b16") theme={...defaults,motion:prev.motion!==false};
 }
} catch {storageWorks=false;}
function luminance(hex){
 const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return c[0]*.2126+c[1]*.7152+c[2]*.0722;
}
function applyTheme(save=true){
 const light=luminance(theme.background)>.179;
 const foreground=light?"#000000":"#ffffff";
 const ratio=(Math.max(luminance(theme.accent),luminance(theme.background))+.05)/(Math.min(luminance(theme.accent),luminance(theme.background))+.05);
 Object.entries({"--bg":theme.background,"--accent":theme.accent,"--text":foreground,"--muted":foreground,"--accent-text":luminance(theme.accent)>.179?"#000":"#fff","--highlight":ratio>=4.5?theme.accent:foreground}).forEach(([k,v])=>root.style.setProperty(k,v));
 root.style.setProperty("--muted", "color-mix(in srgb, var(--text) 70%, var(--bg))");
 root.style.colorScheme=light?"light":"dark";
 root.classList.toggle("no-motion",!theme.motion);
 document.querySelector('meta[name="theme-color"]').content=theme.background;
 $("accentPicker").value=theme.accent;$("backgroundPicker").value=theme.background;
 $("accentValue").textContent=theme.accent.toUpperCase();$("backgroundValue").textContent=theme.background.toUpperCase();
 $("motionToggle").checked=theme.motion;$("motionLabel").textContent=theme.motion?"الحركة مفعّلة":"الحركة متوقفة";$("motionTool").setAttribute("aria-pressed",String(theme.motion));
 document.querySelectorAll(".preset").forEach((b,i)=>b.setAttribute("aria-pressed",String(presets[i].accent===theme.accent&&presets[i].background===theme.background)));
 if(save){try{localStorage.setItem(themeKey,JSON.stringify(theme));storageWorks=true;}catch{storageWorks=false;}}
 $("storageStatus").textContent=storageWorks?"تحفظ تغييراتك تلقائياً في هذا المتصفح.":"تعذر الحفظ؛ التغييرات مؤقتة.";
}
function setPreset(p){theme={...theme,accent:p.accent,background:p.background};applyTheme();}
presets.forEach(p=>{
 const b=document.createElement("button"),s=document.createElement("span");
 b.className="preset";b.type="button";s.className="swatch";s.style.setProperty("--swatch",p.accent);s.style.setProperty("--swatch-bg",p.background);
 b.append(s,p.name);b.addEventListener("click",()=>setPreset(p));$("presets").append(b);
});
function toast(message){
 clearTimeout(timer);$("toast").textContent=message;$("toast").classList.add("show");timer=setTimeout(()=>$("toast").classList.remove("show"),2600);
}
function openSettings(){if(commandsDialog.open)commandsDialog.close();if(!settings.open)settings.showModal();}
function resetTheme(){theme={...defaults};applyTheme();toast("تمت استعادة الثيم الافتراضي");}
function toggleMotion(){theme.motion=!theme.motion;applyTheme();toast(theme.motion?"تم تشغيل الحركة":"تم إيقاف الحركة");}
function randomTheme(){const choices=presets.filter(p=>p.accent!==theme.accent||p.background!==theme.background);const p=choices[Math.floor(Math.random()*choices.length)];setPreset(p);toast("الثيم: "+p.name);}
async function share(){
 const url=new URL(location.href);url.hash="";
 const isLocal=["127.0.0.1","localhost","[::1]"].includes(url.hostname)||url.protocol==="file:";
 try{await navigator.clipboard.writeText(url.href);toast(isLocal?"تم نسخ الرابط المحلي؛ انشر الموقع لمشاركته.":"تم نسخ رابط الموقع.");}
 catch{toast("انسخ الرابط من شريط العنوان.");}
}
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast("ملء الشاشة غير مدعوم في هذا المتصفح.");}
 catch{toast("تعذّر تغيير وضع ملء الشاشة.");}
}
document.addEventListener("fullscreenchange",()=>$("fullscreenLabel").textContent=document.fullscreenElement?"خروج من ملء الشاشة":"تفعيل");
function go(id){$(id).scrollIntoView({behavior:theme.motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches?"smooth":"instant",block:"start"});}
const commandItems=[
 {name:"فتح إعدادات الألوان",detail:"Settings · Theme",run:openSettings},
 {name:"تغيير الثيم عشوائياً",detail:"Random theme",run:randomTheme},
 ...presets.map(p=>({name:"تفعيل ثيم "+p.name,detail:"Theme",run:()=>{setPreset(p);toast("الثيم: "+p.name);}})),
 {name:"تشغيل أو إيقاف الحركة",detail:"Motion",run:toggleMotion},
 {name:"نسخ رابط الموقع",detail:"Copy link",run:share},
 {name:"ملء الشاشة أو الخروج",detail:"Fullscreen",run:fullscreen},
 {name:"الانتقال للرئيسية",detail:"Home",run:()=>go("home")},
 {name:"فتح الملاحظات",detail:"Notes",run:()=>{go("workspace");$("notes").focus({preventScroll:true});}},
 {name:"الانتقال للأدوات",detail:"Tools",run:()=>go("tools")},
 {name:"استعادة المظهر",detail:"Reset",run:resetTheme}
];
let shown=[],selected=0;
function execute(item){commandsDialog.close();item.run();}
function renderCommands(){
 const query=$("commandSearch").value.trim().toLowerCase();
 shown=commandItems.filter(item=>(item.name+" "+item.detail).toLowerCase().includes(query));selected=0;$("commandList").replaceChildren();
 if(!shown.length){const p=document.createElement("p");p.className="muted";p.textContent="ماكو أوامر تطابق البحث.";$("commandList").append(p);return;}
 shown.forEach((item,i)=>{
  const b=document.createElement("button"), n=document.createElement("span"), d=document.createElement("small");
  b.type="button";b.className="command-item"+(i===0?" selected":"");n.textContent=item.name;d.textContent=item.detail;b.append(n,d);b.addEventListener("click",()=>execute(item));$("commandList").append(b);
 });
}
function openCommands(){
 if(settings.open)settings.close();
 if(!commandsDialog.open){$("commandSearch").value="";renderCommands();commandsDialog.showModal();$("commandSearch").focus();}
}
$("commandSearch").addEventListener("input",renderCommands);
$("commandSearch").addEventListener("keydown",e=>{
 if(!shown.length)return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){
  e.preventDefault();selected=(selected+(e.key==="ArrowDown"?1:-1)+shown.length)%shown.length;
  [...$("commandList").children].forEach((b,i)=>b.classList.toggle("selected",i===selected));
  $("commandList").children[selected].scrollIntoView({block:"nearest"});
 }else if(e.key==="Enter"){e.preventDefault();execute(shown[selected]);}
});
document.addEventListener("keydown",e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(commandsDialog.open)commandsDialog.close();else openCommands();}
});
const binds={settingsButton:openSettings,customizeButton:openSettings,themeTool:openSettings,commandButton:openCommands,allCommands:openCommands,
 closeSettings:()=>settings.close(),saveButton:()=>settings.close(),closeCommands:()=>commandsDialog.close(),resetTool:resetTheme,resetButton:resetTheme,
 randomTheme:randomTheme,motionTool:toggleMotion,shareButton:share,fullscreenButton:fullscreen};
Object.entries(binds).forEach(([id,fn])=>$(id).addEventListener("click",fn));
$("accentPicker").addEventListener("input",e=>{theme.accent=e.target.value;applyTheme();});
$("backgroundPicker").addEventListener("input",e=>{theme.background=e.target.value;applyTheme();});
$("motionToggle").addEventListener("change",e=>{theme.motion=e.target.checked;applyTheme();});
try{$("notes").value=localStorage.getItem(notesKey)||"";}catch{}
let noteTimer;
function saveNotes(){
 $("noteCount").textContent=$("notes").value.length+" / 10000";
 clearTimeout(noteTimer);
 try{localStorage.setItem(notesKey,$("notes").value);$("noteStatus").textContent="تم الحفظ";noteTimer=setTimeout(()=>$("noteStatus").textContent="",1600);}
 catch{$("noteStatus").textContent="الحفظ غير متاح";}
}
$("notes").addEventListener("input",saveNotes);
$("clearNotes").addEventListener("click",()=>{if($("notes").value&&confirm("تمسح كل الملاحظات؟")){$("notes").value="";saveNotes();}});
$("noteCount").textContent=$("notes").value.length+" / 10000";
function updateClock(){
 const now=new Date();
 $("clock").textContent=now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",hour12:false});
 $("day").textContent=now.toLocaleDateString("ar-IQ",{weekday:"long"});
 $("date").textContent=now.toLocaleDateString("ar-IQ",{day:"numeric",month:"long",year:"numeric"});
 $("year").textContent=now.getFullYear();
}
updateClock();setInterval(updateClock,1000);
applyTheme();
if("IntersectionObserver" in window){
 root.classList.add("js-reveal");
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}),{threshold:.08});
 document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
}
