// SPDX-License-Identifier: MIT
// Browser tests use a developer-installed Playwright, never a game/runtime dependency.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(process.env.PLAYWRIGHT_MODULE||`${process.env.TMPDIR}/garden-tools/package.json`);
const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
const errors=[],external=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8087/')&&!r.url().startsWith('data:'))external.push(r.url());});
await page.goto('http://127.0.0.1:8087/');
await page.waitForTimeout(1200);
const initialLayout=await page.evaluate(()=>({width:document.body.scrollWidth,height:document.body.scrollHeight}));
assert.deepEqual(initialLayout,{width:1280,height:800});
console.log('PASS desktop layout: 1280×800 without scrolling');
await page.screenshot({path:`${process.env.TMPDIR}/dew-initial.jpg`,type:'jpeg',quality:85});
assert.equal(await page.locator('.seed').count(),5);
assert.equal(await page.locator('.tool').count(),4);
assert.equal(await page.locator('#calendar span').count(),14);
const rect=await page.locator('canvas').boundingBox();
const click=async(x,y)=>page.mouse.click(rect.x+x*rect.width/960,rect.y+y*rect.height/660);
const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dew-ember-garden-v1')));
await click(246,287);
assert.equal((await snapshot()).beds[0].water,2);
await page.keyboard.press('3');await click(345,287);
assert.equal((await snapshot()).basket.rose,2);
await page.locator('[data-seed="squash"]').click();await click(345,287);
assert.equal((await snapshot()).beds[1].crop,'squash');
await page.keyboard.press('e');await page.waitForTimeout(600);
assert.equal((await snapshot()).day,2);
await page.reload();await page.waitForTimeout(300);assert.equal((await snapshot()).day,2);
await page.locator('#help').click();assert(await page.locator('#modal').isVisible());
await page.locator('#modal-close').click();
await page.locator('#sound').click();assert.equal(await page.locator('#sound').textContent(),'♫ Sound on');
await page.locator('#sound').click();
await click(92,380);assert.equal((await snapshot()).water,18);
await page.locator('#restart').click();await page.locator('#modal-close').click();assert.equal((await snapshot()).day,2);
await page.locator('#restart').click();await page.locator('#confirm-restart').click();assert.equal((await snapshot()).day,1);
// Keyboard-only tending at the initial player's nearest bed, and repeat-key day guarding.
await page.keyboard.press('1');const waterBefore=(await snapshot()).totalWater;
await page.keyboard.press('Space');assert.equal((await snapshot()).totalWater,waterBefore+1);
await page.keyboard.press('e');await page.keyboard.press('e');assert.equal((await snapshot()).day,2);await page.waitForTimeout(500);
await page.keyboard.down('ArrowLeft');await page.waitForTimeout(150);await page.keyboard.up('ArrowLeft');
await page.keyboard.press('h');assert(await page.locator('#modal').isVisible());await page.keyboard.press('Escape');
// A blocked storage API is a recoverable capability failure, not a broken game.
const blocked=await browser.newPage({viewport:{width:1280,height:800}});
await blocked.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Storage blocked','SecurityError');};});
blocked.on('pageerror',e=>errors.push(e.message));await blocked.goto('http://127.0.0.1:8087/');
await blocked.locator('#next').click();assert((await blocked.locator('#day-label').textContent()).includes('DAY 02'));await blocked.close();
// Corrupted stored data is discarded in favour of a playable fresh patch.
await page.evaluate(()=>localStorage.setItem('dew-ember-garden-v1','{"version":1,"day":-9}'));
await page.reload();await page.waitForTimeout(150);assert((await page.locator('#day-label').textContent()).includes('DAY 01'));
// Drag watering visits each bed at most once per stroke; release must not double-spend.
await page.keyboard.press('1');
await page.mouse.move(rect.x+246*rect.width/960,rect.y+287*rect.height/660);await page.mouse.down();
await page.mouse.move(rect.x+345*rect.width/960,rect.y+287*rect.height/660,{steps:12});await page.mouse.up();
assert.equal((await snapshot()).totalWater,2);assert.equal((await snapshot()).water,16);
// Every desktop control must fit at the screenshot size; small screens must not scroll sideways.
for(const width of [1280,1024,768,390]){
  await page.setViewportSize({width,height:800});await page.waitForTimeout(100);
  const layout=await page.evaluate(()=>({width:document.body.scrollWidth,inner:innerWidth,reset:getComputedStyle(document.getElementById('restart')).display,tools:document.getElementById('tools').getBoundingClientRect().toJSON()}));
  assert(layout.width<=width,`horizontal overflow at ${width}: ${layout.width}`);assert.notEqual(layout.reset,'none');
}
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
console.log('PASS browser: watering, harvesting, planting, days, save/reload, help, sound, refill, confirmed reset, no external requests, no JS errors');
await browser.close();
