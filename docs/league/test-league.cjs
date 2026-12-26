const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict');
const {cast:levels}=require('./levels.json');
const file=pathToFileURL(path.resolve(__dirname,process.argv[2]||'qinghuayuan-league.html')).href;
const steps=[[1,2,0],[1,2,0],[2,0,1],[1,0],[0,6,1,4,2,5,3,6],[2,3,0],[4,2,0],[1,0,2,0],['提出异议','总和是奇数'],['中','左','右','提交预报'],['+1','×2','提交评测'],['冲刺','跟跑','冲刺','跟跑']];
const errors=[];
const read=(page,key='demo')=>page.evaluate(k=>JSON.parse(localStorage.getItem('qhy.defense.v1.'+k)),key);
async function create(browser,width,jump){
 const ctx=await browser.newContext({offline:true,viewport:{width,height:800}});
 const page=await ctx.newPage();page.setDefaultTimeout(3000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',r=>errors.push(r.url().slice(0,100)+' '+r.failure().errorText));
 await page.goto(file+(jump?'#defense':''));
 return page;
}
async function actions(page,...acts){
 for(const a of acts){
  const b=page.locator(a.startsWith('#')||a.startsWith('.')?a:'[data-act="'+a+'"]');
  await b.click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+a);
 }
}
const control=['pick-0','pick-2','report'],revise=['edit-0','send'],attack=['ally-auto','ally-art','ally-qz'],optimal=[...control,...revise,...attack];
const expectText=async(p,query,re)=>assert.match(await p.locator(query).innerText(),re,query);
async function full(browser){
 const p=await create(browser,1200,false);
 await actions(p,'#last','pick-3','pick-0','report','#last');
 await p.reload();
 const demo=await read(p);
 assert.equal(demo.errors,1);
 await p.evaluate(({levels,steps})=>{
  function tap(el){if(!el||el.disabled||el.getClientRects().length===0)throw Error('bad click '+el?.textContent);el.click()}
  for(let i=0;i<12;i++){
   for(const x of steps[i]){
    const buttons=[...document.querySelectorAll('#game button:not(.soft)')];
    tap(typeof x==='string'?buttons.find(n=>n.textContent===x):buttons[x]);
   }
   if(!document.querySelector('.bench'))throw Error('puzzle '+i);
   for(const k of levels[i].answer)tap(document.querySelector('[data-ally="'+k+'"]'));
   if(!document.querySelector('.award'))throw Error('award '+i);
   tap(document.getElementById('go'));
  }
 },{levels,steps});
 assert.equal(await p.locator('.stamp.won').count(),12);
 await actions(p,'.defAlbum');await expectText(p,'.dtop',/正式答辩/);
 assert.equal((await read(p,'league')).errors,0);
 await actions(p,...control,...revise,'ally-auto');
 await p.reload();
 assert.equal((await read(p,'league')).step,3);
 assert.equal(await p.locator('[data-act="ally-auto"]').isDisabled(),true);
 await actions(p,'ally-art','ally-qz','close');
 await expectText(p,'.dcert',/毕业纪念状/);await expectText(p,'.dcert',/准时毕业/);
 await p.reload();await expectText(p,'.dcert',/准时毕业/);
 assert.deepEqual(await read(p),demo);
 await actions(p,'home','#showAlbum','.defAlbum');await expectText(p,'.dcert',/毕业纪念状/);
 console.log('PASS 12/12 via next buttons, certificate > official graduation, mid and end save, demo isolated');
 await p.context().close();
}
async function simulated(browser,width){
 const p=await create(browser,width,true);
 await expectText(p,'.dtop',/模拟答辩/);
 await actions(p,'report','pick-0','pick-1','pick-2');assert.equal((await read(p)).errors,0);
 await actions(p,'report','pick-1','pick-2','report','send');
 assert.equal((await read(p)).waiting,true);await expectText(p,'.dcard h3',/延毕/);
 await p.reload();await expectText(p,'.dcard h3',/延毕/);
 await actions(p,'resume','send',...revise,'ally-qz',...attack,'close');
 assert.equal((await read(p)).errors,4);
 await expectText(p,'.dcert',/秋季毕业/);await expectText(p,'.dcert',/模拟答辩/);
 await actions(p,'again',...optimal,'extend');await p.reload();
 assert.equal((await read(p)).extra,true);
 await actions(p,'resume','close');await expectText(p,'.dcert',/秋季毕业/);
 await actions(p,'again',...control,'send',...revise,...attack,'close');await expectText(p,'.dcert',/小修通过/);
 await actions(p,'again',...optimal,'close');await p.reload();await expectText(p,'.dcert',/准时毕业/);
 await actions(p,'home','#showAlbum');assert.equal(await p.locator('.defAlbum').count(),0);
 assert.equal(await read(p,'league'),null);
 console.log('PASS',width,'demo two errors > resume > unlimited, extension, all three endings, replay, reload and isolation');
 await p.context().close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,headless:true,args:['--disable-background-networking']});
 try{await full(browser);for(const w of [390,320])await simulated(browser,w);assert.deepEqual(errors,[]);console.log('PASS offline, no script or asset errors')}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
