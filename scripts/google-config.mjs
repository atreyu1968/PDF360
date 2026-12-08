import fs from 'node:fs';
import path from 'node:path';
export function googleConfig(env){
 const clientId=(env.GOOGLE_OAUTH_CLIENT_ID||'').trim();
 const apiKey=(env.GOOGLE_PICKER_API_KEY||'').trim();
 const projectNumber=(env.GOOGLE_CLOUD_PROJECT_NUMBER||'').trim();
 const any=Boolean(clientId||apiKey||projectNumber);
 if(!any)return {configured:false,clientId:'',apiKey:'',projectNumber:''};
 if(!/^\d+[-A-Za-z0-9_]*\.apps\.googleusercontent\.com$/.test(clientId)||!/^[A-Za-z0-9_-]{20,100}$/.test(apiKey)||!/^\d{5,30}$/.test(projectNumber))throw Error('Configure los tres identificadores públicos de Google Cloud o deje los tres vacíos.');
 return {configured:true,clientId,apiKey,projectNumber};
}
export function writeGoogleConfig(root,env=process.env){fs.writeFileSync(path.join(root,'public/pdf360-google.json'),JSON.stringify(googleConfig(env))+'\n');}
