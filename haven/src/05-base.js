const $=i=>document.getElementById(i),esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const QS=new URLSearchParams(location.search),get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let NIGHT=false;
// each part of the show adds its own buttons here (HOOK[name] = value => ...) and its own prep games (GAMES[id]). See haven/SHOW.md
const HOOK={},GAMES={},MAKE={};
