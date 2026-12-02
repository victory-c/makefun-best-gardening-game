// SPDX-License-Identifier: MIT
// Input, save lifecycle and orchestration. All state changes use the pure garden model.
import {createGarden,validSave,actOnBed,advanceDay,buySeed,deliverOrder,sellSpare} from './garden.js';
import {GardenRenderer} from './render.js';
import {updateJournal,inspectBed,toast,showHelp,showSeason} from './journal.js';
import {GardenAudio} from './audio.js';
const $=id=>document.getElementById(id),canvas=$('garden'),renderer=new GardenRenderer(canvas),audio=new GardenAudio();
const SAVE_KEY='dew-ember-garden-v1';
let state=createGarden(),tool='water',seed='rose',busy=false,saveAvailable=true;
const draggedBeds=new Set();
canvas.addEventListener('pointerdown',()=>draggedBeds.clear());
try{const saved=JSON.parse(localStorage.getItem(SAVE_KEY));if(validSave(saved))state=saved;}catch{}
function refresh(){updateJournal(state,tool,seed);if(renderer.hover>=0)inspectBed(state.beds[renderer.hover]);}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch{if(saveAvailable){toast('Browser storage is unavailable. This garden will last for this visit.');saveAvailable=false;}}}
function changed(){save();refresh();}
function tend(i){if(busy)return;const result=actOnBed(state,i,tool,seed);toast(result.message);if(result.ok){renderer.effect(i,result.effect);audio.play(result.effect);changed();}inspectBed(state.beds[i]);}
function refill(){if(state.finished){toast('The season is resting. Start a new season to grow again.');return;}state.water=18;renderer.player.tx=157;renderer.player.ty=398;audio.play('water');toast('Fresh spring water · can refilled, for free.');changed();}
function endDay(){
  if(busy)return;if(state.finished){showSeason(state);return;}
  busy=true;const recap=advanceDay(state);audio.play('day');changed();
  if(recap.finished){showSeason(state);busy=false;return;}
  canvas.classList.remove('end-dawn');void canvas.offsetWidth;canvas.classList.add('end-dawn');
  toast(`Day ${state.day} · ${recap.grown} beds grew${recap.stalled?' · '+recap.stalled+' need water or compost':''}${recap.rain?' · rain filled every bed':''}`);
  setTimeout(()=>{busy=false;},450);
}
function canvasPoint(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*660/r.height};}
canvas.addEventListener('pointermove',e=>{const p=canvasPoint(e);renderer.hover=renderer.bedAt(p.x,p.y);inspectBed(state.beds[renderer.hover]);if(e.buttons===1&&tool==='water'&&renderer.hover>=0&&!draggedBeds.has(renderer.hover)){draggedBeds.add(renderer.hover);tend(renderer.hover);}canvas.style.cursor=renderer.hover>=0||p.x<155&&p.y>310&&p.y<450?'pointer':'crosshair';});
canvas.addEventListener('pointerleave',()=>{renderer.hover=-1;inspectBed(null);});
canvas.addEventListener('click',e=>{if(tool==='water'&&draggedBeds.size)return;canvas.focus({preventScroll:true});const p=canvasPoint(e),i=renderer.bedAt(p.x,p.y);if(i>=0)tend(i);else if(p.x<155&&p.y>310&&p.y<450)refill();else{renderer.player.tx=p.x;renderer.player.ty=p.y;}});
$('tools').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b){tool=b.dataset.tool;refresh();}});
$('seeds').addEventListener('click',e=>{const buy=e.target.closest('[data-buy]'),select=e.target.closest('[data-seed]');if(buy){if(buySeed(state,buy.dataset.buy)){audio.play('plant');toast('One new seed tucked into your satchel.');changed();}else toast(state.finished?'The season is resting.':'Not enough crowns. Deliver an order or sell spare harvest.');}else if(select){seed=select.dataset.seed;tool='plant';refresh();}});
$('orders').addEventListener('click',e=>{const b=e.target.closest('[data-order]');if(b&&deliverOrder(state,Number(b.dataset.order))){audio.play('order');toast('A basket sent down the hill. A neighbour lights a lantern.');changed();}});
$('sell').addEventListener('click',()=>{const n=sellSpare(state);toast(n?`Spare harvest sold for ${n} crowns. Commissions kept safe.`:'Nothing spare yet. Your unfinished commissions are reserved.');changed();});
$('next').addEventListener('click',endDay);$('help').addEventListener('click',showHelp);
$('modal-close').addEventListener('click',()=>$('modal').close());
$('modal').addEventListener('close',()=>canvas.focus({preventScroll:true}));
$('sound').addEventListener('click',()=>{$('sound').textContent=audio.toggle()?'♫ Sound on':'♫ Sound off';});
$('restart').addEventListener('click',()=>{
  $('modal-content').innerHTML='<h3>A FRESH BEGINNING</h3><h2>Plant another season?</h2><p>Your current garden will be replaced. This cannot be undone.</p><button id="confirm-restart" class="next">Yes, start a new garden</button>';
  $('modal-close').textContent='Keep my garden';$('modal').showModal();
  $('confirm-restart').onclick=()=>{state=createGarden();tool='water';seed='rose';busy=false;changed();$('modal').close();toast('A new season. The same patient hillside.');};
});
window.addEventListener('keydown',e=>{
  if($('modal').open)return;const key=e.key.toLowerCase();
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key))renderer.keys.add(key);
  if(e.repeat)return;
  if(['1','2','3','4'].includes(key)){tool=['water','plant','harvest','compost'][Number(key)-1];refresh();}
  if(key===' '){const i=renderer.nearestBed();if(i>=0)tend(i);else if(renderer.player.x<180&&renderer.player.y>300&&renderer.player.y<450)refill();else toast('Walk closer to a bed, or click one to tend it.');}
  if(key==='e')endDay();if(key==='h'||key==='?')showHelp();
});
window.addEventListener('keyup',e=>renderer.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>renderer.keys.clear());
new MutationObserver(()=>renderer.keys.clear()).observe($('modal'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)renderer.keys.clear();});
refresh();
function frame(t){renderer.draw(state,t);requestAnimationFrame(frame);}requestAnimationFrame(frame);
setTimeout(()=>toast('Welcome to your patch. Water, gather, sow. Press H for field notes.'),600);
