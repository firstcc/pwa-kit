import {test} from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';import {join} from 'node:path';import {tmpdir} from 'node:os';import vm from 'node:vm';import {buildServiceWorker} from './build-sw.mjs';
test('navigation uses only current shell, worker waits, assets isolated',async()=>{
 const root=mkdtempSync(join(tmpdir(),'pwa-sw-'));
 try{
 writeFileSync(join(root,'index.html'),'one');writeFileSync(join(root,'app.js'),'code');
 const {key}=buildServiceWorker({root,prefix:'test'}),src=readFileSync(join(root,'sw.js'),'utf8');assert(!src.includes('skipWaiting'));
 const listeners={},lookups=[];const self={addEventListener:(n,f)=>listeners[n]=f};const caches={open:async k=>{lookups.push(k);return {match:async p=>p==='/index.html'?'cached shell':'cached asset'}}};
 vm.runInNewContext(src,{self,caches,URL,location:{origin:'https://example.org'},fetch:()=>{throw Error('network unexpectedly used')}});
 let result;listeners.fetch({request:{method:'GET',mode:'navigate',url:'https://example.org/?x=1'},respondWith:p=>result=p});assert.equal(await result,'cached shell');assert.deepEqual(lookups,[key]);
 }finally{rmSync(root,{recursive:true,force:true})}
});
