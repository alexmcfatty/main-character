// ---------- building art: the painter table (Art owner) ----------
// Every building is painted once per type + level into a sprite (see arSprite in 20-art.js) at grid (0,0); moving parts live in ARLIVE.
//   26-art-a-kit.js      materials, solids, roofs, windows, outline pass, buildPic() for menu cards
//   26-art-b, c, d       turning maths, Barricade and the plain fallback, ruins, small decor
//   26-art-e-build.js    the kit most buildings use: rings, faces, roofs, windows, signs, plates, turning heads (read its top lines)
//   26-art-f..j          life landmarks, city (flats, yard, vault), Manor and Armoury, defences, decor
// A painter gets (level, building) and draws; anything solid goes inside kBody(()=>{...}) so it gets the shared light and outline.
// a disc painted flat on a face (p0->p1 bottom edge, z, h): centre (uc,vc) in face units, radius ru in u units
function arDisc(p0,p1,z,h,uc,vc,ru,fill,stroke,lw){const L=arL(p0,p1,z,h),fl=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),k=fl*1.09/Math.max(1,h),pts=[];
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2;pts.push(L(uc+Math.cos(a)*ru,vc+Math.sin(a)*ru*k))}poly(pts,fill);if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||1;cx.stroke()}return {L,k}}
function arWarm(x,y,r,a){cx.save();cx.globalCompositeOperation='lighter';arGlow(x,y,r,'#ffb35c',a);cx.restore()}
const ARLIVE={};
// a shaded cylinder seen side-on from (x0,y0) to (x1,y1), widths w0 -> w1, with a dark bore at the muzzle
function arTube(x0,y0,x1,y1,w0,w1,c,rim){const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a),g=cx.createLinearGradient(x0-nx*w0/2,y0-ny*w0/2,x0+nx*w0/2,y0+ny*w0/2);
 g.addColorStop(0,arSh(c,.5));g.addColorStop(.35,arSh(c,.1));g.addColorStop(1,arSh(c,-.6));poly([[x0+nx*w0/2,y0+ny*w0/2],[x1+nx*w1/2,y1+ny*w1/2],[x1-nx*w1/2,y1-ny*w1/2],[x0-nx*w0/2,y0-ny*w0/2]],g);
 cx.fillStyle=arSh(c,-.2);cx.beginPath();cx.ellipse(x1,y1,w1/2,w1*.3,a+Math.PI/2,0,7);cx.fill();cx.fillStyle='#08090a';cx.beginPath();cx.ellipse(x1,y1,w1*.3,w1*.18,a+Math.PI/2,0,7);cx.fill();
 if(rim){cx.strokeStyle=rim;cx.lineWidth=Math.max(.8,w1*.15);cx.beginPath();cx.ellipse(x1,y1,w1/2,w1*.3,a+Math.PI/2,0,7);cx.stroke()}}
function arBand2(x0,y0,x1,y1,t0,t1,w,c){const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a),p=[x0+(x1-x0)*t0,y0+(y1-y0)*t0],q=[x0+(x1-x0)*t1,y0+(y1-y0)*t1];poly([[p[0]+nx*w/2,p[1]+ny*w/2],[q[0]+nx*w/2,q[1]+ny*w/2],[q[0]-nx*w/2,q[1]-ny*w/2],[p[0]-nx*w/2,p[1]-ny*w/2]],c)}
const ARP={th:arManor,cannon:arTurret,tower:arTower,mortar:arMortar,vault:arVault,barracks:arArmoury,lamp:arLampD,bench:arBench,flag:arFlag,gargoyle:arGarg,statue:arStatue,mine:arMine,spikes:arSpikes,garage:arGarage,helipad:arHeli,
 gym:arGym,diner:arDiner,dojo:arDojo,office:arOffice,study:arStudy,flats:arFlats,yard:arYard,flak:arFlak,hose:arHose,gat:arGat,coil:arCoil,kennel:arKennel,
 tree:arTree,fountain:arFountain,truck:arTruck,board:arBoardAd,court:arCourt,oil:arOil};
// types with more than one look: a small number that goes into the picture's cache key
const ARV={};
