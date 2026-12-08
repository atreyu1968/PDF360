'use client';
import {useEffect,useRef,useState} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
const Studio=dynamic(()=>import('@/components/studio/PDFStudio').then(m=>m.PDFStudio),{ssr:false});
export default function DriveEditor(){
 const [file,setFile]=useState<File|null>(null),[accepted,setAccepted]=useState(false),[status,setStatus]=useState('');
 const channel=useRef<BroadcastChannel|null>(null);
 useEffect(()=>{
  const nonce=location.hash.slice(1);if(!/^[a-f0-9-]{36}$/.test(nonce)){setStatus('Abre Studio desde el panel de Drive.');return;}
  const c=new BroadcastChannel('pdf360-drive-'+nonce);channel.current=c;let received=false;
  c.onmessage=async e=>{if(received||e.data?.type!=='file'||!(e.data.file instanceof File)||e.data.file.size>25*1024*1024)return;
   if(!new TextDecoder().decode(await e.data.file.slice(0,1024).arrayBuffer()).includes('%PDF-'))return;
   if(received)return;received=true;setFile(e.data.file);history.replaceState(null,'',location.pathname);
  };
  c.postMessage({type:'ready'});return()=>{channel.current=null;c.close();};
 },[]);
 if(accepted&&file)return <Studio locale="es" initialFile={file} onReturnCopy={(blob,name)=>{if(blob.size>25*1024*1024)throw Error('La copia supera 25 MB. Descárgala localmente.');if(!channel.current)throw Error('Canal no disponible. Descarga el archivo.');channel.current.postMessage({type:'copy',blob,name});}}/>;
 return <main className="max-w-xl mx-auto p-6 space-y-4"><h1 className="text-2xl font-bold">Studio · Google Drive</h1>{file?<><p>Documento recibido: {file.name}</p><button className="border rounded p-3" onClick={()=>setAccepted(true)}>Abrir documento</button><button className="border rounded p-3 ml-2" onClick={()=>setFile(null)}>Descartar</button></>:<p>{status||'Esperando documento desde Google Drive…'}</p>}<Link className="underline block" href="/es/">Volver a PDF360</Link></main>;
}
