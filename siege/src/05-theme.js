// ---------- light / dark (follows the hub's own setting: hub.game.v1.theme = 'dark' | 'light' | 'auto') ----------
// The setting only changes the menus (css: [data-theme]). The village itself is always bright daytime, so LT() is always true for drawing.
const LT=()=>true;
function themeWant(){let t='dark';try{t=(JSON.parse(localStorage.getItem('hub.game.v1')||'{}').theme)||'dark'}catch(e){}
 return t==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t==='light'?'light':'dark'}
function applyTheme(){const want=themeWant();if(document.documentElement.dataset.theme===want)return false;
 document.documentElement.dataset.theme=want;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=want==='light'?'#e9ecf1':'#030405';return true}
applyTheme();
try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',applyTheme)}catch(e){}
