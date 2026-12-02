// SPDX-License-Identifier: MIT
// Readable garden journal, inventory, commissions, keyboard tool hints and help.
import {CROPS,ORDERS,TOOLS,cropById,raining,seasonRating} from './garden.js';
import {toolGlyph} from './tool-glyphs.js';
const $=id=>document.getElementById(id);
export function updateJournal(s,tool,seed){
  $('coins').textContent=`◈ ${s.coins} crowns`;$('water').textContent=`◒ ${s.water} / 18`;
  $('day-label').textContent=`DAY ${String(s.day).padStart(2,'0')} / 14 · ${raining(s.day)?'SOFT RAIN':'GOLDEN HOUR'}`;
  $('weather').innerHTML=`<b>${raining(s.day)?'☂ A gentle rain':'☀ A pocket of sunshine'}</b>${raining(s.day)?'Every bed drinks deeply today.':'The feast is '+(15-s.day)+' nights away.'}`;
  $('calendar').innerHTML=Array.from({length:14},(_,i)=>`<span class="${i+1<s.day?'past ':''}${i+1===s.day?'today ':''}${i===13?'festival':''}" title="${raining(i+1)?'Rain · all beds refill':i===13?'Last growing day · lantern feast':'Clear skies'}">${i===13?'✧':i+1}${raining(i+1)?'·':''}</span>`).join('');
  $('forecast').textContent=s.day===14?'✧ The lantern feast is tonight.':raining(s.day+1)?'↳ Rain tomorrow · save your water':'↳ Rain on days 4, 8 & 12 · feast on day 14';
  $('order-count').textContent=`${s.orders.filter(Boolean).length} / 3`;
  $('orders').innerHTML=ORDERS.map((o,i)=>`<div class="order ${s.orders[i]?'done':''}"><b>${s.orders[i]?'✓ ':''}${o.name}</b><small>${Object.entries(o.needs).map(([id,n])=>`<span title="${cropById(id).name}" style="color:${cropById(id).color}">●</span> ${Math.min(n,s.basket[id])}/${n}`).join(' &nbsp; ')}</small><button data-order="${i}" ${s.orders[i]||s.finished||!Object.entries(o.needs).every(([id,n])=>s.basket[id]>=n)?'disabled':''}>${s.orders[i]?'Sent ✓':'Send · '+o.reward+'◈'}</button></div>`).join('');
  $('seeds').innerHTML=CROPS.map(c=>`<div class="seed ${seed===c.id&&tool==='plant'?'selected':''}"><button class="seed-choose" data-seed="${c.id}" title="Plant ${c.name}"><span class="dot" style="background:${c.color}"></span><span><b>${c.name}</b><small>${c.days} nights · ${c.tag}</small></span><span class="count">${s.seeds[c.id]}</span></button><button class="buy" data-buy="${c.id}" title="Buy one ${c.name} seed for ${c.price} crowns">+ seed ${c.price}◈</button></div>`).join('');
  $('basket').innerHTML=CROPS.map(c=>`<span title="${c.value} crowns each"><i style="color:${c.color}">●</i> ${c.name} <b>${s.basket[c.id]}</b></span>`).join('');
  $('tools').innerHTML=TOOLS.map((t,i)=>`<button class="tool ${tool===t.id?'active':''}" data-tool="${t.id}" aria-pressed="${tool===t.id}"><span class="icon">${toolGlyph(t.id)}</span><span><b>${t.name}${t.id==='compost'?' · '+s.compost:''}</b><small>${t.hint}</small></span></button>`).join('');
  $('tutorial').textContent=s.totalWater===0?'01 / Water a thirsty bed':s.totalHarvest===0?'02 / Gather a ripe crop (3)':s.totalPlant===0?'03 / Choose a seed & sow (2)':'Your patch is saved · make something grow';
  $('next').innerHTML=s.finished?'Season complete · view journal':s.day===14?'Light the lanterns <span>E →</span>':'End day <span>E →</span>';
  $('garden-note').textContent=s.orders.every(Boolean)?'The village will shine because of you.':s.day>=12?'The long night is nearly here.':'Every small thing, tended.';
}
export function inspectBed(b){
  const el=$('hover');if(!b){el.classList.remove('visible');return;}
  const c=cropById(b.crop);el.innerHTML=`<b>${c?c.name:'An open possibility'}</b>${c?(b.age>=c.days?'✦ Ripe · gather with tool 3':`${b.age} / ${c.days} growing nights`):'Choose a seed, then click to sow.'}<br><span class="bars">${'●'.repeat(b.water)}${'○'.repeat(3-b.water)}</span> moisture · ${['exhausted','lean','healthy','living'][b.soil]} soil${b.crop==='blue'?'<br>Duskberries need 2 water to grow.':''}${b.crop==='lace'&&b.age>=4?'<br>Bees speed up neighbouring crops.':''}`;el.classList.add('visible');
}
let toastTimer;
export function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3600);}
export function showHelp(){
  $('modal-content').innerHTML='<h3>FIELD NOTES · DEW & EMBER</h3><h2>A little light, grown by hand.</h2><p>You inherited a cliffside garden. In fourteen days, the village gathers for the lantern feast. Fill all three commissions before the last light fades.</p><ul><li><strong>Click a bed</strong> to use your tool; drag to water a row. <strong>1–4</strong> select water, sow, gather, compost. Choose a seed in your satchel to sow.</li><li><strong>WASD / arrows</strong> walk. <strong>Space</strong> tends the nearest bed. <strong>E</strong> ends the day.</li><li>Moist soil grows crops overnight, then loses one water. Duskberries need two. Rain fills all beds on days 4, 8 and 12.</li><li>Click the <strong>pond</strong> to refill your can for free. Soil stays depleted after harvest; compost restores it. Living soil yields an extra crop.</li><li>Ripe Sunlace calls bees: adjacent crops grow twice as fast. Ribbonpeas enrich the soil; peas and berries regrow once.</li><li>Send harvests to neighbours for crowns. Sell spare keeps enough for every unfinished commission. Use + seed to buy more.</li></ul><p>No rush, no withering. The patch saves automatically on this browser. Sound is optional and made entirely with synthesis.</p>';
  $('modal-close').textContent='Back to the garden →';$('modal').showModal();
}
export function showSeason(s){
  $('modal-content').innerHTML=`<h3>THE LANTERN FEAST · SEASON COMPLETE</h3><h2>${seasonRating(s)}</h2><p>${s.orders.every(Boolean)?'Every window on the quay glows tonight. There is supper on the table, flowers by the door, and enough preserve to last the winter. You grew all of it.':'A few lanterns are still dark, but your garden has given the village a beginning. Another season is another chance to grow the light.'}</p><p><strong>${s.orders.filter(Boolean).length} / 3 commissions</strong> delivered<br><strong>${s.totalHarvest} crops</strong> gathered · <strong>${s.totalPlant} seeds</strong> planted<br><strong>${s.coins} crowns</strong> in your pocket</p><p>Thank you for tending this small corner of the world.</p>`;
  $('modal-close').textContent='Walk in the quiet garden →';$('modal').showModal();
}
