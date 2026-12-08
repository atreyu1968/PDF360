import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing root');
for(const [id,file] of [
 ['excel-to-pdf','ExcelToPDFTool.tsx'],
 ['pdf-to-excel','PDFToExcelTool.tsx'],
 ['pptx-to-pdf','PPTXToPDFTool.tsx'],
 ['pdf-to-pptx','PDFToPptxTool.tsx']
]){
 const p=path.join(root,'src/components/tools',id,file);
 const s=fs.readFileSync(p,'utf8');
 if(!s.includes('onClick={handleConvert}'))throw Error('Missing conversion button '+id);
 fs.writeFileSync(p,s.replace('onClick={handleConvert}','data-testid="pdf360-convert-'+id+'" onClick={handleConvert}'));
}
