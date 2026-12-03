// UA policy: explicit browser markers, never block a Xiaomi phone merely for its manufacturer.
export function classifyBrowser(u=''){
 const edge=/EdgA\/|EdgiOS\/|Edg\//i.test(u);
 const mi=/MiuiBrowser|MiBrowser|swan-mibrowser/i.test(u);
 const embedded=/MicroMessenger|QQ\/|DingTalk|AlipayClient|\bwv\b/i.test(u);
 return {edge,mi,embedded,android:/Android/i.test(u),ios:/iPhone|iPad|iPod/i.test(u)};
}
export function shouldBlock(e,{blockMi=true}={}){return blockMi&&e.mi&&!e.edge;}
