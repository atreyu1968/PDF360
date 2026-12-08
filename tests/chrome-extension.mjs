import {chromium} from 'playwright';
import {PDFDocument} from 'pdf-lib';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';
import {execFileSync} from 'node:child_process';
const base=new URL(process.env.TEST_URL||'http://127.0.0.1:8080');
if(base.protocol!=='http:'||base.hostname!=='127.0.0.1')throw Error('Use a local HTTP test service');
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'pdf360-extension-'));
const ext=path.join(tmp,'extension'),profile=path.join(tmp,'profile');
let context,proxy;
try{
 await fs.cp(new URL('../extensions/chrome/',import.meta.url),ext,{recursive:true});
 // Pregrant ONLY the loopback test host in a temporary copy. This does not
 // validate the browser's native permission prompt and never alters the ZIP.
 const manifestPath=path.join(ext,'manifest.json');
 const manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));
 manifest.host_permissions=['https://127.0.0.1/*'];
 await fs.writeFile(manifestPath,JSON.stringify(manifest));
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1','-keyout',path.join(tmp,'key.pem'),'-out',path.join(tmp,'cert.pem')],{stdio:'ignore'});
 proxy=https.createServer({key:await fs.readFile(path.join(tmp,'key.pem')),cert:await fs.readFile(path.join(tmp,'cert.pem'))},(req,res)=>{
  const headers={...req.headers,host:base.host};
  const upstream=http.request({hostname:base.hostname,port:base.port,path:req.url,method:req.method,headers},r=>{res.writeHead(r.statusCode||502,r.headers);r.pipe(res);});
  upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end();});req.pipe(upstream);
 });
 await new Promise(resolve=>proxy.listen(0,'127.0.0.1',resolve));
 const origin='https://127.0.0.1:'+proxy.address().port;
 context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,ignoreHTTPSErrors:true,acceptDownloads:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--ignore-certificate-errors']});
 const worker=context.serviceWorkers().find(w=>w.url().startsWith('chrome-extension://'))||await context.waitForEvent('serviceworker',{predicate:w=>w.url().startsWith('chrome-extension://'),timeout:60000});
 const extensionId=new URL(worker.url()).hostname;
 const extension='chrome-extension://'+extensionId;
 const page=await context.newPage();
 const dir=process.env.SCREENSHOT_DIR||'screenshots';await fs.mkdir(dir,{recursive:true});
 await page.goto(extension+'/options.html');
 await page.locator('#server').fill(origin);
 await page.locator('#save').click();
 await page.getByText('Servidor guardado.',{exact:true}).waitFor();
 await page.goto(extension+'/popup.html');
 await page.getByRole('button',{name:'Abrir PDF del equipo',exact:true}).waitFor();
 await page.screenshot({path:dir+'/extension-popup.png'});
 await page.goto(extension+'/import.html');
 await page.locator('#file').setInputFiles({name:'invalid.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF')});
 await page.getByText('El archivo no parece un PDF.',{exact:true}).waitFor();
 assert.equal(await page.locator('#open').isEnabled(),false);
 const pdf=await PDFDocument.create();pdf.addPage([595,842]);pdf.addPage([595,842]);
 await page.locator('#file').setInputFiles({name:'extension-test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
 await page.getByText('extension-test.pdf preparado.',{exact:true}).waitFor();
 const opened=context.waitForEvent('page',{timeout:60000});
 await page.locator('#open').click();
 const studio=await opened;
 await studio.getByText('Documento recibido: extension-test.pdf',{exact:true}).waitFor({timeout:60000});
 await studio.screenshot({path:dir+'/extension-import.png'});
 await studio.getByRole('button',{name:'Abrir documento',exact:true}).click();
 await studio.locator('iframe[title="extension-test.pdf"]').waitFor({timeout:90000});
 const downloading=studio.waitForEvent('download',{timeout:60000});
 await studio.getByRole('button',{name:'Guardar PDF',exact:true}).click();
 const download=await downloading;
 assert.equal((await PDFDocument.load(await fs.readFile(await download.path()))).getPageCount(),2);
 console.log('Chromium MV3 unpacked extension: local import, invalid-file rejection, Studio transfer and PDF export verified. Test-only loopback host pregranted.');
}finally{
 await context?.close();
 if(proxy){proxy.closeAllConnections();await new Promise(r=>proxy.close(r));}
 await fs.rm(tmp,{recursive:true,force:true});
}
