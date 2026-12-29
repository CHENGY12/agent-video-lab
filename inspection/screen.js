'use strict'
const $=id=>document.getElementById(id)
const R=window.reviewLab,S=window.outcomes
const suites={comp:'T2V-CompBench',phy:'PhyGenBench',mat:'VideoPhy',tc:'TC-Bench',eval:'EvalCrafter',vp2:'VideoPhy-2',gen:'GenAI-Bench',count:'自建遮挡计数'}
const tags=['主体','数量','属性','空间关系','动作','连续性','接触','镜头','材质与写实感','光照','可读性','其他']
const tools={market:'街市场景与人群进场',outdoors:'重建户外环境',dawn:'山体晨光过渡',spectrum:'颜色渐变与端点停留',storm:'分支闪电与云层照明',master:'固定镜头，建立初始场景',recast:'按题目重新选择主体',literal:'重新解析物体与颜色',relief:'利用早期作品重建轮廓和光照',stage:'重排场景与主光',mesh:'调整几何模型与观看角度',transfer:'重排拾取和落点',anchor:'检查支撑点和接触位置',portrait:'拉近主体，减少陪衬',set:'更换环境与反射光',geometry:'改用组合立体形状',sweep:'加宽物体运动路径',separation:'分开主体轮廓',enumerate:'重读数量并分组',lanes:'分开不同物体的路径',timing:'重新安排动作时机',contrast:'调整主体与环境的明暗',perspective:'改变观察位置与光线',direct:'简化运动轨迹',stability:'稳定镜头与主体',backlight:'补充阴影细节',physical:'重用专项渲染帧',optics:'调整专项镜头与光学效果',liquid:'透明容器与流体折射',rewrite:'重新编排动作'}
const url='https://github.com/CHENGY12/agent-video-lab/releases/download/study-06/'
const list=R.shots.map(([id,s,g,p,h],index)=>({id,s,g,p,h,index,status:h.at(-1)[1].length?'failed':h.length>1?'repaired':'direct',play:R.featured.includes(id)}))
const byId=Object.fromEntries(list.map(r=>[r.id,r]))
const query=new URL(location.href).searchParams
function el(tag,text,c){
 const node=document.createElement(tag)
 if(text!=null)node.textContent=text
 if(c)node.className=c
 return node
}
function set(id,t){$(id).textContent=t}
function fmt(x,n=0){return x==null?'—':x.toLocaleString('en-US',{maximumFractionDigits:n,minimumFractionDigits:n})}
function opt(id,value,text){$(id).add(new Option(text,value))}
function table(headers,rows,node){
 const w=el('div',null,'scroller'),t=el('table'),head=t.createTHead().insertRow(),body=t.createTBody()
 for(const h of headers)head.append(el('th',h))
 for(const row of rows){
  const tr=body.insertRow()
  for(const x of row){const cell=tr.insertCell();if(x instanceof Node)cell.append(x);else cell.textContent=x}
 }
 w.append(t);node.append(w)
}
const accepted=list.filter(v=>v.status!=='failed').length
for(const [n,k]of [[list.length,'同题重拍'],[list.reduce((v,a)=>v+a.h.length,0),'次自动审片'],[accepted,'部通过检查'],[list.length-accepted,'部改满仍未通过']]){
 const block=el('div');block.append(el('b',fmt(n)),k);$('totals').append(block)
}
for(const [v,name]of Object.entries(suites)){
 opt('suite',v,name)
 if(v!=='count')opt('cohort',v,name+' · 原题')
}
tags.forEach((t,i)=>opt('issue',i,t))
let items=list,chosen,take=0,nonce=0,playing=false,speed=1,goal=0
const left=$('orig'),right=$('current'),players=[left,right]
function pause(){
 playing=false
 for(const v of players)v.pause()
 set('toggle','播放')
}
function seek(t){
 goal=Math.max(0,Math.min(47/12,t))
 for(const v of players)if(v.readyState)v.currentTime=goal
 $('seek').value=goal;set('time',goal.toFixed(2)+' s')
}
async function play(){
 if(!chosen.play)return
 if(left.currentTime>3.84)seek(0)
 const n=nonce
 for(const v of players)v.playbackRate=speed
 try{
  await Promise.all(players.map(v=>v.play()))
  if(n!==nonce)return
  playing=true;set('toggle','暂停')
 }catch(e){if(n===nonce){pause();set('time','加载中')}}
}
function sync(){
 if(playing){
  const t=left.currentTime
  if(left.ended||right.ended||t>=3.985){pause();seek(0);play()}
  else{if(Math.abs(right.currentTime-t)>.10)right.currentTime=t
  $('seek').value=t;set('time',t.toFixed(2)+' s')}
 }
 requestAnimationFrame(sync)
}
$('toggle').onclick=()=>playing?pause():play()
$('seek').oninput=()=>{pause();seek(+$('seek').value)}
$('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;set('speed',speed+'×');for(const v of players)v.playbackRate=speed}
const path=(id,n)=>'takes/'+id+'-v'+String(n).padStart(2,'0')+'.mp4'
function chooseTake(i,change){
 const v=chosen,idx=nonce+=1
 take=i;pause();seek(0)
 for(const [j,b]of [...$('edits').children].entries()){b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))}
 const [method,notes]=v.h[i],[key,text]=R.tools[method]
 set('mark',i?'第 '+i+' 次修改':'初稿')
 set('tool',tools[key]||key);set('intervention',text)
 set('verdict',notes.length?'退修 · '+notes.length+' 条意见':'通过 · 在此停改')
 $('feedback').replaceChildren()
 if(!notes.length)$('feedback').append(el('p','检查代理没有提出新的修改要求。仍可能有漏检。'))
 for(const [tag,a,b,why,how]of notes){
  const n=el('div')
  n.append(el('strong',tags[tag]),el('time',a.toFixed(2)+' – '+b.toFixed(2)+' s'),el('p',R.pool[why]),el('div',R.pool[how]))
  $('feedback').append(n)
 }
 if(v.play){
  openMovies(players,[path(v.id,0),path(v.id,i)],()=>idx===nonce,()=>goal).catch(e=>set('loaded',e.message))
 }
 const mm=S?.perMovie?.[v.id]?.[i]
 set('measured',mm?'封存后独立计算　·　CLIP 文本匹配 '+fmt(mm/1e5,5):'')
 const rr=S?.reviews?.[v.id]||[]
 $('second').replaceChildren(...rr.map(t=>el('p',t)))
 if(change){
  const u=new URL(location.href);u.searchParams.set('id',v.id);u.searchParams.set('v',i);u.hash='studio'
  history.replaceState(null,'',u)
 }
}
function show(v,change=true,request){
 if(!v)return
 chosen=v
 $('case').value=v.id
 const last=v.h.length-1
 const state={failed:'10 次后仍未通过',direct:'初稿通过',repaired:'修改 '+last+' 次后通过'}
 set('code',v.id);set('brief',v.p)
 set('info',suites[v.s]+' · '+['原题','改写题','自建题'][v.g])
 set('state',state[v.status]);$('state').className=v.status==='failed'?'bad':'ok'
 $('screen').hidden=!v.play;$('strips').hidden=v.play
 if(!v.play){
  const img=new Image()
  const ctx=$('contact').getContext('2d')
  ctx.clearRect(0,0,480,45);$('contact').dataset.loaded=''
  img.onload=()=>{if(chosen===v){ctx.drawImage(img,0,45*(v.index%28),480,45,0,0,480,45);$('contact').dataset.loaded=v.id}}
  img.src='strips/'+Math.floor(v.index/28)+'.webp'
 }
 set('takeTitle','审片记录 · '+v.h.length+' 版')
 set('hint',v.play?(!last?'初稿直接通过，两侧为同一版本':'左侧或上方为初稿，可逐版同步对照'):'点击各版查看原始意见')
 $('edits').replaceChildren()
 v.h.forEach(([_,q],i)=>{
  const b=el('button',i||'初稿',q.length?'':'pass')
  b.onclick=()=>chooseTake(i,true);b.title=q.length?'退修 '+q.length+' 条':'通过'
  b.setAttribute('aria-label',i?'第 '+i+' 次修改':'初稿')
  $('edits').append(b)
 })
 $('link05').href='../scale/?id='+v.id+'#viewer'
 const pack=R.packs.find(p=>v.id>=p.first&&v.id<=p.last&&p.suite===v.s)
 $('archiveLink').href=pack?url+pack.file:'#archive'
 if(pack)set('archiveLink','下载原片档案 · '+fmt(pack.bytes/1e6)+' MB ↓')
 chooseTake(Number.isInteger(request)&&request>=0&&request<=last?request:last,change)
}
function filter(target,change=true,ver){
 const s=$('suite').value,m=$('status').value,z=$('issue').value,tk=$('query').value.trim().toLowerCase()
 items=list.filter(v=>(!s||v.s===s)&&(!m||(m==='showcase'?v.play:m==='local'?v.local:v.status===m))&&(!z||v.h.some(e=>e[1].some(n=>n[0]===+z)))&&(!tk||(v.id+' '+v.p).toLowerCase().includes(tk)))
 const block=document.createDocumentFragment()
 for(const v of items)block.append(new Option(v.id+'　'+v.p,v.id))
 if(!items.length)block.append(new Option('没有匹配的题目',''))
 $('case').replaceChildren(block)
 set('nfound',fmt(items.length)+' 题')
 $('back').disabled=$('next').disabled=items.length<2
 $('studio').querySelector('.board').hidden=!items.length
 if(!items.length){pause();return}
 show(items.includes(target)?target:items[0],change,ver)
}
for(const id of ['suite','issue','status'])$(id).onchange=()=>filter()
$('query').oninput=()=>filter()
$('case').onchange=()=>show(byId[$('case').value])
for(const [id,n]of [['back',-1],['next',1]])$(id).onclick=()=>show(items[(items.indexOf(chosen)+n+items.length)%items.length])
$('share').onclick=async()=>{
 const u=new URL(location.href);u.searchParams.set('id',chosen.id);u.searchParams.set('v',take);u.hash='studio'
 try{await navigator.clipboard.writeText(u.href);set('share','已复制 ✓');setTimeout(()=>set('share','复制该题链接'),1400)}
 catch{window.prompt('影片地址',u.href)}
}
$('pins').append('全片速选')
for(const k of R.featured){
 const b=el('button',k)
 b.onclick=()=>{for(const id of ['query','status','issue','suite'])$(id).value='';filter(byId[k]);$('studio').scrollIntoView()}
 $('pins').append(b)
}
const roll=[...new Set(['M0041','M0287','V0538','V0558','V0422',...R.featured].filter(k=>byId[k]?.play))].slice(0,5)
for(const k of roll){
 const btn=el('button'),vid=el('video'),name=el('span',k)
 const r=byId[k].h.length-1
 name.append(el('b','V'+r+' ↗'))
 vid.playsInline=true;vid.muted=true;vid.preload='metadata';vid.loop=true;vid.src=path(k,r)
 vid.onloadedmetadata=()=>{vid.currentTime=1.95}
 btn.onpointerenter=()=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)vid.play().catch(()=>{})}
 btn.onpointerleave=()=>vid.pause()
 btn.onclick=()=>{vid.pause();for(const id of ['query','status','issue','suite'])$(id).value='';filter(byId[k]);$('studio').scrollIntoView()}
 btn.append(vid,name);$('roll').append(btn)
}
set('policy','网页自带 '+R.featured.length+' 题的全部版本，包含按固定哈希抽取的不同退修类型、上轮案例和复核时挑出的实例。其余题目提供首末版画面与逐版审片原文。制作记录描述所用的程序，具体改动因场景而异。')
filter(byId[query.get('id')]||byId[R.featured[0]],false,query.has('v')?+query.get('v'):undefined)
sync()
function curve(){
 const key=$('cohort').value
 const sub=list.filter(v=>key==='all'||key==='original'&&v.g===0||key==='custom'&&v.g===2||key==='adapted'&&v.g===1||v.s===key&&v.g===0)
 const n=sub.length;if(!n)return
 const vals=Array.from({length:11},(_,i)=>{
  const first=sub.filter(v=>v.h.length-1===i&&v.status!=='failed').length
  const closed=sub.filter(v=>v.h.length-1<=i&&v.status!=='failed').length
  const submitted=sub.filter(v=>v.h.length>i).length
  return {first,closed,submitted,rate:100*closed/n}
 })
 set('base',fmt(n)+' 题 · 点击柱形查看各轮')
 const inspect=plotPath(key,focus)
 function focus(i){
  inspect(i)
  const v=vals[i]
  for(const [j,b]of [...$('bars').children].entries())b.classList.toggle('selected',i===j)
  set('detail',(i?'第 '+i+' 次修改':'初稿')+'送审 '+fmt(v.submitted)+' 段，新通过 '+fmt(v.first)+' 段，累计通过 '+fmt(v.closed)+' / '+fmt(n)+'（'+fmt(v.rate,2)+'%）。')
  const z=S?.budgets?.[key]?.[i]
  set('readout',z?'同题预算对照　文本匹配 '+fmt(z.clip,4)+'　·　摄影风格差值 '+fmt(z.style,2):'')
 }
 $('bars').replaceChildren()
 const max=Math.max(1,...vals.map(v=>v.rate))
 for(const [i,v]of vals.entries()){
  const b=el('button'),bar=el('i')
  bar.style.height=175*v.rate/max+'px'
  b.append(el('small',fmt(v.rate,1)+'%'),bar,el('span',i))
  b.onclick=()=>focus(i);b.setAttribute('aria-label',i+' 次修改，累计放行 '+fmt(v.rate,2)+'%')
  $('bars').append(b)
 }
 focus(10)
 const has=(v,i)=>v[1].some(x=>x[0]===i)
 let issues=tags.map((name,i)=>{
  const start=sub.filter(v=>has(v.h[0],i)).length
  const end=sub.filter(v=>has(v.h.at(-1),i)).length
  const kept=sub.filter(v=>has(v.h[0],i)&&has(v.h.at(-1),i)).length
  return [name,start,end,kept,end-kept]
 }).filter(v=>v[1]||v[2]).sort((a,b)=>b[1]-a[1])
 $('issues').replaceChildren()
 table(['退修原因','初稿','末稿','首末都有','末稿新增'],issues.map(v=>v.map((z,j)=>j?fmt(z):z)),$('issues'))
}
$('cohort').onchange=curve;curve()
if(S){
 for(const section of S.sections){
  const target=$('metrics')
  target.append(el('h3',section.title),el('p',section.description))
  if(section.rows)table(section.cols,section.rows,target)
  if(section.note)target.append(el('div',section.note,'faint'))
  if(section.links?.length){
   const ul=el('div',null,'row cites')
   for(const [caption,href]of section.links){
    const a=el('a',caption+' ↗')
    a.href=href;ul.append(a)
   }
   target.append(ul)
  }
 }
}
if(R.packs.length)table(['题库','范围','题数','版本总数','完整档案'],R.packs.map(p=>{
 const a=el('a',fmt(p.bytes/1e6)+' MB ↓');a.href=url+p.file
 return [suites[p.suite],p.first+' – '+p.last,fmt(p.prompts),fmt(p.clips),a]
}),$('packs'))

$('loadZip').onclick=()=>$('zip').click()
$('zip').onchange=async()=>{
 const files=[...$('zip').files]
 if(!files.length)return
 $('loadZip').disabled=true
 const errors=[],added=[]
 for(const f of files){
  set('loaded','正在校验 '+f.name)
  try{
   const meta=await checkPack(f)
   for(const shot of list)if(shot.s===meta.suite){shot.play=true;shot.local=true}
   added.push(meta.suite)
  }catch(e){errors.push(e.message)}
 }
 if(added.length){
  for(const id of ['query','issue','suite'])$(id).value=''
  $('status').value='local'
  filter(added.includes(chosen?.s)?chosen:list.find(x=>x.s===added[0]))
 }
 const loaded=list.filter(x=>x.local)
 set('loaded','本地可播放 '+fmt(loaded.length)+' 题，'+fmt(localMovies.size)+' 段。点击修改轮次切换版本。'+errors.join(' '))
 $('loadZip').disabled=false;$('zip').value=''
}
