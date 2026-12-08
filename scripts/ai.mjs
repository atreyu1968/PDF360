import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing root');
const dest=path.join(root,'src/app/[locale]/ai/page.tsx');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(new URL('../overlay/AIPage.tsx',import.meta.url),dest);
const adminDest=path.join(root,'src/app/[locale]/admin/page.tsx');fs.mkdirSync(path.dirname(adminDest),{recursive:true});fs.copyFileSync(new URL('../overlay/AdminPage.tsx',import.meta.url),adminDest);
const p=path.join(root,'nginx.conf');let s=fs.readFileSync(p,'utf8');
const anchor='    # 404 Page';
if(!s.includes(anchor))throw Error('Nginx anchor missing');
s=s.replace(anchor,`    # Optional same-origin BYOK AI connector, absent in default deployments.
    location ~ ^/api/ai/(status|analyze)$ {
        resolver 127.0.0.11 valid=10s ipv6=off;
        set $ai_backend pdf360-ai:8787;
        proxy_pass http://$ai_backend/$1;
        proxy_http_version 1.1;
        proxy_request_buffering off;
        proxy_buffering off;
        proxy_read_timeout 100s;
        client_max_body_size 300k;
        access_log off;
        add_header Cache-Control "no-store" always;
        include /etc/nginx/security-headers.conf;
    }
    location = /api/admin/settings {
        resolver 127.0.0.11 valid=10s ipv6=off;
        set $admin_backend pdf360-ai:8787;
        proxy_pass http://$admin_backend/admin/settings;
        proxy_http_version 1.1;
        proxy_request_buffering off;
        proxy_buffering off;
        client_max_body_size 4k;
        access_log off;
        add_header Cache-Control "no-store" always;
        include /etc/nginx/security-headers.conf;
    }
    # 404 Page`);
fs.writeFileSync(p,s);
