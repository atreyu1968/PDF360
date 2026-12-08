import {chromium} from 'playwright';
import {PDFDocument} from 'pdf-lib';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
const context=await browser.newContext();
const page=await context.newPage();
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
try{
 const pdf=await PDFDocument.create();pdf.addPage();pdf.addPage();const bytes=Array.from(await pdf.save());
 await page.goto(base+'/es/drive/');
 const nonce=await page.evaluate(bytes=>{const n=crypto.randomUUID();const c=new BroadcastChannel('pdf360-drive-'+n);window.testReturned=null;c.onmessage=e=>{if(e.data.type==='ready')c.postMessage({type:'file',file:new File([new Uint8Array(bytes)],'test-drive.pdf',{type:'application/pdf'})});if(e.data.type==='copy')window.testReturned=e.data.blob;};return n;},bytes);
 const studio=await context.newPage();await studio.goto(base+'/es/drive-editor/#'+nonce);
 await studio.getByRole('button',{name:'Abrir documento',exact:true}).click({timeout:60000});
 await studio.locator('iframe[title="test-drive.pdf"]').waitFor({timeout:90000});
 await studio.getByRole('button',{name:'Devolver copia a Drive'}).click();
 await page.waitForFunction(()=>window.testReturned instanceof Blob);
 const returned=await page.evaluate(async()=>Array.from(new Uint8Array(await window.testReturned.arrayBuffer())));
 assert.equal((await PDFDocument.load(Uint8Array.from(returned))).getPageCount(),2);
 console.log('Same-origin Drive document transfer and return verified (no Google API calls).');
}finally{await browser.close();}
