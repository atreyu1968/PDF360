import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
const output=process.env.SCREENSHOT_DIR||'screenshots';
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const marker='PDF360 PRUEBA DE CONVERSION 12345';
try {
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const page=await context.newPage();
 const external=new Set();
 const externalWrites=[];
 context.on('request',req=>{
  const u=new URL(req.url());
  if(!['http:','https:'].includes(u.protocol)||u.origin===new URL(base).origin)return;
  external.add(u.origin);
  if(!['GET','HEAD','OPTIONS'].includes(req.method())) externalWrites.push({origin:u.origin,method:req.method()});
 });
 const zip=new JSZip();
 zip.file('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 zip.file('_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 zip.file('word/document.xml','<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>'+marker+'</w:t></w:r></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>');
 async function download(){
   const btn=page.getByRole('button',{name:/^Descargar(?:\s|$)/i}).first();
   await btn.waitFor({timeout:240000});
   const pending=page.waitForEvent('download',{timeout:60000});
   await btn.click();
   return fs.readFile(await (await pending).path());
 }
 await page.goto(base+'/es/tools/word-to-pdf/',{waitUntil:'domcontentloaded'});
 await page.locator('input[type=file][data-pdf360-ready=true]').first().setInputFiles({name:'prueba.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:await zip.generateAsync({type:'nodebuffer'})});
 await page.getByTestId('pdf360-convert-word-to-pdf').click({timeout:120000});
 const pdfBytes=await download();
 assert.equal((await PDFDocument.load(pdfBytes)).getPageCount(),1);
 await page.screenshot({path:output+'/06-word-a-pdf.png',fullPage:true});
 await page.goto(base+'/es/tools/pdf-to-docx/',{waitUntil:'domcontentloaded'});
 await page.locator('input[type=file][data-pdf360-ready=true]').first().setInputFiles({name:'prueba.pdf',mimeType:'application/pdf',buffer:pdfBytes});
 await page.getByTestId('pdf360-convert-pdf-to-docx').click();
 const docx=await JSZip.loadAsync(await download());
 const xml=await docx.file('word/document.xml').async('string');
 const content=xml.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 assert.ok(content.includes(marker),'Text not preserved in DOCX');
 await page.screenshot({path:output+'/07-pdf-a-word.png',fullPage:true});
 console.log('External asset origins:',[...external]);
 assert.deepEqual(externalWrites,[],'Unexpected external non-read HTTP requests during conversion');
 console.log('DOCX to PDF to DOCX round-trip verified');
 await context.close();
} finally { await browser.close(); }
