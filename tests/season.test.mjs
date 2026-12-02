// SPDX-License-Identifier: MIT
// Hand-authored, deterministic camera-ready playthrough. Only normal browser inputs mutate the game.
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_MODULE||`${process.env.TMPDIR}/garden-tools/package.json`);
const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,reducedMotion:'reduce'});
const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
await page.goto('http://127.0.0.1:8087/');await page.waitForTimeout(300);
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dew-ember-garden-v1')));
const box=await page.locator('canvas').boundingBox();
const clickAt=async(x,y)=>page.mouse.click(box.x+x*box.width/960,box.y+y*box.height/660);
const bed=i=>clickAt(246+(i%6)*99,287+Math.floor(i/6)*77);
const tool=async t=>page.locator(`[data-tool="${t}"]`).click();
const cropIds=['rose','pea','squash','lace','blue'];
const harvestable=(b)=>b.crop&&b.age>={rose:2,pea:3,squash:5,lace:4,blue:4}[b.crop];
const shotLog=[];
mkdirSync('screenshots',{recursive:true});
async function screenshot(name,note){
  // Clear transient toasts by waiting; the screenshot is an untouched browser render.
  await page.mouse.move(box.x+800*box.width/960,box.y+360*box.height/660);
  await page.waitForTimeout(3900);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth),1280);
  assert((await page.locator('footer').boundingBox()).y<800);
  await page.screenshot({path:`screenshots/${name}.jpg`,type:'jpeg',quality:88});
  const s=await saved();shotLog.push({file:`${name}.jpg`,day:s.day,note,orders:s.orders,basket:s.basket,beds:s.beds.map(b=>({crop:b.crop,age:b.age,water:b.water}))});
  console.log('SCREENSHOT',name,'day',s.day,'commissions',s.orders.filter(Boolean).length);
}
for(let day=1;day<=14;day++){
  let s=await saved();if(!s){await tool('water');await bed(0);s=await saved();}
  assert.equal(s.day,day);
  if(day===6)await screenshot('01-the-cliffside-patch','Mixed-age garden before harvest, living flowers, visible gardener and full tool and inventory UI.');
  // Leave one ripe flower standing in the centre to pollinate neighbours.
  await tool('harvest');
  for(let i=0;i<24;i++){s=await saved();if(harvestable(s.beds[i])&&!(i===8&&s.beds[i].crop==='lace'))await bed(i);}
  for(let i=0;i<3;i++){const b=page.locator(`[data-order="${i}"]`);if(await b.isEnabled())await b.click();}
  if(day<=3||(await saved()).coins<15)await page.locator('#sell').click();
  s=await saved();
  // Replenish tired beds before planting. Compost is made by harvesting, not bought.
  await tool('compost');
  for(let i=0;i<24;i++){s=await saved();if(s.beds[i].soil<2&&s.compost>0)await bed(i);}
  for(let i=0;i<24;i++){
    s=await saved();if(s.beds[i].crop)continue;
    // A mixed garden with staggered harvests rather than a monoculture.
    const id=cropIds[(i+Math.floor(day/3))%5];
    if(s.seeds[id]===0){const price={rose:3,pea:5,squash:8,lace:5,blue:6}[id];if(s.coins>=price)await page.locator(`[data-buy="${id}"]`).click();else continue;}
    await page.locator(`[data-seed="${id}"]`).click();await bed(i);
  }
  await tool('water');
  for(let i=0;i<24;i++){
    s=await saved();while(s.beds[i].water<3){if(s.water===0)await clickAt(92,380);await bed(i);s=await saved();}
  }
  if(day===2)await screenshot('02-first-growth','First new plantings, inherited crops and real gathered harvests.');
  if(day===8)await screenshot('03-soft-rain','The rain morning and later growth, with delivered commissions.');
  if(day===14)await screenshot('04-lantern-eve','Last growing day of a complete, normally played season.');
  console.log('DAY',day,'basket',JSON.stringify((await saved()).basket),'orders',(await saved()).orders.join(','));
  await page.locator('#next').click();await page.waitForTimeout(470);
}
const final=await saved();assert(final.finished);assert.deepEqual(final.orders,[true,true,true]);
assert(await page.locator('#modal').isVisible());assert((await page.locator('#modal-content').textContent()).includes('Keeper of the long light'));
await page.locator('#modal-close').click();const before=await saved();await tool('water');await bed(0);assert.deepEqual(await saved(),before);
assert.deepEqual(errors,[]);assert(requests.every(u=>u.startsWith('http://127.0.0.1:8087/')||u.startsWith('data:')));
writeFileSync(`${process.env.TMPDIR}/dew-playthrough-evidence.json`,JSON.stringify({screenshots:shotLog,final,errors,requests},null,2));
console.log('PASS complete browser season: 3/3 commissions, clean ending, post-season state immutable, 4 genuine screenshots');
await browser.close();
