'use strict'
const $=id=>document.getElementById(id)
const old=$('old'), movie=$('new'), pair=[old,movie],seek=$('seek'),rps=[1,.5,.25]
const github='https://github.com/CHENGY12/agent-video-lab', archive=github+'/releases/download/study-07/'
const labels={count:'遮挡计数',comp:'T2V-CompBench',mat:'VideoPhy',vp2:'VideoPhy-2',phy:'PhyGenBench',tc:'TC-Bench',eval:'EvalCrafter',gen:'GenAI-Bench'}
const findings={subject:'主体',number:'数量',attribute:'属性',layout:'构图',action:'动作',continuity:'连续性',contact:'接触',camera:'镜头',surface:'材质真实感',lighting:'光照',legibility:'辨识度',other:'其他'}
let current=0,opt=0,speed=0,playing=false,run=0,last=0
function tabs(id,strings,idx,fn){
 const area=$(id)
 area.replaceChildren(...strings.map((s,i)=>{
  const b=document.createElement('button')
  b.type='button'
  b.textContent=s
  b.setAttribute('aria-pressed',String(i===idx))
  b.onclick=()=>{fn(i);area.children[i]?.focus({preventScroll:true})}
  return b
 }))
}
function pause(){
 run++;pair.forEach(v=>v.pause());playing=false;$('play').textContent='播放'
}
function setFrame(n){
 const pos=Math.min(47,Math.max(0,Math.round(n)))
 for(const v of pair)v.currentTime=(pos+.02)/12
 seek.value=String(pos); $('tc').textContent=(pos/12).toFixed(2)+' s'
}
async function play(){
 const n=++run
 playing=true;$('play').textContent='暂停'
 try{
  pair.forEach(v=>v.playbackRate=rps[speed])
  await Promise.all(pair.map(v=>v.play()))
 }catch(e){if(run===n)pause();return}
 function draw(time){
  if(n!==run||!playing)return
  const t=movie.currentTime
  if(movie.ended||old.ended||t>=3.99){setFrame(0);play();return}
  if(Math.abs(old.currentTime-t)>.088 && !old.seeking && time-last>200){old.currentTime=t;last=time}
  seek.value=Math.floor(t*12);$('tc').textContent=t.toFixed(2)+' s'
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
function show(i,n=0,auto=true){
 const sample=screening[i],o=sample.options[n]
 pause();current=i;opt=n
 $('caseid').textContent=sample.id+'　 /　 '+labels[sample.study]+(sample.development?'　 /　 开发题':'')
 $('prompt').textContent=sample.brief
 $('before').textContent='06 终稿 · R'+sample.old_edit+(sample.old_status==='passed'?' 通过':' 达上限')
 $('after').textContent='07 · R'+n+' '+(o.decision==='accept'?'通过':'退回')
 $('ruling').textContent=(o.decision==='accept'?'独立审片通过':'退回修改 · '+o.reasons.map(t=>findings[t]||t).join('、'))+(o.sa!=null?'　语义 '+Number(o.sa).toFixed(sample.study==='mat'?3:0)+' / 物理 '+Number(o.pc).toFixed(sample.study==='mat'?3:0):'')
 $('full').href=archive+o.file
 tabs('cases',screening.map(x=>x.name),i,j=>show(j))
 tabs('cuts',sample.options.map(q=>q.edit?'修改 '+q.edit:'首稿'),n,j=>show(i,j))
 old.src='media/'+sample.old;movie.src='media/'+o.file
 seek.value=0;$('tc').textContent='0.00 s'
 pair.forEach(v=>{v.muted=true;v.load()})
 if(auto)play()
}
$('play').onclick=()=>playing?pause():play()
$('prev').onclick=()=>{pause();setFrame(+seek.value-1)}
$('next').onclick=()=>{pause();setFrame(+seek.value+1)}
$('rate').onclick=()=>{speed=(speed+1)%3;pair.forEach(v=>v.playbackRate=rps[speed]);$('rate').textContent=rps[speed]+'×'}
seek.oninput=()=>{pause();setFrame(+seek.value)}
show(0,0,false)
const view=new IntersectionObserver(entries=>{for(const item of entries)if(!item.isIntersecting&&playing)pause()})
view.observe($('pair'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function format(x,d=0,sign=false){
 return x===''||x==null||!Number.isFinite(Number(x))?'—':(sign&&Number(x)>0?'+':'')+Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
}
let data=fallback,round=0,panel=0
function revision(i){
 round=i
 const r=data.review[i],a=data.physrounds.find(x=>x.suite==='mat'&&+x.edit===i)
 const row=(a,b)=>'<div class="pairrow"><span>'+a+'</span><b>'+b+'</b></div>'
 tabs('edits',data.review.map(x=>'R'+Number(x.edit)),i,revision)
 const lab=i===0?'首稿':'第 '+i+' 次修改'
 const delta=r.reviewed>0?'本轮通过 '+format(r.accepted)+' 条，退回 '+format(r.returned)+' 条。':'尚无本轮审片结果。'
 $('round').innerHTML='<div><h3>'+lab+' · '+format(r.reviewed)+' 次审片</h3><p>'+delta+'截至这一轮，累计通过 '+format(r.cumulative_accepted)+' 题。</p></div><div>'+
  row('本轮送审 / 沿用早期通过',format(r.submitted)+' / '+format(r.held))+
  row('固定轮数 CLIP 均值 · n='+format(r.clip_n),format(r.clip_mean,4))+
  (i?row('实际修改 CLIP 相邻差 · n='+format(r.paired_n),format(r.clip_delta,4,true))+
  row('实际修改 VideoPhy 相邻差 · n='+format(a?.paired_n),format(a?.adjacent_change,2,true))+
  row('固定轮数 CLIP 对首稿 · n='+format(r.vs_draft_n),format(r.vs_draft_delta,4,true)):'')+'</div>'
}
function comparison(i){
 panel=i
 tabs('panels',['VideoPhy','VideoPhy-2','首稿相关性','终稿相关性','上轮完整交集'],i,comparison)
 let title,notes,models=[],max=100,d=2
 if(i<2){
  const x=data.panels.find(p=>p.panel===(i===0?'Shared captions':'Shared IDs'))
  title=(i===0?'两项均分 × 100':'联合通过率 %')+' · n='+format(x.n)
  notes='已测 '+format(x.n)+' / '+format(x.limit)+' 道交集题。其中开发题 '+format(x.pilots)+' 道，已结案 '+format(x.terminal)+' 道。每题取最近已评分的版本。'
  models=[['Study 07',x.study07],['Study 06',x.study06],['Study 05 A',x.study05],['CogVideoX-5B',x.cog5b],...(i===1?[['Wan 14B',x.wan14b]]:[]),['VideoCrafter2',x.vc2]]
 }else if(i<4){
  const a=data.pairs.filter(x=>x.cut===(i===2?'07 draft':'07 terminal'))
  const x=a.find(r=>r.panel==='All'),y=a.find(r=>r.panel==='Pilot IDs')
  title='CLIP 余弦 · n='+format(x.n);max=.5;d=4
  notes='含 '+format(y.n)+' 道开发题。第七轮'+(i===2?'首稿':'已结案视频')+'对照第六轮终稿和第五轮选定的 A 版，优于第六轮 '+format(x.higher06)+' 道，低于第六轮 '+format(x.lower06)+' 道。'
  models=[['Study 07',x.clip07],['Study 06',x.clip06],['Study 05 A',x.clip05]]
 }else{
  title='上一轮 VideoPhy-2 · n=579'
  notes='历史完整交集的联合通过率，单位为百分比。这里没有第七轮成绩。公开模型采用发布方已有视频的测量结果。'
  const names={'06 terminal':'Study 06','05 selected A':'Study 05 A','Wan2.1-T2V-14B':'Wan 14B'}
  models=data.ref.filter(x=>x.panel==='vp2').map(x=>[names[x.model]||x.model,x.value])
 }
 $('metric').textContent=title;$('note').textContent=notes
 $('bars').replaceChildren(...models.map(([name,n])=>{
  const row=document.createElement('div')
  row.className='bar '+(name==='Study 07'?'top':name.startsWith('Study')?'':'peer')
  row.innerHTML='<span></span><div><i></i></div><b></b>'
  row.firstElementChild.textContent=name;row.lastElementChild.textContent=format(n,d)
  row.querySelector('i').style.width=Math.max(0,Math.min(100,Number(n)/max*100))+'%'
  return row
 }))
}
function showPhysics(s,parts){
 $('physics').hidden=!parts
 if(!parts)return
 $('physcards').replaceChildren(...['mat','phy'].map(key=>{
  const x=s.suites.find(item=>item.suite===key), a=parts[key]
  const box=document.createElement('article')
  const score=key==='mat'
   ?'语义 '+format(a.semantic,3)+' · 物理 '+format(a.physical,3)+'（置信度 × 100）'
   :'单帧 '+format(a.single,3)+' · 多帧 '+format(a.multi,3)+'（各满分 3）'
  box.innerHTML='<div><b>'+labels[key]+'</b><span>已结案 '+format(x.closed)+' / '+format(x.total)+'</span></div>'+
    '<progress aria-label="'+labels[key]+' 结案进度" value="'+Number(x.closed)+'" max="'+Number(x.total)+'"></progress>'+
    '<p>通过 '+format(x.passed)+'　十改未过 '+format(x.unresolved)+'　待结案 '+format(x.total-x.closed)+'</p>'+
    '<p>'+ (key==='mat'?'VideoCon-Physics':'PhyGenEval 两个分项')+' · 已评 '+format(a.n)+' 条</p><b>'+score+'</b>'
  return box
 }))
}
let benchMode=0,benchExpanded=false
function showBenchmarks(mode){
 const rows=data.comparison
 $('benchmarks').hidden=!rows?.length
 if(!rows?.length)return
 benchMode=mode
 tabs('benchmodes',['最新已测','仅终稿'],mode,showBenchmarks)
 const more=document.createElement('button')
 more.type='button'
 more.textContent=benchExpanded?'只看主指标':'显示全部分项'
 more.setAttribute('aria-expanded',String(benchExpanded))
 more.onclick=()=>{benchExpanded=!benchExpanded;showBenchmarks(benchMode);$('benchmodes').lastChild.focus({preventScroll:true})}
 $('benchmodes').append(more)
 $('benchhint').textContent=mode?'通过和十改未过的影片都计入终稿。尚未评分的终稿留空。样本较少时请谨慎解读。':'每题每项只计最新有分的一版，可能仍在修改。切换后的样本会变化，分差无法衡量修改收益。'
 const primary=new Set(['mat_avg','mshare_avg','native_single','native_multi','vshare_joint','tc_main','tc_success','r1','r5','VQA_A','VQA_T','warping_error','count_visible','count','judge','spatial','motion','numeracy'])
 const refs=['CogVideoX-5B','Wan2.1-T2V-14B','Kling release','Gen2','Pika_v1','VideoCrafter2','HunyuanVideo-13B','Cosmos-Diffusion-7B','Modelscope','Floor33','CogVideoX-2B','LaVIE']
 const label={'Wan2.1-T2V-14B':'Wan2.1-14B','Kling release':'Kling','Pika_v1':'Pika v1'}
 const box=$('benchgrid')
 box.replaceChildren()
 const add=(parent,tag,text,cls='')=>{
  const node=document.createElement(tag)
  node.className=cls
  node.textContent=text
  parent.append(node)
  return node
 }
 const head=add(box,'div','','bmline bmhead')
 const names=['题集与指标','已测 / 可比','第 05 轮','第 06 轮','第 07 轮','相对 06','公开模型参考']
 names.forEach(name=>add(head,'span',name))
 for(const r of rows){
  if(r.mode!==(mode?'terminal':'latest')||(!benchExpanded&&!primary.has(r.code)))continue
  const line=add(box,'div','','bmline')
  line.dataset.code=r.code
  const desc=add(line,'div','')
  add(desc,'strong',r.bench)
  add(desc,'span',r.metric+' '+r.unit+(r.goal==='down'?' ↓':' ↑'))
  add(desc,'span',r.scope,'bmscope')
  const n=add(line,'div',format(r.n)+' / '+format(r.limit),'bmcount')
  add(n,'span',r.kind==='paper'?'第七轮已测':'终稿 '+format(r.terminal),'bmscope')
  const f=k=>format(r[k],Number(r.places),k==='delta06')
  ;['study05','study06','study07','delta06'].forEach((k,i)=>{
   const better=(r.goal==='down'?-1:1)*Number(r[k])
   let c=k==='delta06'&&better!==0?(better>0?' bmup':' bmdown'):''
   const cell=add(line,'div',f(k),'bmvalue'+c)
   cell.dataset.label=names[i+2]
  })
  const ref=add(line,'div','','bmref')
  const active=refs.filter(k=>r[k]!==''&&r[k]!=null)
  if(!active.length)ref.textContent='—'
  for(const k of active.slice(0,benchExpanded?undefined:2))add(ref,'span',(label[k]||k)+' '+f(k))
 }
}
function paint(payload,isRemote=false){
 if(payload?.version!==1||payload.status.total!==4550||payload.review.length!==11)return
 data=payload
 const s=data.status
 $('time').textContent=new Date(s.updated).toISOString().replace('T',' ').slice(0,16)+' UTC'
 $('state').textContent=(s.closed===4550?'制作已结案':'制作中')+(isRemote?' · 数据分支':' · 进度快照')
 $('numbers').innerHTML=[[s.first_cuts,'已出首稿 / 4,550'],[s.reviewed,'审片次数'],[s.passed,'通过题数'],[s.unresolved,'十改仍退回'],[s.pending,'待结案题数']].map(v=>'<div><b>'+format(v[0])+'</b><span>'+v[1]+'</span></div>').join('')
 $('lists').innerHTML='<div class="line head"><span>测试集</span><span>总题数</span><span>已出首稿</span><span>已结案</span></div>'+s.suites.map(x=>'<div class="line"><span>'+labels[x.suite]+'</span><span>'+format(x.total)+'</span><span>'+format(x.first_cuts)+'</span><span>'+format(x.closed)+'</span></div>').join('')
 $('runtime').textContent='快照时，'+format(s.routed)+' 题已有可用场景方案，'+format(s.rendering)+' 题正在渲染，'+format(s.queue_errors)+' 题有待排查的技术错误。已结案等于通过加十改后仍未通过。'
 showPhysics(s,data.native)
 showBenchmarks(benchMode)
 revision(round);comparison(panel)
}
round=Math.max(0,...fallback.review.filter(x=>+x.reviewed>0).map(x=>+x.edit))
paint(fallback)
const local=location.protocol==='file:'
if(local){$('source').href='report/overleaf.zip';$('paper').href=$('pdf').href='report/report.pdf'}
if(!local)fetch('https://raw.githubusercontent.com/CHENGY12/agent-video-lab/study-07-data/live.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{if(Date.parse(x.status.updated)>=Date.parse(data.status.updated))paint(x,true)}).catch(()=>paint(fallback))
