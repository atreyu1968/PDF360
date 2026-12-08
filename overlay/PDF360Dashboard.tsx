'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import InstallPDF360 from './InstallPDF360';
import { Search, FileText, Layers, ArrowRight, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ToolGrid } from '@/components/tools/ToolGrid';
import { getAllTools, getPopularTools } from '@/config/tools';
import type { ToolCategory } from '@/types/tool';

type Props = { localizedToolContent?: Record<string, {title:string;description:string}> };
const categories: {id: ToolCategory; label: string}[] = [
  {id:'organize-manage',label:'Organizar'},
  {id:'edit-annotate',label:'Editar y anotar'},
  {id:'convert-to-pdf',label:'Convertir a PDF'},
  {id:'convert-from-pdf',label:'Convertir desde PDF'},
  {id:'optimize-repair',label:'Optimizar y reparar'},
  {id:'secure-pdf',label:'Proteger y firmar'},
];
const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export default function PDF360Dashboard({localizedToolContent}:Props) {
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState<ToolCategory | 'all' | 'popular'>('popular');
  const all = getAllTools();
  const shown = useMemo(() => {
    const q=normalize(query);
    const list=category==='popular' && !q ? getPopularTools() : all;
    return list.filter(tool => (category==='all' || category==='popular' || tool.category===category) &&
      (!q || normalize([localizedToolContent?.[tool.id]?.title,localizedToolContent?.[tool.id]?.description,tool.id.replace(/-/g,' '),...tool.features].filter(Boolean).join(' ')).includes(q)));
  },[all,category,query,localizedToolContent]);
  return <div className="min-h-screen flex flex-col pdf360-dashboard">
    <Header locale="es"/>
    <main id="main-content" className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-24 pb-12" tabIndex={-1}>
      <section className="pdf360-hero rounded-2xl p-6 sm:p-9 mb-6">
        <p className="text-sm font-semibold tracking-widest uppercase text-red-200 mb-3">PDF360 · Espacio documental</p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">Tus PDF, en un solo lugar</h1>
        <p className="max-w-2xl text-slate-100 mb-5">Organiza, convierte y edita documentos desde el navegador. Accede directamente al editor o encuentra la herramienta que necesitas.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/es/studio/" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-slate-900 font-semibold hover:bg-slate-100"><FileText size={18}/> Abrir editor Studio <ArrowRight size={16}/></Link>
          <Link href="/es/workflow/" className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-4 py-3 text-white font-semibold hover:bg-white/10"><Layers size={18}/> Flujos de trabajo</Link>
          <Link href="/es/scan/" className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-4 py-3 text-white font-semibold hover:bg-white/10">Escanear documento</Link>
          <Link href="/es/ai/" className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-4 py-3 text-white font-semibold">PDF360 AI</Link>
          <a href="/es/drive/" className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-4 py-3 text-white font-semibold">Google Drive</a>
          <Link href="/es/addons/" className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-4 py-3 text-white font-semibold">Complementos</Link>
          <InstallPDF360/>
        </div>
      </section>
      <section aria-labelledby="tools-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4"><h2 id="tools-heading" className="text-2xl font-bold">Herramientas PDF</h2><span className="text-sm opacity-80">{all.length} herramientas en el catálogo</span></div>
        <div className="relative mb-4">
          <label htmlFor="pdf360-search" className="sr-only">Buscar herramientas</label>
          <Search className="absolute left-3 top-3.5 opacity-60" size={20} aria-hidden="true"/>
          <input id="pdf360-search" value={query} onChange={e=>setQuery(e.target.value)} type="search" placeholder="Buscar: unir, comprimir, firmar, convertir..." className="w-full rounded-xl border py-3 pl-11 pr-12 text-base"/>
          {query && <button type="button" onClick={()=>setQuery('')} aria-label="Borrar búsqueda" className="absolute right-2 top-1.5 p-2"><X size={20}/></button>}
        </div>
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Filtrar por categoría">
          {[{id:'popular',label:'Más utilizadas'},{id:'all',label:'Todas'},...categories].map(c=><button key={c.id} type="button" aria-pressed={category===c.id} onClick={()=>setCategory(c.id as typeof category)} className={'pdf360-filter rounded-lg border px-3 py-2 text-sm font-medium '+(category===c.id?'pdf360-active':'')}>{c.label}</button>)}
        </div>
        <p role="status" className="text-sm mb-3 opacity-80"><SlidersHorizontal size={15} className="inline mr-2"/>{shown.length} herramientas disponibles</p>
        {shown.length ? <ToolGrid tools={shown} locale="es" localizedToolContent={localizedToolContent}/> : <div className="rounded-xl border p-8 text-center"><p>No se han encontrado herramientas.</p><button className="underline mt-2" onClick={()=>{setQuery('');setCategory('all')}}>Restablecer filtros</button></div>}
      </section>
      <aside className="mt-8 flex gap-3 rounded-xl border p-4 text-sm"><ShieldCheck size={22} className="shrink-0"/><p><strong>Privacidad:</strong> el motor está diseñado para procesar documentos localmente. La auditoría de red y almacenamiento de PDF360 sigue pendiente; evita documentos sensibles durante las pruebas.</p></aside>
    </main>
    <div className="mx-auto w-full max-w-7xl px-4 py-2 text-sm"><Link href="/es/admin/" className="underline">Administración</Link></div>
    <Footer locale="es"/>
  </div>;
}
