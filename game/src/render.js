// SPDX-License-Identifier: MIT
// Garden rendering and transient feedback; game rules live in garden.js.
import {cropById,raining} from './garden.js';
import {paintLandscape} from './landscape.js';
import {ellipse,path,line,text,roundRect,bedPosition,paintPlant,paintGardener,paintBee} from './botanical-art.js';
export class GardenRenderer{
  constructor(canvas){this.canvas=canvas;this.g=canvas.getContext('2d');this.player={x:463,y:568,tx:463,ty:568};this.hover=-1;this.effects=[];this.watering=0;this.keys=new Set();this.last=0;this.time=0;this.motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;}
  bedAt(x,y){for(let i=23;i>=0;i--){const p=bedPosition(i);if(Math.abs(x-p.x)<43&&Math.abs(y-p.y)<30)return i;}return -1;}
  nearestBed(){let nearest=-1,d=Infinity;for(let i=0;i<24;i++){const p=bedPosition(i),n=Math.hypot(this.player.x-p.x,this.player.y-p.y);if(n<d){d=n;nearest=i;}}return d<105?nearest:-1;}
  effect(index,type){const p=bedPosition(index);this.player.tx=p.x+35;this.player.ty=p.y+33;
    if(type==='water')this.watering=this.time+1;
    for(let j=0;j<16;j++)this.effects.push({x:p.x+(j%4-1.5)*13,y:p.y-20,dx:Math.sin(j*2.3)*26,dy:-20-j%5*8,life:1.2,max:1.2,color:type==='water'?'#a9d8ce':type==='harvest'?'#efce70':type==='plant'?'#bad17e':'#9b7b53',type});
    if(type==='harvest')this.effects.push({x:p.x,y:p.y-45,dx:0,dy:-20,life:1.8,max:1.8,color:'#fff2b5',label:'+ harvest'});
  }
  draw(state,stamp){
    const dt=Math.min(.05,(stamp-(this.last||stamp))/1000);this.last=stamp;this.time=stamp/1000;const g=this.g,t=this.motion?this.time:0;
    let dx=0,dy=0;for(const k of this.keys){if(k==='a'||k==='arrowleft')dx--;if(k==='d'||k==='arrowright')dx++;if(k==='w'||k==='arrowup')dy--;if(k==='s'||k==='arrowdown')dy++;}
    if(dx||dy){const n=Math.hypot(dx,dy);this.player.tx=this.player.x+dx/n*145*dt;this.player.ty=this.player.y+dy/n*145*dt;}
    this.player.tx=Math.max(150,Math.min(810,this.player.tx));this.player.ty=Math.max(230,Math.min(578,this.player.ty));
    const distance=Math.hypot(this.player.tx-this.player.x,this.player.ty-this.player.y),step=Math.min(distance,190*dt);
    if(distance>.1){this.player.x+=(this.player.tx-this.player.x)/distance*step;this.player.y+=(this.player.ty-this.player.y)/distance*step;}
    paintLandscape(g,t,state.day,state.orders.filter(Boolean).length);
    for(let i=0;i<24;i++)this.paintBed(state,i,t);
    // Render a trellis-height gardener in front of beds, never hidden under UI.
    paintGardener(g,this.player.x,this.player.y,t,this.time<this.watering,distance>2);
    for(let i=0;i<24;i++){const b=state.beds[i],p=bedPosition(i);if(b.crop==='lace'&&b.age>=4){const bx=p.x+Math.cos(t*1.1+i)*28,by=p.y-48+Math.sin(t*1.7+i)*9;paintBee(g,bx,by,t);}}
    for(const p of this.effects){p.life-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;g.globalAlpha=Math.min(1,p.life*2);if(p.label)text(g,p.label,p.x,p.y,15,p.color);else{if(p.type==='water')ellipse(g,p.x,p.y,1.7,3,p.color);else ellipse(g,p.x,p.y,2.5,2.5,p.color);}}g.globalAlpha=1;this.effects=this.effects.filter(p=>p.life>0);
    if(raining(state.day)&&this.motion){g.globalAlpha=.35;for(let j=0;j<80;j++){const x=(j*137+t*38)%980,y=(j*79+t*250)%660;line(g,[[x,y],[x-3,y+10]],'#edf6e2',1);}g.globalAlpha=1;}
    // A fine frame gives the landscape the feel of an illustrated field journal.
    g.strokeStyle='#4b6e5230';g.lineWidth=1;g.strokeRect(10,10,940,640);
  }
  paintBed(state,i,t){
    const g=this.g,b=state.beds[i],p=bedPosition(i),selected=i===this.hover;
    ellipse(g,p.x+2,p.y+11,45,25,'#52634122');
    roundRect(g,p.x-43,p.y-26,86,61,8,'#a1875b','#7b7452');
    roundRect(g,p.x-43,p.y-30,86,55,8,'#c4ae7d',selected?'#f8e4a2':'#8d855e');
    roundRect(g,p.x-37,p.y-24,74,43,6,b.water>0?'#796b4b':'#9a845b','#6c6547');
    // Furrows and compost flecks reveal water and soil even beneath seedlings.
    for(let j=0;j<4;j++)line(g,[[p.x-30,p.y-15+j*9],[p.x+30,p.y-15+j*9]],b.water>0?'#635e4270':'#83714d',1);
    for(let j=0;j<9;j++)ellipse(g,p.x-30+(j*17)%59,p.y-18+(j*11)%32,1,.6,b.soil>=2?'#c8b88a':'#ad9667');
    if(b.soil===0){line(g,[[p.x-18,p.y-10],[p.x-7,p.y-5],[p.x-15,p.y+7]],'#6c6547',2);}
    // Four plants in two staggered rows, with distinct growth silhouettes.
    if(b.crop){const c=cropById(b.crop);const spots=b.crop==='squash'?[[-17,3],[17,7]]:[[-18,-7],[14,-7],[-17,13],[18,13]];
      for(const [j,[x,y]] of spots.entries())paintPlant(g,c.id,b.age,c.days,p.x+x,p.y+y,t,i*4+j);
      if(b.age>=c.days){const glow=.6+Math.sin(t*2+i)*.15;text(g,'✦',p.x+31,p.y-34,15,`rgba(250,228,150,${glow})`);}
    }else{text(g,'+',p.x,p.y+2,20,'#cfbf8a66');}
    // Three teal drops are a per-bed moisture meter, not a single global water counter.
    for(let j=0;j<3;j++){ellipse(g,p.x-10+j*10,p.y+30,2.2,2.2,j<b.water?'#a6d1c0':'#827850');}
    if(selected){g.strokeStyle='#f4e9b8';g.lineWidth=2;g.beginPath();g.roundRect(p.x-44,p.y-31,88,58,9);g.stroke();}
  }
}
