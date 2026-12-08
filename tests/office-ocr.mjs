import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import ExcelJS from 'exceljs';
import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
const output=process.env.SCREENSHOT_DIR||'screenshots';
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch();
const kind=process.argv[2];
if(!['excel','pptx','ocr'].includes(kind))throw Error('Expected excel, pptx or ocr');
const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
const page=await context.newPage();
async function download(){
 const btn=page.getByRole('button',{name:/^Descargar(?:\s|$)/i}).first();
 await btn.waitFor({timeout:240000});
 const pending=page.waitForEvent('download',{timeout:60000});await btn.click();
 const d=await pending;return fs.readFile(await d.path());
}
async function convert(id,name,buffer,mimeType){
 await page.goto(base+'/es/tools/'+id+'/',{waitUntil:'domcontentloaded'});
 await page.locator('input[type=file][data-pdf360-ready=true]').first().setInputFiles({name,buffer:Buffer.from(buffer),mimeType});
 await page.getByTestId('pdf360-convert-'+id).click({timeout:120000});
 const bytes=await download();
 await page.screenshot({path:output+'/'+id+'.png',fullPage:true});
 return bytes;
}
try{
 if(kind==='excel'){
  const wb=new ExcelJS.Workbook();const ws=wb.addWorksheet('Facturas');
  ws.addRows([['Concepto','Importe'],['Servicios PDF360',1200],['IGIC',84],['Total',1284]]);
  ws.getColumn(1).width=30;ws.getColumn(2).width=16;
  const bytes=await convert('excel-to-pdf','facturas.xlsx',await wb.xlsx.writeBuffer(),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  assert.ok((await PDFDocument.load(bytes)).getPageCount()>=1);
  const xlsx=await convert('pdf-to-excel','facturas.pdf',bytes,'application/pdf');
  const zip=await JSZip.loadAsync(xlsx);assert.ok(zip.file('xl/workbook.xml'));
  const parsed=new ExcelJS.Workbook();await parsed.xlsx.load(xlsx);
  let rows=[];for(const sheet of parsed.worksheets)sheet.eachRow(row=>rows.push(row.values));
  const values=JSON.stringify(rows);
  assert.match(values,/Servicios|PDF360/i);
  assert.match(values,/1284|1[.,]284/);
  console.log('Excel round-trip: valid workbook and selected data verified');
 }
 if(kind==='pptx'){
  const ppt=new PptxGenJS();ppt.layout='LAYOUT_WIDE';
  for(let i=1;i<=2;i++){const s=ppt.addSlide();s.addText('PDF360 DIAPOSITIVA '+i,{x:1,y:1,w:10,h:1,fontSize:32});}
  const pdf=await convert('pptx-to-pdf','presentacion.pptx',await ppt.write({outputType:'nodebuffer'}),'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  assert.equal((await PDFDocument.load(pdf)).getPageCount(),2);
  const pptx=await convert('pdf-to-pptx','presentacion.pdf',pdf,'application/pdf');
  const zip=await JSZip.loadAsync(pptx);
  assert.ok(zip.file('ppt/presentation.xml'));
  assert.equal(Object.keys(zip.files).filter(p=>/^ppt\/slides\/slide\d+\.xml$/.test(p)).length,2);
  console.log('PowerPoint round-trip: valid archive and two slides verified; editability not tested');
 }
 if(kind==='ocr'){
  await page.goto(base+'/es/tools/ocr-pdf/',{waitUntil:'domcontentloaded'});
  const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1500;c.height=700;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';ctx.font='60px sans-serif';ctx.fillText('FACTURA DE SERVICIOS',80,160);ctx.fillText('Información económica',80,280);ctx.fillText('TOTAL 1284 EUROS',80,400);return c.toDataURL('image/png').split(',')[1]});
  await page.locator('input[type=file][data-pdf360-ready=true]').first().setInputFiles({name:'factura.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.getByTestId('pdf360-ocr-format').selectOption('text');
  await page.getByTestId('pdf360-start-ocr').click();
  const text=(await download()).toString('utf8');
  assert.match(text,/FACTURA/i);assert.match(text,/SERVICIOS/i);assert.match(text,/1284/);
  await page.screenshot({path:output+'/ocr-real.png',fullPage:true});
  console.log('Real image OCR: invoice keywords and amount verified');
 }
}catch(e){
 await page.screenshot({path:output+'/error-'+kind+'.png',fullPage:true}).catch(()=>{});
 await fs.writeFile(output+'/error-'+kind+'.txt',await page.locator('body').innerText().catch(()=>''));
 throw e;
}finally{await browser.close();}
