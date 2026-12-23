// ---------- Speech bubbles: rare, short, deadpan ----------
// One on screen at a time, never over buttons or an open screen, none with reduced motion.
const CREW_Q={
 brawler:{deploy:['Not tonight, mate.','You\'re not on the list.','ID, please.'],hit:['That\'s a warning.','Mind the jacket.'],ko:['Knocking off early.','I\'ll be out the front.'],win:['Venue\'s closed.','Off you go, then.'],home:['Name?','Not on here.']},
 archer:{deploy:['Near enough isn\'t.','That wall\'s crooked.'],hit:['Now I\'ve lost count.','Mind the tripod.'],ko:['Two mil out. Typical.','Lost my pencil.'],win:['Level.','That\'ll do. Just.'],home:['Tut.','Who built this?']},
 breaker:{deploy:['After this one.','Won\'t take long.'],hit:['I\'m on break.','Watch the coffee.'],ko:['Smoko.','That\'s me done.'],win:['Right. Smoko.','Coffee\'s cold.'],home:['Five more minutes.','Smoko.']},
 heavy:{deploy:['Lift with your legs.','Where do you want it?'],hit:['Fragile, that.','Felt that in the back.'],ko:['There goes the back.','Just need a sit.'],win:['Sign here, please.','Nothing broken. Much.'],home:['Ooh. My back.','To me. To you.']},
 blur:{deploy:['Two minutes away.','Just around the corner.'],hit:['Running late now.','No signature?'],ko:['Leave it at the door.','Maybe five minutes.'],win:['Delivered.','Rate me five.'],home:['Two minutes.','Which gate?']},
 warden:{deploy:['Rent\'s due.','Just an inspection.'],hit:['That\'s coming out of the bond.','Now, now.'],ko:['You\'ll hear from me.','I\'ll put it in writing.'],win:['Paid in full.','Lovely doing business.'],home:['Not that one.','Lovely evening.']},
 glider:{deploy:['Missed a spot.','Look up, please.'],hit:['Mind the canopy.','Bit gusty.'],ko:['Streaky finish.','That\'s the bucket gone.'],win:['Spotless.','You can see in now.'],home:['Smudge.','Bit streaky.']},
 mender:{deploy:['Technically, I do horses.','Who\'s limping?'],hit:['Steady, boy.','That\'ll bruise.'],ko:['I\'ll walk it off.','Physician, sit down.'],win:['Sugar cubes all round.','No one put down.'],home:['Sugar cube?','Teeth, please.']},
 shade:{deploy:['Just a few questions.','Don\'t get up.'],hit:['Noted.','I\'ll need that in triplicate.'],ko:['Pending review.','Case adjourned.'],win:['All in order.','Your copy.'],home:['Click.','Receipts?']},
 spark:{deploy:['Should\'ve turned that off.','Is this live?'],hit:['Ow. Again.','Felt that one.'],ko:['Tripped the breaker.','Smells like toast.'],win:['Power\'s off now.','Still got one eyebrow.'],home:['Is it off?','It was not off.']},
 titan:{deploy:['Expect delays.','Find another route.'],hit:['Detour.','Slow down.'],ko:['Works suspended.','Reduced to one lane.'],win:['Road\'s open.','Two weeks early.'],home:['Left. Right. Left.','Give way.']},
 thief:{deploy:['Kevin\'s insured.','He\'s harmless. I\'m harmless.'],hit:['Not the trolley.','Kevin saw that.'],ko:['Go on without me, Kevin.','Mind the bird.'],win:['Good lad, Kevin.','We found it like that.'],home:['Kevin. Put it back.','That\'s not ours.']}};
