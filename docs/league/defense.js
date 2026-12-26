// 终章的练习档和正式档互相隔离。旧联赛只提供核验准考证所需的 wins()。
const defense=(()=>{
 const scene=$('defense'),main=document.querySelector('main'),album=$('showAlbum'),entry=$('last');
 const paper='论求真不出手时，航院飞机能否正常起飞';
 const records=[
  ['A','晴','未点名','3 / 3'],['B','雷雨','点名','0 / 3'],
  ['C','晴','点名','0 / 3'],['D','大风','未点名','1 / 3']
 ];
 const revisions=[
  ['主图',['三张晴天试飞的连拍','带金边的雨燕艺术照']],
  ['图注',['图 1　飞得挺好','图 1　晴天，未点名，起飞 3 / 3']],
  ['结论',['不打就能飞，谁来都一样','本次晴天试飞，点名组未起飞']]
 ];
 const shields=[
  ['偷换天气','“我怎么知道是点名？没准那天就是下雨。”','auto','雷厉风羊调出雷课堂签到表。A、C 两场晴空万里，C 场的雨燕正忙着举翅答到。','需要有人调出点名记录，把同一片晴天还给两组雨燕。'],
  ['无限返修','“这一页再改一版。改好我就再说一遍这句话。”','art','终稿变色龙锁住了重复招式。八爪批的八支笔同时合上了笔帽。','找一只能把对方上一次招式封住的精灵。'],
  ['不妨推广','“不妨把这几次试飞推广到所有院系、所有天气。”','qz','证毕貂擦掉了黑板上的“所有”。求真不能打飞机，但可以打掉一个全称量词。','反驳导师的推论就好。别把招式瞄准航院的雨燕。']
 ];
 const powers={art:'封锁上一招',qz:'质疑前提',auto:'调出点名记录'};
 const correct=[0,1,1],memory={};
 let key,official,s;
 const fresh=()=>({step:0,errors:0,version:17,picks:[],draft:[1,1,1],notice:'',deferred:false,waiting:false,extra:false});
 const store=()=>{memory[key]=s;try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
 const btn=(id,label,cls='')=>'<button type="button" class="'+cls+'" data-act="'+id+'">'+label+'</button>';
 const toggle=(id,label,on)=>'<button type="button" data-act="'+id+'" aria-pressed="'+on+'">'+label+'</button>';
 const art=(who,alt)=>'<span class="bossart '+who+'" role="img" aria-label="'+alt+'"></span>';
 function enter(){
  official=wins()===12;key='qhy.defense.v1.'+(official?'league':'demo');
  s=memory[key];try{s=s||JSON.parse(localStorage.getItem(key))}catch{}
  if(!s||!Number.isInteger(s.step)||s.step<0||s.step>6||!Array.isArray(s.picks)||!Array.isArray(s.draft))s=fresh();
  main.hidden=album.hidden=true;scene.hidden=false;entry.textContent='返回联赛';
  if(location.hash!=='#defense')location.hash='defense';
  draw();window.scrollTo(0,0)
 }
 function leave(){
  main.hidden=album.hidden=false;scene.hidden=true;entry.textContent='毕业答辩';
  if(location.hash==='#defense')location.hash='';
  counters();window.scrollTo(0,0)
 }
 function delay(text){
  s.errors++;
  if(s.errors===2){s.deferred=true;s.waiting=true}
  s.notice=text
 }
 function action(id){
  let [act,num]=id.split('-'),n=+num;
  if(act==='home')return leave();
  if(act==='again'){s=fresh()}
  if(act==='resume'){s.waiting=false;s.notice='秋季组会继续。已签字的部分一字不改，剩下的慢慢来。'}
  if(act==='pick'){
   if(s.picks.includes(n))s.picks=s.picks.filter(i=>i!==n);
   else if(s.picks.length<2)s.picks.push(n);
   else {s.notice='三页讲不完，点一下已选的页把它撤下。';return draw()}
   s.notice=''
  }
  if(act==='report'){
   if(s.picks.length!==2)s.notice='先选两页。选错可再点一次撤下，不扣时间。';
   else if(s.picks.includes(0)&&s.picks.includes(2)){s.step=1;s.notice='组会通过。雷课堂的记录证实，晴天也会点名。导师发来一个只有 87 条批注的“小修”。'}
   else delay('“我让你只换一个条件，你怎么连天都换了？”请再找两组天气相同、点名状态不同的记录。')
  }
  if(act==='edit'){s.draft[Math.floor(n/2)]=n%2;s.notice=''}
  if(act==='send'){
   let missing=revisions.filter((_,i)=>s.draft[i]!==correct[i]).map(x=>x[0]);s.version++;
   if(missing.length)delay('批注未清零。请核对'+missing.join('、')+'。发回文件已自动另存为第 '+s.version+' 稿。');
   else{s.step=2;s.notice='批注清零！八爪批把八支笔藏在桌下。你听见八声“咔哒”。'}
  }
  if(act==='ally'){
   let q=shields[s.step-2];
   if(num===q[2]){s.step++;s.notice=q[3]}else delay('这招没破盾。'+q[4]+' 精灵可重新选。')
  }
  if(act==='extend'){s.deferred=true;s.waiting=true;s.extra=true;s.notice='你点下“全部补完”。八爪批展开一张比紫操跑道还长的实验表。末尾还有一栏叫“其他”。'}
  if(act==='close'){s.step=6;s.notice=''}
  draw()
 }
 function meeting(){
  return '<p>对象都是同一架直博雨燕，求真全程没出手。选两页试飞记录，<b>只改变是否点名</b>，再向导师汇报。</p><div class="drecords">'+records.map(([code,sky,roll,rate],i)=>toggle('pick-'+i,'<span>'+code+'　'+sky+'</span><b>'+roll+'</b><small>起飞 '+rate+' 次</small>',s.picks.includes(i))).join('')+'</div><div class="dsubmit"><span>已选 '+s.picks.length+' / 2 页</span>'+btn('report','结束共享，开始汇报')+'</div>'
 }
 function edit(){
  return '<p>导师留下三条语音。“第一稿的连拍好。图注得有分母。结论只写这次晴天试飞。”<br>从两稿中逐行选取内容，拼成一份返修稿。</p><div class="drevs"><b>段落</b><b>v1 · 初稿</b><b>v17 · 终稿</b>'+revisions.map(([tag,choices],i)=>'<b>'+tag+'</b>'+choices.map((t,j)=>toggle('edit-'+(i*2+j),t,s.draft[i]===j)).join('')).join('')+'</div><div class="dsubmit"><span>终稿_真的不改了_v'+(s.version+1)+'.docx</span>'+btn('send','发给导师')+'</div>'
 }
 function duel(){
  const i=s.step-2,q=shields[i],used=shields.slice(0,i).map(x=>x[2]);
  return '<div class="dquote"><b>第 '+(i+1)+' 层 · '+q[0]+'</b>　'+q[1]+'</div><p>派一只精灵拆招。成功后它就去拍毕业照了。</p><div class="dteam">'+Object.keys(powers).map(k=>'<button data-act="ally-'+k+'" '+(used.includes(k)?'disabled':'')+'>'+mini[k]+'<b>'+dex[k].name+'</b><span>'+dex[k].move+'</span><small>'+(used.includes(k)?'已离场':powers[k])+'</small></button>').join('')+'</div>'
 }
 function ending(){
  const title=s.deferred?'秋季毕业 · 银杏替我鼓掌':s.errors?'小修通过 · 压线交稿':'准时毕业 · 一遍过';
  return '<div class="dcert"><span>'+(official?'清华园精灵联盟　/　毕业纪念状':'模拟答辩　/　结局预览')+'</span><h3>'+title+'</h3><p>'+(s.deferred?'焦学长拍了两张毕业照。六月那张龟划大师刚出发，秋天这张，它终于把二校门背到了镜头前。':'焦学长递来毕业照。每个人都在看镜头，只有周老师在看你。')+'</p><p>“最后一处修改。”周老师拿起红笔，把组会名单里你的名字从「下周汇报」挪到了「欢迎常回来」。</p><b>导师签名　周一会　✓</b><p>收到附件　毕业照_最终版_听你的.jpg</p></div><div class="finishAct">'+btn('home','回到清华园')+btn('again','重新答辩','soft')+'</div>'
 }
 function draw(){
  store();
  const p=s.step,stage=p<2?p:p<6?2:3;
  const label=['组会','改论文','答辩','毕业'];
  let head=['组会只讲两页','还是第一版好','最后一个问题','最后一个问题 · 续','最后一个问题 · 真','顺手再补个实验？','通过答辩'][p];
  let body='';
  if(s.waiting){
   head='触发延毕 · 下学期见';
   body='<div class="dquote">焦学长把快门按了一半。“没事，银杏黄的时候，我还在这儿。”</div><p>进度保留。秋季开放不限次补交，错题能原地改。'+(s.extra?'补实验发现风速还可以再细分。你决定先给论文划一道边界。':'')+'</p><div class="dsubmit">'+btn('resume','翻到秋季学期 →')+'</div>'
  }else if(p<2)body=p===0?meeting():edit();
  else if(p<5)body=duel();
  else if(p===5)body='<p>周老师已在通过栏打了勾，突然抬头。“顺手把 21 个系两两对战也跑一遍？每组再分晴天和雨天。”</p><div class="dquote">秘书把日历转向你。距离关窗还有 10 分钟。'+(s.extra?'已补的数据收进附录，新的问题继续排队。':'现在扩题会错过本期答辩。')+'</div><div class="finishAct">'+btn('close','写进展望，提交归档')+(s.deferred?'':btn('extend','现在就补，接受延毕','soft'))+'</div>';
  else body=ending();
  const clock=p===6?'已归档':s.deferred?'秋季 · 可反复修订':'本学期还可返工 '+(2-s.errors)+' 次';
  scene.innerHTML='<div class="dtop"><span>'+(official?'正式答辩 · 八章四印已核验':'模拟答辩 · 集齐八章四印可转正式')+'</span><strong>'+clock+'</strong></div><div class="dhero">'+art('prof','周老师')+'<div><div class="dkicker">最终首领　/　主楼答辩室</div><h2>导师 · 周一会</h2><p>“别紧张，今天不开组会。你先把这周做了什么讲一下。”</p><small>搭档　八爪批　·　八支红笔，只有一支能签字</small></div>'+art('octo','八爪批')+'</div><section class="dcard"><div class="dsteps">'+label.map((x,i)=>'<span class="'+(i===stage?'current':i<stage?'cleared':'')+'">'+(i<stage?'✓ ':i+1+' ')+x+'</span>').join('')+'</div><div class="dtitle">《'+paper+'》</div><h3>'+head+'</h3>'+(s.notice?'<div role="status" class="dnote">'+s.notice+'</div>':'')+body+'</section>'+(p<6?'<div class="dfoot">'+(s.deferred?'已到秋季学期，返工不再扣时。':'第二次返工将顺延到秋季，已过阶段保留。')+'　'+(official?'正式记录':'模拟记录不计入正式联赛')+'</div>':'')
 }
 scene.onclick=e=>{const el=e.target.closest('button[data-act]');if(el&&!el.disabled)action(el.dataset.act)};
 function start(){
  entry.onclick=()=>scene.hidden?enter():leave();
  window.addEventListener('hashchange',()=>{if(location.hash==='#defense'&&scene.hidden)enter();else if(location.hash!=='#defense'&&!scene.hidden)leave()});
  if(location.hash==='#defense')enter()
 }
 return {start,enter}
})();
