// ---------- light / dark (follows the hub's own setting: hub.game.v1.theme = 'dark' | 'light' | 'auto') ----------
// Light is a daytime city: a pale sky, softer shading and light panels. Battle balance and layout are untouched.
const LT=()=>document.documentElement.dataset.theme==='light';
function themeWant(){let t='dark';try{t=(JSON.parse(localStorage.getItem('hub.game.v1')||'{}').theme)||'dark'}catch(e){}
 return t==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t==='light'?'light':'dark'}
function applyTheme(){const want=themeWant();if(document.documentElement.dataset.theme===want)return false;
 document.documentElement.dataset.theme=want;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=want==='light'?'#e9ecf1':'#030405';
 try{if(typeof paintBg==='function'&&typeof CAM!=='undefined'&&CAM.view)paintBg()}catch(e){}return true}
applyTheme();
try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',applyTheme)}catch(e){}
