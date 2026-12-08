'use client';
import {useEffect,useState} from 'react';
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export default function InstallPDF360(){
 const [event,setEvent]=useState<InstallEvent|null>(null),[open,setOpen]=useState(false),[installed,setInstalled]=useState(false);
 useEffect(()=>{
  const standalone=window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator&{standalone?:boolean}).standalone);
  setInstalled(standalone);
  const capture=(e:Event)=>{e.preventDefault();setEvent(e as InstallEvent)};
  const done=()=>{setInstalled(true);setEvent(null);setOpen(false)};
  window.addEventListener('beforeinstallprompt',capture);window.addEventListener('appinstalled',done);
  return()=>{window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',done)};
 },[]);
 if(installed)return null;
 return <div><button type="button" className="rounded-lg border border-white/60 px-4 py-3 text-white font-semibold" onClick={async()=>{if(!event){setOpen(v=>!v);return;}try{await event.prompt();await event.userChoice;}catch{setOpen(true);}finally{setEvent(null);}}}>Instalar PDF360</button>
 {open&&<div role="region" aria-label="Instrucciones de instalación" className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-900"><p>Android y ordenador: abre el menú de Chrome o Edge y selecciona Instalar aplicación o Añadir a pantalla de inicio, si está disponible.</p><p className="mt-2">iPhone/iPad: en Safari, pulsa Compartir y Añadir a pantalla de inicio.</p><p className="mt-2">La instalación depende del navegador y HTTPS. No se garantiza el funcionamiento sin conexión.</p><button className="underline mt-2" onClick={()=>setOpen(false)}>Cerrar instrucciones</button></div>}</div>;
}
