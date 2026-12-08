import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing upstream root');
const p=path.join(root,'src/components/studio/PDFStudio.tsx');
let s=fs.readFileSync(p,'utf8');
const rep=(a,b)=>{if(!s.includes(a))throw Error('Missing Studio anchor: '+a);s=s.replaceAll(a,b)};
rep('  currentBlob: Blob;','  currentBlob: Blob;\n  savedBlob: Blob;');
rep('currentBlob: initialFile,','currentBlob: initialFile,\n          savedBlob: initialFile,');
rep('currentBlob: f,','currentBlob: f,\n        savedBlob: f,');
rep('if (targetDoc.historyStack.length > 0) {','if (targetDoc.currentBlob !== targetDoc.savedBlob) {');
rep('const isModified = doc.historyStack.length > 0;','const isModified = doc.currentBlob !== doc.savedBlob;');
rep("  // Restore sidebar collapse state",`  // Track unsaved revisions independently of undo/redo history.
  const hasUnsavedChanges = documents.some(doc => doc.currentBlob !== doc.savedBlob);
  useEffect(() => {
    if (!hasUnsavedChanges && !editSession && !isApplying) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsavedChanges, editSession, isApplying]);
  const confirmLeaveStudio = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (isApplying) { event.preventDefault(); return; }
    if ((hasUnsavedChanges || editSession) && !window.confirm(isEs ? 'Hay cambios sin guardar. ¿Salir del editor?' : 'Unsaved changes. Leave Studio?')) event.preventDefault();
  };

  // Restore sidebar collapse state`);
rep('href={`/${locale}`}','href={`/${locale}`}\n            onClick={confirmLeaveStudio}');
rep("const fileName = file.name.replace(/\\.pdf$/i, '_crafted.pdf');","const fileName = file.name.replace(/\\.pdf$/i, '') + '_pdf360.pdf';");
rep('if (isDownloaded) {\n        notify(', 'if (isDownloaded) {\n        setDocuments(docs => docs.map(doc => doc.id === activeDoc?.id ? {...doc, savedBlob: currentBlob} : doc));\n        notify(');
rep('}, [currentBlob, file, notify, isZh]);\n\n  // Print current in-memory document','}, [currentBlob, file, activeDoc?.id, notify, isZh]);\n\n  // Print current in-memory document');
rep('const filename = `${cleanName}_crafted.pdf`;','const filename = `${String(i+1).padStart(3, "0")}_${cleanName}_pdf360.pdf`;');
rep('const zipName = `pdfcraft_studio_batch_${Date.now()}.zip`;\n      await saveBlobFile(zipBlob, zipName);','const zipName = `pdf360_documentos_${Date.now()}.zip`;\n      const initiated = await saveBlobFile(zipBlob, zipName);\n      if (!initiated) return;\n      setDocuments(current => current.map(doc => {\n        const exported = documents.find(original => original.id === doc.id);\n        return exported ? {...doc, savedBlob: exported.currentBlob} : doc;\n      }));');
fs.writeFileSync(p,s);
console.log('Studio revision tracking and duplicate-safe ZIP filenames applied');
