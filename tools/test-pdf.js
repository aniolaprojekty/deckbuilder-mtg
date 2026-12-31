// PDF ze zdjęciami kart: node tools/test-pdf.js
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>fs.readFile(path.join(__dirname,'..','www',q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{if(e){r.writeHead(404);r.end()}else r.end(d)})).listen(8796);
const fake=n=>({name:n,type_line:'Instant',oracle_text:'x',cmc:2,edhrec_rank:100,color_identity:['U'],legalities:{commander:'legal'},prices:{eur:'1'},image_uris:{small:'https://cards.scryfall.io/small/front/'+encodeURIComponent(n)+'.jpg',art_crop:''}});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
let imgReq=[];
await pg.route('https://api.scryfall.com/**',async rt=>{const u=rt.request().url();if(u.includes('/collection')){const ids=JSON.parse(rt.request().postData()).identifiers;rt.fulfill({json:{data:ids.filter(i=>i.name!=='Nonexistent Card').map(i=>fake(i.name)),not_found:ids.filter(i=>i.name==='Nonexistent Card')}})}else if(u.includes('/cards/search')){rt.fulfill({json:{data:[{name:'x',image_status:'missing',image_uris:{normal:'https://cards.scryfall.io/normal/front/missing.jpg'}},{name:'Vito',image_status:'highres_scan',image_uris:{normal:'https://cards.scryfall.io/normal/front/Vito-alt.jpg'}}]}})}else rt.fulfill({status:404,json:{}})});
await pg.route('https://cards.scryfall.io/**',rt=>{imgReq.push(rt.request().url());if(rt.request().url().includes('Vito')&&!rt.request().url().includes('alt'))return rt.fulfill({status:404,body:''});rt.fulfill({status:200,headers:{'content-type':'image/jpeg','access-control-allow-origin':'*'},body:fs.readFileSync('/tmp/fakecard.jpg')})});
await pg.route('https://cdn.jsdelivr.net/npm/jspdf**',rt=>rt.fulfill({contentType:'application/javascript',body:fs.readFileSync('/tmp/node_modules/jspdf/dist/jspdf.umd.min.js','utf8')}));
await pg.route('https://backend.commanderspellbook.com/**',r=>r.abort());await pg.route('https://fonts.googleapis.com/**',r=>r.abort());
await pg.goto('http://localhost:8796/');
const list=['Frantic Search','Curiosity','Counterspell','Ghostly Prison','Godless Shrine','Delney, Streetwise Lookout','Vito, Thorn of the Dusk Rose','Roaming Throne','Sol Ring','Nonexistent Card'];
await pg.fill('#imp',list.map(n=>'1 '+n).join('\n'));await pg.click('#pdfBtn');await pg.waitForSelector('#pdfGo');
await pg.fill('#pdfT','Kupione do Yshtoli');
const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:30000}),pg.click('#pdfGo')]);
const f=await dl.path();const buf=fs.readFileSync(f);
console.log('file:',dl.suggestedFilename(),buf.length,'bytes, head',buf.slice(0,5).toString(),'pages',(buf.toString('latin1').match(/\/Type \/Page\b/g)||[]).length,'imgs fetched',imgReq.length,'normal?',imgReq.every(u=>u.includes('/normal/')));
fs.copyFileSync(f,'/tmp/test.pdf');
console.log('msg:',await pg.textContent('#pdfM'));
await pg.screenshot({path:'/tmp/pdfdlg.png'});
// deck view button exists
await pg.goBack();await pg.click('nav button[data-t=pre]');await pg.fill('#preSearch','Scions');await pg.click('#preList .deck');await pg.waitForSelector('#dvPdf',{timeout:20000});await pg.click('#dvPdf');await pg.waitForSelector('#pdfL');
console.log('deck lines:',(await pg.$eval('#pdfL',e=>e.value)).split('\n').length);
console.log('errors:',errs);await b.close();srv.close()})();
