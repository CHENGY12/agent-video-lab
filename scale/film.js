'use strict';
(()=>{
const $=s=>document.getElementById(s),all=window.library,R=window.results,feature=window.showcase,S=window.snapshot;
const C=window.choice,P=window.policy,X=window.extra;
const takeNames={cg3:'保留 R3',studio:'棚拍',reblock:'重新调度',relief:'旧片浮雕',cycles:'路径追踪'};
for(const v of all)v.push(C[v[0]][1]);
const text=(id,t)=>$(id).textContent=t, opt=(value,name)=>new Option(name,value);
const map=Object.fromEntries(all.map(d=>[d[0],d])),suiteNames={comp:'T2V-CompBench',phy:'PhyGenBench',mat:'VideoPhy',tc:'TC-Bench',eval:'EvalCrafter',vp2:'VideoPhy-2',gen:'GenAI-Bench',count:'自建遮挡计数'};
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=(v,n=2)=>v==null?'—':v.toFixed(n).replace(/^-/,'−');
const signed=(v,n)=>v==null?'—':(v>0?'+':'')+fmt(v,n);
const promptId=()=>new URL(location.href).searchParams.get('id');
const film=$('film'),strip=$('strip'),left=$('left'),right=$('right'),suite=$('suite'),query=$('query'),list=$('caseSelect');
function autoplay(el){const p=el.play();if(p)p.catch(()=>{})}
film.onplay=()=>text('runFilm','Ⅱ');film.onpause=()=>text('runFilm','▶');
$('runFilm').onclick=()=>film.paused?autoplay(film):film.pause();
let lead=feature.lead[0];
film.ontimeupdate=()=>{lead=feature.lead[Math.floor(film.currentTime/2)%feature.lead.length];text('heroId',lead+' ↗');text('heroPrompt',map[lead][2])};
if(!promptId()&&!reduced)autoplay(film);else text('runFilm','▶');
for(const [id,name]of Object.entries(suiteNames))suite.add(opt(id,name));
let filtered=all,index=0,d,active=false,raf,sharp=false,spotlight=true;
const panes=[$('pane0'),$('pane1')],thumbs=[];
for(let i=0;i<6;i++){
 for(const menu of [left,right])menu.add(opt(i,i===5?'自动选片 A':i?'CG  R'+(i-1):'旧版末轮'));
 const b=document.createElement('button'),c=document.createElement('canvas');c.width=192;c.height=108;
 b.append(c,document.createTextNode(i===5?'自选 A':i?'R'+(i-1):'旧版'));b.title='右侧切换到'+b.textContent;
 b.onclick=()=>{if(+left.value===i)left.value=right.value;right.value=i;refresh()};
 $('filmstrip').append(b);thumbs.push(c)
}
left.value=4;right.value=5;
function draw(){
 if(!active||strip.readyState<2||!strip.videoWidth)return;
 const w=strip.videoWidth/6,h=strip.videoHeight;
 function copy(canvas,i){canvas.getContext('2d').drawImage(strip,w*i,0,w,h,0,0,canvas.width,canvas.height)}
 panes.forEach((c,i)=>copy(c,+(i?right:left).value));thumbs.forEach((c,i)=>copy(c,i));
 $('seek').value=strip.currentTime;text('clock',strip.currentTime.toFixed(2)+' / 4 s');
}
function loop(){cancelAnimationFrame(raf);draw();if(!strip.paused)raf=requestAnimationFrame(loop)}
function refresh(){
 [left,right].forEach((select,j)=>{
  const metrics=d[9+Number(select.value)];
  $('meter'+j).innerHTML='匹配 <b>'+fmt(metrics[0],4)+'</b>摄影 <b>'+fmt(metrics[1],1)+'</b>六帧 <b>'+fmt(metrics[2],2)+'</b>';
 });
 thumbs.forEach((c,i)=>c.parentNode.className=i===+left.value?'first':i===+right.value?'selected':'');
 draw();
}
left.onchange=right.onchange=refresh;
strip.onplaying=()=>{text('play','暂停');loop()};strip.onpause=()=>{text('play','播放');draw()};
strip.onloadeddata=()=>{active=true;draw();if(spotlight&&!reduced)autoplay(strip)};
strip.onseeked=draw;strip.oncanplay=draw;strip.onerror=()=>text('quality','此浏览器未能加载预览。下方可下载完整原片。');
$('play').onclick=()=>{if(strip.paused){film.pause();spotlight=true;autoplay(strip)}else strip.pause()};
$('seek').oninput=e=>{strip.currentTime=+e.target.value;draw()};
$('speed').onclick=()=>{const speeds=[1,.5,.25,1.5];strip.playbackRate=speeds[(speeds.indexOf(strip.playbackRate)+1)%speeds.length];text('speed',strip.playbackRate+'×')};
function show(c,go=true){
 if(!c)return;
 d=c;index=filtered.indexOf(c);list.value=d[0];
 text('position',(index+1)+' / '+filtered.length);text('caseId',d[0]);
 text('caseType',suiteNames[d[1]]+' · '+(d[4]?'改写题':d[1]==='count'?'自建题':'原题'));
 text('prompt',d[2]);text('recipe','R3  /  '+[d[5],d[6].replaceAll('|',' + '),d[7]].filter(Boolean).join(' · ')+'　　A  /  '+takeNames[C[d[0]][0]]);
 $('takeLink').replaceChildren();
 const paths=['cg3','studio','reblock','relief','cycles'];
 $('takeRanks').innerHTML=table(['方案','五帧均值','最弱帧','风格差','运动量','帧间相似','综合分'],window.takes[d[0]].map((x,i)=>[paths[i]===C[d[0]][0]?'<b class="aqua">✓ '+takeNames[paths[i]]+'</b>':takeNames[paths[i]],...x.map((u,j)=>fmt(u,[4,4,2,2,3,5][j]))]));

 if(C[d[0]][2])$('takeLink').innerHTML='<a href="cycles/'+d[0]+'.mp4">打开路径追踪候选原片 ↗</a>';
 if(X.retakes[d[0]]){const btn=document.createElement('button');btn.textContent='查看失败后的专项返工 ↓';btn.onclick=()=>{chooseRetake(d[0],true);$('retakes').scrollIntoView()};$('takeLink').append(btn)}

 for(const e of [left,right])e.options[0].text='旧版 R'+d[8];
 sharp=feature.focus.includes(d[0]);
 text('quality',(sharp?'原尺寸对照 · 每格 512 × 288，12 fps':'轻量对照 · 每格 192 × 108，8 fps')+'　原片包 '+R.archives[d[1]].file);
 strip.pause();active=false;spotlight=go;
 for(const c of [...panes,...thumbs])c.getContext('2d').clearRect(0,0,c.width,c.height);
 strip.src=(sharp?'focus/':'bank/')+d[0]+'.mp4';strip.load();text('speed','1×');refresh();
 if(go){film.pause();const u=new URL(location.href);u.searchParams.set('id',d[0]);u.hash='viewer';history.replaceState(null,'',u)}
}
function filter(defaultId,go=true){
 const needle=query.value.trim().toLowerCase();
 filtered=all.filter(v=>(!suite.value||v[1]===suite.value)&&(!needle||[v[0],v[2],v[3],v[5],v[6],takeNames[C[v[0]][0]],C[v[0]][0],C[v[0]][2]?'Cycles 候选':''].join(' ').toLowerCase().includes(needle)));
 const frag=document.createDocumentFragment();
 for(const v of filtered)frag.append(opt(v[0],v[0]+'  '+v[2].slice(0,75)));
 list.replaceChildren(frag);
 for(const e of [list,$('shuffle'),$('prev'),$('next')])e.disabled=!filtered.length;
 if(!filtered.length){list.add(opt('','没有匹配的题目'));text('position','无匹配');strip.pause();return}
 show(filtered.find(v=>v[0]===defaultId)||filtered[0],go)
}
function jump(id){suite.value='';query.value='';filter(id);$('viewer').scrollIntoView()}
$('heroId').onclick=()=>jump(lead);
list.onchange=()=>show(map[list.value]);suite.onchange=()=>{query.value='';filter()};let timer;
query.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>filter(),180)};
function advance(n){show(filtered[(index+n+filtered.length)%filtered.length])}
$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);$('shuffle').onclick=()=>advance(filtered.length<2?0:1+Math.floor(Math.random()*(filtered.length-1)));
$('share').onclick=async()=>{const u=new URL(location.href);u.searchParams.set('id',d[0]);u.hash='viewer';try{await navigator.clipboard.writeText(u.href);text('share','已复制 ✓');setTimeout(()=>text('share','复制本题链接 ↗'),1700)}catch{window.prompt('本题链接',u.href)}};
for(const [id,desc]of Object.entries({M0302:'雨滴与波纹',G00519:'两颗苹果',P0038:'苹果上的水滴',E0133:'三人滑板',K0645:'错认扫地机',G01460:'六只纸箱'})){
 const el=document.createElement('button');el.innerHTML='<img loading="lazy" src="stills/'+id+'.webp" alt="">'+desc+' ↗';el.onclick=()=>jump(id);$('quick').append(el)
}
const start=(map[promptId()]||[])[0]||'G00519';filter(start,!!promptId());
if(promptId())requestAnimationFrame(()=>$('viewer').scrollIntoView({behavior:'instant'}));
new IntersectionObserver(entries=>{for(const e of entries){if(e.target===film&&!e.isIntersecting)film.pause();if(e.target!==film){if(e.isIntersecting&&!spotlight&&!reduced){spotlight=true;autoplay(strip)}else if(!e.isIntersecting&&!strip.paused)strip.pause()}}},{threshold:.1}).observe(film);
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!spotlight&&!reduced){spotlight=true;autoplay(strip)}else if(!e.isIntersecting&&!strip.paused)strip.pause()},{threshold:.1}).observe($('players'));
const labels={style:'摄影风格差',clip:'图文匹配',judge:'六帧评分',adjacent:'相邻帧相似度',tc_margin:'转场方向',tc_success:'转场完成 %',tc_score:'断言均分 %',tc_main:'主要断言 %',clip_score:'官方 CLIP',clip_temp_score:'官方时序 CLIP',r1:'R@1 %',r5:'R@5 %',retrieval:'8 帧匹配',sa:'语义 SA',pc:'物理 PC',avg:'均值',joint:'联合通过 %',count:'宽阈值帧命中 %',strict:'严阈值帧命中 %',count_all:'宽阈值整段 %',strict_all:'严阈值整段 %',spatial:'空间',motion:'运动',numeracy:'计数'};
const labelVersion=v=>v==='selected'?'自动选片 A':v==='oldFinal'?'旧版末轮':v.startsWith('old')?'旧版 R'+v[3]:v.startsWith('cg')?'CG R'+v[2]:v;
const groups={seven:'七套公开原题',five:'前五套原题',...suiteNames,numeracy:'组合 · 计数',spatial:'组合 · 空间',motion:'组合 · 运动',adapted:'改写题'};
const digits=m=>['clip','retrieval','adjacent','tc_margin','clip_score','clip_temp_score','numeracy','spatial','motion'].includes(m)?4:2;
for(const [g,n]of Object.entries(groups))$('cohort').add(opt(g,n+' · '+R.groups[g].n));
function reset(){
 const g=R.groups[$('cohort').value],m=$('measure').value||'clip';$('measure').replaceChildren();
 for(const s of g.metrics)if(g.rows.filter(r=>r[s]!=null).length>1)$('measure').add(opt(s,labels[s]));
 if([...$('measure').options].some(o=>o.value===m))$('measure').value=m;chart()
}
function chart(){
 const key=$('cohort').value,g=R.groups[key],m=$('measure').value,n=digits(m);
 const names=['旧末轮','R0','R1','R2','R3'],v=g.rows.slice(-5).map(d=>d[m]),a=v.filter(x=>x!=null);
 const mn=Math.min(...a),mx=Math.max(...a),range=mx-mn||1,y=x=>190-(x-mn)/range*125,X=j=>58+j*101;
 let svg='<svg viewBox="0 0 520 252" role="img" aria-label="'+labels[m]+'，'+v.map((u,i)=>names[i]+' '+fmt(u,n)).join('，')+'">';
 [65,127,190].forEach(h=>svg+='<path d="M16 '+h+'H504" stroke="#334041" stroke-dasharray="3 5"/>');
 if(v[0]!=null)svg+='<path d="M58 '+y(v[0])+'H480" stroke="#ffb480" opacity=".55" stroke-dasharray="5 5"/>';
 v.forEach((u,i)=>{
  let color=i?'#93f3cb':'#ffb480',h=u==null?127:y(u);
  if(i>1&&u!=null&&v[i-1]!=null)svg+='<path d="M'+X(i-1)+' '+y(v[i-1])+'L'+X(i)+' '+h+'" stroke-width="3" stroke="'+color+'"/>';
  if(u!=null)svg+='<circle cx="'+X(i)+'" cy="'+h+'" r="6" stroke="#141a1b" stroke-width="2" fill="'+color+'"/>';
  svg+='<text text-anchor="middle" x="'+X(i)+'" y="'+(h-15)+'" fill="'+color+'" font-family="monospace" font-size="18">'+fmt(u,n)+'</text><text text-anchor="middle" x="'+X(i)+'" y="234" fill="#bcc9c6" font-size="15">'+names[i]+'</text>'
 });
 $('viz').innerHTML=svg+'</svg>';
 const change=R.changes.filter(t=>t.group===key&&t.metric===m&&t.a==='cg3'&&t.b!=='cg2');
 $('effect').innerHTML=change.map(t=>'R3 相对'+labelVersion(t.b)+'　<b>'+signed(t.delta,n+1)+'</b>　95% 区间 ['+fmt(t.lo,n+1)+', '+fmt(t.hi,n+1)+']').join('<br>')+'<p class="fine">同题配对，按题有放回抽样 5,000 次。纵向范围按当前指标调整。未覆盖整组的分项不显示均值。</p>'
}
$('cohort').onchange=reset;$('measure').onchange=chart;reset();
function table(headers,rows){
 return '<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+((r[0].startsWith('CG ')||r[0]==='自动选片 A')?'cg':r[0].startsWith('旧版')?'old':'')+'">'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function background(i){
 $('bgImg').src='background_examples_r'+i+'.jpg';
 [0,3].forEach(j=>$('bg'+j).classList.toggle('selected',i===j))
}
$('bg0').onclick=()=>background(0);$('bg3').onclick=()=>background(3);
const cond=['完整场景','中性背景','仅底图','编码解码后'];
$('background').innerHTML=table(['摄影风格差','R0','R3','R3 − R0'],cond.map((c,i)=>[c,fmt(S.back[0][i]),fmt(S.back[1][i]),signed(S.back[1][i]-S.back[0][i],2)]))+'<p class="fine">表中只汇总七套公开原题各 32 道，共 224 道。R3 原帧与中性背景相差 10.22，编码再解码也改变了 7.03。风格分对画面处理很敏感。</p>';
const intro={gen:'同一套 799 条文本作为检索候选，每段取八帧。R@1 为正确文本排第一的比例。公开模型使用存档视频重新打分，包含非公开架构的参照系统。这是本地检索实验。',mat:'使用作者发布的 VideoCon-Physics 语义与物理概率，均乘 100。四个扩散模型沿用公布的逐条结果。只保留与旧版数据对齐的 268 道共同题。',vp2:'语义和物理常识各自达到 4/5 记通过，联合要求两者同时通过。公开模型引用作者逐视频自动评审。579 道题使用相同 ID，各系统的生成参数、提示增强和片长可能不同。',comp:'每一列各有 200 道独立原题，分值 0 至 1。新版与旧版采用同一评测实现。其余行为论文中报告的整列结果。R3 的运动绑定比初稿高 0.0764，和旧版差 −0.0194，配对区间跨过零。35 道双物体题中有 14 道的掩码目录顺序和标注相反。按名称对齐后为 0.6302，仅作敏感性检查。'};
const tabnames={gen:'GenAI · 检索',mat:'VideoPhy',vp2:'VideoPhy-2',comp:'组合能力'};
function panel(name){
 for(const el of $('tabs').children)el.classList.toggle('selected',el.dataset.key===name);
 let a=R.panels[name];
 if(a&&X.panelA[name])a={...a,rows:[...a.rows.slice(0,5),X.panelA[name],...a.rows.slice(5)]};
 if(name==='comp'){
  const cols=['spatial','motion','numeracy'];
  a={n:'3 × 200',cols,rows:['old3','cg0','cg1','cg2','cg3'].map(version=>({version,...Object.fromEntries(cols.map(c=>[c,R.groups[c].rows.find(v=>v.version===version)[c]]))})).concat(S.paper)}
 }
 if(!a)return;
 text('panelTitle',suiteNames[name]+'　/　'+a.n+' 题');
 $('table').innerHTML=table(['系统',...a.cols.map(c=>labels[c])],a.rows.map(r=>[labelVersion(r.version),...a.cols.map(c=>fmt(r[c],digits(c)))]));
 text('panelNote',intro[name]+'　横线表示未完成该组、未报告或无法评测。')
}
for(const [id,name] of Object.entries(tabnames)){const a=document.createElement('button');a.textContent=name;a.dataset.key=id;a.onclick=()=>panel(id);$('tabs').append(a)}
panel('vp2');
$('ecRows').innerHTML=table(['EvalCrafter','画质','语义','运动','时序','总分'],X.axes.map(r=>[r[0].replace('Previous','旧版'),...r.slice(1).map(x=>fmt(x))]))+'<p class="fine">本地行按 623 条未改写的元数据题汇总，公开行按 EvalCrafter 当时榜单，名称后是年和月。17 项均已复算，第二次修改时总分最高。共用同一组参考图后，R3 总分较旧版高 13.18 分，单项 SD-Score 下降 0.0082。仅看 536 道文本逐字匹配题，R3 总分高 13.08 分。</p>';
$('phyRows').innerHTML=table(['PhyGenBench','旧版 R3','R0','R1','R2','R3','Kling'],X.phy.map((r,i)=>[i?'多帧':'单帧',...r.slice(1).map(x=>fmt(x,3))]))+'<p class="fine">每列 160 题，0 至 3 分。单帧和多帧比初稿分别提高 0.238 和 0.194 分，两项仍低于旧版。Kling 取自上游逐题记录。缺少整段视频评估所需的受限权重，无法合成总分。</p>';

