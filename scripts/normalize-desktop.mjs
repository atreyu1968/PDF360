// Text-only normalization for the Windows checkout before exact overlay anchors.
import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing engine');
const extensions=/\.(?:tsx?|jsx?|mjs|json|css|rs|toml|html|conf|md)$/i;
let count=0;
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){if(entry.name==='.git'||entry.name==='node_modules'||entry.name==='target'||entry.name==='out')continue;const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else if(entry.isFile()&&extensions.test(entry.name)){const s=fs.readFileSync(p,'utf8');if(s.includes('\0'))continue;const n=s.replace(/\r\n/g,'\n');if(n!==s){fs.writeFileSync(p,n);count++;}}}}
walk(root);console.log('Normalized CRLF in '+count+' text files.');
