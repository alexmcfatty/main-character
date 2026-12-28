// ---------- the homestead: what stands where, and how the land comes alive with her good days ----------
const GROW=[[0,'Fresh start','Dry paddock and a few saplings. It all grows from here.'],[3,'Taking root','The first green is coming through.'],[10,'In blossom','The orchard is in flower and the hydrangeas are out.'],[25,'First harvest','Fruit on the trees and bees in the lavender.'],[50,'Plentiful','More fruit than you can carry.'],[90,'Overflowing','As lush as land gets. You did this.']];
const landAt=g=>{let i=0;while(i<5&&g>=GROW[i+1][0])i++;return i};
// how green the grass is, 0 dry to 1 lush, moving a little every good day
const green=g=>{const V=[0,.22,.48,.7,.87,1],i=landAt(g);return i>4?1:V[i]+(V[i+1]-V[i])*(g-GROW[i][0])/(GROW[i+1][0]-GROW[i][0])};
const ROWS=[[29.4,34.2],[32.7,34.2],[29.4,37.5],[32.7,37.5],[36,34.2],[36,37.5],[29.4,40.8],[32.7,40.8],[36,40.8],[39.3,37.5],[39.3,34.2],[39.3,40.8],[37.4,43.9],[40.7,43.7]],NTREE=[0,4,6,9,12,14];
const LAV=[[43.6,45.6],[44.5,44.6],[45.4,43.6],[46.2,42.5],[46.9,41.4],[47.5,40.2],[44.4,46.4],[45.3,45.4],[46.2,44.4],[47,43.3]];
const BX={home:[7,6,21,16.5],car:[23,9.6,29,13.2],garden:[13.8,23.4,22,29.6],pool:[26,15.3,33,22.6],studio:[4.6,19,10,24],play:[19.6,32,25.6,37],barn:[36.4,20.8,43.2,27.2]};
const PLOT={studio:[7.5,22],pool:[29.5,20.4],play:[22,34.6]};
function things(s){const L=[],l=s.lv,st=landAt(s.good),at=(k,x,y,r,tap)=>L.push({k,x,y,b:[x-r,y-r,x+r,y+r],tap}),big=(n,k=n+'-'+l[n])=>{if(l[n])L.push({k,x:0,y:0,b:BX[n],tap:n})};
 ['home','car','garden','pool','studio','play'].forEach(n=>big(n));if(l.barn)L.push({k:'barn-'+l.barn,x:0,y:0,b:l.barn===1?[39.3,24.3,41.7,27]:BX.barn,tap:'barn'});
 ROWS.slice(0,NTREE[l.orchard]).forEach((p,i)=>at('fruit-'+((Math.round((p[0]-29.4)/3.3)+Math.round((p[1]-34.2)/3.3))%5)+'-'+[1,1,2,3,4,4][st],p[0],p[1],1.2,'orchard'));
 at('tree-0',5.5,10.5,.8,'land');if(st>0)at('tree-1',12,3.6,.8,'land');if(st>1){at('tree-0',23.4,5,.8,'land');for(let i=0;i<4;i++)at(i%2?'tree-5':'tree-6',9.2+i*1.5,17.8,.6,'land')}
 if(st>2){LAV.slice(0,st>3?10:6).forEach(p=>at('tree-4',p[0],p[1],.4,'land'));at('animal-6',43.6,42,.4,'land')}if(st>3){at('tree-1',14.5,31.5,.8,'land');at('tree-0',32.5,15.2,.8,'land')}if(st>4)at('tree-1',4.6,16.2,.8,'land');
 at('animal-0',38.4,28.4,.3,'barn');at('animal-0',37.2,28.1,.3,'barn');if(l.barn>1){L.push({k:'padb',x:0,y:0,b:[39.9,28.9,40.1,29.1],tap:'barn'},{k:'padf',x:0,y:0,b:[40,33.9,47,34.1],tap:'barn'});at('trough',41,31.5,.5,'barn');at('animal-7',36.2,29.6,.3,'barn');at('animal-1',42.2,30.2,.4,'barn');at('animal-1',44,33,.4,'barn')}
 if(l.barn>2){at('animal-2',43.4,31.8,.5,'barn');at('mill-3',35,24,.6,'barn')}if(l.barn>3){at('animal-3',45.4,30.6,.5,'barn');at('animal-2',45.6,32.8,.4,'barn')}
 if(s.pet)at(s.pet==='cat'?'animal-5':'animal-4',18.6,20.2,.3,'family');
 return order(L)}
// is a in front of b?
const ahead=(a,b)=>{const p=a[0]>=b[2]-.05||a[1]>=b[3]-.05,q=b[0]>=a[2]-.05||b[1]>=a[3]-.05;return p&&!q?1:q&&!p?-1:(a[0]+a[1]+a[2]+a[3])-(b[0]+b[1]+b[2]+b[3])};
function order(L){const n=L.length,out=[],left=new Set(L.map((_,i)=>i));while(left.size){let pick=-1,low=1e9;for(const i of left){let ok=true;for(const j of left)if(j!==i&&boxed(L[i],L[j])&&ahead(L[i].b,L[j].b)>0){ok=false;break}const s=L[i].b[0]+L[i].b[1]+L[i].b[2]+L[i].b[3];if(ok&&s<low){low=s;pick=i}}if(pick<0)pick=[...left][0];left.delete(pick);out.push(L[pick])}return out}
// only things whose pictures touch on screen need an order
const rect=o=>{const p=PICS[o.k],[X,Y]=P(o.x,o.y),q=U/p[4];return[X-p[2]*q,Y-p[3]*q,X+(p[0]-p[2])*q,Y+(p[1]-p[3])*q]};
const boxed=(a,b)=>{const r=a.r||(a.r=rect(a)),s=b.r||(b.r=rect(b));return r[0]<s[2]&&s[0]<r[2]&&r[1]<s[3]&&s[1]<r[3]};
// where people wander: along the paths and a few open patches of grass, so nobody walks through a fence
const NODE=[[15.2,18],[16.4,19.8],[13,21.9],[10.8,23.6],[20.6,22],[24.6,21.2],[23.6,25.6],[25.6,29.6],[25.4,33.2],[25.9,38.9],[30,30.6],[35,29.9],[18.2,21.3],[23.9,17.6],[27.6,26.4],[31.4,26.2],[28.5,44.2],[33.2,43.7]],LINK=[[0,1],[1,2],[2,3],[1,12],[12,4],[4,5],[4,6],[6,7],[7,8],[8,9],[7,10],[10,11],[5,13],[6,14],[14,15],[14,10],[9,16],[16,17]];
const NEXT=NODE.map((_,i)=>LINK.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]));
