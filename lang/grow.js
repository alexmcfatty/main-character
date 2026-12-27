/* ======================================================================
   Levels, skills and the landmark that gets built as you improve.
   LV      eleven level names per language. [name, how it sounds (Japanese, Mandarin only)]
   BUILD   ten pieces per landmark: {n: name, y: [top, bottom], z: drawn behind when lower, d: [[tone, path], ...]}
           tones: 0 stone, 1 shade, 2 trim, 3 windows that light, 4 roof, 5 accent, l thin lines
   ====================================================================== */
const LVE=['The tourist','The beginner','The explorer','The regular','The neighbour','The mate','The storyteller','The local','The smooth talker','','The legend'];
const LV={fr:['Touriste','Débutant','Explorateur','Habitué','Voisin','Pote','Conteur','Gars du coin','Beau parleur','Presque français','Légende'].map(x=>[x]),
 es:['Turista','Principiante','Explorador','Cliente habitual','Vecino','Colega','Cuentacuentos','Uno del barrio','Pico de oro','Casi español','Leyenda'].map(x=>[x]),
 it:['Turista','Principiante','Esploratore','Cliente fisso','Vicino di casa','Amico','Narratore','Uno del posto','Gran parlatore','Quasi italiano','Leggenda'].map(x=>[x]),
 de:['Tourist','Anfänger','Entdecker','Stammgast','Nachbar','Kumpel','Erzähler','Einheimischer','Charmeur','Fast Deutscher','Legende'].map(x=>[x]),
 sv:['Turist','Nybörjare','Upptäckare','Stamgäst','Granne','Kompis','Berättare','Ortsbo','Charmör','Nästan svensk','Legend'].map(x=>[x]),
 ja:[['旅行者','ryokōsha'],['初心者','shoshinsha'],['冒険者','bōkensha'],['常連','jōren'],['ご近所さん','gokinjo-san'],['友だち','tomodachi'],['語り手','katarite'],['地元の人','jimoto no hito'],['話し上手','hanashi jōzu'],['ペラペラ','perapera'],['伝説','densetsu']],
 zh:[['游客','yóukè'],['新手','xīnshǒu'],['探险家','tànxiǎnjiā'],['常客','chángkè'],['邻居','línjū'],['哥们儿','gēmenr'],['讲故事的人','jiǎng gùshi de rén'],['本地人','běndìrén'],['能说会道','néng shuō huì dào'],['中国通','Zhōngguótōng'],['传奇','chuánqí']]};
