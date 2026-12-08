export const DEFAULT='https://pdf360.redfp360.net';
export function originOf(value){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Introduce un origen HTTPS sin rutas.');return u.origin;}
export async function server(){return originOf((await chrome.storage.local.get('server')).server||DEFAULT);}
export function httpsSource(value){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)throw Error('Solo se admiten enlaces HTTPS.');u.hash='';return u.href;}
export async function openImport(source=''){const id=crypto.randomUUID();await chrome.storage.session.set({['import:'+id]:source});return chrome.tabs.create({url:chrome.runtime.getURL('import.html#'+id)});}
