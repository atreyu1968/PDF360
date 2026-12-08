import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../ai/server.mjs';
test('BYOK proxy uses fixed endpoint and requires key; no real API call',async()=>{
 let calls=0;
 const srv=createServer({fetchImpl:async(url,opts)=>{calls++;assert.equal(url,'https://api.openai.com/v1/chat/completions');assert.equal(opts.headers.Authorization,'Bearer synthetic-test-key');const data=JSON.parse(opts.body);assert.equal(data.store,false);assert.equal(data.model,'test-model');return new Response(JSON.stringify({choices:[{message:{content:'Respuesta simulada'}}]}));}});
 await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
 try{
  const base='http://127.0.0.1:'+srv.address().port;
  const call=(body,key)=>fetch(base+'/analyze',{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(body)});
  assert.equal((await (await fetch(base+'/status')).json()).enabled,true);
  assert.equal((await call({model:'test-model',prompt:'test'})).status,401);
  assert.equal((await call({model:'https://other.invalid/',prompt:'test'},'synthetic-test-key')).status,400);
  assert.equal((await call({model:'test-model',prompt:'x'.repeat(65001)},'synthetic-test-key')).status,400);
  assert.equal(calls,0);
  const r=await call({model:'test-model',prompt:'Texto ficticio'},'synthetic-test-key');
  assert.equal(r.status,200);assert.deepEqual(await r.json(),{answer:'Respuesta simulada'});assert.equal(calls,1);
 }finally{await new Promise(resolve=>srv.close(resolve));}
});
