// Export of accepted upgrade swaps: node tools/test-export.js
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>fs.readFile(path.join(__dirname,'..','www',q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{if(e){r.writeHead(404);r.end()}else r.end(d)})).listen(8795);
const R={'Rhystic Study':['Enchantment','Whenever an opponent casts a spell, you may draw a card unless that player pays {1}.',3,4,1],'Swords to Plowshares':['Instant','Exile target creature.',1,10,0],'Cultivate':['Sorcery','Search your library for up to two basic land cards',3,30,0]};
function h(s){let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x}
const fake=n=>{const r=R[n],k=h(n);return r?{name:n,type_line:r[0],oracle_text:r[1],cmc:r[2],edhrec_rank:r[3],game_changer:!!r[4],color_identity:[],legalities:{commander:'legal'},prices:{eur:'1'}}:{name:n,type_line:['Instant','Sorcery','Enchantment','Creature — Elf'][k%4],oracle_text:['Destroy target creature.','Search your library for a basic land card','Draw two cards.','Flying'][k%4],cmc:2,edhrec_rank:3000+k%20000,color_identity:['B'],legalities:{commander:'legal'},prices:{eur:'1'}}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route('https://api.scryfall.com/**',async rt=>{const ids=JSON.parse(rt.request().postData()||'{"identifiers":[]}').identifiers;rt.fulfill({json:{data:ids.map(i=>fake(i.name)),not_found:[]}})});
await pg.route('https://backend.commanderspellbook.com/**',r=>r.abort());await pg.route('https://fonts.googleapis.com/**',r=>r.abort());
await pg.goto('http://localhost:8795/');
await pg.fill('#imp',Object.keys(R).map(n=>'1 '+n).join('\n'));await pg.click('#impBtn');
await pg.click('nav button[data-t=pre]');await pg.fill('#preSearch','Eternal Might');await pg.click('#preList .deck');await pg.waitForSelector('#dvUp',{timeout:20000});await pg.click('#dvUp');await pg.waitForSelector('#expCh',{timeout:20000});
console.log('disabled with 0:',await pg.$eval('#expCh',e=>e.disabled));
await pg.click('[data-mode="3"]');await pg.click('#autoAcc');await pg.waitForTimeout(300);
console.log('button:',await pg.textContent('#expCh'));
await pg.click('#expCh');await pg.waitForSelector('#chTxt');const t=await pg.$eval('#chTxt',e=>e.value);console.log(t);
const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#chTxtBtn')]);console.log('file:',dl.suggestedFilename(),fs.readFileSync(await dl.path(),'utf8').split('\n').length,'lines');
await pg.click('#chIn');console.log('clipboard in:',JSON.stringify(await pg.evaluate(()=>navigator.clipboard.readText())));
await pg.screenshot({path:'/tmp/exp.png'});console.log('errors:',errs);await b.close();srv.close()})();
