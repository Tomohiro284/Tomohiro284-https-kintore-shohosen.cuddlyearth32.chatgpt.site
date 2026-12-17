import {mkdirSync,readFileSync,writeFileSync,lstatSync,existsSync} from 'node:fs';
import {inspect} from './security-tools/check-release.mjs';

const files=['index.html','style.css','script.js','sw.js','robots.txt','sitemap.xml','ads.txt',
 'manifest.webmanifest','favicon.svg','og.png','images/favicon.svg','images/og.png'];
if(existsSync('dist'))throw Error('Use a clean build directory. Move the existing dist folder first.');
if(!lstatSync('images').isDirectory())throw Error('Expected a local images directory');
const checked=files.map(path=>{
  const stat=lstatSync(path);
  if(!stat.isFile()||stat.size===0||stat.size>5000000)throw Error('Invalid release file: '+path);
  const bytes=readFileSync(path);
  if(path.endsWith('.png')){
    if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Invalid PNG: '+path);
  }else{
    const findings=inspect(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(findings.length)throw Error(path+' / '+findings.join(', '));
  }
  return [path,bytes];
});
mkdirSync('dist/images',{recursive:true});
for(const [path,bytes] of checked)writeFileSync('dist/'+path,bytes,{flag:'wx'});
console.log('Prepared '+checked.length+' public files.');
