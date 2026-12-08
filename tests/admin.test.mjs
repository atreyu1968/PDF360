import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createServer} from '../ai/server.mjs';
test('admin requires authentication, persists limits and disables external AI',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'pdf360-admin-'));const configPath=path.join(dir,'settings.json');
 const token='a'.repeat(64),tokenHash=createHash('sha256').update(token).digest('hex');
 let upstream=0;
 const options={tokenHash,configPath,fetchImpl:async()=>{upstream++;return new Response(JSON.stringify({choices:[{message:{content:'ok'}}]}));}};
 let srv;
 async function boot(){srv=createServer(options);await new Promise(r=>srv.listen(0,'127.0.0.1',r));return 'http://127.0.0.1:'+srv.address().port;}
 async function stop(){await new Promise(r=>srv.close(r));srv=null;}
 try{
  let base=await boot();
  const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
  const get=()=>fetch(base+'/admin/settings',{headers});
  const put=x=>fetch(base+'/admin/settings',{method:'PUT',headers,body:JSON.stringify(x)});
  const call=prompt=>fetch(base+'/analyze',{method:'POST',headers:{Authorization:'Bearer synthetic-test-key','Content-Type':'application/json'},body:JSON.stringify({model:'test',prompt})});
  assert.equal((await fetch(base+'/admin/settings')).status,401);
  assert.equal((await fetch(base+'/admin/settings',{headers:{Authorization:'Bearer '+'b'.repeat(64)}})).status,401);
  assert.equal((await (await get()).json()).settings.aiEnabled,false);
  assert.equal((await call('test')).status,403);
  assert.equal((await put({aiEnabled:true,maxPromptChars:999,maxConcurrent:1})).status,400);
  const settings={aiEnabled:true,maxPromptChars:1000,maxConcurrent:1};
  assert.equal((await put(settings)).status,200);
  assert.deepEqual(JSON.parse(await readFile(configPath,'utf8')),settings);
  assert.equal((await call('x'.repeat(1001))).status,400);
  assert.equal((await call('test')).status,200);
  assert.equal(upstream,1);
  assert.equal((await (await get()).json()).metrics.completed,1);
  await stop();base=await boot();
  assert.deepEqual((await (await get()).json()).settings,settings);
  assert.equal((await (await get()).json()).metrics.completed,0);
  assert.equal((await put({...settings,aiEnabled:false})).status,200);
  assert.equal((await call('test')).status,403);assert.equal(upstream,1);
 }finally{if(srv)await stop();await rm(dir,{recursive:true,force:true});}
});
