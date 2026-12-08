import {server,openImport} from './common.js';
const status=document.querySelector('#status');
const actions={studio:'/es/studio/',merge:'/es/tools/merge-pdf/',split:'/es/tools/split-pdf/',compress:'/es/tools/compress-pdf/',ocr:'/es/tools/ocr-pdf/',scan:'/es/scan/',ai:'/es/ai/',drive:'/es/drive/'};
for(const button of document.querySelectorAll('button[data-action]'))button.addEventListener('click',async()=>{try{const a=button.dataset.action;if(a==='current'){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});await openImport(tab?.url||'');}else if(a==='local'){await openImport();}else if(a==='settings'){await chrome.runtime.openOptionsPage();}else await chrome.tabs.create({url:(await server())+actions[a]});window.close();}catch(e){status.textContent=e.message;}});
