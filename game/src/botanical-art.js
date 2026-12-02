// SPDX-License-Identifier: MIT
// Original hand-drawn botanical shapes, composed directly in Canvas 2D.
export function ellipse(g,x,y,rx,ry,fill,stroke=null){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
export function path(g,points,fill,stroke=null,width=1){g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
export function line(g,points,color,width=2){g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();}
export function leaf(g,x,y,size,angle,color){g.save();g.translate(x,y);g.rotate(angle);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-size*.6,-size*.65,-size*.4,-size*1.3,0,-size);g.bezierCurveTo(size*.6,-size*.65,size*.5,-size*.2,0,0);g.fillStyle=color;g.fill();line(g,[[0,0],[0,-size*.85]],'#ffffff25',.7);g.restore();}
export function text(g,value,x,y,size=12,color='#405740',align='center',font='Georgia'){g.font=`${size}px ${font}`;g.fillStyle=color;g.textAlign=align;g.fillText(value,x,y);}
export function roundRect(g,x,y,w,h,r,fill,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
export const bedPosition=i=>({x:246+(i%6)*99,y:287+Math.floor(i/6)*77});
export function paintPlant(g,id,age,days,x,y,time,variant=0){
  g.save();g.translate(x,y);const sway=Math.sin(time*1.3+variant*2+x)*.7;g.rotate(sway*.015);
  const progress=age/days,ripe=progress>=1,scale=.48+progress*.52;g.scale(scale,scale);
  ellipse(g,1,2,14,5,'#263b2825');
  if(age===0){line(g,[[0,1],[0,-9]],'#466c3b',2);leaf(g,0,-5,12,-1.1,'#88a85a');leaf(g,0,-6,10,1,'#afc16d');g.restore();return;}
  if(id==='rose'){
    ellipse(g,0,-2,ripe?11:6,ripe?12:6,ripe?'#d87684':'#bc7f80','#a65364');
    ellipse(g,-3,-4,3,6,'#efa0a1');line(g,[[1,8],[0,14]],'#e6bf9c',1);
    for(let j=0;j<5;j++)leaf(g,0,-9,16+j%2*7,(j-2)*.55,j%2?'#71994b':'#93ad57');
  }else if(id==='pea'){
    line(g,[[-10,3],[-6,-44],[9,-44],[13,3]],'#bb9a68',2);line(g,[[-8,-23],[11,-23]],'#bb9a68',1);
    line(g,[[1,0],[5,-14],[-2,-28],[2,-42]],'#557b40',2);
    for(let j=0;j<5;j++)leaf(g,j%2?3:-1,-8-j*7,12,(j%2?1:-1)*1.0,j%2?'#8aa35a':'#637f43');
    if(ripe)for(let j=0;j<3;j++){g.save();g.translate(-8+j*8,-17-j%2*11);g.rotate(.3);ellipse(g,0,0,4,10,'#bed07a','#7e994a');for(let k=0;k<3;k++)ellipse(g,0,-5+k*5,2,2,'#d0dc94');g.restore();}
    else if(progress>.5)for(let j=0;j<2;j++)ellipse(g,-6+j*14,-32,3,3,'#f1e8c1');
  }else if(id==='squash'){
    for(let j=0;j<5;j++)leaf(g,0,-2,24+(j%2)*6,(j-2)*.75,j%2?'#6c8c51':'#829b58');
    if(progress>.55){const r=ripe?16:9;ellipse(g,0,-1,r,r*.8,'#d18436','#aa6637');for(let j=-1;j<=1;j++)ellipse(g,j*r*.45,-1,r*.27,r*.72,j===0?'#e9a34b':'#dd943f');line(g,[[0,-r*.7],[-2,-r]],'#536c36',3);}
    else if(progress>.3)ellipse(g,9,-12,4,4,'#e8bd58');
  }else if(id==='lace'){
    for(let j=0;j<3;j++){const xx=(j-1)*12,yy=-23-(j%2)*16;line(g,[[0,1],[xx,yy]],'#66864a',2);leaf(g,xx*.5,yy*.5,13,(j-1)*.8,'#8fa659');
      if(progress>.5){const r=ripe?7:3;for(let k=0;k<7;k++)ellipse(g,xx+Math.cos(k*6.28/7)*r,yy+Math.sin(k*6.28/7)*r,r*.65,r*.65,'#f0d478');ellipse(g,xx,yy,r*.6,r*.6,'#af743b');}}
  }else if(id==='blue'){
    for(let j=0;j<5;j++)leaf(g,0,-4,25,(j-2)*.55,j%2?'#729678':'#537b60');
    line(g,[[0,0],[0,-29]],'#577554',2);
    if(progress>.5)for(let j=0;j<6;j++){const xx=Math.sin(j*2.4)*13,yy=-12-Math.floor(j/2)*7;ellipse(g,xx,yy,ripe?5:3,ripe?5:3,ripe?'#7e94ba':'#acc2a0','#5a7897');if(ripe)ellipse(g,xx-1,yy-2,1.4,1,'#c7d7e1');}
  }
  g.restore();
}
export function paintGardener(g,x,y,time,watering=false,walking=false){
  g.save();g.translate(x,y);g.scale(1.2,1.2);ellipse(g,0,6,15,5,'#243e3930');
  const step=walking?Math.sin(time*12)*4:0;
  line(g,[[-5,-4],[-6,5+step]],'#3c544c',5);line(g,[[5,-4],[7,5-step]],'#3c544c',5);
  roundRect(g,-11,-27,22,25,7,'#cf9666');path(g,[[-7,-24],[7,-24],[9,-3],[-9,-3]],'#55797a');
  line(g,[[-10,-23],[-16,-12]],'#d3a17b',5);line(g,[[10,-23],[19,-19]],'#d3a17b',5);
  ellipse(g,0,-31,9,10,'#e4ba91');ellipse(g,0,-40,19,6,'#b79555','#8b743e');ellipse(g,0,-43,11,7,'#c7aa69','#8b743e');line(g,[[-10,-43],[10,-43]],'#8a704c',2);
  // A visible watering can is always carried, with an arched handle and long spout.
  g.save();g.translate(20,-15);if(watering)g.rotate(.4);
  ellipse(g,-1,-6,6,7,'#668b8b','#355f64');roundRect(g,-5,-6,15,13,3,'#77a2a0','#3c6d70');path(g,[[9,-2],[20,-8],[22,-5],[10,5]],'#83aeaa','#3c6d70');ellipse(g,22,-7,4,2,'#adc9bc');line(g,[[-4,-1],[5,-1]],'#b6d1c3',1);g.restore();g.restore();
}
export function paintBee(g,x,y,t){ellipse(g,x-2,y-3,4,3,'#f9f3daaa');ellipse(g,x+3,y-4,4,3,'#f9f3daaa');ellipse(g,x,y,5,3,'#dec66d');line(g,[[x-1,y-2],[x-1,y+2]],'#665d36',2);}
