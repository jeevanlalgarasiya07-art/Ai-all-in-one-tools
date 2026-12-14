const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const workspace=$("#workspace"), body=$("#toolBody"), status=$("#status");let currentFiles=[];
$("#year").textContent=new Date().getFullYear();
if(window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
function msg(t){status.textContent=t||""}
function fileInput(accept,multiple=false){return `<div class="drop">फाइल चुनें या यहाँ से अपलोड करें<input id="files" type="file" accept="${accept}" ${multiple?"multiple":""}></div>`}
function panel(content){body.innerHTML=`<div class="tool-panel">${content}</div>`;msg("")}
function getFiles(){return [...($("#files")?.files||[])];}
function download(blob,name){let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function loadImage(file){return new Promise((res,rej)=>{let im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);res(im)};im.onerror=rej;im.src=u})}
function canvasBlob(canvas,type="image/jpeg",quality=.85){return new Promise(r=>canvas.toBlob(r,type,quality))}
function canvasFromImage(im,w,h){let c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);return c}
function openTool(name){
 workspace.hidden=false;workspace.scrollIntoView({behavior:"smooth",block:"start"});
 const titles={compress:"Photo Compressor",resize:"Photo Resize",convert:"JPG / PNG Converter",pdfmake:"Photo to PDF",pdftojpg:"PDF to JPG",merge:"Merge PDF",split:"Extract PDF Page",qr:"Website QR Generator",passport:"Passport Photo Crop",background:"AI Background Remover"};
 $("#toolTitle").textContent=titles[name]||"Tool";
 if(name==="compress") panel(`${fileInput("image/*")}<div class="row"><div class="field"><label>Target quality</label><select id="quality"><option value=".9">High quality</option><option value=".75" selected>Balanced</option><option value=".5">Small file</option></select></div><button class="action" id="run">Compress & Download</button></div><p>यह टूल JPG/PNG/WebP इमेज को JPG में compress करता है।</p>`);
 if(name==="resize") panel(`${fileInput("image/*")}<div class="row"><div class="field"><label>Width (px)</label><input id="width" type="number" min="1" placeholder="उदाहरण 800"></div><div class="field"><label>Height (px)</label><input id="height" type="number" min="1" placeholder="उदाहरण 600"></div><button class="action" id="run">Resize & Download</button></div><p>चौड़ाई और ऊँचाई दोनों भरें।</p>`);
 if(name==="convert") panel(`${fileInput("image/*")}<div class="row"><div class="field"><label>Output format</label><select id="format"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div><button class="action" id="run">Convert & Download</button></div>`);
 if(name==="pdfmake") panel(`${fileInput("image/*",true)}<div class="row"><button class="action" id="run">Create PDF</button></div><p>चुनी गई प्रत्येक फोटो PDF के अलग पेज पर आएगी।</p>`);
 if(name==="pdftojpg") panel(`${fileInput("application/pdf")}<div class="row"><div class="field"><label>Render quality</label><select id="scale"><option value="1">Normal</option><option value="1.5" selected>High</option><option value="2">Very high</option></select></div><button class="action" id="run">Convert PDF to JPG</button></div>`);
 if(name==="merge") panel(`${fileInput("application/pdf",true)}<div class="row"><button class="action" id="run">Merge PDFs</button></div>`);
 if(name==="split") panel(`${fileInput("application/pdf")}<div class="row"><div class="field"><label>Page number</label><input id="page" type="number" min="1" value="1"></div><button class="action" id="run">Extract page</button></div><p>इस टूल में एक बार में एक पेज निकलेगा।</p>`);
 if(name==="qr") panel(`<div class="row"><div class="field"><label>Website URL या टेक्स्ट</label><input id="qrText" type="url" placeholder="https://example.com"></div><button class="action" id="run">Generate QR</button></div><div id="qrOutput"></div><div id="qrDownload"></div>`);
 if(name==="passport") panel(`${fileInput("image/*")}<div class="row"><div class="field"><label>Crop ratio</label><select id="ratio"><option value="0.8">4:5 Portrait</option><option value="1">Square</option></select></div><button class="action" id="run">Create crop</button></div><p>यह सामान्य crop है; आधिकारिक पासपोर्ट फोटो के नियम देश/आवेदन के अनुसार जांचें।</p>`);
 if(name==="background") panel(`<h3>AI Background Remover</h3><p>इस सुविधा के लिए एक AI segmentation मॉडल या बाहरी सेवा चाहिए। इस मुफ्त static starter में कोई paid API key शामिल नहीं है।</p><p>हम इसे अगले चरण में browser-based AI model से जोड़ सकते हैं। मॉडल पहली बार डाउनलोड होने पर बड़ा डेटा इस्तेमाल कर सकता है।</p><a class="action" href="https://github.com/imgly/background-removal-js" target="_blank" rel="noopener">Open-source model documentation ↗</a>`);
 $("#run")?.addEventListener("click",()=>run(name).catch(e=>{console.error(e);msg("काम पूरा नहीं हुआ: "+(e.message||"कृपया दूसरी फाइल आज़माएँ।"))}));
}
async function run(name){
 const fs=getFiles();msg("प्रोसेसिंग हो रही है…");
 if(name==="qr"){
  let text=$("#qrText").value.trim();if(!text)throw Error("पहले URL या टेक्स्ट लिखें।");
  $("#qrOutput").innerHTML="";new QRCode($("#qrOutput"),{text,width:220,height:220,colorDark:"#101828",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.H});
  $("#qrDownload").innerHTML='<button class="action" id="saveQr">Download QR PNG</button>';
  $("#saveQr").onclick=()=>{let c=$("#qrOutput canvas");if(c)c.toBlob(b=>download(b,"jeevan-qr.png"));else{let im=$("#qrOutput img");fetch(im.src).then(r=>r.blob()).then(b=>download(b,"jeevan-qr.png"))}};msg("QR कोड तैयार है।");return;
 }
 if(!fs.length)throw Error("पहले फाइल चुनें।");
 if(name==="compress"||name==="resize"||name==="convert"||name==="passport"){
  let f=fs[0],im=await loadImage(f),w=im.naturalWidth,h=im.naturalHeight;
  if(name==="resize"){w=parseInt($("#width").value);h=parseInt($("#height").value);if(!w||!h||w>12000||h>12000)throw Error("सही width और height भरें (अधिकतम 12000 px)।")}
  if(name==="passport"){let ratio=+$("#ratio").value;let cropW=Math.min(w,h*ratio),cropH=cropW/ratio;if(cropH>h){cropH=h;cropW=h*ratio}let c=document.createElement("canvas");c.width=800;c.height=Math.round(800/ratio);c.getContext("2d").drawImage(im,(w-cropW)/2,(h-cropH)/2,cropW,cropH,0,0,c.width,c.height);let b=await canvasBlob(c);download(b,"passport-crop.jpg");msg("Crop तैयार है।");return}
  let c=canvasFromImage(im,w,h),type=name==="convert"?$("#format").value:"image/jpeg",quality=name==="compress"?+$("#quality").value:.9,b=await canvasBlob(c,type,quality);download(b,`jeevan-${name}.${type==="image/png"?"png":type==="image/webp"?"webp":"jpg"}`);msg(`तैयार। मूल फाइल: ${(f.size/1024).toFixed(1)} KB • नई फाइल: ${(b.size/1024).toFixed(1)} KB`);return;
 }
 if(!window.PDFLib)throw Error("PDF library लोड नहीं हुई। इंटरनेट कनेक्शन जांचें।");
 const {PDFDocument}=PDFLib;
 if(name==="pdfmake"){
  let pdf=await PDFDocument.create();for(let f of fs){let im=await loadImage(f),c=canvasFromImage(im,im.naturalWidth,im.naturalHeight),b=await canvasBlob(c,"image/jpeg",.92),bytes=new Uint8Array(await b.arrayBuffer()),jpg=await pdf.embedJpg(bytes),page=pdf.addPage([jpg.width,jpg.height]);page.drawImage(jpg,{x:0,y:0,width:jpg.width,height:jpg.height})}download(new Blob([await pdf.save()],{type:"application/pdf"}),"photos.pdf");msg("PDF तैयार है।");return;
 }
 if(name==="merge"){
  if(fs.length<2)throw Error("कम से कम 2 PDF चुनें।");let out=await PDFDocument.create();for(let f of fs){let src=await PDFDocument.load(await f.arrayBuffer()),pages=await out.copyPages(src,src.getPageIndices());pages.forEach(p=>out.addPage(p))}download(new Blob([await out.save()],{type:"application/pdf"}),"merged.pdf");msg("PDF फाइलें जुड़ गईं।");return;
 }
 if(name==="split"){
  let src=await PDFDocument.load(await fs[0].arrayBuffer()),n=parseInt($("#page").value);if(n<1||n>src.getPageCount())throw Error(`PDF में ${src.getPageCount()} पेज हैं। सही पेज नंबर दें।`);let out=await PDFDocument.create(),pages=await out.copyPages(src,[n-1]);out.addPage(pages[0]);download(new Blob([await out.save()],{type:"application/pdf"}),`page-${n}.pdf`);msg("पेज निकाल दिया गया।");return;
 }
 if(name==="pdftojpg"){
  if(!window.pdfjsLib)throw Error("PDF renderer लोड नहीं हुआ।");let doc=await pdfjsLib.getDocument({data:new Uint8Array(await fs[0].arrayBuffer())}).promise,scale=+$("#scale").value;
  for(let n=1;n<=doc.numPages;n++){let p=await doc.getPage(n),v=p.getViewport({scale}),c=document.createElement("canvas");c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext("2d"),viewport:v}).promise;let b=await canvasBlob(c,"image/jpeg",.92);download(b,`page-${n}.jpg`);await new Promise(r=>setTimeout(r,250))}
  msg(`${doc.numPages} पेज JPG में तैयार हुए। ब्राउज़र कई डाउनलोड की अनुमति मांग सकता है।`);return;
 }
}
$$(".tool-card").forEach(c=>c.addEventListener("click",()=>openTool(c.dataset.open)));
$("#closeTool").onclick=()=>workspace.hidden=true;
$$(".tab").forEach(t=>t.onclick=()=>{$$(".tab").forEach(x=>x.classList.remove("active"));t.classList.add("active");let v=t.dataset.tab;$$(".tool-card").forEach(c=>c.hidden=v!=="all"&&c.dataset.category!==v)});
$("#search").addEventListener("input",e=>{let q=e.target.value.toLowerCase();$$(".tool-card").forEach(c=>c.hidden=!c.innerText.toLowerCase().includes(q))});
