'use strict'
function plotPath(key,focus){
 const box=$('effects'),out=$('axis'),rows=S?.budgets?.[key]
 box.hidden=!rows
 if(!rows)return ()=>{}
 const axes={
  clip:['文本匹配 CLIP',4,'48 帧图文相似度。无法单独判断物体、数量或动作是否正确。'],
  style:['摄影风格差值',2,'摄影描述与合成描述的相似度之差，乘以 1,000。此值不等于观众感受到的真实程度。'],
  motion_flagged:['运动相关退修数',0,'题数。包含动作、接触、连续性和镜头标签。标签出现也可能表示主体现在更容易辨认。'],
  subject_flagged:['主体退修数',0,'当前版本仍带主体标签的题数。判断来自制作时的检查代理。'],
  tc_success:['主要条件全通过 %',2,'同系列视觉模型对主要条件的逐条判断。全部通过才记为成功。'],
  tc_main:['主要条件命中率 %',2,'各题命中的主要条件比例，按题取平均。'],
  r1:['检索 R@1 %',2,'八帧特征能否在 799 条原题中将正确文本排在首位。'],
  r5:['检索 R@5 %',2,'同一个检索题库，正确文本排进前五即计入。'],
  count:['计数正确帧 %',2,'使用较宽的颜色阈值。仅衡量可分离区域数是否与要求相符。'],
  strict:['计数正确帧 % · 严格',2,'使用较窄的颜色阈值。此指标容易受光照与材质影响。'],
  count_all:['全片计数正确 %',2,'宽阈值下，连续 48 帧计数都正确的题目比例。'],
  review_cost:['累计审片次数',0,'包含初稿和每一次真实送审。已通过的片子不再产生新开销。']
 }
 const old=out.value
 out.replaceChildren()
 for(const [k,[label]]of Object.entries(axes))if(Number.isFinite(rows[0][k]))opt('axis',k,label)
 out.value=rows[0][old]!=null?old:({custom:'count',tc:'tc_success',gen:'r1'}[key]||'clip')
 let active=10
 function format(v){return fmt(v,axes[out.value][1])}
 const area=$('line'),caption=$('range')
 function inspect(n){
  active=n
  const m=out.value,d=rows[n][m]-rows[0][m]
  set('range',(n?'第 '+n+' 次修改':'初稿')+'　'+format(rows[n][m])+'　·　与初稿相差 '+(d>0?'+':'')+format(d))
  for(const [j,btn]of [...area.querySelectorAll('button')].entries())btn.classList.toggle('active',j===n)
 }
 function paint(){
  const m=out.value,data=rows.map(r=>r[m])
  area.replaceChildren()
  const lo=Math.min(...data),hi=Math.max(...data)
  const points=data.map((x,i)=>[i*10,hi===lo?50:90-80*(x-lo)/(hi-lo)])
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true')
  const line=document.createElementNS(ns,'polyline')
  line.setAttribute('points',points.map(p=>p.join(',')).join(' '));line.setAttribute('vector-effect','non-scaling-stroke')
  svg.append(line);area.append(svg)
  for(const [j,[x,y]]of points.entries()){
   const b=el('button')
   b.style.left=x+'%';b.style.top=y+'%'
   b.append(el('i'));b.title='第 '+j+' 版　'+format(data[j]);b.setAttribute('aria-label',b.title);b.onclick=()=>focus(j)
   const tick=el('small',String(j));tick.style.left=x+'%'
   area.append(b,tick)
  }
  set('scope','纵轴随数据调整　·　最低 '+format(lo)+'　最高 '+format(hi))
  set('axisNote',axes[m][2]);inspect(active)
 }
 out.onchange=paint;paint()
 return inspect
}
