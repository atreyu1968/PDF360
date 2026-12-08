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

const uploader=path.join(root,'src/components/tools/FileUploader.tsx');
let u=fs.readFileSync(uploader,'utf8');
if(!u.includes('const [isDragging, setIsDragging] = useState(false);')||!u.includes('type="file"'))throw Error('Missing uploader hydration anchor');
u=u.replace('const [isDragging, setIsDragging] = useState(false);','const [isDragging, setIsDragging] = useState(false);\n  const [pdf360Ready,setPdf360Ready]=useState(false);\n  useEffect(()=>setPdf360Ready(true),[]);');
u=u.replace('type="file"','type="file"\n        data-pdf360-ready={pdf360Ready ? "true" : "false"}');
fs.writeFileSync(uploader,u);
