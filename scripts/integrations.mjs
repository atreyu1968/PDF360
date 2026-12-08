import fs from 'node:fs';import path from 'node:path';const root=process.argv[2];if(!root)throw Error('Missing root');
for(const [file,route] of [['ImportPage.tsx','import'],['DrivePage.tsx','drive']]){const dest=path.join(root,'src/app/[locale]',route,'page.tsx');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(new URL('../overlay/'+file,import.meta.url),dest);}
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
