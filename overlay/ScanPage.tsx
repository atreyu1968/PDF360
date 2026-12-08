'use client';
import { useState, useRef, useEffect } from 'react';
import { Camera, Images, Download, RotateCw, Trash2, ArrowUp, ArrowDown, Home } from 'lucide-react';
import Link from 'next/link';
type Photo={id:string;name:string;blob:Blob;url:string;rotation:number};
async function imageFrom(blob:Blob):Promise<HTMLImageElement>{
 const url=URL.createObjectURL(blob);
 try{const img=new Image();img.src=url;await img.decode();return img;}finally{URL.revokeObjectURL(url);}
}
async function normalizePhoto(blob:Blob,rotation=0,gray=false):Promise<Blob>{
 const img=await imageFrom(blob);
 const scale=Math.min(1,2400/Math.max(img.naturalWidth,img.naturalHeight));
 const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
 const canvas=document.createElement('canvas');
 canvas.width=rotation%180===0?w:h;canvas.height=rotation%180===0?h:w;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('No se puede procesar la imagen');
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);
 if(gray)ctx.filter='grayscale(1)';
 ctx.drawImage(img,-w/2,-h/2,w,h);
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('No se pudo generar la imagen')),'image/jpeg',.9));
}
export default function ScanPage(){
 const [photos,setPhotos]=useState<Photo[]>([]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[gray,setGray]=useState(false),[name,setName]=useState('documento-escaneado'),[format,setFormat]=useState<'a4'|'image'>('a4');
 const photoRef=useRef<Photo[]>([]),lock=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;photoRef.current.forEach(p=>URL.revokeObjectURL(p.url));};},[]);
 useEffect(()=>{if(!photos.length)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[photos.length]);
 const update=(list:Photo[])=>{photoRef.current=list;setPhotos(list);};
 async function add(files:FileList|null){
  if(!files||lock.current)return;
  lock.current=true;setBusy(true);setError('');
  const next=[...photoRef.current];
  try{
   for(const f of Array.from(files)){
    if(next.length>=30){setError('Máximo de 30 páginas por documento.');break;}
    if(f.size>25*1024*1024){setError('Se ha omitido una imagen superior a 25 MB.');continue;}
    try{const blob=await normalizePhoto(f);if(!mounted.current)break;next.push({id:crypto.randomUUID(),name:f.name,blob,url:URL.createObjectURL(blob),rotation:0});update([...next]);}
    catch{if(mounted.current)setError('No se ha podido abrir '+f.name+'. Prueba con JPEG o PNG.');}
   }
  }finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 function move(i:number,delta:number){const next=[...photoRef.current],j=i+delta;if(j<0||j>=next.length)return;[next[i],next[j]]=[next[j],next[i]];update(next);}
 function remove(i:number){const next=[...photoRef.current];URL.revokeObjectURL(next[i].url);next.splice(i,1);update(next);}
 async function save(){
  if(lock.current||!photoRef.current.length)return;lock.current=true;setBusy(true);setError('');
  try{
   const {PDFDocument}=await import('pdf-lib');const pdf=await PDFDocument.create();
   for(const p of photoRef.current){
    const jpg=await normalizePhoto(p.blob,p.rotation,gray);
    const img=await pdf.embedJpg(await jpg.arrayBuffer());
    const a4=img.width>img.height?[841.89,595.28]:[595.28,841.89];
    const dimensions=format==='a4'?a4:[img.width*.75,img.height*.75];
    const page=pdf.addPage([dimensions[0],dimensions[1]]);
    const margin=format==='a4'?18:0;
    const factor=Math.min((dimensions[0]-2*margin)/img.width,(dimensions[1]-2*margin)/img.height);
    const w=img.width*factor,h=img.height*factor;
    page.drawImage(img,{x:(dimensions[0]-w)/2,y:(dimensions[1]-h)/2,width:w,height:h});
   }
   const bytes=await pdf.save();if(!mounted.current)return;
   const url=URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer],{type:'application/pdf'}));
   const a=document.createElement('a');a.href=url;a.download=(name.trim().replace(/[\\/:*?"<>|]/g,'-').replace(/\.pdf$/i,'')||'documento-escaneado')+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(e){if(mounted.current)setError(e instanceof Error?e.message:'No se pudo generar el PDF');}
  finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const control='inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium disabled:opacity-40';
 return <main className="mx-auto max-w-5xl px-4 py-5 pb-32" id="main-content">
  <Link href="/es/" onClick={e=>{if(photos.length&&!window.confirm('Las imágenes no se guardan al salir. ¿Continuar?'))e.preventDefault();}} className="inline-flex items-center gap-2 text-sm mb-5"><Home size={18}/> PDF360</Link>
  <h1 className="text-3xl font-bold mb-2">Escáner documental</h1>
  <p className="text-sm mb-5">Fotografía cada página o selecciona imágenes. Ordénalas y descarga un PDF. Las fotografías se procesan en esta pestaña; no se guardan al cerrarla.</p>
  <div className="grid grid-cols-2 gap-3 mb-5">
   <label className={control+' cursor-pointer bg-[#163453] text-white'}><Camera size={22}/> Cámara<input aria-label="Fotografiar página" data-testid="scan-camera" type="file" accept="image/*" capture="environment" disabled={busy} className="sr-only" onChange={e=>{void add(e.target.files);e.target.value='';}}/></label>
   <label className={control+' cursor-pointer'}><Images size={22}/> Galería<input aria-label="Seleccionar imágenes" data-testid="scan-gallery" type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={e=>{void add(e.target.files);e.target.value='';}}/></label>
  </div>
  {error&&<p role="alert" className="border rounded-lg p-3 text-red-600 mb-4">{error}</p>}
  <p role="status" className="mb-3 text-sm">{busy?'Procesando…':photos.length+' páginas'}</p>
  {!photos.length&&<div className="border border-dashed rounded-xl p-8 text-center">Añade la primera página para empezar.</div>}
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
   {photos.map((p,i)=><article key={p.id} data-testid="scan-page" className="border rounded-xl overflow-hidden min-w-0">
    <div className="aspect-[3/4] bg-slate-200 flex items-center justify-center overflow-hidden"><img src={p.url} alt={'Página '+(i+1)} style={{transform:'rotate('+p.rotation+'deg)',filter:gray?'grayscale(1)':undefined,maxWidth:'78%',maxHeight:'78%',objectFit:'contain'}}/></div>
    <p className="text-center font-medium text-sm py-2">Página {i+1}</p>
    <div className="flex flex-wrap justify-center gap-1 p-2">
     <button type="button" className="p-2 border rounded" aria-label={'Subir página '+(i+1)} disabled={busy||i===0} onClick={()=>move(i,-1)}><ArrowUp size={18}/></button>
     <button type="button" className="p-2 border rounded" aria-label={'Bajar página '+(i+1)} disabled={busy||i===photos.length-1} onClick={()=>move(i,1)}><ArrowDown size={18}/></button>
     <button type="button" className="p-2 border rounded" aria-label={'Girar página '+(i+1)} disabled={busy} onClick={()=>update(photoRef.current.map((q,j)=>i===j?{...q,rotation:(q.rotation+90)%360}:q))}><RotateCw size={18}/></button>
     <button type="button" className="p-2 border rounded text-red-600" aria-label={'Eliminar página '+(i+1)} disabled={busy} onClick={()=>remove(i)}><Trash2 size={18}/></button>
    </div>
   </article>)}
  </div>
  <section className="border rounded-xl p-4 mt-5 grid gap-3 sm:grid-cols-2">
   <label className="grid gap-1 text-sm">Nombre del PDF<input className="border rounded-lg p-2" value={name} onChange={e=>setName(e.target.value)} disabled={busy}/></label>
   <label className="grid gap-1 text-sm">Tamaño<select className="border rounded-lg p-2" value={format} onChange={e=>setFormat(e.target.value as 'a4'|'image')} disabled={busy}><option value="a4">A4 automático</option><option value="image">Proporción original</option></select></label>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={gray} onChange={e=>setGray(e.target.checked)} disabled={busy}/> Escala de grises</label>
   <p className="text-xs opacity-80">Hasta 30 páginas; imágenes reducidas a 2400 píxeles en su lado mayor. El OCR se aplica después de descargar el PDF.</p>
  </section>
  <div className="fixed bottom-0 inset-x-0 border-t bg-[hsl(var(--color-background))] p-3 z-30" style={{paddingBottom:'max(12px, env(safe-area-inset-bottom))'}}>
   <div className="mx-auto max-w-5xl flex gap-2 items-center"><button data-testid="scan-save" type="button" disabled={busy||!photos.length} onClick={()=>void save()} className={control+' bg-[#163453] text-white flex-1'}><Download size={20}/> Descargar PDF</button><Link className={control} href="/es/tools/ocr-pdf/" onClick={e=>{if(photos.length&&!window.confirm('Descarga el PDF antes de salir. ¿Continuar al OCR?'))e.preventDefault();}}>OCR</Link></div>
  </div>
 </main>;
}
