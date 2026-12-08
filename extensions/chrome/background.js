import {openImport} from './common.js';
chrome.runtime.onInstalled.addListener(()=>{chrome.contextMenus.removeAll(()=>{chrome.contextMenus.create({id:'pdf360-open',title:'Abrir enlace con PDF360',contexts:['link'],targetUrlPatterns:['https://*/*']});});});
chrome.contextMenus.onClicked.addListener(info=>{if(info.menuItemId==='pdf360-open')void openImport(info.linkUrl||'');});
