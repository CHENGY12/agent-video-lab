'use strict';
const $=id=>document.getElementById(id);
const media=location.protocol==='file:'||location.hostname==='127.0.0.1'?'':'https://github.com/CHENGY12/agent-video-lab/releases/download/study-07/';
const list=audit.cases,rows=audit.status.observed;
const cues=['踢板','截击','蛋糕','铝罐','乌龟','咖啡杯'];
const marks={surface:'质感',subject:'主体',action:'动作',contact:'接触',continuity:'连续性',attribute:'属性',camera:'镜头',lighting:'光线'};
const origins=[[65,44],[50,37],[50,44],[42,50],[34,59],[51,65]];
const advice=[
 '前两次返修调整的是木板、地垫和布光。R2 右下方多出一排方影。','前两次修改里，长凳材质和灯光变化比持拍动作更明显。前三版 VideoPhy-2 两项均为 3/5。','自动审片放行了 R1。独立复看更喜欢首稿。','画面中的折皱有所变化。审片从 R1 起不再指出质感问题，依旧退回主体。','留意篮旁的黑色方影。后期排查确认由补光时的挡板引起。','VideoPhy 的语义和物理置信度取平均并乘 100，依次为 62.11、53.13、66.41。三次仍被退回。'
];
const extra=['R3 额外调整上身与收臂的节奏，保留原触板时刻，移除投下黑块的挡板。','R3 额外修改握拍、拍缘接触和回弹，移除投下黑块的挡板。'];
let selected=0,blind=false,vids=[],takeList=[],run=false,frame=1,rate=1,token=0,cycle=0;
const label=(s)=>s.decision==='accept'?'通过':'退回 · '+s.tags.map(k=>marks[k]||k).join(' / ');
function showFrame(n){
 frame=Math.max(1,Math.min(96,n));$('seek').value=frame;$('stamp').textContent='F '+String(frame).padStart(2,'0')+' / 96'
}
function stop(){
 run=false;cycle++;vids.forEach(v=>v.pause());$('play').textContent='▶ 播放'
}
function jump(n){
 stop();showFrame(n);for(const v of vids)if(v.readyState>=1)v.currentTime=(frame-.75)/24
}
function tick(c){
 if(!run||c!==cycle)return;
 let master=vids[0];
 if(master.ended||master.currentTime>=3.996){jump(1);return}
 showFrame(1+Math.floor(master.currentTime*24));
 for(const v of vids.slice(1)){
  let dt=v.currentTime-master.currentTime;
  if(!v.seeking&&Math.abs(dt)>.06)v.currentTime=master.currentTime;
  v.playbackRate=rate*(dt>.02?.96:dt<-.02?1.04:1)
 }
 requestAnimationFrame(()=>tick(c))
}
async function play(){
 if(run){jump(frame);return}
 if(frame===96)jump(1);
 const c=++cycle;
 run=true;
 $('play').textContent='Ⅱ 暂停';
 try{
  await Promise.all(vids.map(v=>{v.playbackRate=rate;return v.play()}));
  if(c===cycle)tick(c)
 }catch(e){if(c===cycle){stop();$('play').textContent='重试播放'}}
}
function setup(i,hide=false,choice=''){
 stop();const instance=++token;selected=i;blind=hide;const d=list[i];showFrame(d.cue);
 $('choice').textContent=choice;$('title').textContent=d.name+'  /  '+d.id;
 $('prompt').textContent=d.prompt;$('cue').textContent=i<2?'接触帧':'观察帧';
 $('blind').textContent=hide?'揭晓轮次':'隐藏轮次，自己选';
 $('vote').hidden=!hide;$('reveal').hidden=hide;$('results').hidden=hide;
 $('where').textContent='第 '+d.cue+' 帧 · '+((d.cue-1)/24).toFixed(3)+' 秒';
 $('analysis').textContent=d.blind.comment.replace(/[AB]/g,c=>'R'+d.blind.order[c==='A'?0:1]);
 $('verdict').textContent=(d.blind.preferred===null?'难分高下':'更喜欢 R'+d.blind.preferred)+'   ·   R0 对 R'+Math.max(...d.blind.order);
 $('notes').textContent=d.note+' '+advice[i]+(d.versions.length===4?' '+extra[i]:'');
 $('movie').href=media+d.id+'-rounds.mp4';$('third').hidden=d.versions.length!==4;
 $('third').href=media+'peer-rounds.mp4';
 Array.from($('tabs').children).forEach((b,j)=>b.classList.toggle('on',j===i));
 const panel=$('screen');
 panel.className=hide?'compare':'';$('zoom').textContent='放大局部';
 panel.style.setProperty('--cx',origins[i][0]+'%');panel.style.setProperty('--cy',origins[i][1]+'%');
 vids.forEach(v=>{v.removeAttribute('src');v.load()});vids=[];panel.replaceChildren();
 let pool=hide?[0,Math.max(...d.blind.order)]:d.versions.map(v=>v.edit);
 if(hide&&Math.random()<.5)pool.reverse();
 takeList=pool;
 panel.style.setProperty('--cols',pool.length);
 pool.forEach((n,j)=>{
  const info=d.versions[n],item=document.createElement('figure');
  item.innerHTML='<figcaption class="label"><b></b><span></span></figcaption><div><video muted playsinline preload="auto"></video><em>正在读入原片…</em></div><footer class="meta"><span></span><a>原片 ↓</a></footer>';
  item.querySelector('b').textContent=hide?['左侧 A','右侧 B'][j]:'R'+n+'  '+['首稿','一改','二改','加复看'][n];
  const status=item.querySelector('.label span');status.textContent=hide?'':label(info);
  if(!hide&&info.decision==='accept')status.className='yes';
  item.querySelector('.meta span').textContent='720p   /   24 fps';
  item.querySelector('.meta').hidden=hide;
  item.querySelector('a').href=media+info.file;
  const v=item.querySelector('video'),wait=item.querySelector('em');v.muted=true;
  v.onloadedmetadata=()=>{if(instance===token&&!run)v.currentTime=(frame-.75)/24};
  v.onloadeddata=()=>wait.hidden=true;
  v.onerror=()=>{wait.hidden=false;wait.textContent='加载失败，可下载并排对照'};
  v.onclick=play;
  v.src=media+info.file;vids.push(v);panel.append(item)
 });
 history.replaceState(null,'','#'+d.id)
}
list.forEach((d,i)=>{
 let b=document.createElement('button');b.innerHTML='<span>0'+(i+1)+'</span>'+cues[i];
 b.onclick=()=>setup(i,blind);$('tabs').append(b)
});
$('blind').onclick=()=>setup(selected,!blind);
$('vote').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>setup(selected,false,'你选择了'+(j===1?'难分。':(j===0?'左侧':'右侧')+'，对应 R'+takeList[j===0?0:1]+'。')));
$('play').onclick=play;
$('prev').onclick=()=>jump(frame-1);$('next').onclick=()=>jump(frame+1);
$('seek').oninput=e=>jump(+e.target.value);$('cue').onclick=()=>jump(list[selected].cue);
$('rate').onclick=()=>{rate=rate===1?.25:rate===.25?.5:1;vids.forEach(v=>v.playbackRate=rate);$('rate').textContent=rate===1?'1.0×':rate+'×'};
$('zoom').onclick=()=>{$('zoom').textContent=$('screen').classList.toggle('zoom')?'看全景':'放大局部'};
$('all').href=media+'review-rounds.mp4';$('evidence').href=media+'review-evidence.json';
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||(e.target.tagName==='BUTTON'&&e.code==='Space'))return;
 if(['Space','ArrowLeft','ArrowRight'].includes(e.code)){
  e.preventDefault();if(e.code==='Space')play();else jump(frame+(e.code==='ArrowLeft'?-1:1))
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)jump(frame)});
const s=audit.status;
$('summary').textContent='截至 '+s.updated.slice(0,16).replace('T',' ')+' UTC，已有 '+s.first_cuts+' 道首稿，累计审片 '+s.reviewed+' 次，通过 '+s.passed+' 道。下表涵盖已取得前后两版测量的案例。';
$('table').innerHTML='<table><thead><tr><th>实际改稿</th><th>配对数</th><th>通过</th><th>同类退回</th><th>CLIP 上升 / 下降</th><th>平均差值</th></tr></thead><tbody>'+
 rows.map(r=>'<tr><td>R'+(r.edit-1)+' → R'+r.edit+'</td><td>'+r.n+'</td><td>'+r.accepted+'</td><td>'+r.same_tags+'</td><td>'+r.improved+' / '+r.worse+'</td><td>'+(r.delta>0?'+':'')+r.delta.toFixed(5)+'</td></tr>').join('')+'</tbody></table>';
setup(Math.max(0,list.findIndex(d=>d.id===location.hash.slice(1))));

