import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,relative} from 'node:path';
import {createHash} from 'node:crypto';
// Static root deployment, one application per origin. Excludes service worker itself.
export function buildServiceWorker({root='dist',prefix='pwa-app'}={}){
 if(!/^[a-zA-Z0-9_-]+$/.test(prefix))throw Error('Invalid cache prefix');
 const files=readdirSync(root,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name!=='sw.js').map(x=>'/'+relative(root,join(x.parentPath||x.path,x.name)).split('\\').join('/')).sort();
 if(!files.includes('/index.html'))throw Error('Missing index.html');
 const hash=createHash('sha256').update('cache-first-shell-v1');for(const f of files)hash.update(f).update(readFileSync(join(root,f.slice(1))));
 const key=prefix+'-'+hash.digest('hex').slice(0,12);
 const sw='const CACHE='+JSON.stringify(key)+',PREFIX='+JSON.stringify(prefix+'-')+',FILES='+JSON.stringify(files)+';'+
 "self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));"+
 "self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));"+
 "self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(e.request.mode==='navigate'&&['/','/index.html'].includes(new URL(e.request.url).pathname)){e.respondWith(caches.open(CACHE).then(c=>c.match('/index.html')).then(r=>r||fetch(e.request)));return}e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))});";
 writeFileSync(join(root,'sw.js'),sw);
 return {key,files};
}
