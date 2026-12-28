import { categories, ministries, notes } from "./biblioteca/content.js";
const $=id=>document.getElementById(id);
let latestText="";
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
 $("categories").innerHTML=categories.map(c=>`<article class="category" tabindex="0" data-topic="${esc(c.title)}"><div class="ico">${c.icon}</div><h3>${c.title}</h3><p>${c.desc}</p></article>`).join("");
 $("ministries").innerHTML=ministries.map(m=>`<div class="ministry-item">${m.name}<small>${m.desc}</small></div>`).join("");
 document.querySelectorAll(".category").forEach(el=>el.addEventListener("click",()=>{ $("question").value=`Quiero investigar ${el.dataset.topic} desde la Biblia.`;document.querySelector("#consulta").scrollIntoView({behavior:"smooth"});$("question").focus();}));
}
render();
function buildLinks(q){
 const x=encodeURIComponent(q);
 const links=[
 ["Google","https://www.google.com/search?q="+x,"Páginas web y artículos"],
 ["Bing","https://www.bing.com/search?q="+x,"Otros resultados web"],
 ["DuckDuckGo","https://duckduckgo.com/?q="+x,"Buscador alternativo"],
 ["YouTube","https://www.youtube.com/results?search_query="+x,"Predicaciones y clases"],
 ["Google Books","https://books.google.com/books?q="+x,"Libros y publicaciones"],
 ["Internet Archive","https://archive.org/search?query="+x,"Libros y documentos"],
 ["BibleGateway","https://www.biblegateway.com/quicksearch/?quicksearch="+x+"&version=RVR1960","Pasajes bíblicos"],
 ["Biblia.com","https://biblia.com/search?q="+x,"Búsqueda bíblica"]
 ];
 $("sourceGrid").innerHTML=links.map(([name,url,desc])=>`<a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer"><span>${name}<small>${desc}</small></span><b>↗</b></a>`).join("");
}
function research(q){
 const low=q.toLocaleLowerCase("es");
 const matches=notes.filter(n=>n.keys.some(k=>low.includes(k)));
 let text=`CONSULTA: ${q}\n\n`;
 if(matches.length){
   text+=matches.map(n=>`${n.title}\n${n.body}\nReferencias para comprobar: ${n.refs}`).join("\n\n────────────────────\n\n");
 }else{
   text+="No encontré una ficha específica para esta pregunta en la biblioteca integrada. Por eso no voy a inventar una respuesta. Consulta las fuentes externas que aparecen abajo; puedes volver con el texto o las referencias para estudiarlas.\n\n";
 }
 text+="\n\nNOTA DE INVESTIGACIÓN\nEsta página prepara búsquedas externas y muestra material local. No puede leer automáticamente todos los resultados de Google, YouTube, redes sociales o páginas protegidas. Abre las fuentes para consultar su contenido original.";
 return text;
}
function runSearch(){
 const q=$("question").value.trim();
 if(!q){$("question").focus();return;}
 $("results").classList.remove("hidden");
 $("resultTitle").textContent=q;
 latestText=research(q);
 $("localAnswer").textContent=latestText;
 buildLinks(q);
 $("results").scrollIntoView({behavior:"smooth",block:"start"});
}
$("searchBtn").addEventListener("click",runSearch);
$("question").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))runSearch();});
document.querySelectorAll(".quick-topics button").forEach(b=>b.addEventListener("click",()=>{$("question").value=b.dataset.q;runSearch();}));
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(latestText);$("copyBtn").textContent="COPIADO ✓";setTimeout(()=>$("copyBtn").textContent="COPIAR",1500);}catch{$("copyBtn").textContent="COPIA NO DISPONIBLE";}});
