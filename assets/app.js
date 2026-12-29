"use strict";
const $=id=>document.getElementById(id), {sets,stats,vb,sources}=STUDY;
const fmt=(x,n=1)=>Number(x).toFixed(n).replace(/\.0+$/,'');
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const names={...Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.name])),vb:'VBench v1',all:'四组开放题'};
const examples=['C03','P01','T08','M05','C06','P07'];
const all=Object.values(sets).flatMap(s=>s.tasks);
const get=id=>all.find(t=>t.id===id);
let ix=0, rotating=!reduce;
const hero=$('show');
function show(k){
 ix=(k+examples.length)%examples.length;
 const t=get(examples[ix]);
 hero.poster='assets/'+t.id+'.jpg';hero.src='media/'+t.id+'-r2.mp4';
 $('now').textContent=t.id+'　'+t.title+'  ↘';$('now').onclick=()=>pickId(t.id);
 $('seq').textContent='0'+(ix+1)+' / 0'+examples.length+'　· R2';
 $('steps').innerHTML=examples.map((z,i)=>`<button aria-label="样片 ${get(z).title}" class="${i===ix?'on':''}" data-num="${i}"></button>`).join('');
 if(rotating)hero.play().catch(()=>{$('flip').textContent='▶'});
}
function reelPlaying(yes){rotating=yes;yes?hero.play().catch(()=>{}):hero.pause();$('flip').textContent=yes?'Ⅱ':'▶'}
$('steps').onclick=e=>{if(e.target.dataset.num!==undefined)show(+e.target.dataset.num)};
$('next').onclick=()=>show(ix+1);$('prev').onclick=()=>show(ix-1);$('flip').onclick=()=>reelPlaying(hero.paused);
show(0);if(reduce)reelPlaying(false);
let heroOn=true;
new IntersectionObserver(r=>{heroOn=r[0].isIntersecting;if(rotating){if(heroOn)hero.play().catch(()=>{});else hero.pause()}},{threshold:0}).observe(hero);
setInterval(()=>{if(rotating&&heroOn&&!document.hidden&&!hero.paused)show(ix+1)},8200);
const m=stats.all.check, o=stats['ocr-test'].pass, b=stats['pool-extra'].pass;
function graph(k,title,sub,a,explain,id,clr){
 let x=i=>32+244*i/(a.values.length-1), y=v=>142-1.06*v;
 let path=a.values.map((v,i)=>(i?'L':'M')+x(i)+','+y(v)).join(' ');
 let grid=[0,50,100].map(v=>`<path d="M15,${y(v)}H294" stroke="#314045" stroke-dasharray="3 5"/>`).join('');
 let points=a.values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="${clr}" stroke="#11191c" stroke-width="2"/><text x="${x(i)}" y="${y(v)-12}" fill="${clr}" font-size="15" font-weight="bold">${fmt(v)}%</text><text x="${x(i)}" y="164" fill="#acbbbe" font-size="12">R${i}</text>`).join('');
 return `<article class="metric" style="--accent:${clr}"><div class="legend">${k}　/　${sub}</div><h3>${title}</h3><svg viewBox="0 0 308 179" role="img" aria-label="${a.values.map((v,i)=>'R'+i+' '+fmt(v)+'%').join('，')}" font-family="Arial" text-anchor="middle"><defs><linearGradient id="fade${k}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="${clr}" stop-opacity=".18"/><stop offset="1" stop-color="${clr}" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${path} L276,142 H32Z" fill="url(#fade${k})"/><path d="${path}" fill="none" stroke="${clr}" stroke-width="2.6" stroke-linejoin="round"/>${points}</svg><p>${explain}</p><a href="#viewer" data-go="${id}">看 ${id} 的各个版本 ↘</a></article>`
}
const delta=m.deltas.at(-1);
$('graphs').innerHTML=graph('A','画面检查项通过率','33 道开放题',m,'每题三项，取两位模型评审的均值。首末版对比，'+delta.wins+' 题上升、'+delta.ties+' 题持平、'+delta.losses+' 题下降。','M03','#ceff66')+
 graph('B','五帧文字全部读对','40 道留出题',o,'全画面 OCR 通过数为 8、18、19。第二次修改有 2 题转好，1 题退步，净增 1 题。','E0535','#82beff')+
 graph('C','按时进指定角袋','48 个新布局',b,'通过数为 12、36、36、48。R2 搜索球速，R3 加入瞄准角修正。只有这一组做了第三轮修改。','X03','#ffb270');
const loose=stats.all.agreement;
$('conclusion').innerHTML=`<b>怎么读这三条线</b>　首稿到第二轮，开放题检查通过率增加 ${fmt(delta.mean)} 个百分点，配对重采样区间为 [${delta.ci.map(v=>fmt(v)).join('，')}]，区间覆盖零。文字题换用已知字框、校正角度、缩放并改用单行 OCR 后，同一批视频有 37、38、38 题通过。这项事后诊断说明，读法也会明显影响结果。`;
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(t=>'<tr>'+t.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const display=(name,x)=>{let z=x.deltas.at(-1);return [name,x.n,...x.values.map(v=>fmt(v,2)),x.values.length===3?'—':undefined,fmt(z.mean,2),'['+z.ci.map(v=>fmt(v,2)).join(', ')+']',[z.wins,z.ties,z.losses].join(' / ')].filter(v=>v!==undefined)};
const keys=['comp','phy','mat','tc'];
const rows=['all',...keys].map(k=>display(names[k]+' · 检查 %',stats[k].check));
rows.push(display('单份评审三项全中 %',stats.all.full),display('画面完成度 /5',stats.all.art),display('运动自然性 /5',stats.all.motion),display('文字 · 开发 %',stats['ocr-dev'].pass),display('文字 · 测试 %',o),display('文字 · 逐帧 %',stats['ocr-test'].frame),display('台球 · 初测 %',stats['pool-test'].pass),display('台球 · 扩展 %',b),display('扩展 · 恰好第 45 帧 %',stats['pool-extra'].exact));
$('scores').innerHTML=table(['指标','样本','R0','R1','R2','R3','首末变化','95% 区间','升 / 平 / 降'],rows)+`<p class="hint">比例的变化用百分点表示。以题目或布局为单位进行 10,000 次配对重采样，列出第 2.5 和 97.5 百分位。区间只描述本次样本。两名模型评审对 ${loose.total} 个二元判定有 ${loose.agreed} 个一致（${fmt(loose.raw*100)}%，Cohen’s κ = ${fmt(loose.kappa,3)}）。轮次间的完整统计见 <a class="link" href="data/statistics.json">JSON ↗</a>。</p>`;
$('reviewmethod').textContent='两个同源模型会话独立评分。各自看到随机排列的三版匿名画面，每版按时间展示 12 帧。三项二元判定以外，另评画面完成度和运动自然性。抽帧可能遗漏关键瞬间，也没有人类校准。';
const details={comp:['属性、空间、运动、动作、交互与数量，七类各取一题。','7 / 1,400','C06'],phy:['力学、光学、热学及物理、化学性质，覆盖五个原始标签。','8 / 160','P01'],mat:['固体与固体、固体与流体、流体与流体。按原文去重后每类选三题。','9 / 344','M05'],tc:['属性、背景和对象关系的时间变化。每类选三题。','9 / 150','T06'],ocr:['从 700 题中取全部带文字标签的题目。10 道开发，40 道测试。','50 / 50','E0542'],X:['自建四角袋模拟器。3 个开发布局、12 个初测布局和 48 个新增布局。','63 个布局','X03']};
$('catalog').innerHTML=Object.entries(details).map(([k,[ex,n,id]])=>`<button class="cat" data-go="${id}"><img loading="lazy" src="assets/${id}.jpg" alt=""><strong>${k==='X'?'定时入袋':names[k]}</strong><span>${ex}</span><em>${n}</em><i>↗</i></button>`).join('');
$('sources').innerHTML=Object.entries(sources).map(([k,u])=>`<a href="${u}" target="_blank" rel="noopener">${names[k]} ↗</a>`).join('');
$('vbcopy').innerHTML=`<p>同一套既有 VBench 实验里，运动平滑度 <b>98.42</b>，运动幅度 <b>73.61</b>，场景匹配 <b>27.26</b>。稳定的动画仍可能缺少动作或背景细节。</p><p>质量 ${fmt(vb.summary.norm.quality,2)}，语义 ${fmt(vb.summary.norm.semantics,2)}，按 4∶1 合成 <em>${fmt(vb.summary.norm.overall,2)}</em>。按官方常数归一化，非官方榜单成绩。</p><p class="hint">独立实验生成 10,210 条视频，含多种子、类别补充和静态备选。自动评分覆盖 918 题的 4,590 条视频。16 维共 6,610 条记录，6,565 条有效，45 条颜色缺测。26 道改写题未计入自动分。版本号指种子，不能当作修改轮数。<br>只读快照 · ${vb.summary.snapshot.replace('T',' ').slice(0,19)} UTC</p>`;
$('vbars').innerHTML=Object.values(vb.dims).map(d=>`<div class="vbar" title="有效 ${d.valid} / ${d.need}"><span>${d.name}</span><i><b style="width:${d.norm}%;background:${d.norm<60?'var(--gold)':'var(--blue)'}"></b></i><code>${d.norm.toFixed(2)}</code></div>`).join('');
let key='comp', selected=0, timeline=[], live=false, position=0, anim=0, generation=0;
const labels={dev:'开发集',test:'测试集',extra:'扩展测试集'};
const poolNotes=['使用几何碰撞点，估计全程平均阻力。','分别反解碰撞前后两段运动时间。','保持瞄准角，调用模拟器搜索球速。','考虑切向冲量，修正瞄准角后搜索球速。'];
function selectGroup(k,i=0){
 stop();frameLock=false;key=k;const tasks=sets[k].tasks;selected=(i+tasks.length)%tasks.length;let t=tasks[selected];
 $('groups').innerHTML=Object.keys(sets).map(g=>`<button class="${g===k?'on':''}" aria-pressed="${g===k}" data-group="${g}">${names[g]}</button>`).join('');
 $('pick').innerHTML=tasks.map((v,j)=>`<option value="${j}">${v.id}　${escapeHtml(v.title)}　·　${v.category||labels[v.split]}</option>`).join('');
 $('pick').value=String(selected);$('pcount').textContent=(selected+1)+' / '+tasks.length;
 $('prompt').textContent=t.prompt||'白球撞击橙球，橙球应在第 45 帧前后两帧内从指定角袋消失，白球留在桌面。';
 const open=keys.includes(k),ocr=k==='ocr',n=t.versions.length,session=++generation;
 $('checks').innerHTML=open?t.checks.map((a,i)=>'<span>'+(i+1)+'　'+escapeHtml(a)+'</span>').join(''):ocr?'目标文字　'+escapeHtml(t.target)+'　 /　检测帧 0、18、36、54、71':'绿色环标记指定角袋　 /　按 0 起算帧号　 /　允许 43–47 帧';
 for(const id of ['videos','notes'])$(id).style.setProperty('--n',n);
 $('videos').className=n===3?'three':'';
 $('videos').innerHTML=t.versions.map((v,i)=>{
  const src='media/'+t.id+'-r'+i+'.mp4';
  return `<figure><figcaption><span><b>R${i}</b> ${i?'修改 '+i:'首稿'}</span><a href="${src}" aria-label="单独播放 R${i}" target="_blank" rel="noopener">放大 ↗</a></figcaption><video aria-label="${t.title} 第 ${i} 版" playsinline muted preload="auto" src="${src}" poster="assets/${t.id}-r${i}.jpg"></video></figure>`;
 }).join('');
 timeline=[...$('videos').querySelectorAll('video')];
 timeline.forEach(v=>{v.onclick=toggle;v.addEventListener('error',()=>{if(session===generation)$('mode').textContent='浏览器无法播放此文件，请使用放大链接打开 MP4。'})});
 $('notes').innerHTML=t.versions.map((v,i)=>{
  let head=open?'检查 '+v.hits+'/6　画面 '+fmt(v.art)+'　运动 '+fmt(v.motion):ocr?'整帧 '+v.hits+'/5　字框 '+v.crop.hits+'/5':(v.pass?'通过':'未通过')+'　'+(v.frame===null?'未在目标袋消失':'第 '+v.frame+' 帧消失');
  return `<article><strong>R${i}　${head}</strong><p>${escapeHtml(open||ocr?v.change:poolNotes[i])}</p></article>`
 }).join('');
 $('mode').textContent=open?'检查数为两次评审各三项之和。画面与运动为两次评分的均值，满分 5。下方保留每条证据。':ocr?'判定以整帧识别为准。字框结果是加入位置、校正、缩放并改变分行方式后的事后诊断。':k==='B'?'这 15 个布局由 3 个开发样例和 12 个初测样例组成。初测按时通过数为 2 → 9 → 9。':'48 个新布局独立测试。目标时刻严格为第 45 帧时，通过数是 0 → 24 → 36 → 46。';
 $('evidence').innerHTML='<details><summary>'+(open?'查看评审原始判定与作者观察':ocr?'查看每帧 OCR 输出':'查看球速、落袋与留台证据')+'</summary>'+t.versions.map((v,i)=>{
  if(open)return '<p><b>R'+i+'　作者观察</b>　'+escapeHtml(v.observation)+'<br>'+v.ratings.map(z=>'<b>评审 '+z.reviewer.toUpperCase()+'　'+z.checks.map(b=>b?'✓':'×').join(' ')+'　</b>'+escapeHtml(z.note)).join('<br>')+'</p>';
  if(ocr)return '<p><b>R'+i+'</b>　'+escapeHtml(v.observation)+'</p>'+table(['帧','整帧结果','整帧原文','字框原文'],v.frames.map((fr,j)=>[fr.frame,fr.passed?'✓':'×',escapeHtml(fr.text||'—'),escapeHtml(v.crop.frames[j].text||'—')]));
  return '<p><b>R'+i+'</b>　白球初速 '+fmt(v.speed,4)+' m/s　·　橙球最后检出位置距目标中心 '+v.distance+' px　·　白球'+(v.cueVisible?'留台':'未检出')+'</p>';
 }).join('')+'</details>';
 move(0);if(!reduce&&viewerOn)run();
}
function pickId(id){
 let k=Object.keys(sets).find(n=>sets[n].tasks.some(t=>t.id===id));selectGroup(k,sets[k].tasks.findIndex(t=>t.id===id));
}
function displayFrame(n){
 position=n;$('seek').value=n;$('tc').textContent='F'+String(n).padStart(2,'0')+' · '+(n/18).toFixed(2)+'s';
}
function move(n){displayFrame(Math.min(71,Math.max(0,n)));for(let v of timeline)v.currentTime=(position+.1)/18}
function stop(){live=false;cancelAnimationFrame(anim);timeline.forEach(v=>v.pause());$('play').textContent='▶'}
function sync(){
 if(!live)return;
 let t=timeline[0].currentTime;
 if(t>3.995||timeline[0].ended){stop();move(0);run();return}
 displayFrame(Math.min(71,Math.floor(t*18+.0001)));
 timeline.slice(1).forEach(v=>{if(v.readyState>=2&&Math.abs(v.currentTime-t)>.05)v.currentTime=t});
 anim=requestAnimationFrame(sync)
}
async function run(){
 if(live)return;
 live=true;let gen=generation;
 if(position===71)move(0);
 $('play').textContent='Ⅱ';timeline.forEach(v=>{v.playbackRate=Number($('speed').value)});
 try{await Promise.all(timeline.map(v=>v.play()))}catch{if(gen===generation)stop();return}
 if(live&&gen===generation){cancelAnimationFrame(anim);sync()}
}
function toggle(){frameLock=false;if(live){stop();move(position)}else run()}
$('groups').onclick=e=>{let k=e.target.dataset.group;if(k)selectGroup(k)};
$('pick').onchange=()=>selectGroup(key,Number($('pick').value));$('last').onclick=()=>selectGroup(key,selected-1);$('more').onclick=()=>selectGroup(key,selected+1);
$('play').onclick=toggle;$('seek').oninput=e=>{stop();move(Number(e.target.value))};
$('speed').onchange=()=>timeline.forEach(v=>v.playbackRate=Number($('speed').value));
$('back').onclick=()=>{stop();move(position-1)};$('forward').onclick=()=>{stop();move(position+1)};
document.addEventListener('click',e=>{let btn=e.target.closest('[data-go]');if(btn){e.preventDefault();pickId(btn.dataset.go);$('viewer').scrollIntoView()}});
let viewerOn=false,frameLock=false;
pickId('M03');
new IntersectionObserver(r=>{let prev=viewerOn;viewerOn=r[0].isIntersecting;if(viewerOn&&!prev&&!reduce&&!frameLock)run();if(!viewerOn)stop()},{threshold:0}).observe($('videos'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});


$('impact').onclick=()=>{
 pickId('P02');stop();frameLock=true;move(8);$('viewer').scrollIntoView();
};
