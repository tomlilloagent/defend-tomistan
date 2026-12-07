// Headless screenshot + draw-call stats for art prototypes. Requires playwright and three (npm i -D playwright three@0.187.0).
// usage: node shot.js <html file> <png out> [waitMs]
// Serves the html over http; CDN requests for three (unpkg/jsdelivr, any version path) are fulfilled from local node_modules.
const { chromium } = require('playwright'); const http=require('http'); const fs=require('fs'); const path=require('path');
const TB = process.env.THREE_DIR || path.resolve(path.dirname(require.resolve('three')), '..'); // npm i three@0.187.0
(async () => {
  const file = path.resolve(process.argv[2]); const root = path.dirname(file);
  const srv = http.createServer((q,s)=>{ const f=path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,d)=>{ if(e){s.writeHead(404);return s.end();} const ext=path.extname(f); s.writeHead(200,{'content-type': ext=='.js'?'text/javascript':ext=='.html'?'text/html':ext=='.png'?'image/png':'application/octet-stream'}); s.end(d);}); }).listen(0);
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.route(/(unpkg\.com|cdn\.jsdelivr\.net)\/(npm\/)?three@[^/]+\/(.*)/, async r => { const m=r.request().url().match(/three@[^/]+\/(.*)/); const f=path.join(TB, m[1].split('?')[0]); try{ await r.fulfill({ body: fs.readFileSync(f), contentType:'text/javascript' }); }catch(e){ await r.fulfill({status:404}); } });
  const errs = []; p.on('console', m => { if (m.type()==='error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/${path.basename(file)}`);
  await p.waitForTimeout(+process.argv[4]||4000);
  const stats = await p.evaluate(() => window.__stats || null);
  await p.screenshot({ path: process.argv[3] });
  console.log(JSON.stringify({ errs, stats }));
  await b.close(); srv.close();
})();
