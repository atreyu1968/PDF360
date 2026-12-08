import {writeGoogleConfig} from './google-config.mjs';
import fs from 'node:fs';import path from 'node:path';const root=process.argv[2];if(!root)throw Error('Missing root');
for(const [file,route] of [['ImportPage.tsx','import'],['DrivePage.tsx','drive'],['DriveEditor.tsx','drive-editor'],['AddonsPage.tsx','addons'],['AddonPrivacy.tsx','addons/privacy']]){const dest=path.join(root,'src/app/[locale]',route,'page.tsx');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(new URL('../overlay/'+file,import.meta.url),dest);}
const p=path.join(root,'nginx.conf');let s=fs.readFileSync(p,'utf8');const anchor='    # 404 Page';if(!s.includes(anchor))throw Error('Missing nginx anchor');s=s.replace(anchor,`    # Google OAuth popup on dedicated page only; no WASM editor here.
    location = /es/drive/ {
        try_files /es/drive/index.html =404;
        add_header Cache-Control "no-store" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header Referrer-Policy "no-referrer" always;
        add_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;
        add_header Cross-Origin-Embedder-Policy "unsafe-none" always;
        add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    }
    # 404 Page`);fs.writeFileSync(p,s);

const studio=path.join(root,'src/components/studio/PDFStudio.tsx');let st=fs.readFileSync(studio,'utf8');
const rep=(a,b)=>{if(!st.includes(a))throw Error('Missing Studio return-copy anchor: '+a);st=st.replace(a,b);};
rep('  initialFile?: File | null;','  initialFile?: File | null;\n  onReturnCopy?: (blob: Blob, name: string) => void;');
rep('  initialFile = null,','  initialFile = null,\n  onReturnCopy,');
rep('{/* Split Export Button */}',`{onReturnCopy && currentBlob && file && <Button variant="secondary" size="sm" onClick={()=>{try{onReturnCopy(currentBlob,file.name);notify('success','Copia enviada al panel de Drive. Confirma allí el guardado.');}catch(e){notify('error',e instanceof Error?e.message:'No se pudo devolver la copia');}}}>Devolver copia a Drive</Button>}
              {/* Split Export Button */}`);
fs.writeFileSync(studio,st);

writeGoogleConfig(root);
const sw=path.join(root,'public/coi-serviceworker.js');
let worker=fs.readFileSync(sw,'utf8');
if(!worker.includes('const url = new URL(r.url);')||!worker.includes('if (window.crossOriginIsolated) return;'))throw Error('Missing isolation worker anchors');
worker=worker.replace('const url = new URL(r.url);',"const url = new URL(r.url);\n    if (/^\\/[a-zA-Z-]+\\/drive\\/?$/.test(url.pathname)) return;");
worker=worker.replace('if (window.crossOriginIsolated) return;',"if (/^\\/[a-zA-Z-]+\\/drive\\/?$/.test(location.pathname)) return;\n    if (window.crossOriginIsolated) return;");
fs.writeFileSync(sw,worker);
