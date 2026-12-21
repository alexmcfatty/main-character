// Combination checker. Runs over every week of every program and of every race plan at several lengths.
// Usage: jsc data.js-bundle checker.js  (data bundle defines P, EV, SCHED and the builder functions)
var WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
var LAY={1:[2],2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
var CFG={hardGapDays:2,maxHard:function(lvl,n){return n<=3?1:lvl==='Advanced'&&n>=6?3:2},lightEvery:{endurance:4,strength:8},rampPct:0.3,spikePct:0.1};
function wdOf(name){var m=/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/.exec(name);return m?WD.indexOf(m[1]):-1}
function layout(days){var lab=days.map(function(d){return wdOf(d[0])});if(lab.every(function(x){return x>=0}))return lab;var L=LAY[days.length]||LAY[7];return L.slice(0,days.length)}
var HARDN=/interval|tempo|threshold|hill (repeat|sprint)|sprint|race-pace|marathon-pace|vo2|sweet spot|compromised|simulation|ocr intervals|shuttle|beep test|time trial|test$|sparring|climbing repeats|fartlek|cruise/i;
var HARDNOTE=/\b(zone 4|zone 5|z4|z5|vo2|threshold|race pace|race effort|hard|all-out|max effort|maximal|rpe 9|rpe 8-9)\b|\b(8[5-9]|9\d|1\d\d)(-\d+)?% ?(of )?ftp/i;var EASYNOTE=/zone ?2|\bz2\b|easy|conversational|recovery|aerobic/i;
var LONGN=/^(long |back-to-back|medium-long)/i;
var ENDN=/run|ride|bike|swim|row|ski|walk|hike|jog|cycl|stair|shuttle|beep|interval|tempo|brick|sprint|erg/i;
var LOWER=/squat|deadlift|\brdl\b|romanian|leg press|lunge|hip thrust|step-up|split squat|good morning|hack|nordic|leg curl|leg extension|sled push|clean/i;
var UPPER=/bench press|overhead press|shoulder press|push press|military|incline (bench|dumbbell press)|barbell row|pendlay|bent-over row|weighted (pull|chin|dip)|^pull-?ups?$|^chin-?ups?$|^dips?$|dumbbell bench/i;
var EASYW=/^(easy|recovery|zone 2|long|brisk|run-walk|run \/ walk|walk|power hike)/i;
function itemHard(x){var n=x[0],no=String(x[4]||'');if(isStr(x))return false;if(/sprint|stride/i.test(n)&&/^(\{?\d+\}?\s*x\s*)?([1-9]|1[0-5])\s*s\b/i.test(String(x[2])))return false;if((EASYW.test(n)||EASYNOTE.test(no)&&!/include|x \d|race|tempo|threshold|interval|hard/i.test(no))&&!(HARDN.test(n)&&!EASYW.test(n))&&!/race pace|marathon pace|\[race\]|at race/i.test(no))return false;if(/^strides/i.test(n))return false;return HARDN.test(n)||(ENDN.test(n)&&HARDNOTE.test(no))||/race-?pace|marathon pace/i.test(no)&&ENDN.test(n)}
function heavy(x,re){var n=x[0],no=String(x[4]||''),r=String(x[2]);if(!re.test(n)||ENDN.test(n)&&!/sled/i.test(n))return false;if(/sled/i.test(n)&&!/heavy/i.test(no))return false;if(/bodyweight|light|technique|warm/i.test(no))return false;var m=/^(\d+)/.exec(r);return (x[1]||1)>=3&&(m?+m[1]<=10:false)||/rpe (7|8|9)|heavy|top set|1rm|single/i.test(no)}
var SPD=/sprint|acceleration|stride|jump|bound|hop|pogo|throw|plyo|agility|skip|med ball|flying/i;
function dayInfo(d){var its=d[1],nm=d[0];var lightDay=/\blight\b|technique|practice|recovery|flush/i.test(nm);var o={name:nm,hard:its.some(itemHard)||/interval|tempo|hill|quality|sprint|race pace|threshold|speed/i.test(nm)&&!/easy/i.test(nm.split(' - ').pop()),long:its.some(function(x){return LONGN.test(x[0])})||/long/i.test(nm),hl:!lightDay&&its.some(function(x){return heavy(x,LOWER)}),hsq:!lightDay&&its.some(function(x){return heavy(x,LOWER)&&/squat|lunge|leg press|step-up|split|hack|leg extension|sled/i.test(x[0])}),hhi:!lightDay&&its.some(function(x){return heavy(x,LOWER)&&/deadlift|\brdl\b|romanian|good morning|hip thrust|clean|leg curl|nordic/i.test(x[0])}),hpush:!lightDay&&its.some(function(x){return heavy(x,UPPER)&&!LOWER.test(x[0])&&/press|dip|push/i.test(x[0])}),hpull:!lightDay&&its.some(function(x){return heavy(x,UPPER)&&/row|pull|chin/i.test(x[0])}),brick:its.map(function(x){return x[0]})};
 o.end=its.some(function(x){return !isStr(x)&&ENDN.test(x[0])&&!SPD.test(x[0])&&!warmup(x)&&(mins(x)>=10||/interval|tempo|repeat|x \d/i.test(x[0]+' '+x[2]))});o.hard=o.hard&&o.end;o.long=o.long&&o.end;o.key=o.hard||o.long;return o}
function mins(x){var t=String(x[2]),s=x[1]||1,m;var h=/(\d+(?:\.\d+)?)\s*h(?![a-z])/i.exec(t),mi=/(\d+)\s*min/i.exec(t),km=/(\d+(?:\.\d+)?)\s*km/i.exec(t);var v=(h?+h[1]*60:0)+(mi&&!/x/i.test(t.slice(0,t.indexOf(mi[0])))?+mi[1]:0);if(!v&&km)v=+km[1]*6;var rep=/^(\d+)\s*x\s*(\d+)\s*(s|min|m)\b/i.exec(t);if(!v&&rep)v=+rep[1]*(rep[3]==='min'?+rep[2]:rep[3]==='s'?+rep[2]/60:+rep[2]/1000*5)*1.8;return v*(v&&!rep&&s>1?s:1)}
function runMin(d){return d[1].reduce(function(t,x){return /run|jog|stride|hill|interval|tempo|shuttle/i.test(x[0])&&!/ride|bike|swim|row/i.test(x[0])?t+mins(x):t},0)}
function longest(days){return Math.max.apply(null,[0].concat(days.map(function(d){return d[1].reduce(function(t,x){return /run|jog/i.test(x[0])&&!/ride|bike|swim|brick/i.test(x[0])&&!isStr(x)?t+mins(x):t},0)})))}
var LV=function(l){return /Beginner/.test(l)?'beg':/Advanced/.test(l)?'adv':'int'};
var STRN=/tempo (back |front )?squat|squat|deadlift|\brdl\b|romanian|press|row|pull-?up|chin-?up|pulldown|dip|lunge|step-up|thrust|clean|curl|carry|nordic|calf raise|push-?up|split squat|swing|good morning|extension|raise/i;
function isStr(x){return STRN.test(x[0])&&!ENDN.test(x[0].replace(/row$/i,'').replace(/^tempo /i,''))&&!/rowing|erg/i.test(x[0])}
function endMin(d){return d[1].reduce(function(t,x){return ENDN.test(x[0])&&!isStr(x)?t+mins(x):t},0)}
function warmup(x){return /warm-?up|cool-?down/i.test((x[4]||'')+' '+x[0])&&mins(x)<=15}
// rules.md: R1-R9. sev: F = fail, W = warn
function checkWeek(days,ctx,V,lvl,kind,wname){var lay=layout(days),I=days.map(dayInfo),L=LV(lvl),n=days.length;var gapOf=function(i,j){return (lay[j]-lay[i]+7)%7||7};
 var add=function(r,sev,msg){V.push({rule:r,sev:sev,ctx:ctx,msg:msg})};var pairs=0;
 for(var i=0;i<n&&n>1;i++){var j=(i+1)%n;if(j===0&&n<7&&gapOf(i,j)>=2)continue;var g=gapOf(i,j);if(g!==1)continue;
  if(I[i].hard&&I[j].hard){pairs++;add('R1 hard days back-to-back',L==='adv'?'W':'F',I[i].name+' -> '+I[j].name)}
  if(I[i].hard&&I[j].long&&!I[j].hard&&L!=='adv')add('R2 long day after a hard day',L==='beg'?'F':'W',I[i].name+' -> '+I[j].name);
  if(I[i].hl&&I[j].key)add('R4c heavy legs the day before a key session','W',I[i].name+' -> '+I[j].name);
  if(I[i].hsq&&I[j].hsq||I[i].hhi&&I[j].hhi)add('R6 same muscles heavy on consecutive days','F',I[i].name+' -> '+I[j].name);
  if(I[i].hpush&&I[j].hpush||I[i].hpull&&I[j].hpull)add('R6 same muscles heavy on consecutive days','F',I[i].name+' -> '+I[j].name)}
 if(L==='adv'&&pairs>1)add('R1 hard days back-to-back','F',pairs+' hard back-to-back pairs');
 var ne=I.filter(function(x){return x.end}).length,nh=I.filter(function(x){return x.hard&&x.end}).length,cap=Math.min(L==='beg'?1:L==='int'?2:3,Math.max(1,Math.floor(0.4*ne)));
if(!/taper|race week|test/i.test(wname||''))if(ne>=2&&nh>cap)add('R3 too many hard sessions','F',nh+' hard of '+ne+' (cap '+cap+')');
 var bricks=0;days.forEach(function(d,k){var its=d[1],ampm=/\b(AM|PM)\b/.test(d[0]);var b=its.map(function(x){return x[0]});var r=b.findIndex(function(x){return /brick run/i.test(x)});if(r>=0){bricks++;if(!b.slice(0,r).some(function(x){return /ride|bike/i.test(x)}))add('R7 brick: bike must come first','F',d[0])}
  var st=its.filter(isStr),en=its.filter(function(x){return ENDN.test(x[0])&&!isStr(x)&&!warmup(x)});
  if(st.length&&en.length&&!ampm){if(kind==='power'&&en.reduce(function(t,x){return t+mins(x)},0)>30)add('R4a strength with 30+ min endurance (power plan)','F',d[0]);else if(I[k].hard)add('R4a hard endurance and strength in one session','W',d[0])}
  if(kind==='strength'&&st.length&&en.length){var fi=its.findIndex(isStr),fe=its.findIndex(function(x){return ENDN.test(x[0])&&!isStr(x)&&!warmup(x)&&!SPD.test(x[0])&&mins(x)>15});if(fe>=0&&fe<fi&&!ampm)add('R4b strength-goal plan: lift before cardio','F',d[0])}});
 if(bricks>(L==='beg'?1:2))add('R7 too many bricks in a week','F',bricks+' bricks');
 return {run:days.reduce(function(t,d){return t+runMin(d)},0),end:days.reduce(function(t,d){return t+endMin(d)},0),sets:days.reduce(function(t,d){return t+d[1].reduce(function(s,x){return s+(isStr(x)?(+x[1]||1):0)},0)},0),bricks:bricks}}
function checkPlan(weeks,ctx,lvl,type,V,named,kind,tri){var runs=[],lg=[],vols=[],L=LV(lvl),streak=0,bricks=[];
 weeks.forEach(function(w,i){if(!w.days||!w.days.length){vols.push(0);return}var r=checkWeek(w.days,ctx+' wk'+(i+1),V,lvl,kind,w.name),race=/race/i.test(w.name);bricks.push(r.bricks);
  var ref=Math.max.apply(null,[0].concat(runs.slice(-3)));if(!race&&ref>=60&&r.run>ref*1.3)V.push({rule:'R9 weekly running jumps over 30%',sev:'F',ctx:ctx+' wk'+(i+1),msg:Math.round(ref)+' -> '+Math.round(r.run)+' min'});
  var lo=longest(w.days),mx=Math.max.apply(null,[0].concat(lg.slice(-4)));if(!race&&mx>=30&&lo>mx*1.1+1)V.push({rule:'R9 single run spike',sev:lo>mx*1.3?'F':'W',ctx:ctx+' wk'+(i+1),msg:Math.round(mx)+' -> '+Math.round(lo)+' min'});lg.push(lo);runs.push(r.run);
  var v=type==='endurance'?r.end:r.sets,pv=Math.max.apply(null,[0].concat(vols.slice(-3)));vols.push(v);var light=named(w,i)||i>0&&v<=pv*0.8;streak=light?0:streak+1;
  if(type==='endurance'&&weeks.length>=6&&streak>=4)V.push({rule:'R5 no lighter week in 4',sev:L==='adv'?'W':'F',ctx:ctx+' wk'+(i+1),msg:streak+' build weeks in a row'});
  if(type!=='endurance'&&streak>=9)V.push({rule:'R5 no deload in 9 weeks',sev:'F',ctx:ctx+' wk'+(i+1),msg:streak+' weeks'})});
 if(tri&&weeks.length>=10){var last=bricks.slice(-9,-1).reduce(function(a,b){return a+b},0);if(last<3)V.push({rule:'R7 under 3 bricks in final 8 weeks',sev:'W',ctx:ctx,msg:last+' bricks'})}}
if(typeof NORUN==="undefined"){
// programs
var V=[];
function progWeeks(p){var out=[];for(var w=1;w<=p.weeks;w++){var f=p.phases.find(function(x){return w>=x[1]&&w<=x[2]})||p.phases[0];var d=f[4]||null;if(!d){for(var k=p.phases.indexOf(f);k>=0&&!d;k--)d=p.phases[k][4]}out.push({name:f[0]+' '+f[3],days:d})}return out}
var NAMED=/deload|recovery|taper|test|light|back-off|unload|reset|maintenance week|easy week/i;
P.forEach(function(p){var type=/run|hybrid|endurance/.test(p.goal)||/^hyb|^5k/.test(p.id)?'endurance':'strength';
 checkPlan(progWeeks(p),'P:'+p.id,p.level,type,V,function(w){return NAMED.test(w.name)},type==='strength'?'strength':'mixed',false)});
var LENS=typeof LENS!=='undefined'?LENS:[8,12,16,24,36];var built=0;
EV.forEach(function(ev){ev.brackets.forEach(function(br){LENS.forEach(function(L){if(L<(ev.minWeeks||4))return;var p=buildEvent(ev,br,L,'');built++;
 var W=p.phases.map(function(f){return {name:f[0]+' '+f[3],days:f[4].filter(function(d){return d[0]!=='Race day'})}});
 var kind=/fight|adf/.test(ev.id)?'power':ev.id==='plmeet'?'strength':'mixed';
 checkPlan(W,'EV:'+ev.id+'/'+br.id+'/'+L,br.level,ev.id==='plmeet'?'strength':'endurance',V,function(w){return /lighter|taper|race week/i.test(w.name)},kind,/tri|703|ironman/.test(ev.id));
 var rw=p.phases[p.phases.length-1][4];rw.forEach(function(d){var wd=wdOf(d[0]);if(wd>=4&&dayInfo(d).hl)V.push({rule:'R4c heavy legs within 2 days of the race',sev:'F',ctx:'EV:'+ev.id+'/'+br.id+'/'+L,msg:d[0]})})})})});
var by={};V.forEach(function(v){var k=v.sev+' '+v.rule;by[k]=(by[k]||0)+1});var F=V.filter(function(v){return v.sev==='F'}).length;
print(JSON.stringify({programs:P.length,eventPlans:built,fails:F,warns:V.length-F,byRule:by,sample:V.slice(0,0)}));
if(typeof DUMP!=='undefined')print(JSON.stringify(V));

}
