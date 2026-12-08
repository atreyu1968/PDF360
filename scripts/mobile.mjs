import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing root');
const copy=(from,to)=>{const dest=path.join(root,to);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(new URL('../overlay/'+from,import.meta.url),dest)};
copy('ScanPage.tsx','src/app/[locale]/scan/page.tsx');
copy('InstallPDF360.tsx','src/app/[locale]/InstallPDF360.tsx');
const p=path.join(root,'src/app/layout.tsx');
let s=fs.readFileSync(p,'utf8');
if(!s.includes("apple: '/favicon.svg'"))throw Error('Missing apple icon anchor');
s=s.replace("apple: '/favicon.svg'","apple: '/pdf360-192.png'");
fs.writeFileSync(p,s);
const drawer=path.join(root,'src/components/studio/StudioToolDrawer.tsx');
let d=fs.readFileSync(drawer,'utf8');
for(const [a,b] of [
 ['onClick={() => setRotateMode(\'preset\')}','data-testid="studio-rotate-preset" onClick={() => setRotateMode(\'preset\')}'],
 ['onClick={() => setRotateAngle(item.deg)}','data-testid={\`studio-rotate-\${item.deg}\`} onClick={() => setRotateAngle(item.deg)}'],
 ['onSubmit={handleSubmit}','data-testid="studio-tool-form" onSubmit={handleSubmit}']
]){
 if(!d.includes(a))throw Error('Missing rotation control anchor: '+a);
 d=d.replace(a,b);
}
fs.writeFileSync(drawer,d);
console.log('Mobile scanner, install UI and Studio test controls applied');