const LV10={fr:'Almost French',es:'Almost Spanish',it:'Almost Italian',de:'Almost German',sv:'Almost Swedish',ja:'It just flows',zh:'The China expert'};
const LVAT=[0,1.5,5,10,17,26,37,50,64,79,94];
const LMN={fr:'the Eiffel Tower',ja:'the pagoda',zh:'the Temple of Heaven',sv:'Stockholm City Hall',es:'the Sagrada Família',de:'the castle',it:'the Leaning Tower'};
const LMW={fr:['tower',200,26],ja:['pagoda',230,24],zh:['temple',290,10],sv:['city hall',290,10],es:['basilica',240,20],de:['castle',310,0],it:['tower',230,30]}; // what people call it, and for the full background: how wide to frame it, and how far right it sits, clear of the text
const BUILD=(()=>{const R=(x,y,w,h)=>`M${x},${y}h${w}v${h}h${-w}Z`,P=a=>'M'+a.map(p=>p.join()).join('L')+'Z',M=a=>P(a)+P(a.map(([x,y])=>[390-x,y])),A=(x,y,w,h)=>`M${x},${y+h}v${-(h-w/2)}a${w/2},${w/2} 0 0 1 ${w},0v${h-w/2}Z`,O=(x,y,r)=>`M${x-r},${y}a${r},${r} 0 1 0 ${2*r},0a${r},${r} 0 1 0 ${-2*r},0Z`,N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
 rf=(c,b,a,t,h)=>`M${c-a},${b}Q${c-a+(a-t)*.55},${b-h*.25} ${c-t},${b-h}H${c+t}Q${c+a-(a-t)*.55},${b-h*.25} ${c+a},${b}Z`,cone=(c,b,w,h)=>P([[c-w/2,b],[c,b-h],[c+w/2,b]]);
 const ty=(c,b,top,w)=>`M${c-w/2},${b}C${c-w/2},${top+50} ${c-w*.22},${top+16} ${c},${top}C${c+w*.22},${top+16} ${c+w/2},${top+50} ${c+w/2},${b}Z`,sl=(c,b,top,w)=>N(5,i=>{const y=top+34+i*(b-top-46)/5,k=Math.min(1,.42+i*.16);return[-.5,0,.5].map(z=>R(c+z*w*.55*k-1,y,2,8)).join('')});
 const fir=(x,h)=>`${cone(x,236,h*.5,h)}`,cyp=(x,h)=>`M${x},236Q${x-h*.17},${236-h*.45} ${x},${236-h}Q${x+h*.17},${236-h*.45} ${x},236Z`;
 return{
 fr:[{n:'the footings',y:[226,236],d:[[0,R(127,228,34,8)+R(229,228,34,8)],[2,R(127,226,34,2.5)+R(229,226,34,2.5)]]},
  {n:'the legs',y:[182,228],d:[[0,M([[131,228],[156,228],[172,182],[158,182]])],[1,M([[145,228],[156,228],[172,182],[166,182]])],['l','M133,222L162,210M137,212L164,198M144,204L167,188M154,222L142,210M160,208L148,196M166,196L154,185'+'M257,222L228,210M253,212L226,198M246,204L223,188M236,222L248,210M230,208L242,196M224,196L236,185']]},
  {n:'the great arch',y:[180,226],d:[[2,'M154,226Q195,138 236,226H231Q195,150 159,226Z'],['l','M168,200L172,190M180,186L182,178M195,182V175M210,186L208,178M222,200L218,190']]},
  {n:'the first floor',y:[170,182],d:[[0,R(149,175,92,8)],[2,R(149,173,92,2.5)],[3,N(12,i=>R(153+i*7.3,177,3.4,4))]]},
  {n:'the second climb',y:[136,173],d:[[0,M([[160,173],[176,173],[186,136],[176,136]])],[1,M([[170,173],[176,173],[186,136],[182,136]])],['l','M162,168L180,156M168,157L183,145M176,168L167,156M181,154L172,144M228,168L210,156M222,157L207,145M214,168L223,156M209,154L218,144']]},
  {n:'the second floor',y:[126,138],d:[[0,R(170,130,50,7)],[2,R(170,128,50,2.5)],[3,N(6,i=>R(174+i*7.6,132,3.2,3.5))]]},
  {n:'the needle',y:[88,128],d:[[0,P([[177,128],[213,128],[204,88],[186,88]])],[1,P([[198,128],[213,128],[204,88],[198,88]])],['l','M179,124L207,110M211,124L183,110M182,108L205,96M208,108L186,96M195,128V88']]},
  {n:'the upper needle',y:[48,88],d:[[0,P([[186,88],[204,88],[198.5,48],[191.5,48]])],[1,P([[197,88],[204,88],[198.5,48],[196,48]])],['l','M187,84L202,72M203,84L189,72M189,70L200,60M201,70L190,60']]},
  {n:'the top deck',y:[36,49],d:[[0,R(187,43,16,6)],[2,R(186,41,18,2.5)],[3,R(189,44.5,3,3)+R(193.5,44.5,3,3)+R(198,44.5,3,3)],[0,'M190,41Q190,35 195,35Q200,35 200,41Z']]},
  {n:'the lights',y:[14,36],d:[[2,R(194.2,14,1.6,22)],[3,O(195,14,2.6)+N(9,i=>O(136+i*4.6,222-i*9.2,1.3)+O(254-i*4.6,222-i*9.2,1.3))+N(8,i=>O(188-i*0+i*.8,120-i*9,1.2)+O(202-i*.8,120-i*9,1.2))]]}],
 ja:[{n:'the stone base',y:[218,236],d:[[0,R(112,228,166,8)+R(124,220,142,8)],[1,R(195,228,83,8)+R(195,220,71,8)],[2,R(180,220,30,16)],['l','M180,225H210M180,230H210']]},
  ...[0,1,2,3,4].map(i=>{const b=220-i*31,w=88-i*11,a=w/2+27-i*2;return{n:'the '+['first','second','third','fourth','fifth'][i]+' roof',y:[b-32,b],d:[[0,R(195-w/2,b-18,w,18)],[1,R(195+w*.18,b-18,w*.32,18)],[3,N(3,k=>R(195-w*.36+k*w*.27,b-14,w*.17,10))],['l',N(4,k=>`M${195-w/2+2+k*(w-4)/3},${b-18}v18`)],[4,rf(195,b-16,a,w/2-9,15)],[2,`M${195-a},${b-16}Q${195},${b-20} ${195+a},${b-16}L${195+a-2},${b-14}Q195,${b-17} ${195-a+2},${b-14}Z`]]}}),
  {n:'the spire',y:[26,66],d:[[0,R(187,59,16,6)],[2,R(193.8,26,2.4,34)]]},{n:'the nine rings',y:[18,58],d:[[5,N(7,i=>R(189.5+i*.4,53-i*4,11-i*.8,2))+O(195,22,3.4)]]},
  {n:'the lanterns',y:[196,236],d:[[0,[88,302].map(x=>R(x-9,230,18,6)+R(x-3,214,6,16)+R(x-8,211,16,3)).join('')],[3,[88,302].map(x=>R(x-5,202,10,9)).join('')],[4,[88,302].map(x=>rf(x,202,12,3,8)).join('')]]},
  {n:'the blossom',y:[150,236],z:-1,d:[[1,'M52,236Q56,206 48,184L52,183Q58,196 59,204Q64,194 72,186L74,189Q62,204 60,236ZM338,236Q334,206 342,184L338,183Q332,196 331,204Q326,194 318,186L316,189Q328,204 330,236Z'],[5,[[40,182,15],[58,172,17],[76,184,14],[50,194,11],[70,196,10]].map(([x,y,r])=>O(x,y,r)+O(390-x,y,r)).join('')]]}],
 zh:[{n:'the first terrace',y:[220,236],d:[[0,R(62,223,266,13)],[1,R(195,223,133,13)],[2,R(58,220,274,3.5)],['l',N(17,i=>`M${70+i*15.6},${224}v11`)]]},
  {n:'the second terrace',y:[205,221],d:[[0,R(88,208,214,12)],[1,R(195,208,107,12)],[2,R(84,205,222,3.5)],['l',N(14,i=>`M${95+i*15.4},209v10`)]]},
  {n:'the third terrace',y:[190,206],d:[[0,R(112,193,166,12)],[1,R(195,193,83,12)],[2,R(108,190,174,3.5)+R(181,193,28,43)],['l','M181,199H209M181,205H209M181,211H209M181,217H209M181,223H209M181,229H209'+N(5,i=>`M${118+i*14},194v10M${272-i*14},194v10`)]]},
  {n:'the red hall',y:[152,191],d:[[5,R(143,152,104,38)],[1,R(143,152,104,5)],[3,N(5,i=>R(150+i*19.4,161,12.5,25))],['l',N(6,i=>`M${146.500+i*19.4},156v34`)+N(5,i=>`M${150+i*19.4},173h12.5`)]]},
  {n:'the first roof',y:[126,154],d:[[4,rf(195,154,80,48,26)],[2,R(115,152.500,160,2.5)],['l',N(9,i=>`M${151+i*11},129L${127+i*17},152`)]]},
  {n:'the second roof',y:[92,128],d:[[5,R(153,116,84,12)],[3,N(8,i=>R(157+i*10,119,6,6))],[4,rf(195,117,60,34,24)],[2,R(135,115.500,120,2.5)],['l',N(7,i=>`M${165+i*10},95L${147+i*16},115`)]]},
  {n:'the upper hall',y:[80,94],d:[[5,R(166,82,58,12)],[3,N(6,i=>R(169.500+i*9.2,85,5.5,6))],[2,R(164,80,62,2.5)]]},
  {n:'the great roof',y:[40,82],d:[[4,'M147,82Q176,72 189,42H201Q214,72 243,82Z'],[2,R(147,80.500,96,2.5)],['l','M191,44Q184,68 163,79M193,44Q190,68 180,80M197,44Q200,68 210,80M199,44Q206,68 227,79M195,44V80']]},
  {n:'the golden top',y:[20,44],d:[[2,R(189,39,12,4)+O(195,32,7)+'M191,27Q195,24 194,18H196Q195,24 199,27Z']]},
  {n:'the lanterns',y:[150,236],d:[[1,[40,350].map(x=>R(x-1.500,156,3,80)+R(x-16,156,32,3)).join('')],[5,[26,54,336,364].map(x=>`M${x-8},172a8,9 0 1 0 16,0a8,9 0 1 0 -16,0Z`).join('')],[3,[26,54,336,364].map(x=>O(x,172,3.6)).join('')],['l',[26,54,336,364].map(x=>`M${x},159v5M${x},181v8`).join('')]]}],
 sv:[{n:'the quay',y:[224,236],d:[[0,R(48,227,294,9)],[2,R(44,224,302,3.5)],['l',N(14,i=>`M${62+i*20},228v8`)]]},
  {n:'the arcade',y:[192,225],d:[[5,R(70,192,160,33)],[1,R(200,192,30,33)],[3,N(8,i=>A(76+i*19,200,12,25))]]},
  {n:'the great hall',y:[158,193],d:[[5,R(70,158,160,35)],[1,R(200,158,30,35)],[3,N(10,i=>A(77+i*15.2,165,6,18))],[2,R(68,190.500,164,2.5)]]},
  {n:'the copper roof',y:[140,160],d:[[4,P([[64,159],[84,141],[222,141],[236,159]])],[2,R(64,157.500,172,2.5)],[5,R(110,134,7,10)+R(170,134,7,10)]]},
  {n:'the tower base',y:[156,226],d:[[5,R(238,156,56,70)],[1,R(272,156,22,70)],[3,A(259,200,14,25)+R(248,172,5,11)+R(263.500,172,5,11)+R(279,172,5,11)]]},
  {n:'the tower',y:[104,157],d:[[5,P([[239,157],[293,157],[290,104],[242,104]])],[1,P([[272,157],[293,157],[290,104],[270,104]])],[3,R(263.500,114,5,10)+R(263.500,134,5,10)]]},
  {n:'the tower top',y:[84,105],d:[[5,R(243,88,46,17)],[1,R(270,88,19,17)],[2,R(240,84,52,4.5)],[3,N(4,i=>R(248+i*10,92,4.5,8))]]},
  {n:'the lantern',y:[56,86],d:[[2,R(251,60,30,24)],[3,A(254.500,64,6,20)+A(263,64,6,20)+A(271.500,64,6,20)],[4,rf(266,61,19,11,8)]]},
  {n:'the cupola',y:[34,55],d:[[2,R(258,45,16,9)],[3,A(260.500,47,4,7)+A(267.500,47,4,7)],[4,'M255,46Q257,36 266,34Q275,36 277,46Z']]},
  {n:'the three crowns',y:[12,36],d:[[2,R(265.200,14,1.6,22)+[[266,14],[260,22],[272,22]].map(([x,y])=>`M${x-4},${y+3}L${x-5},${y-3}L${x-2},${y}L${x},${y-4}L${x+2},${y}L${x+5},${y-3}L${x+4},${y+3}Z`).join('')]]}],
 es:[{n:'the steps',y:[224,236],d:[[0,R(84,230,222,6)+R(96,224,198,6)],[1,R(195,230,111,6)+R(195,224,99,6)]]},
  {n:'the doors',y:[176,225],z:2,d:[[0,R(108,178,174,46)],[1,R(238,178,44,46)],[3,A(118,192,28,32)+A(178,184,34,40)+A(244,192,28,32)],['l','M132,224V194M195,224V186M258,224V194']]},
  {n:'the gables',y:[140,180],z:2,d:[[0,cone(132,180,50,28)+cone(195,180,58,42)+cone(258,180,50,28)],[2,O(132,170,4)+O(195,162,6)+O(258,170,4)],[3,O(132,170,2.4)+O(195,162,3.8)+O(258,170,2.4)]]},
  {n:'the first tower',y:[84,180],z:1,d:[[0,ty(126,180,84,32)],[3,sl(126,180,84,32)]]},{n:'the second tower',y:[84,180],z:1,d:[[0,ty(264,180,84,32)],[1,`M264,84C271,100 280,134 280,180H268Z`],[3,sl(264,180,84,32)]]},
  {n:'the third tower',y:[60,180],z:1,d:[[0,ty(160,180,60,34)],[3,sl(160,180,60,34)]]},{n:'the fourth tower',y:[60,180],z:1,d:[[0,ty(230,180,60,34)],[1,`M230,60C238,76 247,110 247,180H234Z`],[3,sl(230,180,60,34)]]},
  {n:'the great tower',y:[34,180],z:0,d:[[1,ty(195,180,34,50)],[3,sl(195,160,40,46)]]},
  {n:'the mosaic tips',y:[46,96],z:3,d:[[5,[[126,84],[264,84],[160,60],[230,60]].map(([x,y])=>P([[x-4,y+12],[x,y-8],[x+4,y+12]])+O(x,y-9,4)).join('')],[2,[[126,84],[264,84],[160,60],[230,60]].map(([x,y])=>O(x,y-9,1.8)).join('')]]},
  {n:'the star',y:[10,40],z:3,d:[[2,R(194,24,2,14)+'M195,10L197.500,17.500L205,20L197.500,22.500L195,30L192.500,22.500L185,20L192.500,17.500Z'],[3,O(195,20,2.2)]]}],
 de:[{n:'the rock',y:[196,236],d:[[1,'M52,236L78,216L104,206L140,204L172,198H282L306,210L330,236Z'],['l','M96,236L112,216M150,236L160,212M212,236L206,210M262,236L272,208M302,236L292,216']]},
  {n:'the gatehouse',y:[160,208],d:[[5,R(94,168,46,38)],[1,R(126,168,14,38)],[3,A(110,186,14,20)+R(99,174,5,7)+R(130,174,5,7)],[2,N(6,i=>R(94+i*8.2,163,5,5))]]},
  {n:'the long wall',y:[176,204],d:[[0,R(139,180,50,23)],[3,N(4,i=>A(144+i*11.5,188,6,10))],[2,N(6,i=>R(140+i*8.3,176,5,4))]]},
  {n:'the great house',y:[128,200],d:[[0,R(186,128,84,71)],[1,R(246,128,24,71)],[3,N(3,r=>N(5,i=>A(192+i*15.500,136+r*21,8,13)))],[2,R(184,127,88,2.5)]]},
  {n:'the slate roof',y:[98,129],d:[[4,P([[182,128],[198,100],[258,100],[274,128]])],[2,R(198,98,60,2.5)],[0,R(208,112,9,16)+R(238,112,9,16)],[4,cone(212.500,112,13,11)+cone(242.500,112,13,11)]]},
  {n:'the round tower',y:[104,200],d:[[0,R(166,112,23,88)],[1,R(180,112,9,88)],[2,R(163,108,29,5)],[3,A(174,122,6,11)+A(174,146,6,11)+A(174,170,6,11)]]},
  {n:'the high tower',y:[70,200],z:-1,d:[[0,R(264,78,25,122)],[1,R(279,78,10,122)],[2,R(261,73,31,6)],[3,A(273,88,6,11)+A(273,112,6,11)+A(273,136,6,11)]]},
  {n:'the blue spires',y:[28,109],d:[[4,cone(177.500,109,33,36)+cone(276.500,74,35,46)]]},
  {n:'the turrets',y:[92,166],d:[[0,R(196,86,9,16)+R(251,86,9,16)+R(94,148,12,16)+R(128,148,12,16)],[4,cone(200.500,87,13,16)+cone(255.500,87,13,16)+cone(100,149,17,18)+cone(134,149,17,18)]]},
  {n:'the flags',y:[14,236],d:[[2,R(276,16,1.2,14)+R(177,61,1.2,14)],[5,'M277,16l14,4l-14,4ZM178,61l12,3.500l-12,3.500Z'],['#4d6b4c',[36,54,340,358].map((x,i)=>fir(x,44+(i%2)*14)).join('')]]}],
 it:[{n:'the foundations',y:[226,236],d:[[0,R(136,230,118,6)],[2,R(142,226,106,4.5)]]},
  {n:'the ground floor',y:[196,227],t:1,d:[[0,R(157,198,76,29)],[1,R(212,198,21,29)],[2,R(154,195,82,3.5)],[3,A(188,206,14,21)],['l',N(4,i=>i===2?'':A(162+i*17.5+(i>2?0:0),206,11,21))]]},
  ...[1,2,3,4,5,6].map(i=>{const b=195-(i-1)*21;return{n:'the '+['','second','third','fourth','fifth','sixth','seventh'][i]+' floor',y:[b-21,b],t:1,d:[[0,R(161,b-18,68,18)],[1,R(211,b-18,18,18)],[3,N(6,k=>A(164.500+k*10.700,b-14,6.500,14))],[2,R(156,b-21,78,3.5)]]}}),
  {n:'the bell tower',y:[34,70],t:1,d:[[0,R(170,46,50,23)],[1,R(206,46,14,23)],[3,N(4,k=>A(174+k*11.500,51,7.5,18))],[2,R(166,43,58,3.5)+R(194,26,1.4,17)],[5,'M195.400,26l14,4l-14,4Z']]},
  {n:'the cypresses',y:[150,236],d:[[4,cyp(70,84)+cyp(94,64)+cyp(312,72)+cyp(336,88)]]}]}})();