const CB={u:null,s:'',t0:-9,T:2,x:0,y:0,seen:0,next:0,q:0,hud:[],ht:-9};
const CB_P={deploy:.5,hit:.3,ko:.45,win:1,home:.5};
// an occasional line for this raider, or ''. kind: deploy, hit, ko, win, home
function quip(u,kind){if(RM||!u)return '';const L=CREW_Q[u.k]&&CREW_Q[u.k][kind];if(!L||(kind!=='win'||u.win)&&TIME<CB.next&&TIME>CB.next-60||Math.random()>(u.hero&&kind==='deploy'?1:CB_P[kind]||.3))return '';return L[Math.random()*L.length|0]}
function crewSay(u,kind){const s=quip(u,kind);if(!s)return;CB.u=u;CB.s=s;CB.t0=TIME;CB.T=1.5+s.length*.035;CB.next=TIME+(kind==='home'?26:kind==='win'?20:5.5);const p=P(u.x,u.y);CB.x=p[0];CB.y=p[1]-tw*HERO.h(u.k)*(kind==='ko'?.75:1);CB.seen=TIME;CB.ko=kind==='ko';CB.ht=-9}
// called while a raider is drawn: remember where the head is, and paint after everything else in this frame
function crewMark(u,x,y){if(CB.u!==u)return;CB.x=x;CB.y=y;CB.seen=TIME;crewLater()}
function crewLater(){if(CB.q)return;CB.q=1;queueMicrotask(()=>{if(CB.q)crewOverlay()})}
// the frame can also call this itself, last thing; then the fallback above does nothing
function crewOverlay(){CB.q=0;const a=TIME-CB.t0;if(!CB.u||a<0||a>CB.T||TIME-CB.seen>CB.T){CB.u=null;return}if(typeof MODAL!=='undefined'&&MODAL||RESULT)return;
 if(TIME-CB.ht>.5||TIME<CB.ht){CB.ht=TIME;CB.hud=[];document.querySelectorAll('#top,#bar,#dock,#modal').forEach(e=>{const go=el=>{const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;if(r.width*r.height>W*H*.12&&el.children.length)[...el.children].forEach(go);else CB.hud.push(r)};go(e)})}
 const f=H<500?11.5:13,k=Math.min(1,a/.14),z=k<1?fxEaseBack(k):1;cx.save();cx.setTransform(DPR,0,0,DPR,0,0);cx.globalCompositeOperation='source-over';cx.font=`700 ${f}px ${FX_FONT}`;const w=cx.measureText(CB.s).width+f*1.5,h=f*1.95,v=CAM.view;
 let x=fxClamp(CB.x,v.l+w/2+4,v.r-w/2-4),y=CB.y-h/2-9;const clash=(X,Y)=>CB.hud.some(r=>X+w/2>r.left-4&&X-w/2<r.right+4&&Y+h/2+6>r.top&&Y-h/2<r.bottom+4)||Y-h/2<3;
 if(CB.x<-20||CB.x>W+20||CB.y<-20||CB.y>H+20){cx.restore();return}
 if(clash(x,y)){const o=[[0,h],[0,h*2],[w*.6,0],[-w*.6,0],[w*.7,h],[-w*.7,h]].find(([dx,dy])=>!clash(x+dx,y+dy)&&x+dx-w/2>0&&x+dx+w/2<W);if(!o){cx.restore();return}x+=o[0];y+=o[1]}
 cx.globalAlpha=Math.min(1,(CB.T-a)*6);cx.translate(x,y+h/2);cx.scale(z,z);cx.translate(0,-h/2);const tx=fxClamp(CB.x-x,-w/2+h*.55,w/2-h*.55);
 const path=()=>{cx.beginPath();cx.roundRect(-w/2,-h/2,w,h,h*.42);cx.moveTo(tx-5,h/2-1);cx.lineTo(tx+1,h/2+6.5);cx.lineTo(tx+6,h/2-1)};
 cx.lineJoin='round';path();cx.strokeStyle='#161b3c';cx.lineWidth=3;cx.stroke();cx.fillStyle='#f8efdb';cx.fill();cx.fillStyle='#1d2342';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(CB.s,0,f*.07);cx.restore()}
// ---------- paint a raid's sheets before they are needed: while the player is choosing where to drop ----------
{let bt=null;const tick=()=>{try{const b=BATTLE;if(b&&b!==bt){bt=b;crewSay.w=0;HERO.warm(Object.keys(T).filter(k=>tOpen(k)).map(k=>[k,b.lv?b.lv(k):tLv(k)]))}if(!b)bt=null;const done=b&&!b.over?HERO.warm(null,b.started?1.5:6):true;setTimeout(tick,b&&!done?30:400)}catch(e){setTimeout(tick,2000)}};setTimeout(tick,600)}
