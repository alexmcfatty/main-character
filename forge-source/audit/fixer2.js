// Pre-built fixes, applied once at build time. Nothing here runs in the app.
var LOG=[];var Wt=function(V){return V.reduce(function(t,v){return t+(v.sev==='F'?10:1)},0)};
function weekCost(days,lvl,kind){var V=[];checkWeek(days,'x',V,lvl,kind);return Wt(V)}
function combos(n,k){var o=[];(function r(s,a){if(a.length===k){o.push(a.slice());return}for(var i=s;i<n;i++){a.push(i);r(i+1,a);a.pop()}})(0,[]);return o}
function perms(a){if(a.length<=1)return [a];var o=[];a.forEach(function(x,i){perms(a.slice(0,i).concat(a.slice(i+1))).forEach(function(r){o.push([x].concat(r))})});return o}
function stripWd(n){return n.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)( (AM|PM))?\s*-\s*/,'')}
function label(days,order,slots){return order.map(function(k,i){return [WD[slots[i]]+' - '+stripWd(days[k][0]),days[k][1]]})}
function pen(days,order,slots,orig){var p=0,n=order.length;order.forEach(function(k,i){var d=dayInfo(days[k]);if(d.long&&slots[i]<5)p+=0.6;if(orig)p+=(slots[i]!==orig[k]?0.05:0);p+=Math.abs(k-i)*0.01});return p}
// 1. Hard-session cap (R3): make the lowest-priority hard sessions easy. VO2max intervals and hills (grade A) are kept first.
var PRI=function(d){var s=d[1].map(function(x){return x[0]+' '+x[4]}).join(' ');return /race-?pace|marathon pace|\[race\]|at race/i.test(s)&&/long/i.test(s)?0:/compromised|simulation/i.test(s)?1:/tempo|threshold|cruise/i.test(s)?2:/shuttle|beep/i.test(s)?3:5};
function easyItem(x){var n=x[0];if(/race-?pace/i.test(n))return null;var nm=/swim/i.test(n)?'Swim':/bike|ride|cycl/i.test(n)?'Bike':/row/i.test(n)?'Rowing':/hike|stair/i.test(n)?x[0]:'Easy run';
 var t=String(x[2]);var m=/^\{?(\d+)\}? x (\d+(?:\.\d+)?) (min|km|s)/.exec(t);if(m)t=m[3]==='s'?'{20} min':'{'+Math.round(+m[1]*+m[2]*(m[3]==='km'?6:1)*1.3)+'} min';return [nm,1,t,0,'easy, conversational (keeps the week mostly easy)']}
function capHard(days,lvl,resolve,where){var R=resolve(days),I=R.map(dayInfo),L=LV(lvl),ne=I.filter(function(x){return x.end}).length,cap=Math.min(L==='beg'?1:L==='int'?2:3,Math.max(1,Math.floor(0.4*ne)));
 var hard=I.map(function(x,i){return x.hard?i:-1}).filter(function(i){return i>=0});if(ne<2||hard.length<=cap)return days;
 hard.sort(function(a,b){return PRI(R[a])-PRI(R[b])});var drop=hard.slice(0,hard.length-cap);
 return days.map(function(d,i){if(drop.indexOf(i)<0)return d;var its=[];d[1].forEach(function(x,k){var rx=R[i][1][k];if(itemHard(rx)){var e=easyItem(x);if(e)its.push(e)}else its.push(x)});LOG.push('R3 '+where+': '+d[0]+' made easy');
  var m=/^((Mon|Tue|Wed|Thu|Fri|Sat|Sun)( (AM|PM))?\s*-\s*)?/.exec(d[0]);return [(m[1]||'')+(/long/i.test(d[0])?'Long run (steady)':'Easy '+(/swim/i.test(d[0])?'swim':/bike|ride/i.test(d[0])?'ride':'run')),its]})}
// 2. Order, weekdays, and moving heavy leg work onto a hard day as a PM session (R1, R2, R4, R6).
function moveLegs(days,from,to){var mv=days[from][1].filter(function(x){return heavy(x,LOWER)}),st=days[from][1].filter(function(x){return !heavy(x,LOWER)});if(!mv.length)return null;
 var o=days.map(function(d){return [d[0],d[1].slice()]});o[to]=[o[to][0]+' (AM) + strength (PM)',o[to][1].concat(mv.map(function(x){return [x[0],x[1],x[2],x[3],(x[4]?x[4]+'; ':'')+'PM, 6+ hours after the run']}))];o[from]=[o[from][0],st.length?st:[['Mobility session',1,'{20} min',0,'easy']]];return o}
