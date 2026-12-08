// Bundle OCR worker, WASM and selected language models for the native edition.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'engine');
const dest=path.join(root,'public/pdf360-ocr');
fs.mkdirSync(dest,{recursive:true});
const copy=(from,to)=>{if(!fs.statSync(from).size)throw Error('Empty OCR asset '+from);fs.copyFileSync(from,to);};
const worker=path.join(root,'node_modules/tesseract.js/dist/worker.min.js');
copy(worker,path.join(dest,'worker.min.js'));
const core=path.join(root,'node_modules/tesseract.js-core');
let count=0;
for(const name of fs.readdirSync(core))if(/^tesseract-core.*\.wasm(?:\.js)?$/.test(name)){copy(path.join(core,name),path.join(dest,name));count++;}
if(count<4)throw Error('Incomplete OCR WASM core');
const tmp=path.join(root,'pdf360-ocr-models');
fs.mkdirSync(tmp,{recursive:true});
const npm=process.platform==='win32'?'npm.cmd':'npm';
for(const lang of ['spa','eng']){
 const pack=JSON.parse(execFileSync(npm,['pack','@tesseract.js-data/'+lang+'@1.0.0','--json','--ignore-scripts','--pack-destination',tmp],{cwd:root,encoding:'utf8',shell:process.platform==='win32'}))[0];
 const archive=path.join(tmp,pack.filename);
 const model='package/4.0.0_best_int/'+lang+'.traineddata.gz';
 execFileSync('tar',['-xf',archive,'-C',tmp,model]);
 const src=path.join(tmp,model);
 copy(src,path.join(dest,lang+'.traineddata.gz'));
 if(fs.statSync(src).size<100000)throw Error('Unexpectedly small model '+lang);
 fs.rmSync(path.join(tmp,'package'),{recursive:true,force:true});
}
fs.rmSync(tmp,{recursive:true,force:true});
fs.writeFileSync(path.join(dest,'NOTICE.txt'),'Tesseract.js 6.0.1 and tesseract.js-core 6.1.2; language models @tesseract.js-data/spa and eng 1.0.0, 4.0.0_best_int. Apache-2.0. Sources: https://github.com/naptha/tesseract.js ; https://github.com/naptha/tesseract.js-core ; https://github.com/naptha/tessdata .\n');
for(const [pkg,name] of [['tesseract.js','tesseract-license.txt'],['tesseract.js-core','core-license.txt']]){
 const dir=path.join(root,'node_modules',pkg);
 const license=fs.readdirSync(dir).find(n=>/^license(?:\.txt|\.md)?$/i.test(n));
 if(license)copy(path.join(dir,license),path.join(dest,name));
}
console.log('Local OCR assets installed: Spanish and English.');
