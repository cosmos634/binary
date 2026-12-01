const sourceInput=document.querySelector("#sourceInput");
const outputText=document.querySelector("#outputText");
const emptyState=document.querySelector("#emptyState");
const copyButton=document.querySelector("#copyButton");
const clearButton=document.querySelector("#clearButton");
const charCount=document.querySelector("#charCount");
const inputLabel=document.querySelector("#inputLabel");
const inputHint=document.querySelector("#inputHint");
const outputLabel=document.querySelector("#outputLabel");
const outputMeta=document.querySelector("#outputMeta");
const toast=document.querySelector("#toast");
const modeButtons=[...document.querySelectorAll(".mode-button")];
let mode="encode",currentOutput="",toastTimer;

function splitCharacters(value){
 if(typeof Intl!=="undefined"&&Intl.Segmenter){const segmenter=new Intl.Segmenter("uz",{granularity:"grapheme"});return [...segmenter.segment(value)].map(part=>part.segment)}
 return Array.from(value);
}
function characterToBinary(character){return [...new TextEncoder().encode(character)].map(byte=>byte.toString(2).padStart(8,"0")).join("")}
function encodeText(value){return splitCharacters(value).map(characterToBinary).join("\n")}
function decodeBinary(value){
 const compact=value.replace(/\s+/g,"");if(!compact)return "";
 if(!/^[01]+$/.test(compact))throw new Error("Faqat 0 va 1 raqamlaridan foydalaning.");
 if(compact.length%8!==0)throw new Error("Binary uzunligi 8 bitlik baytlar soniga to‘g‘ri kelishi kerak.");
 const bytes=new Uint8Array(compact.length/8);
 for(let index=0;index<compact.length;index+=8)bytes[index/8]=Number.parseInt(compact.slice(index,index+8),2);
 try{return new TextDecoder("utf-8",{fatal:true}).decode(bytes)}catch{return (()=>{throw new Error("Bu binary ketma-ketligi to‘g‘ri UTF-8 matn emas.")})()}
}
function updateCount(){charCount.textContent=splitCharacters(sourceInput.value).length+" ta belgi"}
function renderOutput(value){currentOutput=value;const hasOutput=value.length>0;outputText.textContent=value;outputText.hidden=!hasOutput;emptyState.hidden=hasOutput;copyButton.disabled=!hasOutput}
function showError(message){currentOutput="";outputText.textContent="";outputText.hidden=true;emptyState.hidden=false;emptyState.replaceChildren();const symbol=document.createElement("span");symbol.className="empty-symbol";symbol.textContent="!";const detail=document.createElement("span");detail.textContent=message;emptyState.append(symbol,detail);copyButton.disabled=true;outputMeta.textContent="Kiritilgan ma’lumotni tekshiring"}
function convert(){
 updateCount();if(!sourceInput.value){renderOutput("");emptyState.hidden=false;outputMeta.textContent=mode==="encode"?"Har bir belgi — alohida qatorda":"UTF-8 orqali dekodlanadi";return}
 try{const result=mode==="encode"?encodeText(sourceInput.value):decodeBinary(sourceInput.value);renderOutput(result);outputMeta.textContent=mode==="encode"?splitCharacters(sourceInput.value).length+" ta belgi · UTF-8":Array.from(result).length+" ta belgi · UTF-8"}
 catch(error){showError(error.message)}
}
function setMode(nextMode){
 mode=nextMode;modeButtons.forEach(button=>{const selected=button.dataset.mode===mode;button.classList.toggle("active",selected);button.setAttribute("aria-selected",String(selected))});
 const isEncode=mode==="encode";inputLabel.textContent=isEncode?"KIRITILADIGAN MATN":"KIRITILADIGAN BINARY";inputHint.textContent=isEncode?"Matn yoki so‘zingizni yozing":"0 va 1 larni kiriting";sourceInput.placeholder=isEncode?"Bu yerga matn yozing...":"01001000\n01101001";outputLabel.textContent=isEncode?"BINARY NATIJA":"MATN NATIJASI";sourceInput.value="";emptyState.innerHTML='<span class="empty-symbol">010<span>1</span>01</span><span>Natija shu yerda ko‘rinadi</span>';convert();sourceInput.focus();
}
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
modeButtons.forEach(button=>button.addEventListener("click",()=>setMode(button.dataset.mode)));
sourceInput.addEventListener("input",convert);
clearButton.addEventListener("click",()=>{sourceInput.value="";convert();sourceInput.focus()});
copyButton.addEventListener("click",async()=>{
 if(!currentOutput)return;
 try{await navigator.clipboard.writeText(currentOutput);showToast("Natija nusxalandi!")}
 catch{const temporary=document.createElement("textarea");temporary.value=currentOutput;temporary.style.position="fixed";temporary.style.opacity="0";document.body.append(temporary);temporary.select();const copied=document.execCommand("copy");temporary.remove();showToast(copied?"Natija nusxalandi!":"Nusxalash amalga oshmadi.")}
});
document.querySelector("#year").textContent=new Date().getFullYear();updateCount();