function applyT(days,T){var C=T.mv?moveLegs(days,T.mv[0],T.mv[1])||days:days;return label(C,T.o,T.sl)}
function search(days,lvl,resolve,kind,keepSlots,extra){var n=days.length;if(n<2||n>7)return null;var lab=days.every(function(d){return wdOf(d[0])>=0}),orig=lab?days.map(function(d){return wdOf(d[0])}):null;
 var R=resolve(days),I=R.map(dayInfo),mvs=[null];I.forEach(function(x,i){if(x.hl&&!x.hard)I.forEach(function(y,j){if(y.hard&&i!==j)mvs.push([i,j])})});
 var slotSets=combos(7,n),best=null,bc=1e9;if(keepSlots&&lab&&n>=6)slotSets=[orig.slice().sort(function(a,b){return a-b})];
 mvs.forEach(function(mv,mi){var C=mv?moveLegs(days,mv[0],mv[1]):days;if(!C)return;var RC=resolve(C);slotSets.forEach(function(sl){perms(C.map(function(_,i){return i})).forEach(function(o){
  var c=(extra?extra({mv:mv,o:o,sl:sl}):weekCost(label(RC,o,sl),lvl,kind))+pen(RC,o,sl,orig)+mi*0.3;if(c<bc){bc=c;best={mv:mv,o:o,sl:sl}}})})});return best}
function arrange(days,lvl,resolve,kind,where,keepSlots){var n=days.length;if(n<2||n>7)return days;var lab=days.every(function(d){return wdOf(d[0])>=0});
 var base=lab?{mv:null,o:days.map(function(_,i){return i}).sort(function(a,b){return wdOf(days[a][0])-wdOf(days[b][0])}),sl:days.map(function(d){return wdOf(d[0])}).sort(function(a,b){return a-b})}:{mv:null,o:days.map(function(_,i){return i}),sl:LAY[n]||LAY[7]};
 var cur=weekCost(applyT(resolve(days),base),lvl,kind);var T=cur?search(days,lvl,resolve,kind,keepSlots):null;if(!T)return applyT(days,base);
 var after=weekCost(applyT(resolve(days),T),lvl,kind);if(after>=cur)return applyT(days,base);var out=applyT(days,T);LOG.push('ORDER '+where+': '+days.map(function(d){return d[0]}).join(', ')+' => '+out.map(function(d){return d[0]}).join(', ')+' ('+cur+'->'+after+')');return out}
var id=function(d){return d};
P.forEach(function(p){var kind=/run|hybrid|endurance/.test(p.goal)||/^hyb|^5k/.test(p.id)?'mixed':'strength';var groups={};
 p.phases.forEach(function(f){if(f[4])f[4]=capHard(f[4],p.level,id,'P:'+p.id+'/'+f[0])});
 p.phases.forEach(function(f){if(f[4]){var k=f[4].map(function(d){return stripWd(d[0])}).join('|');(groups[k]=groups[k]||[]).push(f)}});
 Object.keys(groups).forEach(function(k){var G=groups[k],days=G[0][4],n=days.length;if(n<2||n>7)return;var lab=days.every(function(d){return wdOf(d[0])>=0});
  var base=lab?{mv:null,o:days.map(function(_,i){return i}).sort(function(a,b){return wdOf(days[a][0])-wdOf(days[b][0])}),sl:days.map(function(d){return wdOf(d[0])}).sort(function(a,b){return a-b})}:{mv:null,o:days.map(function(_,i){return i}),sl:LAY[n]||LAY[7]};
  var tot=function(T){return G.reduce(function(t,f){return t+weekCost(applyT(f[4],T),p.level,kind)},0)},cur=tot(base);
  var T=cur?search(days,p.level,id,kind,false,function(T){return tot(T)}):null;if(T&&tot(T)<cur){LOG.push('ORDER P:'+p.id+' ['+G.length+' wks]: '+days.map(function(d){return d[0]}).join(', ')+' => '+applyT(days,T).map(function(d){return d[0]}).join(', ')+' ('+cur+'->'+tot(T)+')')}else T=base;
  G.forEach(function(f){f[4]=applyT(f[4],T)})})});
EV.forEach(function(ev){var kind=/fight|adf/.test(ev.id)?'power':ev.id==='plmeet'?'strength':'mixed';var T=[[ev.tpl,ev.brackets]].concat(ev.brackets.filter(function(b){return b.tpl}).map(function(b){return [b.tpl,[b]]}));
 T.forEach(function(tb){var users=tb[1].filter(function(b){return tb[0]===ev.tpl?!b.tpl:true});if(!users.length)return;['base','build'].forEach(function(k){if(!tb[0][k])return;
  users.forEach(function(b){var res=function(ds){return mkDays(ds,1,b)};tb[0][k]=capHard(tb[0][k],b.level,res,'EV:'+ev.id+'/'+b.id+'/'+k)});
  var b=users.reduce(function(a,x){return LV(x.level)==='beg'?x:a},users[0]);tb[0][k]=arrange(tb[0][k],b.level,function(ds){return mkDays(ds,1,b)},kind,'EV:'+ev.id+'/'+b.id+'/'+k,true)})})});
if(typeof OUT!=='undefined')print(JSON.stringify({P:P,EV:EV}));else print(LOG.join('\n'));