const LMC={ // stone, shade, trim, windows, roof, accent: night then day
 fr:[['#8d7358','#5f4d3d','#c6a57c','#ffd58a','#4b5b69','#c96a4e'],['#8a6c4e','#6a5340','#b89467','#ffe3a4','#64747f','#b4523a']],
 ja:[['#a5523f','#6f3429','#e8d2ae','#ffcf82','#4d6274','#eba0ad'],['#b9543e','#8c3f30','#f2e2c4','#ffe7b4','#4a5a63','#e58c9c']],
 zh:[['#c9c1b0','#8f897c','#e8c069','#ffd27c','#2b5f86','#a8392b'],['#efe7d6','#cfc5b0','#cf9f3a','#ffe6a8','#2f6f9f','#b83c2b']],
 sv:[['#9a8f80','#6a3b2d','#e6c272','#ffd88f','#4f8f7e','#96513c'],['#bdb09d','#8a4c38','#d0a243','#ffe8b4','#5fa290','#ad5f45']],
 es:[['#c49a68','#8b6844','#f0cd7c','#ffd07a','#7a5a3e','#d8603a'],['#d9b17d','#b28a5a','#d29f36','#ffe6ae','#8f6b49','#cf5630']],
 de:[['#c9c4b6','#8b897f','#e6cf98','#ffd384','#3f5a73','#a4503c'],['#efeadd','#c9c3b2','#c7a55b','#ffe7ac','#4a6b88','#b0533d']],
 it:[['#cdbfa6','#968a76','#ece0c4','#ffcf86','#4c6040','#c4553a'],['#f1e7d2','#d0c3a8','#ddceab','#e9b765','#5f7a4a','#c04f34']]};
