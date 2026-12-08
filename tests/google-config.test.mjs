import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {googleConfig} from '../scripts/google-config.mjs';
test('public Google configuration is all or none',()=>{
 assert.equal(googleConfig({}).configured,false);
 assert.throws(()=>googleConfig({GOOGLE_OAUTH_CLIENT_ID:'123-x.apps.googleusercontent.com'}));
 const result=googleConfig({GOOGLE_OAUTH_CLIENT_ID:'123-x.apps.googleusercontent.com',GOOGLE_PICKER_API_KEY:'synthetic_test_key_1234567890',GOOGLE_CLOUD_PROJECT_NUMBER:'123456789'});
 assert.equal(result.configured,true);assert.equal(result.projectNumber,'123456789');
});
test('Drive panel filters selected files and sends only bounded IDs in fragment',async()=>{
 const context=vm.createContext({});
 vm.runInContext(await readFile(new URL('../extensions/google-drive/Code.gs',import.meta.url),'utf8'),context);
 const result=context.selectedIds({drive:{selectedItems:[{id:'a',mimeType:'application/pdf'},{id:'a',mimeType:'application/pdf'},{id:'b',mimeType:'application/vnd.google-apps.document'},{id:'bad?x',mimeType:'application/pdf'},{id:'folder',mimeType:'application/vnd.google-apps.folder'}]}});
 assert.deepEqual(Array.from(result),['a','b']);
 const url=new URL(context.driveUrl(result));
 assert.equal(url.origin,'https://pdf360.redfp360.net');assert.equal(url.search,'');
 assert.deepEqual(JSON.parse(new URLSearchParams(url.hash.slice(1)).get('state')),{action:'open',ids:['a','b']});
});
