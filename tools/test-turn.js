// Turn marker, timer and pass button: node tools/test-turn.js
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>fs.readFile(path.join(__dirname,'..','www',q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{if(e){r.writeHead(404);r.end()}else r.end(d)})).listen(8792);
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.clock.install({time:new Date('2026-12-21T20:00:00')});
await pg.route('https://**',r=>r.abort());
await pg.goto('http://localhost:8792/');
const act=()=>pg.$eval('#game .gc.active',e=>e.dataset.p);
const time=()=>pg.$eval('#game .gc.active .gtime',e=>e.textContent);
await pg.click('nav button[data-t=game]');await pg.click('#gameSetup [data-n="4"]');await pg.click('#gStart');
console.log('start active:',await act(),'label:',await pg.$eval('#game .gc.active .gname',e=>e.textContent),'| pass visible on others:',await pg.$$eval('#game .gc:not(.active) .gpass',e=>e.some(x=>x.offsetParent)));
await pg.clock.fastForward(75000);console.log('after 75s:',await time());
await pg.click('#game .gc.active .gpass');console.log('passed → active:',await act(),await time());
await pg.clock.fastForward(30000);await pg.click('#game .gc.active .gpass');
await pg.clock.fastForward(10000);await pg.click('#game .gc.active .gpass');
await pg.clock.fastForward(5000);await pg.click('#game .gc.active .gpass');
console.log('after full round → active:',await act(),'turn:',await pg.textContent('#gTurn'));
await pg.clock.fastForward(20000);console.log('player 0 again:',await time());
// KO player skipped
await pg.evaluate(()=>{const S=JSON.parse(localStorage.getItem('mtg.game'));});
await pg.click('#game [data-menu="1"]');await pg.click('#gSheet [data-ko]');await pg.goBack();await pg.waitForTimeout(200);
await pg.click('#game .gc.active .gpass');console.log('pass with p1 KO → active:',await act());
await pg.screenshot({path:'/tmp/t4.png'});
// timer off hides clock but keeps marker/button
await pg.click('#gBar [data-b="set"]');await pg.click('#gSheet [data-opt="timer"]');await pg.goBack();await pg.waitForTimeout(200);
console.log('timer off → clock shown:',await pg.$eval('#game .gc.active .gtime',e=>getComputedStyle(e).display!=='none'),'button:',await pg.$eval('#game .gc.active .gpass',e=>!!e.offsetParent));
await pg.click('#gBar [data-b="set"]');await pg.click('#gSheet [data-opt="timer"]');await pg.goBack();await pg.waitForTimeout(200);
await pg.goBack();await pg.waitForTimeout(200);
for(const n of [2,3]){await pg.click(`#gameSetup [data-n="${n}"]`);await pg.click('#gStart');await pg.clock.fastForward(42000);await pg.screenshot({path:`/tmp/t${n}.png`});await pg.goBack();await pg.waitForTimeout(200)}
console.log('errors:',errs);await b.close();srv.close()})();
