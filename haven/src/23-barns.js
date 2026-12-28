// ---------- a house for every animal. Each one has four levels, and each level brings home a better breed ----------
// STUD[k] = pictures number, what they earn at the show, and the four breeds: [name, one true line about them]
const STUD={
 hens:{i:0,sh:['cake'],what:'eggs',b:[['Hy-Lines','Friendly brown hens, good for close to an egg a day.'],['Australorps','Bred in Australia. One laid 364 eggs in 365 days.'],['Lavender Araucanas','They lay blue-green eggs.'],['Buff Orpingtons','Big, soft and golden, and made for the show bench.']]},
 cows:{i:2,sh:['dairy'],what:'milk',b:[['House cow','A gentle crossbreed with enough milk for one family.'],['Friesians','The black and white ones. Famous for how much they give.'],['Illawarras','Deep red, and bred in New South Wales.'],['Jerseys','Small cows, rich creamy milk. Butter loves it.']]},
 sheep:{i:1,sh:['display'],what:'wool',b:[['Crossbred ewes','Easy keepers with good, warm wool.'],['Corriedales','Calm sheep with thick, bright fleeces.'],['Border Leicesters','Long shiny wool, and those ears.'],['Merinos','The softest, finest wool of them all.']]},
 pony:{i:3,sh:['groom','jump'],what:'',b:[['Shetland cross','Small, shaggy and full of opinions.'],['Palomino pony','Golden coat, white mane, kind eyes.'],['Grey Connemara','An Irish pony, and a natural jumper.'],['Australian Riding Pony','Bred here for the show ring.']]}};
const STUD_K=Object.keys(STUD),STUD_lv=k=>Math.max(0,Math.min(4,S.lv[k]|0)),STUD_pic=(k,l)=>`beast-${STUD[k].i}-${l}`;
// the one big barn became four houses. Whatever she'd already built turns into houses at least as good, and it's safe to run again and again
function STUD_fix(s){const l=s.lv,b=Math.max(0,Math.min(4,l.barn|0)),up=(k,v)=>l[k]=Math.max(0,Math.min(4,Math.max(l[k]|0,v)));up('hens',Math.max(1,b));up('cows',b-1);up('sheep',b-1);up('pony',b>3?1:0);if(s.know&&s.know.barn2){s.know.sheep1=s.know.sheep1||s.know.barn2;delete s.know.barn2}}
// better breeds give better eggs, milk and wool
const STUD_q=id=>{const k={eggs:'hens',milk:'cows',wool:'sheep'}[id];return k?Math.max(0,STUD_lv(k)-1)*6:0};
// how many points out of 8 a house is worth at the show, now and at any other level
const STUD_pts=(id,k,l)=>{const w=S.lv[k];S.lv[k]=l;let v;try{const[a,m]=SHW_up(id);v=SHW_parts(0,0,0,a,m)[3]}finally{S.lv[k]=w}return v};
// the animal standing in the middle of a patch of grass, big enough to see
const STUD_img=(k,l,w,h)=>{const n=STUD_pic(k,l),p=PICS[n];if(!p)return'';const s=Math.min(w/({hens:1.35,cows:3.1,sheep:1.95,pony:2.9}[k]*p[4]*.86),h/({hens:1.5,cows:2.75,sheep:1.75,pony:2.75}[k]*p[4]*.92)),up=h*({hens:.78,cows:.74,sheep:.74,pony:.8}[k]);return`<i class="stud-p" style="width:${w}px;height:${h}px"><img src="pics/${n}.webp" alt="" style="width:${(p[0]*s).toFixed(1)}px;height:${(p[1]*s).toFixed(1)}px;left:${(w/2-p[2]*s).toFixed(1)}px;top:${(up-p[3]*s).toFixed(1)}px"></i>`};
const STUD_row=(k,l)=>`<div class="stud">${STUD_img(k,l,138,112)}<div><h3>${STUD[k].b[l-1][0]}</h3><p class="soft">${STUD[k].b[l-1][1]}</p></div></div>`;
const STUD_tabs=k=>`<div class="stud-t" role="group" aria-label="Your animals">${STUD_K.map(q=>`<button type="button" data-k="${q}" aria-pressed="${q===k}">${STUD_img(q,Math.max(1,STUD_lv(q)),64,42)}<small>${{hens:'Hens',cows:'Cows',sheep:'Sheep',pony:'Ponies'}[q]}</small></button>`).join('')}</div>`;
// what the next level does, in plain numbers
function STUD_next(k,l){const d=STUD[k],a=[];d.sh.forEach(id=>{const p=STUD_pts(id,k,l),n=STUD_pts(id,k,l+1);if(n>p)a.push([id,n-p])});const x=a.length&&a.every(q=>q[1]===a[0][1])?`+${a[0][1]} show point${a[0][1]>1?'s':''} for ${(k==='pony'?'both pony classes':a.map(q=>SHW_CL[q[0]][0].toLowerCase()).join(' and '))}`:a.map(q=>`+${q[1]} for ${SHW_CL[q[0]][0].toLowerCase()}`).join(', ');return[d.what?(l?`Better ${d.what}`:`Your own ${d.what}`):l?'':'A pony of your own',x].filter(Boolean).join(', ')}
