"use strict";
const $=id=>document.getElementById(id), d=window.EVIDENCE, films=window.FILM;
const fmt=(n,k=2)=>n==null||n===''?'—':Number(n).toFixed(k).replace('-','−');
const pct=(x,k=2)=>x==null?'—':fmt(100*x,k)+'%',sgn=(x,k=2)=>(x>0?'+':'')+fmt(x,k);
const interval=(x,k=2,m=1)=>`${sgn(x.delta*m,k)} [${sgn(x.lo*m,k)}, ${sgn(x.hi*m,k)}]`;
const row=(a,own=false)=>`<tr class="${own?'ours':''}">${a.map(v=>`<td>${v??'—'}</td>`).join('')}</tr>`;
const table=(h,a)=>`<div class="scroll" tabindex="0"><table><thead><tr>${h.map(i=>`<th>${i}</th>`).join('')}</tr></thead><tbody>${a.join('')}</tbody></table></div>`;
const detail=(q,a)=>`<details><summary>${q}</summary>${a}</details>`;
const note=x=>`<div class="note">${x}</div>`, link=(a,b)=>`<a class="ref" href="${a}">${b} ↗</a>`;
function options(el,labels,onchange){
 el.replaceChildren(...Object.entries(labels).map(([k,v])=>new Option(v,k)));
 el.onchange=()=>onchange(el.value);el.onchange()
}
function tabs(el,list,onchange){
 const btns=list.map(([name,sub])=>{const b=document.createElement('button');b.innerHTML=name+(sub?'<small>'+sub+'</small>':'');return b});
 const click=i=>{btns.forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});onchange(i)};
 btns.forEach((b,i)=>b.onclick=()=>click(i));el.replaceChildren(...btns);click(0)
}
function plot(){
 const x=i=>48+148*i, y=t=>221-7.3*(t-15);
 const text=(a,b,t,c='#aac0c3',size=14)=>`<text text-anchor="middle" x="${a}" y="${b}" font-family="monospace" font-size="${size}" fill="${c}">${t}</text>`;
 let svg=[15,20,25,30,35,40].map(v=>text(11,y(v)+4,v)+`<path d="M35 ${y(v)}h476" stroke="#375053" stroke-dasharray="3 5"/>`).join('');
 const rounds=d.mat.rounds;
 for(const [key,col] of [['pc','#ffa281'],['sa','#c4ff61']]){
  const pts=rounds.map((u,i)=>[x(i),y(u[key])]);
  svg+=`<path d="M${pts.join(' L')}" stroke="${col}" stroke-width="3.6" fill="none"/>`;
  for(const [i,[a,b]] of pts.entries())svg+=`<circle cx="${a}" cy="${b}" r="6" fill="#142128" stroke="${col}" stroke-width="3"/>`+text(a,b-15,fmt(rounds[i][key]),col,17)
 }
 $('curve').innerHTML=`<svg viewBox="0 0 525 258" role="img" aria-label="四轮语义贴合度由 19.73 升至 25.78，物理常识由 39.82 降至 37.34，纵轴截取 15 到 40。">${svg}${rounds.map((_,i)=>text(x(i),249,'R'+i,'#dde7e7',16)).join('')}</svg>`
}
plot();
const stages=['R0','R1','R2','R3'];
const fields=['sa','pc','avg'];
const phys=(tag,t,own)=>row([tag,...fields.map(f=>fmt(t[f]))],own);
const benchNames=['VideoPhy','T2V-CompBench','EvalCrafter','PhyGenBench','TC-Bench'];
function matView(){
 const v=d.mat,c=v.common,b=d.matRefs;
 const common=[phys('Agent R3',c.ours[3],true),...c.comparisons.map(t=>phys(t.model,t.theirs))];
 const pair=v.paired.map(t=>row([t.model,t.n,fmt(t.ours.avg),fmt(t.theirs.avg),interval(t.difference.avg)]));
 return `<h3>VideoPhy · 344 题 × 4 轮</h3><p>使用${link(b.sources.repo,'官方 VideoCon-Physics')}读取每段视频 32 帧，计算“是”在是与否两种回答中的概率，再乘以 100。语义问题带原题文字，物理问题只询问物理规律。表中均值是两个概率的算术平均。</p>
 ${table(['完整测试集','语义 SA','物理 PC','均值'],[...v.rounds.map((t,i)=>phys(stages[i],t,i===3)),row(['R3 − R0 · 95% CI',...fields.map(k=>interval(v.endpoint[k]))])])}
 <h4>固定共同题目 · 268 题</h4>
 <p>逐字匹配${link(b.sources.auto_rows,'上游逐条自动分')}。仅保留十个模型和智能体都覆盖的题目，避免缺失题目改变参照集。生成条件、视频时长与风格仍有差异。</p>
 ${table(['模型','语义 SA','物理 PC','均值'],common)}
 ${detail('分别匹配每个模型，结果会变吗？',table(['模型','配对数','Agent R3','参照均值','均值差 · 95% CI'],pair))}
 ${detail('Wan 等模型的论文结果',table(['模型','语义 SA','物理 PC','来源'],[...b.wisa.map(t=>row([t.model,fmt(t.mat_sa),fmt(t.mat_pc),link(b.sources.wisa,'WISA · 表 1')])),...b.roboevolve.map(t=>row([t.model,fmt(t.sa),fmt(t.pc),link(b.sources.roboevolve,'RoboEvolve · 表 9')]))])+'<p>各论文分别生成视频并报告结果。论文之间同名模型的分数也可能不同。</p>')}
 ${note('40 段视频的 80 个分数与同机原始实现逐项一致。重放仓库 7 个历史示例，最大概率差为 0.03125。'+link('../index.html#case-M0001','回看 M0001'))}`
}
function compView(){
 const progress=d.judgeProgress?.R3.dynamic_attribute;
 const paused=progress?`共享 GPU 显存不足，评审暂停。R3 动态属性共 ${progress.eligible} 题，已完成 ${progress.completed} 题，另有 ${progress.partial} 题已部分作答。复算包保存了 ${progress.checkpoint_turns} 条逐问记录和续跑脚本。未完成的分项不计均分。`:'当前尚无完整分项。';
 const keys=['spatial','motion','numeracy','consistent_attribute','dynamic_attribute','action','interaction'], names=['空间','运动绑定','计数','静态属性','动态属性','动作绑定','交互'];
 const cells=x=>keys.map(k=>fmt(x[k],4));
 const comparisons=d.compPairs.filter(x=>x.later==='R3'&&x.earlier==='R0').map(x=>row([names[keys.indexOf(x.dimension)]||x.dimension,x.n_pairs,x.higher,x.lower,x.ties,interval({delta:+x.delta,lo:+x.ci_lower,hi:+x.ci_upper},4)]));
 const highlight=['Veo 3.1','Veo 3.1 + VQQA (4 rounds, Gemini-3-Pro)','Kling-1.0','Gen-3','Wan2.2-A14B','Wan2.1-14B','HunyuanVideo','CogVideoX-5B','PixVerse-V3'];
 const refs=d.compRefs.map(x=>row([x.model.replace(' (4 rounds, Gemini-3-Pro)',' ×4'),...cells(x),link(x.url,x.source)]));
 return `<h3>T2V-CompBench · 每项 200 题</h3><p>${link('https://github.com/KaiyueSun98/T2V-CompBench/tree/dd5eff7b93af0550b9efa2bdabbb21b3b017ceda','项目评测代码')}按任务选择检测、分割、跟踪、深度模型或 LLaVA 34B。K1045 已改写，交互最多 199 条可比原题。每项只在相应任务完成后展示，分值范围 0–1。</p>
 ${table(['本地执行',...names],stages.map((t,i)=>row([t,...cells(d.comp[t])],i===3)))}
 ${note('渲染程序可以读取对象名称、数量及位置等标注。图标轮廓清晰、便于检测。R3 的 134 道平面空间题均分 0.9103，66 道前后深度题均分 0.4536。运动绑定同样分化，165 道单对象题为 0.6713，35 道双对象题为 0.4383。上游按目录顺序匹配遮罩，其中 15 道双对象题次序颠倒。按名称匹配后，R3 从 0.6305 变为 0.6666，初版也从 0.6553 变为 0.6888，修改前后的方向没有改变。'+link('../index.html#case-K1201','回看 K1201'))}
 ${Object.values(d.judgeRows.R3).some(x=>x)?detail('LLaVA 34B 有效回答数和分母',table(['任务',...stages],keys.slice(3).map((k,i)=>row([names[i+3],...stages.map(t=>{const x=d.judgeRows[t][k];return x?x.valid+' / '+x.processed:'—'})])))):`<p>静态属性、动态属性、动作绑定和交互使用 LLaVA 34B 评审。${paused}</p>`}
 <h4>修改前后 · 同题变化</h4>${table(['R3 − R0','题数','升','降','平','差值 · 95% CI'],comparisons)}
 <h4>外部结果 · 原论文与复测</h4><p>VQQA 改写提示词四轮，Agent 修改绘图程序三轮。表中保留同一模型在不同来源的报告，各研究的取样、生成提示和分辨率有差异。</p>
 ${table(['模型',...names,'来源'],refs.filter((_,i)=>highlight.includes(d.compRefs[i].model)))}
 ${detail('展开所有公开记录',table(['模型',...names,'来源'],refs))}`
}
function evView(){
 const labels={original:'未改写 623 题',matched:'与评分脚本逐字一致 536 题',all:'含改写共 700 题',adapted:'只看改写 77 题'};
 return `<h3>EvalCrafter · 四条评测轴</h3>
 <p>${link('https://github.com/evalcrafter/EvalCrafter/blob/1275bda05e74f295ad2585e3ebde8e95a81a15af/eval_from_metrics.py','原始回归公式')}将 17 个指标组合为四条轴。623 条沿用元数据原文，其中 87 条与评分脚本中的文件有字面差异。77 条角色与人物题经过改写。剩余 623 条中，唯一带身份标签的 E0089 只要求一位女士弹尤克里里，标签却指定了名人。该项距离每增加 0.1，文本对齐和总分就下降 11.34 分。因此合计只展示公式输出，不作榜单排名。</p>
 <h4>R3 · 同一轮的三种统计口径</h4>
 ${table(['口径','视觉','文本对齐','运动','时间','合计'],['original','matched','all'].map(k=>row([labels[k],...['quality','t2v_align','motion','temporal','total'].map(f=>fmt(d.ev[k].r3.axes[f]))],k==='original')))}
 <h4>按口径查看四轮与分项</h4><select id="evScope" aria-label="统计口径">${Object.entries(labels).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><div id="evCurrent"></div>
 ${note('四轮的 50 道运动幅度题均被判为慢动作。22 道慢动作全对，28 道大幅运动全错。运动回归的三个输入权重均为负数，需要结合原始幅度读分。'+link('../index.html#case-E0000','回看 E0000'))}
 <h4>论文对照 · 按来源分列</h4>
 <p>MILD 表 2 提供四轴结果，未逐项列出样本量。SCMAPR 使用 700 题，未指明 Wan2.2 的子型号。VideoRepair 取完整套件的表 13。</p>
 ${table(['模型','视觉','文本对齐','运动','时间','总分','来源'],[...d.evModern,...d.evPaper.filter(x=>x.protocol==='full')].map(x=>row([x.model,...['quality','t2v_align','motion','temporal','reported_total'].map(k=>fmt(x[k])),link(x.source||'https://aclanthology.org/2026.findings-acl.1817.pdf#page=17',x.source?(x.source.includes('arxiv')?'MILD':'SCMAPR'):'VideoRepair')])))}
 ${detail('查看 EvalCrafter 项目公开榜',table(['模型','版本','视觉','文本对齐','运动','时间','总分'],d.evRefs.map(x=>row(['Models','Ver.','Visual Quality','Text-Video Alignment','Motion Quality','Temporal Consistency','Final Sum Score'].map(k=>x[k]))))+link('https://evalcrafter.github.io/','项目榜单'))}`
}
function evScope(){
 const scope=$('evScope').value,a=Object.values(d.ev[scope]),met=Object.keys(a[0].metrics).filter(k=>!k.endsWith('_study'));
 const tab=table(['轮次','已算','视觉','文本对齐','运动','时间','总分'],a.map((x,i)=>row([stages[i],x.complete_metrics+'/17',...['quality','t2v_align','motion','temporal','total'].map(k=>fmt(x.axes[k]))],i===3)));
 const raw=table(['公式输入 · 原量纲',...stages,'R3 进度'],met.map(k=>{const m=a[3].metrics[k];return row([k,...a.map(t=>fmt(t.metrics[k].value,k==='warping_error'?6:4)),m.n+' / '+m.expected])}));
 $('evCurrent').innerHTML=tab+detail('逐项查看 17 个指标和实际分母',raw+'<p>不同指标只计算适用的样本。检测分母为视频和关键词的配对数。逐项原量纲和网站百分制换算均在下载包中。</p>')
}

