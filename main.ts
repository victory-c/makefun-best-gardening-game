// SPDX-License-Identifier: MIT
// Node 22, standard library only. Resolve input relative to this file, never cwd.
import {cpSync,mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {buildDossier} from './vendor/makefun-game.ts';
const root=fileURLToPath(new URL('.',import.meta.url));
const output=resolve(process.env.MAKEFUN_OUTPUT_DIR||'/output');
if(output===resolve(root)||output===resolve(root,'game')||output===resolve(root,'screenshots'))throw new Error('Output must be separate from source assets.');
mkdirSync(output,{recursive:true});
for(const folder of ['game','screenshots'])cpSync(join(root,folder),join(output,folder),{recursive:true});
const dossier=buildDossier(output,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000});
writeFileSync(join(output,'dossier.json'),dossier);
