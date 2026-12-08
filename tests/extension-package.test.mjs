import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root=new URL('../extensions/chrome/',import.meta.url);
test('Manifest V3 assets, icons and minimal required permissions',async()=>{
 const m=JSON.parse(await fs.readFile(new URL('manifest.json',root),'utf8'));
 assert.equal(m.manifest_version,3);
 assert.deepEqual(m.permissions.sort(),['activeTab','contextMenus','scripting','storage']);
 assert.equal(m.host_permissions,undefined);
 assert.deepEqual(m.optional_host_permissions,['https://*/*']);
 for(const p of [m.action.default_popup,m.background.service_worker,m.options_page,'import.html'])assert.ok((await fs.stat(new URL(p,root))).size>0);
 for(const [size,file] of Object.entries(m.icons)){const bytes=await fs.readFile(new URL(file,root));assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),Number(size));assert.equal(bytes.readUInt32BE(20),Number(size));}
});
test('Workspace add-on requests metadata scope only',async()=>{
 const m=JSON.parse(await fs.readFile(new URL('../extensions/google-drive/appsscript.json',import.meta.url),'utf8'));
 assert.deepEqual(m.oauthScopes,['https://www.googleapis.com/auth/drive.addons.metadata.readonly']);
 assert.equal(m.addOns.drive.onItemsSelectedTrigger.runFunction,'onDriveItemsSelected');
});
