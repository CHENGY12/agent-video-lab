'use strict';
(()=>{
const a=d.diff, datasets=a.paired;
const n=(x,k=2)=>fmt(x,k),paper=(url,s)=>link(url,s);
const display=s=>s==='Agent revised'?'Agent 修改版':s;
const band=(name,x,max,ours=false,unit='%',dec=2)=>`<div class="difBar ${ours?'agentBar':''}"><span>${display(name)}</span><div><i style="width:${Math.max(0,100*x/max)}%"></i></div><b>${n(x,dec)}${unit}</b></div>`;
const desc='重采样 10,000 次。区间反映题目变化，不含重新生成、调参或更换评审的误差。';
function jointTable(v,m,isAction){
 const vals=isAction?['sa','pc','joint']:['sa','pc','avg'];
 return table(['模型','语义'+(isAction?' %':''),'物理'+(isAction?' %':''),isAction?'联合 %':'均值',isAction?'通过数':'较高题数¹',isAction?'联合差 · 95% 区间':'均值差 · 95% 区间'],v.groups.map((g,i)=>row([display(g.model),...vals.map(k=>n(g.values[k])),isAction?g.counts.joint:(i?g.effects.avg.higher:'—'),i?interval(g.effects[m]):'—'],!i)))
}
function caseList(panel,j){
 const all=Object.entries(panel.joint_by_id),s=panel.groups[j];
 const buckets=[[],[],[],[]];
 all.forEach(([id,b])=>buckets[b[0]+2*b[j]].push(id));
 const labels=['都未通过','仅 Agent 通过','仅参考模型通过','都通过'];
 $('diffCases').innerHTML=`<div class="verdict">${[1,2,3,0].map(i=>`<div><b>${buckets[i].length}</b>${labels[i]}</div>`).join('')}</div>
 <div class="filters"><select id="verdict" aria-label="通过情况"></select><select id="compClip" aria-label="匹配的题目"></select><a id="openClip" class="ref">看 Agent 两版 ↘</a></div>
 <p id="diffRequest"></p>`;
 const v=$('verdict'),c=$('compClip'),run=()=>{$('openClip').href='#pair-'+c.value;$('diffRequest').textContent=films[c.value].p};
 v.replaceChildren(...[2,1,3,0].filter(i=>buckets[i].length).map(i=>new Option(labels[i]+' · '+buckets[i].length,i)));
 v.onchange=()=>{c.replaceChildren(...buckets[v.value].map(id=>new Option(id+' · '+films[id].t[0],id)));run()};
 c.onchange=run;v.onchange();
}
function changed(){
 const p=datasets[$('diffSubset').value], j=+$('diffModel').value,g=p.groups[j],s=p.groups[0];
 $('cohort').textContent=p.n+' 道同题 · '+p.clusters+' 类动作';
 const max=Math.max(10,Math.ceil(Math.max(...p.groups.map(g=>g.values.joint))/5)*5);
 $('diffResults').innerHTML=`<div class="gapGrid"><div><h4>语义和物理都通过 · 0–${max}%</h4>${p.groups.map((x,i)=>band(x.model,x.values.joint,max,!i)).join('')}</div>
 <div class="gapPanel"><small>AGENT − ${g.model}</small><strong>${sgn(g.effects.joint.delta)} <span>个百分点</span></strong>
 <div>95% 区间　[${n(g.effects.joint.lo)}, ${n(g.effects.joint.hi)}]</div>
 <p>Agent 的 ${s.counts.pc} 道物理通过题中，${s.counts.pc_only} 道未通过语义。参考模型的对应数字是 ${g.counts.pc} 道和 ${g.counts.pc_only} 道。</p></div></div>
 ${jointTable(p,'joint',true)}
 <p>分数来自 ${link(d.vpRefs.source,'作者逐条 AutoEval 结果')} 与我们本地的官方自动评审。两项分别达到 4/5 才算通过。差值按同题计算，按动作类别聚类抽样。${desc}</p>
 <h4>按同一题的通过情况查看 · ${g.model}</h4><div id="diffCases"></div>`;
 caseList(p,j)
}
function actionGap(){
 $('diffBody').innerHTML=`<div class="rail"><h3>VideoPhy-2</h3><span id="cohort"></span></div>
 <div class="filters"><select id="diffSubset" aria-label="动作题范围"></select><select id="diffModel" aria-label="对比的扩散模型"></select></div><div id="diffResults"></div>
 ${note('所有组只取五个公开模型都有结果的题目。Agent 使用原题，论文脚注 7 记载三款模型用扩写提示、两款用原题，官网统称扩写。逐行数据不能验证实际输入。'+link('https://openreview.net/pdf?id=HA8KSQW7SO#page=6','论文')+'　'+link('https://videophy2.github.io/','项目页'))}`;
 const model=$('diffModel');
 model.replaceChildren(...datasets.vp2.groups.slice(1).map((g,i)=>new Option(g.model,i+1)));model.value='3';model.onchange=changed;
 options($('diffSubset'),{vp2:'全部共同题',vp2_objects:'物体交互',vp2_activity:'体育与身体活动',vp2_hard:'困难题',vp2_other:'非困难题'},changed)
}
function materials(){
 const p=datasets.videophy;
 return `<h3>VideoPhy · 268 道逐字相同的题</h3><p>沿用十个参考模型的共同题集，这里选出四款有公开架构论文的扩散模型。语义与物理取评审回答“是”的条件概率乘以 100。均值是两项的算术平均。</p>
 ${jointTable(p,'avg',false)}
 <p>¹ 较高题数指 Agent 两项均值高于该参考模型的题数。差值为 Agent R3 减去模型，按题配对。${desc}</p>
 ${note('相对 CogVideoX-5B，Agent 的语义分低 29.94 分，物理分低 4.35 分。相对 VideoCrafter2，Agent 物理分高 1.12 分，但 95% 区间为 [−1.88, 4.05]，无法确认有优势。')}
 <div class="read">${link(d.matRefs.sources.auto_rows,'逐条分数')} ${link('https://arxiv.org/abs/2408.06072','CogVideoX')} ${link('https://arxiv.org/abs/2401.09047','VideoCrafter2')} ${link('https://arxiv.org/abs/2309.15103','LaVIE')}</div>`
}
function retrieval(){
 const p=datasets.genai,g=p.groups[1],fields={r1:'R@1 %',r5:'R@5 %',cosine:'图文余弦',vlm:'六帧语义分 · 0–4'};
 return `<h3>GenAI-Bench · 同一套程序重评 799 对视频</h3><p>每段取 8 帧，用 CLIP 在 799 个候选中检索原题。另取 6 帧请 Qwen2.5-VL-3B 判断语义。两种评审均使用同一批未改写的题目。</p>
 ${table(['测度','修改版 Agent','ModelScope','Agent 差值 · 95% 区间','高 / 平 / 低'],Object.entries(fields).map(([k,v])=>{let z=g.effects[k],dec=k==='cosine'?4:2;return row([v,n(z.agent,dec),n(z.reference,dec),interval(z,dec),[z.higher,z.tied,z.lower].join(' / ')])}))}
 ${note('Agent 和 ModelScope 相比，独自找回原题的有 21 段，反过来有 484 段。R@1 差距为 57.95 个百分点。检索和量表都无法替代逐段人评。')}
 <p>${link('https://arxiv.org/abs/2308.06571','ModelScope 技术报告')} 描述了模型架构。上表由本实验使用 ${link('https://huggingface.co/datasets/zhiqiulin/GenAI-Bench-800/tree/22bb97341224f58e0b080111b9c2f775999ffdaa','公开成片')} 实测。按题配对，${desc}</p>`
}
function human(){
 const h=a.human,r=h.pooled;
 return `<h3>同一批 2,895 段视频，换评审后谁排第一？</h3><p>把五个公开模型的 579 道共同题按视频地址逐条配对。人评来自 ${link('https://huggingface.co/datasets/videophysics/videophy2_test/tree/90b81ffa54f565d9e40e83b7a2c247ba1dccfa2b','VideoPhy-2 测试集')}，自动分来自 ${link(d.vpRefs.source,'项目组 AutoEval')}。两者都要求语义与物理各得 4 分或以上。Agent 没有人工评价。</p>
 ${table(['模型','人工通过 %','自动通过 %','自动 − 人工 · 百分点','均通过','仅人工通过','仅自动通过','均未过'],h.rows.map(v=>row([v.label,n(v.human),n(v.auto),sgn(v.auto-v.human),v.both,v.human_only,v.auto_only,v.neither])))}
 <div class="verdict">${[[r.both,'人和模型都通过'],[r.human_only,'仅人通过'],[r.auto_only,'仅模型通过'],[r.neither,'都未通过']].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')}</div>
 ${note('人工通过的 633 段中，自动评审也通过了 241 段（38.07%）。两方都未通过的 2,002 段拉高了整体一致率。按人评，Wan2.1 在这五款模型中最高，按自动分则是 HunyuanVideo。这个差异不能用来推算 Agent 的人评分。')}
 <p>表中只取共同题，与论文原表的分母不同。按官网各自全量口径复核，14 项自动分全部吻合，28 项人工分有 3 项相差 0.1 至 0.2 个百分点。复算包保留了原表与重算值。</p>`
}
function published(){
 const sets=a.papers;
 $('diffBody').innerHTML='<div class="rail"><h3>按论文核对</h3><select id="diffPaper" aria-label="论文对照套件"></select></div><div id="paperCompare"></div>';
 options($('diffPaper'),Object.fromEntries(Object.entries(sets).map(([k,t])=>[k,t.title])),k=>{
  const t=sets[k],ours=t.ours;
  const view=(x,q)=>n(x,t.dec);
  const scores=rows=>table(['模型',...t.labels,'来源'],[...(ours?[row([t.agent,...ours.map(view),'本实验'],true)]:[]),...rows.map(m=>row([m.model,...m.values.map(view),paper(m.url,m.source)]))]);
  const m=t.rows.filter(r=>r.primary);
  let extra='';
  if(ours&&k==='comp'){
    extra='<h4>与该行的分差</h4><select id="paperBase" aria-label="选取对照论文或模型"></select><div id="paperDelta"></div>'
  }
  $('paperCompare').innerHTML=`<p>${t.note}</p>${scores(m)}${extra}${m.length===t.rows.length?'':detail('展开全部 '+t.rows.length+' 条论文结果',scores(t.rows))}
  ${note(t.caution)}
  <p>本页纳入扩散 U-Net、扩散 Transformer（DiT），也包含用流匹配训练的 DiT。见 ${link('https://arxiv.org/abs/2401.09047','VideoCrafter2')}、${link('https://arxiv.org/abs/2408.06072','CogVideoX')}、${link('https://arxiv.org/abs/2503.20314','Wan')}、${link('https://arxiv.org/html/2412.03603v1','HunyuanVideo')}。不同骨干、提示增强和微调配置各列一行。</p>`;
  if(extra){
   const rows=t.rows.filter(r=>r.values.every(x=>x!=null));
   const pick=$('paperBase');
   pick.replaceChildren(...rows.map((r,i)=>new Option(r.model+' · '+r.source,i)));
   pick.value=String(Math.max(0,rows.findIndex(x=>x.model.endsWith('A14B + CAPE-T2V'))));
   pick.onchange=()=>{const ref=rows[+pick.value];$('paperDelta').innerHTML='<div class="verdict triple">'+ours.map((x,i)=>`<div><b>${sgn(x-ref.values[i],4)}</b>${t.labels[i]} · Agent − 论文</div>`).join('')+'</div>'};pick.onchange()
  }
 })
}
window.diffFilm=k=>{
 const panel=datasets.vp2,bits=panel.joint_by_id[k];
 $('sameFilm').innerHTML=bits?'<h4>同一题 · 公开模型与修改版的联合结果</h4><div class="statusPills">'+bits.map((b,i)=>`<span class="${b?'yes':''}">${display(panel.groups[i].model)}　${b?'通过':'未过'}</span>`).join('')+'</div><div class="read"><a href="#diffusion">返回扩散模型对照 ↑</a></div>':''
};
window.diffFilm(chosen);
tabs($('diffTabs'),[['同题动作','579 题 · 可逐题回看'],['论文原表','按测试与来源查看'],['材料物理','268 题 · 配对差值'],['语义检索','799 题 · 本地重测'],['人评和自动分','2,895 段 · 同片对照']],i=>{
 if(!i)return actionGap();
 if(i===1)return published();
 $('diffBody').innerHTML=[null,null,materials,retrieval,human][i]()
});
})();
