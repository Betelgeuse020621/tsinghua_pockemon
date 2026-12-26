const fs=require('fs'),path=require('path');
const {levels,dex,matrix}=require('./league-data.cjs');
const bundle=process.argv.includes('--standalone');
const out=bundle?path.resolve(__dirname,'standalone'):__dirname,src=__dirname;
fs.mkdirSync(out,{recursive:true});
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf-8');
const save=(n,t)=>fs.writeFileSync(path.join(src,n),t);
const asset=f=>bundle?'url(data:image/png;base64,'+fs.readFileSync(path.join(__dirname,f)).toString('base64')+')':'url('+f+')';
let css='';
const boxes=[[0,3,494,499],[517,10,495,492],[4,503,506,518],[520,520,502,501],[3,1025,511,505],[526,1032,486,498],
 [2,2,473,506],[493,7,524,502],[17,515,465,500],[492,514,532,501],[4,1025,506,508],[490,1025,530,508]];
function windowCSS([x,y,w,h],W,H,mask=''){
 const k=100/Math.max(w,h);
 return 'height:'+h*k+'%;width:'+w*k+'%;background-size:'+W/w*100+'% '+H/h*100+'%;background-position:'+100*x/(W-w)+'% '+100*y/(H-h)+'%;'+(mask?'clip-path:polygon('+mask+');':'')
}
const cut={4:'0 0,100% 0,100% 71%,100% 71%,100% 100%,0 100%',10:'0 0,100% 0,100% 57%,96% 70%,96% 100%,0 100%',11:'5% 0,100% 0,100% 100%,0 100%,0 73%,6% 53%'};
for(let i=0;i<2;i++)css+='.cast'+i+'{background-image:'+asset('cast-'+(i+1)+'.png')+'}';
for(let i=1;i<=7;i++)css+='.sheet'+i+'{background-image:'+asset('plate-'+i+'.png')+'}';
css+='.bossart{background-image:'+asset('qinghuayuan-advisor.png')+'}';
function person(i){return '<span class="portrait" role="img" aria-label="'+levels[i].name+'"><span class="paint cast'+Math.floor(i/6)+'" style="'+windowCSS(boxes[i],1024,1536,cut[i])+'"></span></span>'}
function monster(id){
 const e=dex[id],art=e.art;
 return '<span class="critter" role="img" aria-label="'+e.name+'"><span class="paint sheet'+art.sheet.match(/(\d)\.png/)[1]+'" style="'+windowCSS(art.box,1254,1254,art.cssClipPolygon)+'"></span></span>'
}
const icons=[
 'M5 32V16H12V11H15L17 7H23L25 11H28V16H35V32H30V24A2.5 2.5 0 0 0 25 24V32H24V21A4 4 0 0 0 16 21V32H15V24A2.5 2.5 0 0 0 10 24V32Z',
 'M13 10H9V32H31V10H27M15 7H25V13H15ZM13 22L18 27L27 17',
 'M6 19Q7 31 20 31Q33 31 34 19ZM13 33H27M9 19Q10 12 14 14Q19 7 24 13Q30 12 31 19M17 8L16 5M24 7L25 4',
 'M20 30Q9 19 20 6Q31 19 20 30ZM16 28Q6 28 5 14Q11 14 15 18M24 28Q34 28 35 14Q29 14 25 18M10 33H30',
 'M5 28H35M7 32V10M33 32V10M7 10Q20 29 33 10M13 17V28M20 20V28M27 17V28M5 32H10M30 32H35',
 'M20 6A14 14 0 1 0 20.1 6ZM20 6V10M20 30V34M6 20H10M30 20H34M14 25L24 12L22 23Z',
 'M9 27L25 7L32 12L16 32ZM10 9L6 14L14 21M26 19L33 26L29 32L21 24M22 11L28 16M13 23L19 28',
 'M5 18L35 6L24 34L17 23L5 18ZM17 23L35 6M17 23L16 31L20 27',
 'M8 23L13 19L18 30L25 10H34M23 21L31 28M31 21L23 28',
 'M9 8H31M20 8L28 25M20 8L12 25M28 21A5 5 0 1 0 28.1 21M10 28Q16 33 21 32',
 'M14 12L6 20L14 28M26 12L34 20L26 28M23 8L17 32',
 'M20 11A11 11 0 1 0 20.1 11ZM16 6H24M20 6V11M27 14L31 10M28 8L33 13M20 22L25 17'
];
function medal(i){
 const v=levels[i],symbol=icons[i];
 return '<svg viewBox="0 0 54 56" class="medal" aria-hidden="true"><path d="M27 55L4 41V15L27 1L50 15V41Z" fill="#daaa54"/><path d="M27 51L7 39V17L27 5L47 17V39Z" fill="'+v.color+'" stroke="#ffe69d" stroke-width="2"/><path transform="translate(7,8)" d="'+symbol+'" fill="none" stroke="#fff6dd" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}
const pad=n=>String(n).padStart(2,'0');
const cast=levels.map((l,i)=>({...l,art:{file:'cast-'+(1+Math.floor(i/6))+'.png',box:boxes[i],clip:cut[i]||null},icon:medal(i)}));
const charts={title:'清华园 · 八馆挑战册',rules:'两关制。机关通过后，按 foes 顺序出战。team 中的精灵每只只用一次，要求每一组 matrix[我方][对手] 都为 2。answer 为唯一的我方顺序。对阵使用院系属性，不模拟完整回合制。',cast,types:Object.fromEntries(Object.entries(dex).map(([id,{art,...rest}])=>[id,rest])),matrix};
save('levels.json',JSON.stringify(charts,null,2));
const styles=levels.map((l,i)=>'.t'+i+'{--tone:'+l.color+'}').join('');
const address=['https://www.tsinghua.edu.cn/zjqh/xyfg/xyjg.htm','https://xsg.tsinghua.edu.cn/info/1003/2288.htm','https://www.tsinghua.edu.cn/ysfwzx/info/1004/1007.htm','https://www.tsinghua.edu.cn/info/1182/46846.htm','https://dag.tsinghua.edu.cn/info/1062/2615.htm'];
const citations=address.map((u,i)=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+['清华校园景观','二校门校史','听涛园','紫操跑道','日晷题铭'][i]+'</a>').join('　');
const nav=levels.map((l,i)=>(i===0?'<h2>八馆巡礼 <span id="medalCount"></span></h2>':i===8?'<h2>期末周 <span id="sealCount"></span></h2>':'')+`<button type="button" data-stage="${i}" class="navItem t${i}">${medal(i)}<span class="label">${l.elite?l.title:l.place}</span><i>${pad(i+1)}</i></button>`).join('');
const options=levels.map((l,i)=>`<option value="${i}">${pad(l.id)}　${l.elite?l.title+'天王':l.place} · ${l.name}</option>`).join('');
const mini=Object.fromEntries(Object.keys(dex).map(k=>[k,monster(k)]));
const emblems=cast.map((l,i)=>medal(i)),portraits=cast.map((l,i)=>person(i));
const howto=['先过各馆机关，再用本馆借出的精灵排阵。每只只能出战一次，每场都要打出双倍伤害。','三座桥、一道影子、一圈接力和一架纸飞机。别把对付航院的雷系提前用掉。','四场分别考查质疑、预测、调试和配速。集齐八枚徽章与四枚印记，领取答辩准考证。'];
const print=howto.map((text,j)=>{
 const group=levels.slice(j*4,j*4+4);
 return `<section class="page"><header class="strip"><div>清华园　 /　挑战手册　　 ${'0'+(j+1)}　·　03</div><h1>${['八馆巡礼　上篇','八馆巡礼　下篇','四大天王　期末周'][j]}</h1><p>${text}</p></header>
 ${group.map((l,h)=>{const i=j*4+h;return `<article class="stripe t${i}"><div class="photo">${person(i)}<b>${l.name}</b><span>${l.role}</span></div><div class="guide">
 <div class="pTitle"><span>${pad(i+1)}</span><h2>${l.elite?l.title+'天王':l.place}</h2><span>${l.elite?l.place:l.title}</span></div>
 <p class="talk">${l.intro}</p>
 <p><b>机关</b>${l.goal}</p><p><b>解法</b>${l.solution}</p>
 <div class="order"><p><b>对方</b>${l.foes.map(k=>dex[k].label).join(' → ')}</p><p><b>我方</b>${l.answer.map(k=>dex[k].label).join(' → ')}</p></div></div>
 <div class="ace">${monster(l.foes.at(-1))}<b>${dex[l.foes.at(-1)].name}</b><p>${dex[l.foes.at(-1)].move}</p><div>${medal(i)}${l.badge}${i<8?'章':'印'}</div></div>
 </article>`}).join('')}
 <footer>清华园精灵　 /　馆主、规则与台词均为虚构　　地标参考　${citations}</footer></section>`
}).join('');
const payload={levels,dex,emblems,portraits,mini,matrix};
let file=read('league-template.html').replace('/*DEFENSE_CSS*/',()=>read('defense.css')).replace('/*DEFENSE_JS*/',()=>read('defense.js'));
for(const [needle,content] of Object.entries({'/*STYLES*/':styles+css,'<!--CITE-->':citations,'<!--NAV-->':nav,'<!--OPTIONS-->':options,'<!--BOOK-->':print,'/*DATA*/':JSON.stringify(payload),'/*GYM*/':read('gym.js'),'/*ELITE*/':read('elite.js')}))file=file.replace(needle,()=>content);
fs.writeFileSync(path.join(out,'qinghuayuan-league.html'),file);
