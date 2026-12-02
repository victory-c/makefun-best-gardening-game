// SPDX-License-Identifier: MIT
// Local development server. The game itself needs only a static file server.
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
const root=fileURLToPath(new URL('./game/',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
  const name=decodeURIComponent(new URL(req.url||'/', 'http://localhost').pathname);
  const file=resolve(root,'.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(root.endsWith(sep)?root:root+sep))throw Error('path');
  if(!(await stat(file)).isFile())throw Error('file');
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(await readFile(file));
}catch{res.writeHead(404);res.end('Not found');}});
server.listen(Number(process.env.PORT||8080),'127.0.0.1',()=>console.log('Dew & Ember: http://127.0.0.1:'+server.address().port));
