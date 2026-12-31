// Commander-aware upgrade scoring (Y'shtola): node tools/test-synergy.js
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>fs.readFile(path.join(__dirname,'..','www',q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{if(e){r.writeHead(404);r.end()}else r.end(d)})).listen(8794);
const R={
 "Y'shtola, Night's Blessed":['Legendary Creature — Human Warlock',"Vigilance\nAt the beginning of each end step, if a player lost 4 or more life this turn, you draw a card.\nWhenever you cast a noncreature spell with mana value 3 or greater, Y'shtola deals 2 damage to each opponent and you gain 2 life.",4,900,'WUB'],
 'Into the Story':['Instant','This spell costs {3} less to cast if an opponent has seven or more cards in their graveyard. Draw four cards.',7,5608,'U'],
 'Think Twice':['Instant','Draw a card. Flashback {2}{U}',2,2211,'U'],
 'Thirst for Knowledge':['Instant','Draw three cards. Then discard two cards unless you discard an artifact card.',3,1961,'U'],
 'Harbinger of the Seas':['Creature — Merfolk Wizard','Nonbasic lands are Islands.',3,3964,'U'],
 'Roaming Throne':['Artifact Creature — Golem','Ward {2}\nAs Roaming Throne enters, choose a creature type.\nIf a triggered ability of another creature you control of the chosen type triggers, it triggers an additional time.',4,133,''],
 'Hildibrand Manderville':['Legendary Creature — Human Detective','Creature tokens you control get +1/+1.',2,10280,'W'],
 'Estinien Varlineau':['Legendary Creature — Elezen Knight','Flying',3,10115,'U'],
 'Thancred Waters':['Legendary Creature — Hyur Rogue','Flash',5,8068,'W'],
 'Sage\'s Nouliths':['Artifact — Equipment','Equipped creature gets +1/+0.',2,11122,'W'],
 'Take Up the Shield':['Instant','Put a +1/+1 counter on target creature. It gains lifelink and indestructible until end of turn.',2,3445,'W'],
};
function h(s){let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x}
const fake=n=>{const r=R[n];const k=h(n);const land=/Plains|Island|Swamp|Tower|Catacomb|Fortress|Orchard|Ruins|River|Heath|Mire|Estuary|Chapel|Town|Stream|Grounds|Snarl|Expanse|Hollow|Sanctum|Barrens|Aquifer|Field|Beachfront|Ancestry|Marsh|Temple|Wilds/.test(n);
 if(r)return {name:n,type_line:r[0],oracle_text:r[1],cmc:r[2],edhrec_rank:r[3],color_identity:r[4].split('').filter(Boolean),legalities:{commander:'legal'},prices:{eur:'1'}};
 return {name:n,type_line:land?'Land':['Sorcery','Creature — Human','Instant','Artifact'][k%4],oracle_text:land?'{T}: Add {U}.':['Draw two cards.','Flying','Counter target spell.','{T}: Add {C}.'][k%4],cmc:land?0:1+k%5,edhrec_rank:500+k%9000,color_identity:['U'],legalities:{commander:'legal'},prices:{eur:'1'}}};
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route('https://api.scryfall.com/**',async rt=>{const ids=JSON.parse(rt.request().postData()||'{"identifiers":[]}').identifiers;rt.fulfill({json:{data:ids.map(i=>fake(i.name)),not_found:[]}})});
await pg.route('https://backend.commanderspellbook.com/**',r=>r.abort());await pg.route('https://fonts.googleapis.com/**',r=>r.abort());
await pg.goto('http://localhost:8794/');
await pg.fill('#imp',['Think Twice','Thirst for Knowledge','Harbinger of the Seas','Roaming Throne','Take Up the Shield'].map(n=>'1 '+n).join('\n'));await pg.click('#impBtn');
await pg.click('nav button[data-t=pre]');await pg.fill('#preSearch','Scions');await pg.click('#preList .deck');await pg.waitForSelector('#dvUp',{timeout:20000});await pg.click('#dvUp');await pg.waitForSelector('#protect',{timeout:20000});await pg.waitForTimeout(300);
const box=(await pg.textContent('#upBody')).replace(/\s+/g,' ');
console.log('profile:',box.match(/🎯 Dowódca premiuje:[^.]*\./)?.[0],'|',box.match(/Odrzucono[^.]*\./)?.[0]);
for(const t of await pg.$$eval('.sw',e=>e.map(x=>x.innerText.replace(/\s+/g,' ').replace(/ Akceptuj/,''))))console.log(' -',t);
console.log('errors:',errs);await b.close();srv.close()})();
