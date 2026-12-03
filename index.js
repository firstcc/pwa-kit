import '@khmyznikov/pwa-install';
import './style.css';
import {classifyBrowser,shouldBlock} from './environment.js';
export {classifyBrowser,shouldBlock};
export const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
export function environment(){return {...classifyBrowser(navigator.userAgent),ios:classifyBrowser(navigator.userAgent).ios||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),standalone:standalone()}}
export function mountInstall({target,manifest='/manifest.webmanifest',name='应用',strict=false,blockMi=true}={}){
 if(!target)throw Error('target is required');
 const env=environment(),blocked=shouldBlock(env,{blockMi});
 let el=null,installed=false;
 if(blocked){window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();e.stopImmediatePropagation()},true)}
 else if(!env.embedded&&!env.standalone){
 el=document.createElement('pwa-install');
 for(const a of ['manual-apple','manual-chrome','disable-android-fallback'])el.setAttribute(a,'');
 el.setAttribute('manifest-url',manifest);el.setAttribute('install-description','独立应用窗口 · 无需应用商店');document.body.append(el);
 }
 const title=document.createElement('strong'),desc=document.createElement('p'),btn=document.createElement('button'),help=document.createElement('button'),status=document.createElement('small'),details=document.createElement('div');
 target.classList.add('pwa-kit');btn.type=help.type='button';btn.className='pwa-primary';help.className='pwa-secondary';help.textContent='安装帮助';details.className='pwa-help';details.hidden=true;status.setAttribute('aria-live','polite');target.append(title,desc,btn,help,details,status);
 const refresh=()=>{
 const e=environment();target.hidden=e.standalone&&!blocked;target.classList.toggle('pwa-restricted',blocked);
 document.documentElement.toggleAttribute('data-pwa-standalone',e.standalone);
 document.documentElement.toggleAttribute('data-pwa-blocked',blocked||(strict&&!e.standalone));
 title.textContent=blocked?'请使用 Edge 或 Chrome 浏览器':e.embedded?'请在外部浏览器打开':installed?'安装已提交，请从桌面打开':'把'+name+'安装到桌面';
 desc.textContent=blocked?'当前为小米自带浏览器。它可能只创建书签或网页快捷方式，并非独立应用。请勿使用「添加到桌面」；请复制网址，切换至 Edge 或 Chrome 后安装。':e.embedded?'请复制链接，在 Edge、Chrome 或 Safari 打开。':installed?'如果桌面图标打开后仍有浏览器工具栏或安装提示，请删除该快捷方式，重新安装。':'独立窗口 · 无广告 · 可离线使用';
 btn.textContent=blocked||e.embedded?'复制网址':installed?'查看安装帮助':'安装到桌面';status.textContent=blocked?'此浏览器不提供应用功能':!isSecureContext?'需要 HTTPS':e.embedded?'内置浏览器':installed?'浏览器已报告安装完成':'浏览器模式 · 安装后从桌面启动';
 };
 async function copy(){try{await navigator.clipboard.writeText(location.href);status.textContent='网址已复制，请打开 Edge 或 Chrome 粘贴访问'}catch{details.hidden=false;const i=document.createElement('input');i.value=location.href;i.readOnly=true;details.append(i);i.select();status.textContent='请长按复制网址'}}
 function steps(){details.hidden=false;details.replaceChildren();const ol=document.createElement('ol');const e=environment();
 const list=blocked||e.embedded?['复制本页网址','打开 Edge（推荐）或 Chrome，粘贴网址','点击网页内「安装到桌面」，确认安装','从桌面启动，确认无浏览器地址栏']:e.ios?['在 Safari 打开网址','点分享 → 添加到主屏幕','若出现「作为网页 App 打开」，请开启']:e.android?['等待网页内安装按钮就绪后重试','若仍无真正的安装弹窗，请切换 Edge 或 Chrome','不要选择书签或仅创建快捷方式；从桌面打开后应无地址栏']:['使用 Edge 或 Chrome 的应用安装功能','从系统应用列表启动'];
 for(const s of list){const li=document.createElement('li');li.textContent=s;ol.append(li)}details.append(ol);
 const a=document.createElement('button');a.type='button';a.className='pwa-secondary';a.textContent='复制网址';a.onclick=copy;details.append(a);
 }
 btn.onclick=()=>{if(blocked||environment().embedded){steps();copy();return}if(installed){steps();return}if(el&&el.isInstallAvailable&&typeof el.showDialog==='function'){el.showDialog()}else{steps()}};
 help.onclick=()=>details.hidden?steps():details.hidden=true;
 window.addEventListener('appinstalled',()=>{installed=true;refresh()});window.addEventListener('pageshow',refresh);matchMedia('(display-mode: standalone)').addEventListener('change',refresh);refresh();return {element:el,refresh,blocked};
}
export async function registerOffline(url='/sw.js'){if(!('serviceWorker'in navigator)||!isSecureContext)return null;try{const r=await navigator.serviceWorker.register(url,{updateViaCache:'none'});r.update().catch(()=>{});return r}catch(e){console.warn('Offline setup:',e);return null}}
