import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
const output=process.env.SCREENSHOT_DIR||'screenshots';
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const page=await context.newPage();
 await page.goto(base+'/es/',{waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:'Tus PDF, en un solo lugar'}).waitFor();
 await page.screenshot({path:output+'/01-escritorio.png',fullPage:true});
 const search=page.locator('#pdf360-search');
 await search.fill('zzzzpdf360sinresultado');
 await page.getByText('No se han encontrado herramientas.').waitFor();
 await page.getByRole('button',{name:'Restablecer filtros'}).click();
 assert.equal(await search.inputValue(),'');
 await page.goto(base+'/es/studio/',{waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:'Abre un PDF para empezar'}).waitFor({timeout:60000});
 await page.screenshot({path:output+'/02-studio-inicio.png'});
 const doc=await PDFDocument.create();
 doc.addPage([595,842]); doc.addPage([595,842]);
 const bytes=Buffer.from(await doc.save());
 await page.locator('input[type=file]').first().setInputFiles({name:'pdf360-prueba.pdf',mimeType:'application/pdf',buffer:bytes});
 await page.locator('iframe[title="pdf360-prueba.pdf"]').waitFor({timeout:60000});
 const frame=page.frameLocator('iframe[title="pdf360-prueba.pdf"]');
 await frame.locator('.page[data-page-number="1"] canvas').first().waitFor({timeout:90000});
 await page.screenshot({path:output+'/03-studio-documento.png'});
 const downloadPromise=page.waitForEvent('download',{timeout:60000});
 await page.getByRole('button',{name:'Guardar PDF',exact:true}).click();
 const download=await downloadPromise;
 const saved=await PDFDocument.load(await fs.readFile(await download.path()));
 assert.equal(saved.getPageCount(),2);
 console.log('PDF export verified: 2 pages');
 // Rotate all pages, undo, redo, and inspect downloaded PDF bytes.
 const undo=page.getByRole('button',{name:'Deshacer',exact:true});
 const redo=page.getByRole('button',{name:'Rehacer',exact:true});
 const railSearch=page.getByTestId('studio-tool-search');
 await railSearch.fill('rotate-pdf');
 await page.getByTestId('tool-item-rotate-pdf').first().click();
 await page.getByTestId('studio-rotate-preset').click();
 await page.getByTestId('studio-rotate-90').click();
 await page.getByTestId('studio-tool-form').locator('button[type=submit]').click();
 await undo.waitFor();
 await page.waitForFunction(()=>!document.querySelector('button[aria-label="Deshacer"]')?.disabled,{},{timeout:90000});
 const save=async()=>{
   const p=page.waitForEvent('download',{timeout:60000});
   await page.getByRole('button',{name:'Guardar PDF',exact:true}).click();
   const d=await p;
   return PDFDocument.load(await fs.readFile(await d.path()));
 };
 const angles=pdf=>pdf.getPages().map(p=>p.getRotation().angle);
 assert.deepEqual(angles(await save()),[90,90]);
 await undo.click();
 assert.deepEqual(angles(await save()),[0,0]);
 await redo.click();
 assert.deepEqual(angles(await save()),[90,90]);
 await page.screenshot({path:output+'/05-studio-rotacion.png'});
 console.log('Verified actual page rotations, undo and redo in exported PDFs.');
 await context.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await mobile.goto(base+'/es/',{waitUntil:'domcontentloaded'});
 await mobile.getByRole('heading',{name:'Tus PDF, en un solo lugar'}).waitFor();
 await mobile.screenshot({path:output+'/04-movil.png',fullPage:true});
 assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'Mobile dashboard has horizontal overflow');
 console.log('Dashboard, browser PDF rendering/export and mobile smoke tests passed.');
} catch(error) {
 for(const [i,p] of browser.contexts().flatMap(c=>c.pages()).entries()){
  await p.screenshot({path:output+'/error-studio-'+i+'.png',fullPage:true}).catch(()=>{});
  await fs.writeFile(output+'/error-studio-'+i+'.txt',await p.locator('body').innerText().catch(()=>''));
 }
 throw error;
} finally { await browser.close(); }
