// SPDX-License-Identifier: MIT
// Independent artifact invariants, NOT the competition's sealed scorer.
import assert from 'node:assert/strict';
import {readdirSync,readFileSync,lstatSync} from 'node:fs';
import {resolve,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {buildDossier} from '../vendor/makefun-game.ts';
const output=resolve(process.argv[2]||'out');
const source=fileURLToPath(new URL('..',import.meta.url));
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
function files(dir){let result=[];for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name),s=lstatSync(p);assert(!s.isSymbolicLink(),'No symlinks: '+p);assert(s.isFile()||s.isDirectory(),'No special files: '+p);result.push({path:p,dir:s.isDirectory(),bytes:s.isFile()?s.size:0});if(s.isDirectory())result.push(...files(p));}return result;}
const all=files(output),game=files(join(output,'game')),shots=readdirSync(join(output,'screenshots'));
assert(all.length<=1000);assert(all.reduce((n,f)=>n+f.bytes,0)<=67108864);
assert(game.length<=993);assert(game.reduce((n,f)=>n+f.bytes,0)<=50331648);
for(const f of game){assert(Buffer.byteLength(relative(join(output,'game'),f.path))<=1000);}
assert(lstatSync(join(output,'game/index.html')).isFile());assert(lstatSync(join(output,'game/index.html')).size<=1048576);
assert(shots.length>=3&&shots.length<=4);
function jpegSize(buffer){
  assert.equal(buffer.readUInt16BE(0),0xffd8);assert.equal(buffer.readUInt16BE(buffer.length-2),0xffd9);
  let i=2;while(i<buffer.length-8){assert.equal(buffer[i],255);const marker=buffer[i+1],size=buffer.readUInt16BE(i+2);if([0xc0,0xc1,0xc2].includes(marker))return [buffer.readUInt16BE(i+7),buffer.readUInt16BE(i+5)];i+=size+2;}throw Error('Missing JPEG frame');
}
for(const name of shots){assert(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(name));const p=join(output,'screenshots',name);assert(lstatSync(p).isFile());const bytes=readFileSync(p);assert(bytes.length<=262144);const [w,h]=jpegSize(bytes);assert(Math.max(w,h)<=1280);assert(Math.min(w,h)>=480);assert(bytes.equals(readFileSync(join(source,'screenshots',name))));}
for(const f of game.filter(f=>!f.dir)){assert(readFileSync(f.path).equals(readFileSync(join(source,'game',relative(join(output,'game'),f.path)))));}
const dossier=readFileSync(join(output,'dossier.json'));
assert(dossier.length<=1572864);assert(dossier.equals(Buffer.from(buildDossier(output,caps))));
// Each literal local script/style reference points into game/. Runtime reachability is also exercised by Chromium.
for(const f of game.filter(f=>!f.dir&&/\.(html|css|js)$/.test(f.path))){
  const body=readFileSync(f.path,'utf8');
  assert(!/https?:\/\/|fetch\s*\(|new\s+WebSocket/.test(body),'No external network path: '+f.path);
  const refs=[...body.matchAll(/(?:\bfrom\s*|\bimport\s*|\bsrc=|\bhref=)["']([^"']+)["']/g)].map(m=>m[1]);
  for(const ref of refs){if(ref.startsWith('data:'))continue;const target=resolve(f.path.endsWith('index.html')?join(output,'game'):resolve(f.path,'..'),ref);assert(target.startsWith(join(output,'game')+'/'));assert(lstatSync(target).isFile());}
}
console.log(JSON.stringify({result:'PASS',scope:'local artifact invariants, not sealed scorer',outputFiles:all.length,outputBytes:all.reduce((n,f)=>n+f.bytes,0),screenshots:shots.length,dossierBytes:dossier.length,dossierSha256:createHash('sha256').update(dossier).digest('hex')}));
