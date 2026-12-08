'use client';
import {useState,useEffect,useRef} from 'react';
import Link from 'next/link';
type TokenResponse={access_token?:string;error?:string;expires_in?:number};
type GIS={accounts:{oauth2:{initTokenClient:(config:{client_id:string;scope:string;callback:(r:TokenResponse)=>void;error_callback:()=>void})=>{requestAccessToken:(p:{prompt:string})=>void};revoke:(token:string,cb:()=>void)=>void}}};
const SCOPE='https://www.googleapis.com/auth/drive.file';
const MAX=25*1024*1024;
export default function DrivePage(){
 const [client,setClient]=useState(''),[ids,setIds]=useState<string[]>([]),[ready,setReady]=useState(false),[token,setToken]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[upload,setUpload]=useState<File|null>(null);
 const expires=useRef(0);
 const [apiKey,setApiKey]=useState(''),[project,setProject]=useState(''),[pending,setPending]=useState<File|null>(null),[received,setReceived]=useState<File|null>(null);
 const channel=useRef<BroadcastChannel|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{channel.current?.close();if(timer.current)clearTimeout(timer.current);},[]);
 useEffect(()=>{try{const raw=new URLSearchParams(location.search).get('state');if(raw){const state=JSON.parse(raw);if(state.action!=='open'||!Array.isArray(state.ids))throw Error();setIds(state.ids.filter((id:unknown)=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(id)).slice(0,10));history.replaceState(null,'',location.pathname);}}catch{setStatus('Solicitud de apertura de Drive no válida.');}},[]);
 const gis=()=> (window as unknown as {google?:GIS}).google;
 function loadIdentity(){if(gis()){setReady(true);return;}const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>setReady(Boolean(gis()));s.onerror=()=>setStatus('No se pudo cargar Google Identity Services.');document.head.appendChild(s);}
 function login(){if(!ready||!gis()||!/^\d+[-A-Za-z0-9_]*\.apps\.googleusercontent\.com$/.test(client.trim())){setStatus('Configura el identificador de cliente OAuth web.');return;}gis()!.accounts.oauth2.initTokenClient({client_id:client.trim(),scope:SCOPE,callback:r=>{if(r.access_token){expires.current=Date.now()+Number(r.expires_in||300)*1000;setToken(r.access_token);setStatus('Acceso autorizado a archivos compartidos con esta aplicación.');}else setStatus('Google no concedió acceso.');},error_callback:()=>setStatus('No se pudo abrir la autorización de Google.')}).requestAccessToken({prompt:'consent'});}
 async function call(url:string,init:RequestInit={}){if(!token||Date.now()>=expires.current)throw Error('Autoriza de nuevo el acceso a Drive.');const r=await fetch(url,{...init,headers:{...init.headers,Authorization:'Bearer '+token},cache:'no-store',redirect:'error'});if(!r.ok)throw Error('Drive devolvió HTTP '+r.status+'. Comprueba los permisos del archivo.');return r;}
 async function download(id:string){if(busy)return;setBusy(true);try{const root='https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(id);const meta=await (await call(root+'?fields=name,mimeType,size&supportsAllDrives=true')).json();let url=root+'?alt=media&supportsAllDrives=true',name=String(meta.name||'documento');if(['application/vnd.google-apps.document','application/vnd.google-apps.spreadsheet','application/vnd.google-apps.presentation'].includes(meta.mimeType)){url=root+'/export?mimeType=application%2Fpdf';name+='.pdf';}else if(meta.mimeType!=='application/pdf')throw Error('Solo se admiten PDF y documentos nativos de Docs, Sheets y Slides.');if(Number(meta.size)>MAX)throw Error('Archivo superior a 25 MB.');const r=await call(url);const reader=r.body?.getReader();if(!reader)throw Error('Sin contenido.');let total=0;const chunks:BlobPart[]=[];try{while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>MAX)throw Error('Archivo superior a 25 MB.');chunks.push(new Uint8Array(value).buffer);}}finally{await reader.cancel().catch(()=>{});}const blob=new Blob(chunks,{type:'application/pdf'});if(!new TextDecoder().decode(await blob.slice(0,1024).arrayBuffer()).includes('%PDF-'))throw Error('El resultado no es un PDF.');setPending(new File([blob],name.replace(/[\\/:*?"<>|]/g,'-'),{type:'application/pdf'}));setStatus('PDF preparado. Pulsa Abrir en Studio.');}catch(e){setStatus(e instanceof Error?e.message:'Error de Drive');}finally{setBusy(false);}}
 async function save(){if(!upload||busy)return;setBusy(true);try{if(upload.size>MAX||!new TextDecoder().decode(await upload.slice(0,1024).arrayBuffer()).includes('%PDF-'))throw Error('Selecciona un PDF válido de hasta 25 MB.');const boundary='pdf360_'+crypto.randomUUID();const metadata=JSON.stringify({name:upload.name.replace(/\.pdf$/i,'')+' - PDF360.pdf',mimeType:'application/pdf'});const body=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+metadata+'\r\n--'+boundary+'\r\nContent-Type: application/pdf\r\n\r\n',upload,'\r\n--'+boundary+'--\r\n']);await call('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});setStatus('Nueva copia guardada en Mi unidad. El original no se modifica.');}catch(e){setStatus(e instanceof Error?e.message:'Error de Drive');}finally{setBusy(false);}}
 function openEditor(){
  if(!pending||busy)return;
  channel.current?.close();if(timer.current)clearTimeout(timer.current);
  const nonce=crypto.randomUUID();
  const ch=new BroadcastChannel('pdf360-drive-'+nonce);channel.current=ch;
  let sent=false;
  ch.onmessage=async e=>{
   if(e.data?.type==='ready'&&!sent){sent=true;ch.postMessage({type:'file',file:pending});setStatus('Documento enviado a Studio. Mantén esta pestaña abierta.');if(timer.current)clearTimeout(timer.current);}
   if(e.data?.type==='copy'&&e.data.blob instanceof Blob&&e.data.blob.size<=MAX&&typeof e.data.name==='string'){
    if(!new TextDecoder().decode(await e.data.blob.slice(0,1024).arrayBuffer()).includes('%PDF-'))return;
    setReceived(new File([e.data.blob],e.data.name.replace(/[\\/:*?"<>|]/g,'-').slice(0,180),{type:'application/pdf'}));setStatus('Copia recibida de Studio. Revisa y confirma el guardado en Drive.');
   }
  };
  window.open('/es/drive-editor/#'+nonce,'_blank','noopener');
  timer.current=setTimeout(()=>{if(!sent){ch.close();setStatus('No se abrió Studio. Permite ventanas nuevas y vuelve a intentarlo.');}},30000);
 }
 function picker(){
  if(!token||Date.now()>=expires.current){setStatus('Autoriza de nuevo el acceso a Drive.');return;}
  if(!apiKey.trim()||!/^\d+$/.test(project.trim())){setStatus('Introduce la clave de navegador y el número de proyecto de Google Cloud.');return;}
  const w=window as any;
  const show=()=>{try{
   const p=w.google.picker;
   const view=new p.DocsView(p.ViewId.DOCS).setMode(p.DocsViewMode.LIST).setMimeTypes('application/pdf,application/vnd.google-apps.document,application/vnd.google-apps.spreadsheet,application/vnd.google-apps.presentation');
   new p.PickerBuilder().addView(view).enableFeature(p.Feature.MULTISELECT_ENABLED).setOAuthToken(token).setDeveloperKey(apiKey.trim()).setAppId(project.trim()).setOrigin(location.origin).setCallback((data:any)=>{
    if(data.action===p.Action.PICKED){setIds((data.docs||[]).map((x:any)=>x.id).filter((x:unknown)=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(x)).slice(0,10));setStatus('Archivos seleccionados. Elige cuál abrir.');}
   }).build().setVisible(true);
  }catch{setStatus('No se pudo abrir Google Picker. Revisa la configuración del proyecto.');}};
  const load=()=>w.gapi.load('picker',{callback:show,onerror:()=>setStatus('No se pudo cargar Google Picker.'),timeout:20000,ontimeout:()=>setStatus('Tiempo de espera agotado.')});
  if(w.gapi){load();return;}
  const script=document.createElement('script');script.src='https://apis.google.com/js/api.js';script.async=true;script.onload=load;script.onerror=()=>setStatus('No se pudo cargar la API de Google.');document.head.appendChild(script);
 }
 const btn='border rounded-lg px-4 py-3 disabled:opacity-40';
 return <main className="max-w-3xl mx-auto p-6 space-y-4"><Link className="underline" href="/es/">Volver a PDF360</Link><h1 className="text-3xl font-bold">PDF360 para Google Drive</h1><p>Integración preliminar. Autoriza Google solo si quieres acceder a los archivos seleccionados. La clave de acceso temporal permanece en memoria.</p><label className="block">ID de cliente OAuth web<input className="block w-full border rounded p-2" value={client} onChange={e=>setClient(e.target.value)} disabled={!!token||busy}/></label><button className={btn} onClick={loadIdentity} disabled={ready}>Cargar autorización de Google</button><button className={btn} disabled={!ready||!!token} onClick={login}>Autorizar Drive</button>{token&&<button className={btn} disabled={busy} onClick={()=>{gis()?.accounts.oauth2.revoke(token,()=>{});setToken('');expires.current=0;}}>Desconectar</button>}<section className="border rounded-lg p-4 space-y-2"><h2 className="font-bold">Archivos seleccionados en Drive</h2>{ids.length?ids.map((id,i)=><button key={i} className={btn+' block'} disabled={!token||busy} onClick={()=>void download(id)}>Preparar documento {i+1} como PDF</button>):<p>Usa Abrir con PDF360 desde Drive después de configurar la integración. También puedes usar el selector de Google.</p>}{pending&&<div className="border rounded-lg p-3"><p>{pending.name}</p><button className={btn} disabled={busy} onClick={openEditor}>Abrir en Studio</button></div>}<div className="grid gap-2"><label>Clave API de navegador de Google<input className="block border rounded p-2 w-full" value={apiKey} onChange={e=>setApiKey(e.target.value)}/></label><label>Número de proyecto Google Cloud<input className="block border rounded p-2 w-full" value={project} onChange={e=>setProject(e.target.value)}/></label><button className={btn} disabled={!token||busy} onClick={picker}>Seleccionar archivos con Google Picker</button></div></section><section className="border rounded-lg p-4 space-y-2"><h2 className="font-bold">Guardar una nueva copia en Drive</h2>{received&&<div className="border p-3 rounded"><p>Copia recibida: {received.name}</p><button className={btn} disabled={busy} onClick={()=>{setUpload(received);setReceived(null);}}>Seleccionar copia recibida para guardar</button></div>}{upload&&<p>Archivo que se guardará: {upload.name}</p>}<input type="file" accept=".pdf,application/pdf" disabled={busy} onChange={e=>setUpload(e.target.files?.[0]||null)}/><button className={btn} disabled={!token||!upload||busy} onClick={()=>void save()}>Guardar copia</button></section><p role="status">{status}</p></main>;
}
