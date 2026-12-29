"use strict";
const $=id=>document.getElementById(id),E=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const {groups,items,refs,reviews}=study, names={all:'原题合计',comp:'T2V-CompBench',eval:'EvalCrafter',tc:'TC-Bench',phy:'PhyGenBench',mat:'VideoPhy'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,fmt=x=>x.toLocaleString('en-US'),sign=(n,d=3)=>(n>0?'+':'')+n.toFixed(d);
const release='https://github.com/CHENGY12/agent-video-lab/releases/download/full-v1/';
const sets={
comp:['t2v-compbench',1400,645,'七类各 200 题，含 1 道改写。利用对象、数量、关系和方向等分解标注辅助生成。使用统一模型匹配分与 CLIP，未跑官方全套评分。'],
eval:['evalcrafter',700,336,'含 77 道改写。复现官方两个 CLIP 组件，另测 OCR。50 道文字题均使用文字标签排版，五帧全读对的题数依次为 6、9、6、6。'],
tc:['tc-bench',150,45,'覆盖文生视频任务。每轮对 1,189 条官方断言改用本地模型作答。600 条变化完成断言的通过率从 57.8% 升到 62.8%。'],
phy:['phygenbench',160,46,'按提示中的物理事件编排二维场景。独立物理问答中，模型判断画面呈现合理过程的比例从 25.6% 升到 38.1%。'],
mat:['videophy',344,88,'将公开表 3,360 行按描述去重，覆盖 344 条。物理问答通过率从 26.7% 升到 32.0%。整体匹配分变化的区间包含零。']};
$('suites').innerHTML=Object.entries(sets).map(([s,[f,n,size,note]])=>'<div class="suiteRow"><div><h3>'+names[s]+'</h3><a href="'+refs[s]+'">上游题库 ↗</a></div><div><b>'+fmt(n)+' × 4</b><small>'+fmt(n*4)+' 条视频</small></div><p>'+note+'</p><a href="'+release+f+'.zip">'+size+' MB ↓</a></div>').join('');
const explain={judge:'Qwen2.5-VL 对六帧的题意匹配评分，范围 0–4。原题合计的第二次修改增幅最大，第三次仍有提升。单题的小幅波动可能来自模型。',clip:'CLIP ViT-B/32 对 48 帧分别计算图文余弦相似度后取均值。统一采用图像归一化。EvalCrafter 原始预处理的两项分数另列在明细中。',mad:'相邻帧各通道绝对像素差的平均值，像素范围 0–255。相机移动、物体动作和闪烁都会改变它，数值高低无法单独判断质量。'};
let selected='all',metric='judge';
function chart(){
 const rec=groups[selected].metrics[metric],m=rec.means,n=metric==='clip'?4:3;
 $('metricExplain').textContent=explain[metric];$('trackTitle').textContent=names[selected];$('trackN').textContent=fmt(rec.n)+' 行 · R0 → R3';
 const lo=Math.min(...m),hi=Math.max(...m),span=Math.max(hi-lo,1e-5),xs=[51,205,359,513],ys=m.map(x=>163-102*(x-lo)/span);
 const pts=m.map((_,i)=>[xs[i],ys[i]].join(',')).join(' ');
 $('plot').innerHTML='<svg viewBox="0 0 564 239" aria-label="四轮均值 '+m.map(v=>v.toFixed(n)).join('、')+'" role="img"><defs><linearGradient id="fade" x2="0%" y2="100%"><stop stop-color="#c4ff61" stop-opacity=".23"/><stop offset="1" stop-color="#c4ff61" stop-opacity="0"/></linearGradient></defs>'+
 [48,95,142,189].map(y=>'<path d="M 18 '+y+'H546" stroke="#303b40" stroke-dasharray="3 5"/>').join('')+
 '<polygon points="51,197 '+pts+' 513,197" fill="url(#fade)"/><polyline fill="none" points="'+pts+'" stroke="#c4ff61" stroke-width="3" stroke-linejoin="round"/>'+
 m.map((v,i)=>'<g text-anchor="middle" font-family="monospace"><circle r="6" stroke="#c4ff61" stroke-width="3" fill="#10181b" cx="'+xs[i]+'" cy="'+ys[i]+'"/><text font-size="21" x="'+xs[i]+'" y="'+(ys[i]-20)+'" fill="#edf4f0">'+v.toFixed(n)+'</text><text font-size="16" x="'+xs[i]+'" y="221" fill="#acb9bd">R'+i+'</text></g>').join('')+'</svg>';
 $('steps').innerHTML=rec.steps.map((d,i)=>'<div title="95% CI '+d.ci.map(k=>k.toFixed(n)).join(' … ')+'">R'+i+' → R'+(i+1)+'<b>'+sign(d.delta,n)+'</b></div>').join('');
 const rows=Object.keys(names).map(k=>[k,groups[k].metrics[metric]]),extent=Math.max(...rows.flatMap(([_,d])=>d.ci.map(Math.abs)))*1.04,at=v=>50+50*v/extent;
 $('intervals').innerHTML=rows.map(([k,d])=>'<button class="band '+(k===selected?'active':'')+'" data-set="'+k+'" title="'+names[k]+' · 95% CI ['+d.ci.map(v=>v.toFixed(n)).join(', ')+']"><span>'+names[k]+'</span><span class="axis"><i style="left:'+at((d.ci[0]+d.ci[1])/2)+'%;width:'+(at(d.ci[1])-at(d.ci[0]))+'%"></i><b style="left:'+at(d.delta)+'%"></b></span><span>'+sign(d.delta,n)+'</span></button>').join('');
 document.querySelectorAll('.band').forEach(b=>b.onclick=()=>{selected=b.dataset.set;chart()});
 const directions=[[rec.wins,'上升','#c4ff61'],[rec.ties,'持平','#84979e'],[rec.losses,'下降','#ff9e84']];
 $('bar').innerHTML=directions.map(([count,_,c])=>'<div style="flex:'+count+';background:'+c+'"></div>').join('');
 $('barlabel').innerHTML=directions.map(([count,label,c])=>'<span style="color:'+c+'">'+label+' '+fmt(count)+' 行</span>').join('');
 document.querySelector('.bands p').textContent='95% 区间 ['+rec.ci.map(v=>v.toFixed(n)).join(', ')+']　点选行切换题库，虚线为零。';
}
document.querySelectorAll('#metric button').forEach(b=>b.onclick=()=>{metric=b.dataset.k;document.querySelectorAll('#metric button').forEach(z=>z.classList.toggle('on',z===b));chart()});chart();
const demos=[['K0237','秋叶飘落'],['P0065','水面与倒影'],['E0471','月亮的表情'],['T0115','雪融花开'],['M0323','门的开合']];
let heroIndex=0;
function watch(v,b){
 const btn=$(b),el=$(v);
 el.onpause=()=>{btn.textContent='▶';btn.setAttribute('aria-label','播放')};
 el.onplay=()=>{btn.textContent='Ⅱ';btn.setAttribute('aria-label','暂停')};
 btn.onclick=el.onclick=()=>el.paused?el.play().catch(()=>{}):el.pause();
}
watch('heroVid','heroPlay');watch('sample','play');
function demo(i){
 heroIndex=i;const [k,s]=demos[i],v=$('heroVid');
 $('heroName').textContent=s+'　↘';$('heroID').textContent=k;v.src='full/compare/'+k+'.mp4';
 $('heroName').onclick=()=>pick(k);$('heroPlay').textContent='▶';
 if(!reduced)v.play().catch(()=>{});
 document.querySelectorAll('#heroChoices button').forEach((b,j)=>b.classList.toggle('on',i===j));
}
demos.forEach(([k,s],i)=>{let b=document.createElement('button');b.onclick=()=>demo(i);b.setAttribute('aria-label',s);b.title=s;$('heroChoices').append(b)});demo(0);
const v=$('sample'),suite=$('suite'),trend=$('trend'),query=$('query'),scrub=$('scrub');
let visible=items,index=0,focusID='',inView=false,userPaused=reduced;
suite.innerHTML='<option value="all">五套数据</option>'+Object.keys(sets).map(k=>'<option value="'+k+'">'+names[k]+'</option>').join('');
$('bookmarks').innerHTML=[...demos,['K1400','评委漏看'],['T0050','风车与灯塔'],['K0353','拼字失败']].map(([id,s])=>'<button data-case="'+id+'">'+s+'</button>').join('');
document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{pick(b.dataset.case);if(b.closest('.caution'))$('explore').scrollIntoView()});
function clock(){
 const frame=Math.min(47,Math.floor(v.currentTime*12+1e-4))||0;scrub.value=frame;
 $('clock').textContent=String(frame+1).padStart(2,'0')+' / 48';
}
v.ontimeupdate=v.onseeked=clock;
function tick(){if(!v.paused){clock();requestAnimationFrame(tick)}}
v.addEventListener('play',()=>requestAnimationFrame(tick));
for(let b of [v,$('play')])b.addEventListener('click',()=>{userPaused=v.paused});
scrub.oninput=()=>{v.pause();userPaused=true;v.currentTime=(Number(scrub.value)+.25)/12;clock()};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if($('screen').requestFullscreen)$('screen').requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()};
function update(){
 const t=visible[index],n=visible.length;
 $('pos').textContent=n?fmt(index+1)+' / '+fmt(n):'0 / 0';
 for(const k of ['prev','next','random','play','scrub','full'])$(k).disabled=!n;
 document.querySelectorAll('#bookmarks button').forEach(b=>b.classList.toggle('on',b.dataset.case===t?.i));
 if(!t){v.pause();v.removeAttribute('src');v.load();$('prompt').textContent='没有匹配的题目，请更换关键词或重置筛选。';for(const k of ['type','rounds','annotation','clipMeta'])$(k).textContent='';$('detail').querySelector('.actions').hidden=true;focusID='';return}
 $('detail').querySelector('.actions').hidden=false;focusID=t.i;
 const k=t.i;v.src='full/compare/'+k+'.mp4';if(inView&&!userPaused)v.play().catch(()=>{});
 $('clipMeta').textContent=k+'　/　'+names[t.s];$('prompt').textContent=t.p;$('type').textContent=(t.a?'改写题 · 单独统计':'原题')+'　/　'+t.c.replaceAll('_',' ');
 $('rounds').innerHTML='<div class="scoreline"><span>轮次</span><span>匹配分</span><span>CLIP</span><span>帧差</span></div>'+t.j.map((x,i)=>'<div class="scoreline"><span>R'+i+'</span><span>'+x.toFixed(3)+'</span><span>'+t.l[i].toFixed(4)+'</span><span>'+t.m[i].toFixed(2)+'</span></div>').join('');
 const keep=t.d.map((r,i)=>r===i?'':'R'+i+' 与 R'+r+' 画面一致').filter(Boolean);
 const rev=reviews[k+'-r3'];
 $('annotation').innerHTML='末版匹配分变化 <strong style="color:'+(t.v<0?'var(--down)':'var(--accent)')+'">'+sign(t.j[3]-t.j[0])+'</strong>　'+keep.join('。')+(rev?'<br>独立复核 A · '+E(rev.a.reason)+'<br>独立复核 B · '+E(rev.b.reason):'');
 $('orig').href=release+sets[t.s][0]+'.zip';$('copy').href='#case-'+k;
}
function filter(k=''){
 const q=query.value.toLowerCase().trim();
 visible=items.filter(t=>(suite.value==='all'||suite.value===t.s)&&(trend.value==='all'||({up:t.v>0,down:t.v<0,same:t.v===0,adapt:t.a,review:!!reviews[t.i+'-r0']})[trend.value])&&(!q||(t.i+' '+t.p+' '+t.c).toLowerCase().includes(q)));
 index=Math.max(0,visible.findIndex(t=>t.i===k));update()
}
function pick(k){suite.value=trend.value='all';query.value='';filter(k)}
function fromURL(){let m=location.hash.match(/^#case-([KPTME]\d{4})$/);if(m&&items.some(x=>x.i===m[1])){pick(m[1]);$('explore').scrollIntoView({behavior:'instant'});return true}}
window.addEventListener('hashchange',fromURL);
suite.onchange=trend.onchange=query.oninput=()=>filter();$('reset').onclick=()=>pick(demos[0][0]);
function step(d){index=(index+d+visible.length)%visible.length;update()}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('random').onclick=()=>step(1+Math.floor(Math.random()*Math.max(1,visible.length-1)));
if(!fromURL())pick(demos[0][0]);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(!inView)v.pause();else if(focusID&&!userPaused)v.play().catch(()=>{})},{threshold:.1}).observe($('screen'));