const dest='https://github.com/CHENGY12/agent-video-lab/releases/download/study-05/';
$('download').innerHTML=table(['题库','总题数','原题','原片','评测覆盖','下载'],Object.entries(suiteNames).map(([k,name])=>{const arc=R.archives[k];return [name,arc.prompts,k==='count'?'自建':R.groups[k].n,arc.clips,S.status[k],'<a href="'+dest+arc.file+'">'+Math.round(arc.bytes/1e6)+' MB ↓</a>']}));
$('status').innerHTML='本次快照中，统一 CLIP 覆盖全部 32,808 段。六帧本地评分完成 '+S.rating.toLocaleString('en-US')+' / 16,580 条。组合基准和 EvalCrafter 按四轮均完整的分项计。PhyGenBench 整段权重仍受限。TC-Bench 使用替代评审。抽样、检测和检索任务不能相加成一个总分。<a href="archives.json">原片包校验值 ↗</a>';

const inks=['#617b83','#96efca','#73addd','#f9b680','#f1f088'];
for(const [j,key] of Object.keys(takeNames).entries()){
 const n=P.mix[key]||0,swatch=document.createElement('div'),b=document.createElement('button');
 swatch.style.flex=n+' 1 0px';swatch.style.background=inks[j];swatch.title=takeNames[key]+' '+n;
 $('mixbar').append(swatch);b.innerHTML='<i style="background:'+inks[j]+'"></i>'+takeNames[key]+'<b>'+n.toLocaleString('en-US')+'</b>';
 b.onclick=()=>{suite.value='';query.value=takeNames[key];filter();$('viewer').scrollIntoView()};b.disabled=!n;$('methods').append(b)
}
const ci=(o,n=2)=>signed(o.delta,n)+' ['+signed(o.lo,n)+', '+signed(o.hi,n)+']';
const z=P.groups.seven.cg3,prev=P.groups.seven.prev;
$('verdict').innerHTML='4,066 道公开原题上，六帧符合度从 <b>'+fmt(z.judge.reference)+'</b> 变为 <b class="aqua">'+fmt(z.judge.selected)+'</b> / 4。'+z.judge.higher.toLocaleString('en-US')+' 题上升，'+z.judge.lower.toLocaleString('en-US')+' 题下降，'+z.judge.equal.toLocaleString('en-US')+' 题持平。相对旧版末轮，自动选片的图文匹配差为 '+signed(prev.clip.delta,4)+'。<br>撤回旧片复用后，符合度增幅只剩 <b>0.054</b>。进一步要求五帧摄影风格不下降，符合度和摄影分分别提高 <b>0.024</b> 与 <b>0.71</b>。';
$('policyTable').innerHTML=table(['相对 R3 · 95% 区间','换片数','六帧符合度 Δ','图文匹配 Δ','摄影风格差 Δ'],Object.entries(X.sensitivity).map(([k,v],i)=>[['自动选择 A','撤回旧片复用','再撤回风格下降'][i],v.judge.switch,ci(v.judge),ci(v.clip,4),ci(v.style)]));
$('guardTable').innerHTML=table(['全量分项','固定 R3','自动选择 A','撤回复用','再限制风格'],X.guard.map(([name,...r])=>[name,...r.map(u=>fmt(u))]))+'<p class="fine">VideoPhy 用 344 题的语义与物理概率均值，VideoPhy-2 用 591 题的联合通过率。TC 使用 150 题的本地断言评审。撤回某方案时直接回到该题的 R3。</p>';
$('routeSuites').innerHTML=table(['公开原题','换片数','自动选片 A','六帧符合度 Δ','图文匹配 Δ'],Object.keys(suiteNames).filter(k=>k!=='count').map(k=>{let x=P.groups[k];return [suiteNames[k],x.switch+' / '+x.n,fmt(x.cg3.judge.selected),ci(x.cg3.judge),ci(x.cg3.clip,4)]}));
$('routeSpecial').innerHTML=table(['同题全量','R3','自动选择 A','口径'],X.scores.map(([name,v,u,note])=>[name,fmt(v),fmt(u),note]))+'<p class="fine">TC-Bench 沿用原断言与聚合规则，以本地 Qwen 代评。遮挡计数以紫色像素连通域为准。指标含义及限制见报告。</p>';
const filmB=$('retake'),retakeNames={K0645:'向右清扫',K0646:'向左清扫',K1149:'碰墙转向',V0556:'米色墙漆',M0298:'蓝绿墙漆',V0557:'木梯上色',V0558:'金属围栏'};
function chooseRetake(k,play){
 for(const b of $('retakeMenu').children)b.classList.toggle('selected',b.dataset.key===k);
 filmB.pause();filmB.src='retakes/'+k+'-pair.mp4';filmB.load();
 text('takePrompt',k+'　/　'+map[k][2]);
 const a=C[k][1],b=X.retakes[k];
 $('takeMetrics').innerHTML=['六帧符合度','图文匹配','摄影风格差'].map((t,j)=>{const q=[2,0,1][j],n=q===0?4:2;return '<span>'+t+'　'+fmt(a[q],n)+' → '+fmt(b[q],n)+'</span>'}).join('')+'<a href="retakes/'+k+'.mp4" download>下载返工原片 ↓</a>';
 text('takeNote',k[0]==='K'?'按底盘位置隐藏碎屑，用分段轨迹模拟碰撞与转向。侧刷单独旋转，没有模拟气流或吸力。':'根据滚筒位置写入漆层遮罩，修改反射粗糙度和表面凹凸。使用预设接触轨迹，未模拟真实液体流动。');
 if(play){strip.pause();autoplay(filmB)}
}
for(const [k,name] of Object.entries(retakeNames)){const b=document.createElement('button');b.textContent=name;b.dataset.key=k;b.onclick=()=>chooseRetake(k,true);$('retakeMenu').append(b)}
chooseRetake('K0645',false);
new IntersectionObserver(([e])=>{if(!e.isIntersecting)filmB.pause();else if(!reduced)autoplay(filmB)},{threshold:.25}).observe(filmB);
for(const [name,label] of Object.entries({selected:'选片 A',studio:'棚拍',reblock:'重新调度',relief:'旧片浮雕',cycles:'路径追踪'})){
 const a=document.createElement('a');a.href=dest+'adaptive-'+name+'.zip';a.textContent=label+' · '+(name==='cycles'?'29':'4,550')+' 片 ↓';$('alternates').append(a)
}
})();
