// ---------- Speech bubbles: rare, short, deadpan ----------
// One on screen at a time, never over buttons or an open screen, none with reduced motion.
const CREW_Q={
 brawler:{deploy:['Which end\'s the front?','Two axes. No plan.'],hit:['That\'s my good beard.','I felt that. A bit.'],ko:['Just resting the axes.','Tell them I was winning.'],win:['Is there a feast?','That was the front, then.'],home:['Which axe is this one?','I\'m not lost.']},
 archer:{deploy:['Near enough isn\'t.','That wall\'s crooked.'],hit:['Now I\'ve lost count.','Mind the bow.'],ko:['A hair to the left. Typical.','Someone get my arrows.'],win:['Bullseye. Obviously.','That\'ll do. Just.'],home:['Tut.','Who built this?']},
 breaker:{deploy:['It\'s only a little keg.','Stand well back.'],hit:['Careful. It\'s lit.','Not near the keg.'],ko:['Worth it.','That was the short fuse.'],win:['Where\'d the wall go?','I\'ll need another keg.'],home:['Has anyone got a light?','Eyebrows grow back.']},
 heavy:{deploy:['Lift with your legs.','Where do you want it?'],hit:['Bit of a breeze.','Felt that in the back.'],ko:['Just need a sit.','The hill is having a lie down.'],win:['Put that anywhere.','Nothing broken. Much.'],home:['Ooh. My back.','Who moved my hammer?']},
 blur:{deploy:['Try to keep up.','Hold on, wolf.'],hit:['Not the wolf.','Bit slow today.'],ko:['The wolf knows the way.','Go on. I\'ll catch up.'],win:['What kept you?','Been here ages.'],home:['Who\'s a good wolf?','He only bites raiders.']},
 warden:{deploy:['This village is mine.','Nice hall. I\'ll take it.'],hit:['Mind the cloak.','Now, now.'],ko:['This isn\'t over.','Hold my crown.'],win:['Mine. As mentioned.','Lovely doing business.'],home:['Who left the gate open?','Lovely evening.']},
 glider:{deploy:['Mind your heads.','Look up, please.'],hit:['Mind the feathers.','Bit gusty.'],ko:['Rough landing.','I meant to land there.'],win:['Lovely view from here.','Best seat in the house.'],home:['Wings are killing me.','Feathers everywhere.']},
 mender:{deploy:['Hold still.','Who\'s limping?'],hit:['Rude.','That\'ll bruise.'],ko:['I\'ll walk it off.','Healer, sit down.'],win:['All limbs present?','Soup for everyone.'],home:['Eat your greens.','Tongue out, please.']},
 shade:{deploy:['You didn\'t see me.','Don\'t get up.'],hit:['You saw that?','Lucky guess.'],ko:['I was never here.','Back to the shadows.'],win:['What happened here?','Wasn\'t me.'],home:['Behind you.','I\'ve been here all day.']},
 spark:{deploy:['Stand back. Further.','Is that thunder? Yes.'],hit:['Ow. Static.','Now I\'m cross.'],ko:['Storm\'s passed.','Smells like toast.'],win:['Told you. Further.','Bit of light rain.'],home:['Don\'t touch the staff.','Looks like rain.']},
 titan:{deploy:['Coming through.','Was that a wall?'],hit:['Something tickled.','Mind your fingers.'],ko:['Timber.','Having a small nap.'],win:['Oops.','Was it always this flat?'],home:['Left. Right. Left.','Low doorways, here.']},
 thief:{deploy:['It was the bird.','We\'re only looking.'],hit:['Not the sack.','Muninn saw that.'],ko:['Go on without me, Muninn.','Mind the bird.'],win:['Good bird, Muninn.','We found it like that.'],home:['Muninn. Put it back.','That\'s not ours.']}};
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
