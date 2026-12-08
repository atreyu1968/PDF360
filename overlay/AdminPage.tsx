'use client';
import {useState} from 'react';
import Link from 'next/link';
type Settings={aiEnabled:boolean;maxPromptChars:number;maxConcurrent:number};
type Report={settings:Settings;metrics:{started:number;completed:number;failed:number;active:number};version:string};
export default function AdminPage(){
 const [token,setToken]=useState(''),[report,setReport]=useState<Report|null>(null),[draft,setDraft]=useState<Settings|null>(null),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
 const field='w-full border rounded-lg p-3 bg-[hsl(var(--color-background))]';
 const button='border rounded-lg px-4 py-3 font-medium text-sm disabled:opacity-40';
 async function request(method:'GET'|'PUT'){
  if(busy||!window.isSecureContext)return;
  setBusy(true);setStatus('');
  try{
   const r=await fetch('/api/admin/settings',{method,headers:{Authorization:'Bearer '+token.trim(),'Content-Type':'application/json'},...(method==='PUT'?{body:JSON.stringify(draft)}:{}),cache:'no-store',redirect:'error'});
   if(!r.ok){if(r.status===401){setReport(null);setDraft(null);}throw Error(r.status===401?'Credencial incorrecta.':r.status===404||r.status===502?'Panel no habilitado o servicio no disponible.':'No se pudo completar la operación.');}
   const data:Report=await r.json();setReport(data);setDraft(data.settings);setStatus(method==='PUT'?'Configuración guardada.':'Conexión correcta.');
  }catch(e){setStatus(e instanceof Error?e.message:'Error de conexión');}finally{setBusy(false);}
 }
 return <main className="mx-auto max-w-3xl px-4 py-6 space-y-5" id="main-content"><Link href="/es/" className="underline text-sm">Volver a PDF360</Link><h1 className="text-3xl font-bold">Administración PDF360</h1><p>Panel privado de la instalación. No contiene archivos ni registros individuales de usuarios.</p>
 {!report?<section className="border rounded-xl p-4 space-y-3"><h2 className="font-bold">Acceso de administración</h2><p className="text-sm">Introduce la credencial de 64 caracteres hexadecimales configurada en el servidor. Requiere HTTPS (o localhost durante pruebas).</p><label className="block">Credencial<input className={field+' mt-2'} type="password" autoComplete="off" spellCheck={false} value={token} disabled={busy} onChange={e=>setToken(e.target.value)}/></label><button className={button+' bg-[#163453] text-white'} disabled={busy||!/^[a-f0-9]{64}$/.test(token.trim())} onClick={()=>void request('GET')}>Acceder</button></section>:<>
 <section className="border rounded-xl p-4 space-y-3"><div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold">Estado del servicio</h2><span className="text-sm">v{report.version}</span></div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{Object.entries({Iniciadas:report.metrics.started,Completadas:report.metrics.completed,Fallidas:report.metrics.failed,Activas:report.metrics.active}).map(([label,n])=><div key={label} className="border rounded-lg p-3"><p className="text-xs">{label}</p><p className="text-2xl font-bold">{n}</p></div>)}</div><p className="text-xs">Contadores de consultas externas desde el último arranque; no identifican usuarios ni documentos.</p><button disabled={busy} className={button} onClick={()=>void request('GET')}>Actualizar estado</button></section>
 {draft&&<section className="border rounded-xl p-4 space-y-4"><h2 className="font-bold">Configuración de IA</h2><label className="flex items-center gap-2"><input type="checkbox" checked={draft.aiEnabled} disabled={busy} onChange={e=>setDraft({...draft,aiEnabled:e.target.checked})}/> Habilitar consultas externas</label><label className="block">Límite de caracteres por consulta (1000–65000)<input type="number" min={1000} max={65000} step={1000} className={field+' mt-2'} value={draft.maxPromptChars} disabled={busy} onChange={e=>setDraft({...draft,maxPromptChars:Number(e.target.value)})}/></label><label className="block">Consultas simultáneas (1–4)<input type="number" min={1} max={4} className={field+' mt-2'} value={draft.maxConcurrent} disabled={busy} onChange={e=>setDraft({...draft,maxConcurrent:Number(e.target.value)})}/></label><p className="text-xs">Desactivar la IA bloquea nuevas consultas, no anula necesariamente las ya iniciadas. Las herramientas locales continúan disponibles.</p><button className={button+' bg-[#163453] text-white'} disabled={busy||!Number.isInteger(draft.maxPromptChars)||draft.maxPromptChars<1000||draft.maxPromptChars>65000||!Number.isInteger(draft.maxConcurrent)||draft.maxConcurrent<1||draft.maxConcurrent>4} onClick={()=>void request('PUT')}>Guardar configuración</button></section>}
 <button disabled={busy} className={button} onClick={()=>{setToken('');setReport(null);setDraft(null);setStatus('Sesión cerrada.');}}>Cerrar sesión</button></>}
 <p role="status">{status}</p></main>;
}