// the landmark: pieces built so far, the next one part way up, the rest as a faint plan
function landmark(l,built,part,light,o={}){const p=new Pen(),B=BUILD[l],c=LMC[l][light?1:0],Q=pal(l,light?'day':'dusk',light),full=built>=10,gh=light?'#2b2a26':'#ffffff';
 if(o.tall)p.r(-900,-1500,2190,1900,Q.a);if(!o.bare){p.r(o.tall?-900:0,-60,o.tall?2190:390,330,p.lin(0,0,0,240,[0,Q.a],[.62,Q.b],[1,Q.c]));p.glow(195,226,full?250:190,Q.key,full?.85:.42);p.p(HILL[l].replace(/^/,''),mix(Q.h,Q.b,.45),'transform="translate(0 238)"')}
 if(o.tall)p.r(-900,238,2190,600,light?mix(Q.h,'#8d7a5c',.3):mix(Q.k,Q.h,.24));p.r(0,236,390,60,light?mix(Q.h,'#8d7a5c',.3):mix(Q.k,Q.h,.24));p.r(0,236,390,2,light?mix(Q.h,'#8d7a5c',.45):mix(Q.key,Q.k,.62));
 const one=(b,i,mode)=>{const t=b.t?'transform="rotate(4.2 195 228)"':'';let s=`<g ${t}>`;for(const[k,d]of b.d){if(mode==='gh'){if(k!=='l'&&k!==3)s+=`<path d="${d}" fill="${gh}" fill-opacity=".035" stroke="${gh}" stroke-opacity="${light?.3:.26}" stroke-width=".8" stroke-dasharray="3 3"/>`}else if(k==='l')s+=`<path d="${d}" fill="none" stroke="${mix(c[1],'#000000',.3)}" stroke-opacity=".55" stroke-width="1"/>`;else s+=`<path d="${d}" fill="${k===3&&!light&&!full?mix(c[3],c[1],.3):c[k]||k}"/>`}return s+'</g>'};
 const L=B.map((b,i)=>({b,i,z:b.z||0})).sort((a,b)=>a.z-b.z||a.i-b.i);L.forEach(({b,i})=>{if(i>built||i===built&&!(part>0))p.add(one(b,i,'gh'))});
 L.forEach(({b,i})=>{if(i<built)return p.add(o.pop===i?`<g class="lmp">${one(b,i)}</g>`:one(b,i));if(i===built&&part>0){const h=b.y[1]-b.y[0]+4,y=b.y[1]+2-h*Math.max(.06,part),id=p.id+'c';p.add(one(b,i,'gh')+`<clipPath id="${id}"><rect x="-20" y="${y.toFixed(1)}" width="430" height="${(h+6).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${one(b,i)}</g>`)}});
 if(full&&!light)[[46,58],[92,28],[128,64],[306,40],[338,84],[356,30],[66,104],[320,118]].forEach(([x,y],i)=>{p.glow(x,y,9,Q.key,.8);p.c(x,y,i%3?1.1:1.7,'#fff3d8')});
 if(o.tall){const w=LMW[l][1],b=236+w*.2;return`<svg viewBox="${195-w*.5-LMW[l][2]} 8 ${w} ${b-8}" preserveAspectRatio="xMidYMax meet">${p.o}</svg>`}
 return`<svg viewBox="0 ${o.top==null?0:o.top} 390 ${o.top==null?252:252-o.top}" role="img" aria-label="${LMN[l][0].toUpperCase()+LMN[l].slice(1)}, ${built} of 10 pieces built" preserveAspectRatio="xMidYMax slice">${p.o}</svg>`}
