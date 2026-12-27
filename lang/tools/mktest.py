# builds tools/run/h.html: the real page with its own private storage and the test driver bolted on. Never shipped.
import pathlib
H=pathlib.Path(__file__).resolve().parent;s=(H.parent/'dist/lang.html').read_text()
shim='''<base href="/dist/"><script>(()=>{const m={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}});window.__m=m;const q=new URLSearchParams(location.search);if(q.get('lang'))m['lg.v1']=JSON.stringify({v:1,cur:q.get('lang'),set:JSON.parse(q.get('set')||'{}')});if(q.get('lang')&&q.get('st'))m['lg.'+q.get('lang')]=q.get('st');window.__err=[];addEventListener('error',e=>__err.push('ERR '+e.message+' @'+e.lineno+':'+e.colno));addEventListener('unhandledrejection',e=>__err.push('REJ '+(e.reason&&e.reason.stack||e.reason)))})()</script>'''
s=s.replace('<head>','<head>'+shim,1).replace('</body>','<script>'+(H/'auto.js').read_text()+'</script></body>',1)
(H/'run').mkdir(exist_ok=True);(H/'run/h.html').write_text(s)
