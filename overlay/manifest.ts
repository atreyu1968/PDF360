import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/', name: 'PDF360', short_name: 'PDF360', lang: 'es',
    description: 'Herramientas PDF para organizar, convertir y editar documentos.',
    start_url: '/es/', scope: '/', display: 'standalone',
    background_color: '#ffffff', theme_color: '#163453', orientation: 'any',
    categories: ['productivity','utilities'],
    icons: [
      {src:'/favicon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'},
      {src:'/pdf360-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
      {src:'/pdf360-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
    ],
    shortcuts: [
      {name:'Editor PDF',url:'/es/studio/'},
      {name:'Escanear documento',url:'/es/scan/'},
      {name:'Unir PDF',url:'/es/tools/merge-pdf/'},
      {name:'Dividir PDF',url:'/es/tools/split-pdf/'},
      {name:'Comprimir PDF',url:'/es/tools/compress-pdf/'},
    ],
  };
}
