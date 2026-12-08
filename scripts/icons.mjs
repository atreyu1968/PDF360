// Generate branded PNG assets with no external dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {deflateSync} from 'node:zlib';
const dir=process.argv[2]; if(!dir)throw Error('Missing output directory');
const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
const chunk=(name,data)=>{const a=Buffer.concat([Buffer.from(name),data]);return Buffer.concat([u32(data.length),a,u32(crc(a))]);};
const navy=[22,52,83],white=[255,255,255],red=[237,82,82];
const lines=[[20,12,36,12],[36,12,46,22],[46,22,46,52],[46,52,20,52],[20,52,20,12],[36,12,36,22],[36,22,46,22],[26,30,40,30],[26,37,40,37]];
const dist=(x,y,[a,b,c,d])=>{const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));return Math.hypot(x-a-t*(c-a),y-b-t*(d-b));};
for(const n of [192,512]){
  const raw=Buffer.alloc(n*(1+n*3));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const xx=(x+.5)*64/n,yy=(y+.5)*64/n;
    let col=lines.some(l=>dist(xx,yy,l)<1.5)?white:navy;
    const r=Math.hypot(xx-32,yy-32),a=Math.atan2(yy-32,xx-32);
    if(Math.abs(r-23)<1.8 && (a>0.15&&a<2.8 || a<-.15&&a>-2.8))col=red;
    const off=y*(1+n*3)+1+x*3;raw.set(col,off);
  }
  const hdr=Buffer.concat([u32(n),u32(n),Buffer.from([8,2,0,0,0])]);
  fs.writeFileSync(path.join(dir,'pdf360-'+n+'.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
