import { initScene } from "./3d/scene.js";
import { categories, ministries, studyNotes } from "./biblioteca/content.js";

const $ = (id) => document.getElementById(id);
let engine = null;
let currentAnswer = "";
initScene(document.getElementById("scene"));

function renderLibrary(){
  $("categories").innerHTML = categories.map((c,i)=>`<article class="category" tabindex="0" data-topic="${escapeAttr(c.title)}"><div class="symbol">${c.icon}</div><h3>${c.title}</h3><p>${c.description}</p></article>`).join("");
  $("ministries").innerHTML = ministries.map(m=>`<div class="ministry-item">${m.name}<span>${m.description}</span></div>`).join("");
  document.querySelectorAll(".category").forEach(el=>{
    const go=()=>{$("question").value=`Quiero estudiar ${el.dataset.topic} desde una perspectiva bíblica. Incluye referencias y distintas interpretaciones.`;$("question").focus();window.scrollTo({top:$("question").getBoundingClientRect().top+scrollY-100,behavior:"smooth"});};
    el.addEventListener("click",go);el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});
  });
}
renderLibrary();

function escapeAttr(s){return String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");}
function makeSearchLinks(q){
  const query=encodeURIComponent(q);
  const entries=[
    ["Google","https://www.google.com/search?q="+query,"Páginas web"],
    ["Bing","https://www.bing.com/search?q="+query,"Búsqueda general"],
    ["YouTube","https://www.youtube.com/results?search_query="+query,"Videos y clases"],
    ["Google Books","https://books.google.com/books?q="+query,"Libros y estudios"],
    ["Internet Archive","https://archive.org/search?query="+query,"Libros y documentos"],
    ["Bible Gateway","https://www.biblegateway.com/quicksearch/?quicksearch="+query+"&version=RVR1960","Consulta bíblica"]
  ];
  $("sourceLinks").innerHTML=entries.map(([name,url,desc])=>`<a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer">${name}<small>${desc} ↗</small></a>`).join("");
}
function localResearch(q){
  const normalized=q.toLowerCase();
  const matched=studyNotes.filter(n=>n.keys.some(k=>normalized.includes(k)||k.includes(normalized))).slice(0,3);
  const intro=`TEMA INVESTIGADO: ${q}\n\nEsta es una orientación inicial generada desde la biblioteca incluida en la aplicación. No equivale a una revisión exhaustiva de Internet.`;
  const notes=matched.length?matched.map(n=>`${n.title}\n${n.text}\nReferencias para revisar: ${n.refs}`).join("\n\n---\n\n"):"No hay una ficha exacta en la biblioteca local para esta consulta. Usa los buscadores de abajo para consultar fuentes externas y pega fragmentos relevantes en el cuadro de consulta para analizarlos con la IA local cuando esté disponible.";
  return `${intro}\n\n${notes}\n\nCRITERIO DE ESTUDIO\nLee el pasaje completo en su contexto, compara traducciones y distingue entre el texto bíblico, la interpretación de una tradición y la opinión del autor.`;
}
async function ask(){
  const q=$("question").value.trim();
  if(!q){$("question").focus();return;}
  $("results").classList.remove("hidden");$("resultTitle").textContent=q;$("answer").textContent="Preparando la investigación…";
  makeSearchLinks(q);
  currentAnswer=localResearch(q);
  if(engine){
    try{
      const messages=[
        {role:"system",content:"Eres un asistente de estudio cristiano respetuoso y cuidadoso. Responde en español. No afirmes revelaciones divinas. Distingue texto bíblico, interpretación denominacional e inferencia. Cita referencias bíblicas sin inventar citas textuales. Si falta contexto, dilo. Evita repetir ideas. Usa la información local proporcionada y no finjas haber navegado Internet."},
        {role:"user",content:`Pregunta: ${q}\n\nMaterial de la biblioteca local:\n${currentAnswer}\n\nResponde con: resumen, desarrollo, referencias bíblicas para comprobar, interpretaciones posibles y preguntas para profundizar. Si el material no basta, dilo claramente.`}
      ];
      $("answer").textContent="La IA local está elaborando una respuesta…";
      const reply=await engine.chat.completions.create({messages,temperature:.3,max_tokens:900});
      currentAnswer=reply.choices?.[0]?.message?.content || currentAnswer;
    }catch(err){currentAnswer+="\n\nLa IA local no pudo procesar esta consulta: "+(err?.message||"error del navegador")+". Se muestra la orientación de la biblioteca.";}
  }
  $("answer").textContent=currentAnswer;
  $("results").scrollIntoView({behavior:"smooth",block:"start"});
}
$("askBtn").addEventListener("click",ask);
$("question").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))ask();});
$("webSearch").addEventListener("click",()=>{
  const q=$("question").value.trim();if(!q){$("question").focus();return;}
  makeSearchLinks(q);$("results").classList.remove("hidden");$("resultTitle").textContent="Fuentes para: "+q;
  $("answer").textContent="Se han preparado enlaces para consultar buscadores, videos, libros y una fuente bíblica. Abre los resultados para leer el contenido en sus sitios originales. Esta página no puede extraer automáticamente todo el contenido de esas plataformas.";
  $("results").scrollIntoView({behavior:"smooth"});
});
$("copyAnswer").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(currentAnswer||$("answer").textContent);$("copyAnswer").textContent="Copiado ✓";setTimeout(()=>$("copyAnswer").textContent="Copiar respuesta",1600);}
  catch{$("copyAnswer").textContent="No disponible";}
});

$("loadModel").addEventListener("click",loadLocalModel);
async function loadLocalModel(){
  const btn=$("loadModel"),status=$("aiStatus"),note=$("modelNote"),bar=$("progress");
  if(!("gpu" in navigator)){status.textContent="WebGPU no disponible";note.textContent="Este navegador o dispositivo no ofrece WebGPU. La biblioteca y las búsquedas web seguirán funcionando.";return;}
  btn.disabled=true;status.textContent="Comprobando GPU…";note.textContent="Preparando motor de IA local.";
  try{
    const { CreateMLCEngine } = await import("https://esm.run/@mlc-ai/web-llm");
    const model="Qwen2.5-1.5B-Instruct-q4f16_1-MLC";
    const initProgressCallback=(report)=>{status.textContent=report.text||"Descargando modelo…";if(report.progress!=null)bar.style.width=Math.round(report.progress*100)+"%";};
    engine=await CreateMLCEngine(model,{initProgressCallback});
    status.textContent="IA local preparada";note.textContent="Modelo cargado en este navegador. La descarga se realiza desde el proveedor del modelo; requiere conexión y memoria suficiente.";bar.style.width="100%";btn.textContent="IA cargada";
  }catch(err){status.textContent="No se pudo cargar";note.textContent="Detalle: "+(err?.message||"error").slice(0,220)+". Prueba en Chrome actualizado con WebGPU y conexión Wi-Fi.";btn.disabled=false;}
}
