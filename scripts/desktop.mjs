import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Missing upstream directory');
const edit=(p,fn)=>{const file=path.join(root,p);fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));};
const replace=(s,a,b)=>{if(!s.includes(a))throw Error('Missing desktop anchor: '+a);return s.replace(a,b);};
edit('src-tauri/tauri.conf.json',s=>{
 const c=JSON.parse(s);c.productName='PDF360';c.version='0.1.0';c.identifier='net.redfp360.pdf360';
 c.app.windows[0]={...c.app.windows[0],title:'PDF360 Desktop',width:1366,height:850,minWidth:760,minHeight:560};
 c.build.beforeBuildCommand='';c.bundle.targets=['nsis','msi'];
 // Native IPC and arbitrary remote scripts must not coexist. Keep the local engine,
 // inline Next bootstrap, WASM and local workers; remote resources may still be fetched.
 c.app.security.csp=c.app.security.csp.replace("script-src 'self' https:","script-src 'self'").replace("worker-src 'self' blob: https: data:","worker-src 'self' blob: data:").replace("frame-src 'self' https: blob: data:","frame-src 'self' blob: data:");
 c.bundle.windows.nsis={...c.bundle.windows.nsis,languages:['Spanish','English'],displayLanguageSelector:false};
 return JSON.stringify(c,null,2)+'\n';
});
edit('src-tauri/Cargo.toml',s=>s.replace('description = "PDFCraft Desktop Application"','description = "PDF360 Desktop Application"'));
edit('src-tauri/src/main.rs',s=>{
 s=replace(s,'.unwrap_or(*LOCALHOST_PORTS.start())','.expect("PDF360: no free loopback port")');
 s=replace(s,'eprintln!(\n                        "pdfcraft: loopback asset server did not come up on port {loopback_port}"\n                    );','return Err(std::io::Error::other("PDF360: local asset server did not start").into());');
 // Restrict native file commands to paths explicitly chosen using the app dialogs.
 s=replace(s,'use std::fs;',`use std::fs;
use std::collections::HashSet;
use std::sync::{Mutex, OnceLock};
static READ_PATHS: OnceLock<Mutex<HashSet<String>>> = OnceLock::new();
static WRITE_PATHS: OnceLock<Mutex<HashSet<String>>> = OnceLock::new();
fn allowed_read() -> &'static Mutex<HashSet<String>> { READ_PATHS.get_or_init(|| Mutex::new(HashSet::new())) }
fn allowed_write() -> &'static Mutex<HashSet<String>> { WRITE_PATHS.get_or_init(|| Mutex::new(HashSet::new())) }`);
 s=replace(s,'result.push(resolved_path.display().to_string());','let selected = resolved_path.display().to_string();\n                allowed_read().lock().map_err(|e| e.to_string())?.insert(selected.clone());\n                result.push(selected);');
 s=replace(s,'Ok(resolved_path.display().to_string())','let selected = resolved_path.display().to_string();\n            allowed_write().lock().map_err(|e| e.to_string())?.insert(selected.clone());\n            Ok(selected)');
 s=replace(s,'fs::read(&path).map_err(|e| e.to_string())','if !allowed_read().lock().map_err(|e| e.to_string())?.contains(&path) { return Err("File must be selected by the user".into()); }\n    fs::read(&path).map_err(|e| e.to_string())');
 s=replace(s,'fs::write(&path, data).map_err(|e| e.to_string())','if !allowed_write().lock().map_err(|e| e.to_string())?.remove(&path) { return Err("Choose a save destination first".into()); }\n    fs::write(&path, data).map_err(|e| e.to_string())');
 // Avoid cmd.exe URL handling; the existing JS fallback opens an external link.
 const start=s.indexOf('        use std::os::windows::process::CommandExt;',s.indexOf('fn open_url'));
 const end=s.indexOf('    #[cfg(target_os = "macos")]',start);
 if(start<0||end<0)throw Error('URL handler anchor missing');
 s=s.slice(0,start)+'        return Err("Open external links in your system browser".to_string());\n    }\n\n'+s.slice(end);
 s=replace(s,'format!("http://127.0.0.1:{loopback_port}/")','format!("http://127.0.0.1:{loopback_port}/es/")');
 return s;
});
edit('src-tauri/capabilities/default.json',s=>{const c=JSON.parse(s);c.permissions=c.permissions.filter(p=>p!=='fs:default');return JSON.stringify(c,null,2)+'\n';});
edit('src/app/[locale]/PDF360Dashboard.tsx',s=>s.replace('desde el navegador.','desde tu equipo.').replace('<InstallPDF360/>','').replace('<Link href="/es/admin/" className="underline">Administración</Link>','<span>PDF360 Desktop · Edición local</span>'));
edit('src/components/layout/Footer.tsx',s=>s.replace('href="/pdf360-source.tar.gz"','href="https://github.com/atreyu1968/PDF360/tree/desktop-v1.0"'));
fs.copyFileSync(path.join(root,'LICENSE'),path.join(root,'public/LICENSE.txt'));
console.log('Native PDF360 desktop overlay prepared');

edit('src/lib/pdf/processors/ocr.ts',s=>replace(s,"    this.tesseractWorker = await Tesseract.createWorker(langString, 1, {",`    const nativeLocal = typeof window !== 'undefined' && ('__TAURI__' in window || '__TAURI_INTERNALS__' in window);
    if (nativeLocal && languages.some(lang => lang !== 'spa' && lang !== 'eng')) {
      throw new Error('PDF360 Desktop incluye OCR local en español e inglés. Selecciona esos idiomas.');
    }
    const localAssets = nativeLocal ? {
      workerPath: window.location.origin + '/pdf360-ocr/worker.min.js',
      corePath: window.location.origin + '/pdf360-ocr/',
      langPath: window.location.origin + '/pdf360-ocr/',
      workerBlobURL: false
    } : {};
    this.tesseractWorker = await Tesseract.createWorker(langString, 1, {
      ...localAssets,`));
