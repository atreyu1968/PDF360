import fs from 'node:fs';
import path from 'node:path';
import {createHash,timingSafeEqual} from 'node:crypto';
const defaults={aiEnabled:false,maxPromptChars:65000,maxConcurrent:2};
const valid=x=>x&&typeof x.aiEnabled==='boolean'&&Number.isInteger(x.maxPromptChars)&&x.maxPromptChars>=1000&&x.maxPromptChars<=65000&&Number.isInteger(x.maxConcurrent)&&x.maxConcurrent>=1&&x.maxConcurrent<=4;
export function createAdmin({tokenHash='',configPath=''}={}){
 if(tokenHash&&!/^[a-f0-9]{64}$/.test(tokenHash))throw Error('Invalid ADMIN_TOKEN_SHA256');
 const enabled=Boolean(tokenHash);
 if(enabled&&!configPath)throw Error('Admin requires a persistent config path');
 let settings=enabled?{...defaults}:{...defaults,aiEnabled:true};
 if(enabled&&fs.existsSync(configPath)){
  const data=JSON.parse(fs.readFileSync(configPath,'utf8'));
  if(!valid(data))throw Error('Invalid persistent configuration');
  settings={aiEnabled:data.aiEnabled,maxPromptChars:data.maxPromptChars,maxConcurrent:data.maxConcurrent};
 }
 const metrics={started:0,completed:0,failed:0};
 const authorized=auth=>{
  if(!enabled||typeof auth!=='string'||!/^Bearer [a-f0-9]{64}$/.test(auth))return false;
  return timingSafeEqual(createHash('sha256').update(auth.slice(7)).digest(),Buffer.from(tokenHash,'hex'));
 };
 function save(data){
  if(!valid(data))throw Error('Invalid configuration');
  const next={aiEnabled:data.aiEnabled,maxPromptChars:data.maxPromptChars,maxConcurrent:data.maxConcurrent};
  const temp=path.join(path.dirname(configPath),'.settings.tmp');
  fs.writeFileSync(temp,JSON.stringify(next,null,2)+'\n',{mode:0o600});
  fs.renameSync(temp,configPath);settings=next;
 }
 return {enabled,authorized,save,get settings(){return {...settings}},metrics};
}
