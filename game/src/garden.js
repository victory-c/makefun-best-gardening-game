// SPDX-License-Identifier: MIT
// Garden economy and deterministic day simulation; no rendering or browser dependency.
export const CROPS = [
  {id:'rose',name:'Rosebulb',days:2,price:3,value:7,color:'#d97586',tag:'quick crop',yield:2},
  {id:'pea',name:'Ribbonpea',days:3,price:5,value:10,color:'#9eae58',tag:'regrows · feeds soil',yield:2},
  {id:'squash',name:'Ember squash',days:5,price:8,value:22,color:'#dc8b3e',tag:'slow · generous',yield:1},
  {id:'lace',name:'Sunlace',days:4,price:5,value:12,color:'#e5c665',tag:'flowers · calls bees',yield:2},
  {id:'blue',name:'Duskberry',days:4,price:6,value:15,color:'#8299bd',tag:'regrows · thirsty',yield:2}
];
export const ORDERS = [
  {name:'A supper for Mara',needs:{rose:4,pea:2},reward:35},
  {name:'Lights for the quay',needs:{lace:4,squash:2},reward:65},
  {name:'The midnight preserve',needs:{blue:4,pea:4},reward:55}
];
export const TOOLS=[{id:'water',name:'Water',icon:'♧',hint:'1 · refill at pond'}, {id:'plant',name:'Sow',icon:'♧',hint:'2 · choose a seed'}, {id:'harvest',name:'Gather',icon:'♧',hint:'3 · ripe crops'}, {id:'compost',name:'Compost',icon:'♧',hint:'4 · restore soil'}];
export const cropById = id => CROPS.find(c=>c.id===id);
export const raining = day => [4,8,12].includes(day);
export function createGarden(){
  const beds=Array.from({length:24},(_,i)=>({crop:null,age:0,water:1,soil:2,harvests:0}));
  // The inherited patch: an honest playable start with mixed ages, not a screenshot scene.
  const inherited=[[0,'rose',1],[1,'rose',2],[2,'pea',1],[3,'pea',3],[6,'squash',2],[7,'squash',4],[8,'lace',4],[9,'lace',2],[12,'blue',2],[13,'blue',4],[14,'rose',0],[18,'pea',2]];
  for(const [i,crop,age] of inherited)Object.assign(beds[i],{crop,age,water:i%3===0?1:2});
  return {version:1,day:1,coins:30,water:18,compost:6,seeds:{rose:5,pea:4,squash:3,lace:4,blue:3},basket:{rose:0,pea:0,squash:0,lace:0,blue:0},beds,orders:[false,false,false],totalHarvest:0,totalWater:0,totalPlant:0,finished:false};
}
export function actOnBed(state,index,tool,seed){
  const b=state.beds[index]; if(!b||state.finished)return {ok:false,message:'The season is resting. Start a new season to grow again.'};
  if(tool==='water'){
    if(b.water>=3)return {ok:false,message:'Already watered. Save a little for tomorrow.'};
    if(state.water<=0)return {ok:false,message:'Your can is empty. Click the pond to refill.'};
    state.water--;b.water++;state.totalWater++;return {ok:true,message:'A little water, a little wonder.',effect:'water'};
  }
  if(tool==='plant'){
    if(b.crop)return {ok:false,message:'This bed is already growing. Gather it when ripe.'};
    if(!cropById(seed))return {ok:false,message:'Choose a seed from your satchel.'};
    if(state.seeds[seed]<=0)return {ok:false,message:'No seeds left. Click + on its satchel card to buy one.'};
    if(b.soil===0)return {ok:false,message:'Tired soil. Use compost before planting.'};
    state.seeds[seed]--;Object.assign(b,{crop:seed,age:0,harvests:0});state.totalPlant++;
    return {ok:true,message:`${cropById(seed).name} planted. Keep the soil damp overnight.`,effect:'plant'};
  }
  if(tool==='harvest'){
    if(!b.crop)return {ok:false,message:'An empty bed. Choose seeds to sow something.'};
    const c=cropById(b.crop);if(b.age<c.days)return {ok:false,message:`${c.name} needs ${c.days-b.age} more growing night${c.days-b.age===1?'':'s'}.`};
    const bonus=b.soil===3?1:0;const amount=c.yield+bonus;
    state.basket[c.id]+=amount;state.totalHarvest+=amount;state.compost++;
    if(c.id==='pea')b.soil=Math.min(3,b.soil+1);else b.soil=Math.max(0,b.soil-1);
    if((c.id==='pea'||c.id==='blue')&&b.harvests<1){b.age=1;b.harvests++;}else{b.crop=null;b.age=0;b.harvests=0;}
    return {ok:true,message:`+${amount} ${c.name} · +1 compost${bonus?' · rich soil bonus!':''}`,effect:'harvest'};
  }
  if(tool==='compost'){
    if(b.soil>=3)return {ok:false,message:'Living soil. It cannot get any richer.'};
    if(state.compost<=0)return {ok:false,message:'Gather ripe crops to make more compost.'};
    state.compost--;b.soil=Math.min(3,b.soil+2);return {ok:true,message:'Living soil! Rich beds yield an extra crop.',effect:'compost'};
  }
  return {ok:false,message:'Choose a garden tool.'};
}
export function advanceDay(state){
  if(state.finished)return {grown:0,stalled:0,finished:true};
  if(state.day>=14){state.finished=true;return {grown:0,stalled:0,finished:true};}
  let grown=0,stalled=0;
  const blooms=state.beds.map((b,i)=>b.crop==='lace'&&b.age>=4?i:-1).filter(i=>i>=0);
  for(const [i,b] of state.beds.entries()){
    if(b.crop){const c=cropById(b.crop);if(b.age<c.days){
      const moisture=b.crop==='blue'?2:1;
      if(b.water>=moisture&&b.soil>0){
        const bee= blooms.some(j=>Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))===1);
        b.age=Math.min(c.days,b.age+1+(bee?1:0));grown++;
      }else stalled++;
    }}
    b.water=Math.max(0,b.water-1);
  }
  state.day++;if(raining(state.day))for(const b of state.beds)b.water=3;
  return {grown,stalled,rain:raining(state.day),finished:false};
}
export function buySeed(state,id){
  const c=cropById(id);if(!c||state.finished)return false;
  if(state.coins<c.price)return false;
  state.coins-=c.price;state.seeds[id]++;return true;
}
export function deliverOrder(state,i){
  const o=ORDERS[i];if(!o||state.orders[i]||state.finished)return false;
  if(!Object.entries(o.needs).every(([id,n])=>state.basket[id]>=n))return false;
  for(const [id,n] of Object.entries(o.needs))state.basket[id]-=n;
  state.coins+=o.reward;state.orders[i]=true;return true;
}
export function sellSpare(state){
  if(state.finished)return 0;
  let earned=0;
  for(const c of CROPS){const reserve=Math.max(0,...ORDERS.filter((o,i)=>!state.orders[i]).map(o=>o.needs[c.id]||0));
    const n=Math.max(0,state.basket[c.id]-reserve);earned+=n*c.value;state.basket[c.id]-=n;
  }
  state.coins+=earned;return earned;
}
export function seasonRating(s){const done=s.orders.filter(Boolean).length;return done===3?'Keeper of the long light':done===2?'Friend of the lanterns':done===1?'A light in the village':'A garden worth beginning';}
export function validSave(s){
  return s&&s.version===1&&Number.isInteger(s.day)&&s.day>=1&&s.day<=14&&Number.isFinite(s.coins)&&s.coins>=0&&Number.isInteger(s.water)&&s.water>=0&&s.water<=18&&Number.isInteger(s.compost)&&s.compost>=0&&Array.isArray(s.beds)&&s.beds.length===24&&s.beds.every(b=>b&&(!b.crop||cropById(b.crop))&&Number.isInteger(b.age)&&b.age>=0&&b.age<=5&&Number.isInteger(b.water)&&b.water>=0&&b.water<=3&&Number.isInteger(b.soil)&&b.soil>=0&&b.soil<=3&&Number.isInteger(b.harvests)&&b.harvests>=0&&b.harvests<=1)&&Array.isArray(s.orders)&&s.orders.length===3&&s.orders.every(v=>typeof v==='boolean')&&CROPS.every(c=>Number.isInteger(s.seeds?.[c.id])&&s.seeds[c.id]>=0&&Number.isInteger(s.basket?.[c.id])&&s.basket[c.id]>=0)&&['totalHarvest','totalWater','totalPlant'].every(k=>Number.isInteger(s[k])&&s[k]>=0)&&typeof s.finished==='boolean';
}
