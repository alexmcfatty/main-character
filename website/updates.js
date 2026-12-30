// The app opens from the phone's own copy, so opening it never waits for the internet. New versions download quietly in the
// background and are swapped in when you come back to the app, never while you're in the middle of something.
if('serviceWorker' in navigator&&location.hostname!=='localhost')(()=>{let reg=null,hid=0,chk=Date.now(),go=false;const sw=navigator.serviceWorker,had=!!sw.controller;
sw.register('sw.js').then(r=>{reg=r}).catch(()=>{});
sw.addEventListener('controllerchange',()=>{if(go&&had)location.reload()});
const busy=()=>{const typing=d=>{const a=d.activeElement;return !!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)};if(typing(document)||document.documentElement.dataset.zone==='siege')return true;
if(['qs','settings','cam','share','snap','onb','strc','stsn','stcam','fsheet'].some(i=>{const e=document.getElementById(i);return e&&!e.hidden}))return true;
return [...document.querySelectorAll('iframe')].some(f=>{try{const d=f.contentDocument;return typing(d)||!!d.querySelector('dialog[open],#sheet:not([hidden]),#logger:not([hidden]),#imp:not([hidden]),#rest:not([hidden]),#live:not([hidden]),#vox:not([hidden])')}catch(e){return false}})};
document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}
if(!reg)return;if(reg.waiting&&hid&&Date.now()-hid>30000&&!busy()){go=true;reg.waiting.postMessage({mc:'take'});return}
if(Date.now()-chk>600000){chk=Date.now();reg.update().catch(()=>{})}})})()
