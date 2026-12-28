// Turn time limit: node tools/test-limit.js
const {chromium}=require('playwright');const assert=require('assert');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>fs.readFile(path.join(__dirname,'..','www',q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{if(e){r.writeHead(404);r.end()}else r.end(d)})).listen(8793);
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{window.vib=[];Object.defineProperty(navigator,'vibrate',{value:p=>{if(Array.isArray(p))window.vib.push(p);return true}});
  const o=AudioContext.prototype.createOscillator;window.beeps=0;AudioContext.prototype.createOscillator=function(){window.beeps++;return o.call(this)}});
await pg.clock.install({time:new Date('2026-12-28T20:00:00')});
await pg.route('https://**',r=>r.abort());await pg.goto('http://localhost:8793/');
const tm=()=>pg.$eval('#game .gc.active .gtime',e=>e.textContent+' ['+e.className+']');
const vib=()=>pg.evaluate(()=>window.vib.length);
await pg.click('nav button[data-t=game]');await pg.click('#gameSetup [data-n="4"]');
await pg.click('#gameSetup [data-lim="3"]');await pg.screenshot({path:'/tmp/l-set.png',fullPage:true});
await pg.click('#gStart');
await pg.clock.runFor(60000);let t=await tm();console.log(t);assert(t.startsWith('⏳ 2:00')&&!/warn|over/.test(t));
await pg.clock.runFor(95000);t=await tm();console.log(t);assert(/warn/.test(t));await pg.screenshot({path:'/tmp/l-warn.png'});
await pg.clock.runFor(40000);t=await tm();console.log(t,'alerts',await vib(),'beeps',await pg.evaluate(()=>beeps));assert(/^⏰ \+0:15.*over/.test(t));assert.equal(await vib(),1);assert.equal(await pg.evaluate(()=>beeps),3);
await pg.screenshot({path:'/tmp/l-over.png'});
await pg.click('#game .gc.active .gpass');t=await tm();console.log('next:',t);assert(t.startsWith('⏳ 3:00')&&!/warn|over/.test(t));
// resuming long after the limit: red, but no alarm
await pg.goBack();await pg.clock.runFor(600000);await pg.click('#gCont');await pg.clock.runFor(2000);t=await tm();console.log('resumed:',t,await vib());assert(/over/.test(t));assert.equal(await vib(),1);
// change in game, then no limit; survives reload
await pg.click('#gBar [data-b="set"]');await pg.click('#gSheet [data-lim="0"]');await pg.goBack();await pg.waitForTimeout(200);t=await tm();console.log('no limit:',t);assert(t.startsWith('⏱')&&!/warn|over/.test(t));
await pg.click('#gBar [data-b="set"]');await pg.click('#gSheet [data-lim="5"]');assert.equal(await pg.evaluate(()=>JSON.parse(localStorage.getItem('mtg.gameOpts')).limit),5);
await pg.click('#gSheet [data-opt="timer"]');assert.equal(await pg.$$eval('#gSheet [data-lim]',e=>e.length),0);
assert.deepEqual(errs,[]);console.log('OK');await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
