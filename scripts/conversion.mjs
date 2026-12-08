import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing upstream root');
const edit=(p,fn)=>{const f=path.join(root,p),s=fs.readFileSync(f,'utf8'),n=fn(s);if(n===s)throw Error('Patch not applied: '+p);fs.writeFileSync(f,n)};
const rep=(s,a,b)=>{if(!s.includes(a))throw Error('Missing upstream anchor: '+a);return s.replaceAll(a,b)};
edit('src/lib/pdf/processors/ocr.ts',s=>rep(s,"switch (locale) {\n    case 'ja':","switch (locale?.toLowerCase().split('-')[0] === 'es' ? 'es' : locale) {\n    case 'es':\n      return ['spa', 'eng'];\n    case 'ja':"));
edit('src/__tests__/lib/pdf/ocr.test.ts',s=>s+"\n describe('PDF360 Spanish OCR defaults', () => {\n  it('uses Spanish and English in Spanish locales', () => {\n    expect(getDefaultOcrLanguages('es')).toEqual(['spa','eng']);\n    expect(getDefaultOcrLanguages('es-ES')).toEqual(['spa','eng']);\n  });\n });\n");
for(const [file,id] of [['word-to-pdf/WordToPDFTool.tsx','word-to-pdf'],['pdf-to-docx/PDFToDocxTool.tsx','pdf-to-docx']]){
 edit('src/components/tools/'+file,s=>{
   s=rep(s,'const cancelledRef = useRef(false);','const operationRef = useRef(0);');
   s=rep(s,'cancelledRef.current = false;','const operation = ++operationRef.current;');
   s=rep(s,'!cancelledRef.current','operationRef.current === operation');
   s=rep(s,"if (cancelledRef.current) {\n                setStatus('idle');\n                return;\n            }","if (operationRef.current !== operation) return;");
   s=rep(s,'cancelledRef.current = true;','operationRef.current++;');
   s=rep(s,'onClick={handleConvert}','data-testid="pdf360-convert-'+id+'"\n                    onClick={handleConvert}');
   return s;
 });
}
edit('src/lib/pdf/processors/pdf-to-docx.ts',s=>{
  s=rep(s,'    private terminateWorker() {','    dispose() {');
  s=rep(s,'this.terminateWorker();','this.dispose();');
  s=rep(s,'if (this.worker) return;','if (this.worker && this.workerReady) return;\n        if (this.worker) this.dispose();');
  s=rep(s,'    return processor.process(\n        {\n            files: [file],\n            options: options || {},\n        },\n        onProgress\n    );','    try {\n        return await processor.process({ files: [file], options: options || {} }, onProgress);\n    } finally {\n        processor.dispose();\n    }');
  return s;
});
edit('src/components/tools/ocr/OCRPDFTool.tsx',s=>rep(rep(s,'onClick={handleOCR}','data-testid="pdf360-start-ocr"\n                  onClick={handleOCR}'),'value={outputFormat}','data-testid="pdf360-ocr-format"\n                      value={outputFormat}'));
console.log('Spanish OCR and stale conversion result safeguards applied');
