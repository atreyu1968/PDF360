'use client';
import {useEffect,useState} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
const Studio=dynamic(()=>import('@/components/studio/PDFStudio').then(m=>m.PDFStudio),{ssr:false});
export default function ImportPage(){
 const [nonce,setNonce]=useState(''),[file,setFile]=useState<File|null>(null),[accepted,setAccepted]=useState(false),[error,setError]=useState('');
 useEffect(()=>{const n=location.hash.slice(1);if(!/^[a-f0-9-]{36}$/.test(n)){setError('Abre esta página desde la extensión PDF360.');return;}const receive=(e:MessageEvent)=>{if(e.source!==window||e.origin!==location.origin||e.data?.type!=='PDF360_IMPORT'||e.data.nonce!==n)return;try{const {payload,name}=e.data;if(typeof payload!=='string'||payload.length>20*1024*1024+4||typeof name!=='string')throw Error('Importación no válida.');const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));if(bytes.length>15*1024*1024||!new TextDecoder().decode(bytes.slice(0,1024)).includes('%PDF-'))throw Error('PDF no válido.');setFile(new File([bytes],name.replace(/[\\/:*?"<>|]/g,'-').slice(0,150),{type:'application/pdf'}));setNonce('');history.replaceState(null,'',location.pathname);window.removeEventListener('message',receive);}catch(e){setError(e instanceof Error?e.message:'Error de importación');}};window.addEventListener('message',receive);setNonce(n);return()=>window.removeEventListener('message',receive);},[]);
 if(accepted&&file)return <Studio locale="es" initialFile={file}/>;
 return <main className="max-w-xl mx-auto p-6 space-y-4" data-pdf360-ready={nonce||undefined}><h1 className="text-2xl font-bold">Importar en PDF360 Studio</h1>{error&&<p role="alert">{error}</p>}{file?<><p>Documento recibido: {file.name}</p><p>Confirma que deseas abrirlo. Se mantiene en la memoria de esta pestaña.</p><button className="border rounded-lg p-3" onClick={()=>setAccepted(true)}>Abrir documento</button><button className="border rounded-lg p-3 ml-2" onClick={()=>setFile(null)}>Descartar</button></>:<p>Esperando un documento desde la extensión.</p>}<Link className="underline block" href="/es/">Volver a PDF360</Link></main>;
}
