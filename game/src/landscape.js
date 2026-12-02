// SPDX-License-Identifier: MIT
// Original cliffside landscape: layered paper-like hills, stonework, a pond and a seed house.
import {ellipse,path,line,text,roundRect,leaf} from './botanical-art.js';
export function paintLandscape(g,time,day,lights=0){
  const evening=day>=12;
  const sky=g.createLinearGradient(0,0,0,190);sky.addColorStop(0,evening?'#c0b8b3':'#d6dec6');sky.addColorStop(1,evening?'#f0dab6':'#edf0d9');g.fillStyle=sky;g.fillRect(0,0,960,660);
  ellipse(g,735,76,29,29,'#f0df9d');ellipse(g,735,76,36,36,'#f3e8b42a');
  path(g,[[0,110],[80,80],[145,91],[222,62],[290,87],[380,38],[470,78],[560,47],[640,91],[740,53],[860,85],[960,58],[960,200],[0,200]],'#aebda7');
  path(g,[[0,128],[76,114],[140,130],[222,91],[314,121],[400,91],[520,117],[625,98],[704,125],[808,96],[960,118],[960,200],[0,200]],'#8aa58e');
  path(g,[[0,170],[110,132],[250,154],[358,139],[500,163],[625,126],[745,150],[830,125],[960,148],[960,232],[0,232]],'#6e927e');
  // Tiny harbour and winding estuary beyond the cliff.
  path(g,[[100,141],[213,153],[255,170],[420,179],[480,202],[286,209],[312,185],[190,177]],'#b7ccbf');
  for(let j=0;j<9;j++){const x=20+j*113,y=131+Math.sin(j*3)*9;path(g,[[x,y],[x+9,y-25],[x+18,y]],'#5e826c');line(g,[[x+9,y-11],[x+9,y+6]],'#68816a',2);}
  for(let j=0;j<6;j++){const x=610+j*21,y=144-j%3*5;roundRect(g,x,y,13,14,1,'#d3c7a2');path(g,[[x-2,y],[x+6,y-7],[x+15,y]],'#897d65');}
  // The garden is cut into a shelf of old stone, with a grassy lip.
  path(g,[[0,207],[176,182],[376,199],[590,185],[791,194],[960,178],[960,660],[0,660]],'#a8b98d');
  path(g,[[0,573],[168,592],[405,587],[640,594],[811,572],[960,579],[960,660],[0,660]],'#7d8d6b');
  path(g,[[0,589],[170,606],[408,601],[650,611],[820,588],[960,596],[960,660],[0,660]],'#9c9d7e');
  for(let r=0;r<3;r++)for(let c=0;c<20;c++){const x=c*54+(r%2)*22,y=608+r*21;line(g,[[x,y],[x+47,y+3]],'#7c826b',1);line(g,[[x+47,y+3],[x+44,y+19]],'#7c826b',1);}
  line(g,[[10,579],[170,599],[405,594],[645,602],[820,581],[950,587]],'#d0cea5',5);
  // Gravel paths between the raised beds.
  roundRect(g,190,239,600,324,30,'#c9c6a0');
  roundRect(g,146,550,690,26,12,'#c9c6a0');roundRect(g,164,225,31,352,12,'#c9c6a0');
  for(let i=0;i<160;i++){const x=194+(i*83.13)%586,y=244+(i*49.37)%310;ellipse(g,x,y,1.2,.65,i%2?'#ded8b6':'#acac88');}
  // Fence and a strand of lanterns: their warm glow builds as commissions are filled.
  for(let x=167;x<821;x+=54){roundRect(g,x,202,6,33,2,'#9d9065');ellipse(g,x+3,202,3,2,'#c7b58b');}
  line(g,[[170,212],[817,212]],'#b3a276',4);line(g,[[170,225],[817,225]],'#b3a276',3);
  line(g,[[176,178],[291,198],[406,204],[521,208],[636,202],[751,186],[817,176]],'#566f53',1);
  for(let j=0;j<9;j++){const x=184+j*76,y=183+Math.sin(j/8*Math.PI)*23;line(g,[[x,y],[x,y+8]],'#6d7752',1);
    if(j<lights*3){const halo=g.createRadialGradient(x,y+14,1,x,y+14,24);halo.addColorStop(0,'#ffe6a585');halo.addColorStop(1,'#ffe6a500');ellipse(g,x,y+14,24,24,halo);}
    roundRect(g,x-5,y+7,10,14,3,j<lights*3?'#f4d283':j%2?'#d8ad63':'#c78052','#977848');line(g,[[x-5,y+10],[x+5,y+10]],'#e8d398',1);
    if(j<lights*3)line(g,[[x,y+13],[x,y+17]],'#fff2ba',2);
  }
  paintPond(g,time);paintSeedHouse(g);
  // Small irregular grass and flowers, deterministic positions (no random render noise).
  for(let j=0;j<95;j++){const x=(j*131.43)%960,y=222+(j*61.27)%358;if(x>155&&x<800)continue;if(x<150&&y>300&&y<452)continue;
    leaf(g,x,y,5+j%5,-.35,'#809a62');leaf(g,x+2,y,5,.5,'#8ca36a');if(j%4===0)ellipse(g,x,y-7,2,2,j%3?'#e1d39a':'#d5ad92');}
  // Warm stepping stones and a quiet place to sit.
  for(let j=0;j<6;j++)ellipse(g,115+j*14,477+j*12,10,4,'#c0bd99','#a9ad87');
  roundRect(g,816,480,81,15,3,'#a38c61','#857752');line(g,[[826,495],[824,513]],'#777653',4);line(g,[[888,495],[890,513]],'#777653',4);line(g,[[822,470],[892,470]],'#a38c61',7);
  roundRect(g,64,235,62,23,3,'#687c55');text(g,'THE PATCH',95,250,10,'#f0ebc8');line(g,[[95,258],[95,286]],'#827c52',4);
  for(let j=0;j<3;j++){const x=74+j*22;ellipse(g,x,531,11,5,'#8a7755');path(g,[[x-10,525],[x-7,542],[x+7,542],[x+10,525]],'#bb8a62','#907450');leaf(g,x,526,23,(j-1)*.3,'#5f865f');leaf(g,x,526,18,1,'#8aa46b');}
  // Distant birds, their slow drift stays decorative and never changes game state.
  for(let j=0;j<3;j++){const x=210+j*30+Math.sin(time*.1)*15,y=60+j%2*13;line(g,[[x-5,y],[x,y+2],[x+5,y]],'#7d9681',1);}
}
function paintPond(g,time){
  ellipse(g,92,390,63,49,'#859b78');ellipse(g,92,384,57,42,'#d0c6a0','#879c7b');ellipse(g,92,381,49,34,'#6e9e99');ellipse(g,91,379,43,28,'#83b2a9');
  for(let j=0;j<5;j++)line(g,[[59+j%2*12,365+j*8],[103+j%3*7,365+j*8]],'#b6d2bb60',1);
  for(let j=0;j<8;j++){const a=j*6.28/8;ellipse(g,92+Math.cos(a)*53,384+Math.sin(a)*37,8,5,j%2?'#b3b899':'#bfc2a3','#939e7d');}
  ellipse(g,77,382,10,5,'#638f66');path(g,[[76,382],[86,380],[80,386]],'#83b2a9');ellipse(g,80,380,3,3,'#e3d5ad');
  line(g,[[116,371],[116,331],[126,326],[136,331]],'#4f7368',6);line(g,[[123,335],[114,339]],'#314f4a',3);line(g,[[117,326],[105,320]],'#526d56',4);
  if(Math.sin(time*2)>.7)ellipse(g,136,342,1.5,3,'#c0dfd0');
  text(g,'REFILL YOUR CAN',92,449,9,'#526f56');
}
function paintSeedHouse(g){
  ellipse(g,858,301,55,12,'#3c5c4130');path(g,[[813,234],[883,234],[883,299],[813,299]],'#b9b88a','#7c8b68');path(g,[[883,234],[909,217],[909,282],[883,299]],'#929e75','#718267');
  path(g,[[804,234],[841,195],[892,234]],'#658778','#476e5d');path(g,[[841,195],[873,181],[916,215],[892,234]],'#829b83','#476e5d');
  for(let j=0;j<5;j++)line(g,[[819+j*14,236],[819+j*14,295]],'#949f76',1);
  roundRect(g,840,259,21,40,2,'#637d63','#506d57');ellipse(g,856,280,1.5,1.5,'#e9cf8b');
  roundRect(g,819,245,14,17,2,'#bccfba','#7d997e');line(g,[[826,245],[826,262]],'#8c9d7a',1);
  text(g,'SEED HOUSE',854,224,7,'#e8e9cb');
  line(g,[[900,292],[900,338]],'#9b8b61',4);line(g,[[900,310],[916,310]],'#9b8b61',3);text(g,'✧',915,328,20,'#d3ad62');
  roundRect(g,822,318,49,28,3,'#9b8a5e','#7d7954');line(g,[[824,329],[869,329]],'#c0aa77',2);text(g,'COMPOST',846,339,7,'#e7dfbc');
}
