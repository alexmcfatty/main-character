// iPhones offer "AutoFill Contact" (your own phone number) on every plain text box and ignore autocomplete="off".
// Search boxes are the one kind they leave alone, so our plain boxes become search boxes that look and act the same.
// Sign-in boxes keep their own type, so passwords and codes still fill in.
(function(){
 const st=document.createElement('style');
 st.textContent='input[data-nf]{-webkit-appearance:none;appearance:none}input[data-nf]::-webkit-search-cancel-button,input[data-nf]::-webkit-search-decoration{-webkit-appearance:none;display:none}';
 (document.head||document.documentElement).append(st);
 const fix=el=>{if(el.tagName==='TEXTAREA'){if(!el.hasAttribute('autocomplete'))el.setAttribute('autocomplete','off');return}
  if(el.tagName!=='INPUT'||el.hasAttribute('data-nf')||el.type!=='text')return;const a=el.getAttribute('autocomplete');if(a&&a!=='off')return;
  el.setAttribute('data-nf','');el.setAttribute('autocomplete','off');if(!el.hasAttribute('enterkeyhint'))el.setAttribute('enterkeyhint','done');if(!el.name)el.name='search-'+(el.id||'x');el.type='search'};
 const run=n=>{if(n.nodeType!==1)return;fix(n);n.querySelectorAll('input,textarea').forEach(fix)};
 new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(run))).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',()=>run(document.documentElement))})();