// ---------- how far along: places walked plus words that stick. It only ever goes up ----------
const SKN=[['s','Speaking'],['l','Listening'],['r','Reading'],['w','Writing']],SKAT=n=>8*Math.pow(n,1.6),skLv=n=>{let k=0;while(k<10&&n>=SKAT(k+1))k++;return[k,k>9?1:(n-SKAT(k))/(SKAT(k+1)-SKAT(k))]};
function points(){let st=0,held=0,all=0;P.units.forEach((_,j)=>{const b=bits(j+1);st+=((b&1)+(b>>1&1)+(b>>2&1)+(b>>3&1))/4;const z=C.ids(j+1);all+=z.p.length+z.w.length;[...z.p,...z.w].forEach(id=>{const c=ST.c[id];if(c)held+=Math.min(1,c[0]/14)})});return Math.min(100,65*st/P.units.length+35*held/Math.max(1,all))}
function level(){const pt=Math.max(+ST.pt||0,points());let n=0;while(n<10&&pt>=LVAT[n+1])n++;return{n,pt,part:n>9?1:(pt-LVAT[n])/(LVAT[n+1]-LVAT[n])}}
const lvName=n=>LV[P.code][n][0],lvE=n=>n===9?LV10[P.code]:LVE[n],lvR=n=>LV[P.code][n][1]||'';
const skill=(k,n)=>{ST.k[k]=Math.round(((+ST.k[k]||0)+n)*10)/10};
const lvBar=L=>`<div class="lvb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(L.part*100)}"><i style="width:${Math.max(3,Math.round(L.part*100))}%"></i></div>`;
const lvNext=L=>L.n>9?`You built ${LMN[P.code]}.`:`${Math.max(1,Math.round((1-L.part)*100))}% to go to level ${L.n+2}. Building ${BUILD[P.code][L.n].n}.`;
const skills=()=>`<div class="sks">${SKN.map(([k,n])=>{const[v,f]=skLv(+ST.k[k]||0);return`<div class="sk"><b>${n}</b><div aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--v:${i<v?1:i===v?f.toFixed(2):0}"></i>`).join('')}</div><span aria-label="level ${v} of 10">${v}</span></div>`}).join('')}</div>`;
const lvHero=(L,o)=>`<div class="lmk">${landmark(P.code,L.n,L.n>9?0:L.part,LIGHT(),o)}</div>`;
const lvHead=L=>`<p class="soft sm">Level ${L.n+1} of 11</p><h1 class="lvn" lang="${P.locale}">${esc(lvName(L.n))}</h1><p class="soft">${lvR(L.n)?esc(lvR(L.n))+'. ':''}${esc(lvE(L.n))}</p>`;
// every level, top to bottom
function levels(){const L=level();page(`${lvHero(L)}${lvHead(L)}${lvBar(L)}<p class="soft sm">${esc(lvNext(L))}</p><h2>Your skills</h2>${skills()}<p class="soft sm">Out of 10. Each one grows when you get things right that way.</p><h2>Every level</h2><ol class="lvl">${LV[P.code].map(([n,r],i)=>`<li class="${i<L.n?'dn':i===L.n?'on':''}"><em>${i<L.n?ic('ok'):i+1}</em><span><b lang="${P.locale}">${esc(n)}</b><small>${r?esc(r)+'. ':''}${esc(lvE(i))}</small></span><small>${i?esc(BUILD[P.code][i-1].n.replace(/^the /,'').replace(/^./,x=>x.toUpperCase())):'The plan'}</small></li>`).join('')}</ol><p class="soft sm">You go up by finishing places and by remembering what you learnt there. You never go down. These are this app's own levels, not an official exam grade.</p>`,null,{t:'Your level'})}
// the moment you go up. go() carries on to wherever you were headed
function lvCheck(go){const L=level(),was=ST.lv;if(L.pt>(+ST.pt||0))ST.pt=Math.round(L.pt*100)/100;if(was==null||L.n<=was){if(was==null){ST.lv=L.n;save()}return go()}ST.lv=L.n;save();if(TEST&&!window.__lv)return go();
 page(`${lvHero({...L,part:0},{pop:L.n-1})}<div class="in lvu"><p class="soft sm">Level ${L.n+1}. You built ${esc(BUILD[P.code][L.n-1].n)}</p><h1 class="lvn" lang="${P.locale}">${esc(lvName(L.n))}</h1><p class="soft">${lvR(L.n)?esc(lvR(L.n))+'. ':''}${esc(lvE(L.n))}</p>${btn('lvok','Keep going '+ic('go'))}</div>`,k=>k==='lvok'&&go());snd('light');vib([20,60,20,60,30]);speak(lvName(L.n))}