function phyView(){
 const a=d.phy,vid=d.phyVideoCon;
 const h=['样本','单帧 0–3','多帧脚本 0–3'],cols=['single','multi'];
 const tab=a.multi?table(h,[...stages,'Kling · 官方结果文件'].map((t,i)=>row([t,...cols.map(c=>fmt(a[c][i].mean,3))],i===3)).concat([row(['R3 − R0 · 95% CI',...cols.map(c=>interval(d.phyPairs[c].versus_R0,3))])])):'';
 return `<h3>PhyGenBench · 160 题 × 4 轮</h3><p>按${link('https://github.com/OpenGVLab/PhyGenBench/tree/f8642cb796f3bcb01f0b7c1b2ec53b75d357c739','开源 PhyGenEval')}移植的两个分项。单帧用 CLIP 检索并由 CLIP-FlanT5-XXL 回答。多帧分支用 LLaVA-NeXT-Interleave。Kling 取自${link('https://github.com/OpenGVLab/PhyGenBench/blob/f8642cb796f3bcb01f0b7c1b2ec53b75d357c739/result/kelingall.json','上游逐题记录')}。</p>
 ${tab}${note('未算总分。整段视频分支需要受限的 InternVideo2 权重，未获得访问权限。多帧脚本只有一个图像标记。在一次双图测试中将第二张图置零，输入表示的最大变化为 0。该分支不能独立验证时序理解。')}
 ${detail('复现中的兼容处理','<p>按题号和解码像素去重，640 段对应 435 个独立输入。保留原脚本对前文描述的复用、单图标记和 No 子串判定。逐项核对离散化与原始聚合代码。详细记录和原始概率见数据包。</p>')}
 <h4>另用 VideoCon-Physics 复核同一批片段</h4>
 ${table(['独立诊断','语义 SA','物理 PC','均值'],[...vid.rounds.map((v,i)=>phys(stages[i],v,i===3)),...d.matRefs.wisa.filter(v=>v.phy_sa!=null).map(v=>row([v.model+' · WISA',fmt(v.phy_sa),fmt(v.phy_pc),fmt((v.phy_sa+v.phy_pc)/2)]))])}
 <p>此表只适用于 VideoCon-Physics，分数按 0–100 展示。${link(d.matRefs.sources.wisa,'WISA · 表 1')}　${link('../index.html#case-P0001','回看 P0001')}</p>`
}
function tcView(){
 const tc=d.tc,x=d.tcCheck;
 const a=t=>row([t.model,t.n,t.questions,pct(t.tcr),fmt(t.score,4)],t.model==='R3'),head=['系统','视频','问答','TCR','平均得分'];
 const names={forward:'正放 · 重跑',reverse:'倒放',first:'冻结首帧',last:'冻结末帧'};
 const tab=x.scores?`<h4>R3 负对照 · 保持问题和帧标签，替换画面</h4>
 ${table(['画面','TCR','平均得分','完成问句肯定率','正放减当前 TCR · 百分点'],Object.entries(names).map(([k,t])=>{const v=x.scores[k];return row([t,pct(v.TCR),fmt(v.score,4),pct(v.completion),k==='forward'?'—':interval(x.difference[k].TCR,2,100)],k==='forward')}))}
 ${note('正放复测与原评审共有 '+x.mismatch+' / '+x.questions+' 个回答不同。冻结帧完全没有转变，仍获通过的题目反映评审的误判风险。')}`:'';
 return `<h3>TC-Bench · 150 道文本生成视频题</h3>
 <p>原项目要求 GPT-4 Turbo。${link('https://developers.openai.com/api/docs/models/gpt-4-turbo','该模型已停用')}，这里复用${link('https://github.com/weixi-feng/TC-Bench/blob/56008f57f213e9b701554f538948a828020b9621/vlm_eval.py','官方聚合函数')}处理本地 Qwen2.5-VL-3B 的答案，不能作为官方得分。TCR 要求一段视频中除“其他物体”以外的断言全部成立。平均得分则逐视频计算全部断言的正确比例后平均。</p>
 ${table(head,tc.filter(t=>t.source==='local-Qwen').map(a))}${tab}
 ${detail('单列历史 GPT 评审 · 不同问题与抽样数',table(head,tc.filter(t=>t.source==='upstream-GPT').map(a))+'<p>每套覆盖 150 题。同一题的可用视频数不一。各历史答卷来自官方仓库，不与上表相减。</p>')}
 <p>${link('../index.html#case-T0001','回看 T0001')}</p>`
}
const compN=Object.values(d.comp.R3).filter(v=>v!=null).length;
tabs($('bench'),benchNames.map((n,i)=>[n,['官方自动评审 · 全量',compN+' / 7 项 · R3',d.ev.original.r3.complete_metrics+' / 17 项 · R3','开源分项 · 2 / 3','聚合复算 · 替代评审'][i]]),i=>{
 $('auditBody').innerHTML=[matView,compView,evView,phyView,tcView][i]();
 if(i===2){$('evScope').onchange=evScope;evScope()}
});
function actions(i){
 const v=d.vp,r=d.vpRefs,key=['all','hard','activity','object','open5','all7'][i];
 const labels={Agent0:'Agent · 初版',Agent1:'Agent · 修改后',...r.labels};
 const rows=[];
 for(const [k,t]of Object.entries(labels)){
  const o=i>3?v.common?.[key]?.[k]:(v.scores?.[k]||r.scores[k])?.[key];
  if(o)rows.push(row([t,o.n,fmt(o.sa),fmt(o.pc),fmt(o.joint),o.passed],k==='Agent1'))
 }
 const t=v.matched?.Agent0.effects;
 const changes=t?note(`全体 591 题修改后，联合通过率变化 ${interval(t.joint)} 个百分点（95% 区间）。语义通过率变化 ${sgn(t.sa.delta)}，物理通过率变化 ${sgn(t.pc.delta)} 个百分点。`):'';
 $('vp').innerHTML=`<p>官方 VideoPhy-2 AutoEval 分别给出 1–5 分。语义与物理均达到 4 分记为联合通过。对照使用${link(r.source,'作者发布的逐条自动分')}。我们用原题生成。项目页概括为扩写提示，${link('https://openreview.net/pdf?id=HA8KSQW7SO#page=6','论文脚注 7')}列出 HunyuanVideo 和 VideoCrafter2 两个例外。逐条分数无法核实生成提示。双方均按原题评分。</p>`+
 table(['模型','题数','语义 %','物理 %','联合 %','联合通过数'],rows)+changes+note('初版有 98 道题的程序没有安排任何前景对象或文字。物理项 98 道全部通过，语义项 0 道通过。只看物理分会高估这类背景片段。'+link('#pair-V0001','看空背景实例'))+
 detail('哪些题目能够直接配对？',`<p>共 3,397 条公开记录。按规范化题文与动作匹配。Sora 只有 60 道，Ray2 只有 394 道。切到共同题可固定分母。困难题按非空动作标签统一，原表个别难度标签在不同模型间不一致，因此这里的困难集汇总可能与官网不同。</p>`+
 (v.matched?table(['修改版对照','共同题','Agent 联合 %','对照联合 %','差 · 95% CI'],Object.entries(v.matched).map(([k,m])=>row([labels[k],m.first.n,fmt(m.first.joint),fmt(m.second.joint),interval(m.effects.joint)]))):''))
}
tabs($('vpFilters'),['各模型全部题','困难题','体育与身体活动','物体交互','五个开放模型共同题','七模型共同题'].map(v=>[v]),actions);
const skills={'all':'全体原题','basic':'基础','advanced':'进阶','attribute':'属性','scene':'场景','spatial relation':'空间关系','action relation':'动作关系','part relation':'局部关系','counting':'计数','comparison':'比较','differentiation':'区分','negation':'否定','universal':'全称量词'};
const names={Agent0:'Agent 初版',Agent1:'Agent 修改',Floor33:'Floor33',Gen2:'Gen-2',Modelscope:'ModelScope',Pika_v1:'Pika v1'};
function gen(g){
 const a=d.gen.groups[g],m=a.mean,t=a.paired.Agent0;
 $('genN').textContent=a.n+' 题';
 $('genPlot').innerHTML='<h4>R@1　/　固定 799 个候选</h4>'+Object.entries(m).map(([k,o])=>`<div class="track ${k.startsWith('Agent')?'ours':''} ${k==='Agent0'?'minor':''}"><span>${names[k]}</span><div><i style="width:${o.r1*100}%"></i></div><b>${pct(o.r1,1)}</b></div>`).join('');
 $('genTable').innerHTML=table(['模型','R@5','图文余弦','邻帧余弦','像素差'],Object.entries(m).map(([k,o])=>row([names[k],pct(o.r5),fmt(o.text,4),fmt(o.adjacent,4),fmt(o.mad)],k==='Agent1')));
 $('genDelta').innerHTML=`修改后 R@1 变化 ${sgn(t.mean.r1*100)} 个百分点，95% 区间 [${sgn(t.ci[0].r1*100)}, ${sgn(t.ci[1].r1*100)}]。各技能可重叠。每段均匀取 8 帧，用 CLIP ViT-B/32 同机重测。邻帧余弦越高，画面可能只是更静止。像素差为相邻采样帧的平均绝对差，范围 0–255。`
}
options($('genSkill'),skills,gen);
function counts(){
 const a=d[$('threshold').value];
 const items=['all','1','3','5','7','9'].map(k=>{
  const x=a.cross[k],y=a.lanes[k];
  return row([k==='all'?'全部':k+' 个',x.n,pct(x.all/x.n),pct(y.all/y.n),pct(x.frame_rate),pct(y.frame_rate)],k==='all')
 });
 $('countTable').innerHTML=table(['目标数','每组题数','交叉 · 整段','分轨 · 整段','交叉 · 逐帧','分轨 · 逐帧'],items)+note('初始检测器把部分晨光建筑误作目标。查看结果后，将红通道下限从 150 提到 198，同一批视频重新评测。两组结果都保留。分轨改变了遮挡条件，结果只说明可见标记能否分开。')+'<p>'+link('#pair-C226','查看 7 只蝴蝶的计数轨迹')+'</p>'
}
$('threshold').onchange=counts;counts();
let list=[],chosen='',index=0;
const movie=$('movie');
function show(k,autoplay){
 const t=films[k],isC=k[0]==='C',isV=k[0]==='V';
 if(!t)return;
 chosen=k;index=list.indexOf(k);$('filmID').value=k;
 $('caption').textContent=t.p;
 $('info').textContent=k+'　/　'+t.t.join(' · ')+'　/　'+(t.c?'画面已变化':'解码后画面未变');
 $('counter').textContent=(index+1)+' / '+list.length;
 $('left').textContent=isC?'交叉路径':'初版';$('right').textContent=isC?'独立轨道':'修改后';
 for(const [j,id]of ['before','after'].entries()){
  const z=t.s[j];let text='';
  if(z&&isC)text='数对 '+z.filter(x=>x===+t.t[1]).length+' / 48 帧';
  else if(z&&isV)text=`语义 ${z[0]} · 物理 ${z[1]}`;
  else if(z)text=`余弦 ${fmt(z[0],3)} · ${!z[1]?'排除':z[1]==='1'?'首选':z[2]==='1'?'前五':'前五外'}`;
  $(id).textContent=text
 }
 $('trail').innerHTML=isC?t.s[0].map((n,j)=>`<i title="交叉路径 · 第 ${j+1} 帧检测到 ${n} 个" class="${n===+t.t[1]?'':'bad'}"></i>`).join(''):'';
 $('copy').href='#pair-'+k;$('copy').textContent='复制本题链接';
 movie.src='compare/'+k+'.mp4';
 if(window.diffFilm)window.diffFilm(k);
 if(autoplay&&!matchMedia('(prefers-reduced-motion: reduce)').matches)movie.play().catch(()=>{})
}
function filter(id='',autoplay=true){
 const q=$('keyword').value.trim().toLowerCase(),a=$('match').value;
 list=Object.keys(films).filter(k=>{const t=films[k];return k[0]===$('suite').value&&(!a||t.c===(a==='y'))&&[k,t.p,...t.t].join(' ').toLowerCase().includes(q)});
 $('filmID').replaceChildren(...list.map(k=>new Option(k+'　'+films[k].p.slice(0,70),k)));
 $('player').hidden=!list.length;['prev','next','random','filmID'].forEach(s=>$(s).disabled=!list.length);
 if(!list.length){movie.pause();$('counter').textContent='没有匹配项';return}
 show(list.includes(id)?id:list[0],autoplay)
}
function readLink(){
 const m=location.hash.match(/^#pair-([GVC]\d+)$/);
 if(!m||!films[m[1]])return false;
 $('suite').value=m[1][0];$('keyword').value='';$('match').value='';filter(m[1]);$('screen').scrollIntoView({behavior:'instant'});return true
}
$('suite').onchange=()=>{$('keyword').value='';filter()};$('match').onchange=()=>filter(chosen);$('keyword').oninput=()=>filter(chosen,false);
$('filmID').onchange=()=>show($('filmID').value,true);
$('prev').onclick=()=>show(list[(index+list.length-1)%list.length],true);$('next').onclick=()=>show(list[(index+1)%list.length],true);
$('random').onclick=()=>show(list[Math.floor(Math.random()*list.length)],true);
$('copy').onclick=async e=>{
 e.preventDefault();history.replaceState(null,'','#pair-'+chosen);
 try{await navigator.clipboard.writeText(location.href);$('copy').textContent='已复制 ✓'}catch{$('copy').textContent='链接已显示在地址栏'}
};
window.addEventListener('hashchange',readLink);
if(!readLink())filter('V0001',false);
if(d.validation?.means){
 const x=d.validation, keys=Object.keys(names);
 const c=v=>pct(v.concordance)+' ['+v.ci.map(z=>pct(z)).join(', ')+']';
 $('agreement').innerHTML='<h4>六帧评审也能预测人类偏好吗？</h4>'+
 '<p>按第二阶段同一量表，让 Qwen2.5-VL-3B 对六张图和原题打分。保留 0–4 分的概率加权值。人类评分是原数据提供的平均值，量表不同。</p>'+
 table(['模型','六帧评审 · 0–4','原始人类均分'],keys.map(k=>row([names[k],fmt(x.means[k],3),fmt(d.gen.groups.all.mean[k].human,3)],k==='Agent1')))+
 note('四个公开模型上，6 帧评审的同题偏好符合率为 '+c(x.vlm)+'，CLIP 为 '+c(x.clip)+'。两者相差 '+sgn(100*x.difference.estimate)+' 个百分点，95% 区间 ['+x.difference.ci.map(z=>sgn(z*100)).join(', ')+']。')+
 '<p>以同题人类评分较高的视频为首选，排除人类打平的组合，模型打平计半分。剩余 3,768 对，按题整体重采样。智能体视频没有人类评分。该表固定为 799 题，不随上方筛选变化。</p>'
}
const movieWatch=new IntersectionObserver(items=>{if(!items[0].isIntersecting)movie.pause()});
movieWatch.observe(movie);
