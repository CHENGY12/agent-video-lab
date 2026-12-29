'use strict';
const $=s=>document.getElementById(s),names={old:'原动画',base:'基础 3D',pinhole:'材质与布光',film:'摄影版'},keys=Object.keys(names);
const shots={
 pond:['秋雨','雨落池面','VideoPhy  /  M0302','反射里的树影被涟漪拉开。波长不同，传播速度也不同。把 1.375 秒的落雨放慢到 4 秒，观察水滴如何打断倒影。','留意叶片。漂移有预设轨迹，水花和叶缘的接触仍然简化。','1920 × 1080 · 每像素 60 次采样'],
 coffee:['热气','一杯热咖啡','EvalCrafter  /  E0600','侧逆光把蒸汽从暗背景中分离出来。杯口和釉面的反光由 Cycles 渲染，三维粒子穿过涡流场，投影成上升的雾。','杯子和背景共用静态底图。蒸汽并未实时改变环境光，液面也偏静。','1600 × 900 · 自适应采样上限 132'],
 pool:['碰撞','白球与三号球','VideoPhy-2  /  V0049','看白球的红点。球杆在 0.72 秒击球，白球滚动，两球约在 1.94 秒接触，随后短暂打滑。反光沿球面移动，台呢吸收了大部分光。','室内灯和远景做了简化，整齐的灯带反射仍有棚拍模型感。','1920 × 1080 · 每像素 192 次采样'],
 apple:['露珠','露珠滑过果皮','PhyGenBench  /  P0038','从扫描的苹果表面取形，沿曲面安排露珠路径。果皮的凹凸打散光斑，透明水珠折射背后的红色。试着暂停看焦点落在哪里。','露珠形状和接触线由动画控制，未模拟完整的润湿、合并与流挂。','1280 × 720 · 采样上限 19']
};
const ids=Object.keys(shots),F=$('front'),B=$('back'),S=$('scrub'),modes=$('modes');
const filename=(k,v)=>'media/'+k+'-'+v+'.mp4', still=(k,v,i)=>'still/'+k+'-'+v+'-'+i+'.jpg';
const set=(e,str)=>$(e).textContent=str;
const options=(x,fn)=>x.map(k=>'<option value="'+k+'">'+fn(k)+'</option>').join('');
const active=(el,i)=>Array.from(el.querySelectorAll('button')).forEach((e,n)=>{e.classList.toggle('on',i===n);e.setAttribute('aria-pressed',i===n)});
let id=ids.includes(location.hash.slice(1))?location.hash.slice(1):ids[0],mode='film',left='pinhole',split=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,rate=1,frame=47,counter=0;
$('shots').innerHTML=ids.map((k,i)=>'<button aria-label="'+shots[k][1]+'"><img alt="" src="'+still(k,'film',47)+'"><span><b>0'+(i+1)+'　</b>'+shots[k][0]+'</span></button>').join('');
for(let e of [$('matchScene'),$('blindScene')]) e.innerHTML=options(ids,k=>shots[k][1]);
const pause=()=>{playing=false;F.pause();B.pause();set('play','▶')};
function play(){
 playing=true;const n=counter;
 F.play().then(()=>{if(playing&&n===counter)set('play','Ⅱ')}).catch(()=>{if(n===counter&&F.paused)pause()});
 if(split)B.play().catch(()=>{});
}
function sync(t){F.currentTime=t;if(split)B.currentTime=t;S.value=t;set('time',t.toFixed(2))}
function load(e,url,time,ready){
 e.onloadedmetadata=()=>{e.currentTime=time;e.playbackRate=rate;ready()};e.src=url;e.load()
}
function show(t=0){
 const n=++counter,details=shots[id];
 set('name',details[1]);set('bench',details[2]);set('note',details[3]);set('flaw',details[4]);
 active($('shots'),ids.indexOf(id));active(modes,keys.indexOf(mode));
 if(left===mode)left=mode==='film'?'pinhole':'film';
 $('left').innerHTML=options(keys.filter(k=>k!==mode),k=>names[k]);$('left').value=left;
 $('split').setAttribute('aria-pressed',split);set('split',split?'◩　退出对比':'◧　拖动对比');
 for(let e of [B,$('cut'),$('leftTag'),$('rightTag'),$('leftLabel')])e.hidden=!split;
 set('leftTag',names[left]);set('rightTag',names[mode]);
 $('source').href=filename(id,mode);set('source',split?'右侧原片 ↗':'原片 ↗');
 const meta=DATA.clips[id+'-'+mode];set('resolution',meta.width+' × '+meta.height+'　'+meta.fps+' FPS');
 S.max=4-1/meta.fps;
 set('explain',split?'拖动竖线查看两版。版本键更换右侧画面。':' '+({old:'早期二维程序动画。同题，构图与事件时刻可能不同。',base:'保留三维场景与动作，简化材质或照明。',pinhole:'使用精细表面与场景光，关闭景深和镜头后期。',film:'加入景深与镜头响应。使用下方时间轴暂停、逐帧或慢放。'})[mode]);
 F.pause();B.pause();F.poster=still(id,mode==='old'?'film':mode,47);if(mode==='old')F.removeAttribute('poster');
 let wait=split?2:1;
 const ready=()=>{if(n!==counter||--wait)return;sync(Math.min(t,+S.max));if(playing)play();else pause()};
 load(F,filename(id,mode),Math.min(t,+S.max),ready);
 if(split)load(B,filename(id,left),Math.min(t,+S.max),ready);
 else {B.onloadedmetadata=null;B.removeAttribute('src');B.load()}
}
function choose(k){id=k;try{history.replaceState(null,'','#'+id)}catch(e){}show();$('matchScene').value=$('blindScene').value=k;plates();clearTrial()}
$('shots').querySelectorAll('button').forEach((e,i)=>e.onclick=()=>choose(ids[i]));
modes.querySelectorAll('button').forEach((e,i)=>e.onclick=()=>{if(mode===keys[i])return;if(left===keys[i])left=mode;mode=keys[i];show(F.currentTime)});
$('split').onclick=()=>{split=!split;show(F.currentTime)};
$('left').onchange=e=>{left=e.target.value;show(F.currentTime)};
$('wipe').oninput=e=>$('view').style.setProperty('--x',e.target.value+'%');
$('play').onclick=F.onclick=()=>playing?pause():play();
S.oninput=()=>{pause();sync(+S.value)};
function step(i){pause();const fps=DATA.clips[id+'-'+mode].fps;sync(Math.max(0,Math.min((Math.floor(F.currentTime*fps+.001)+i)/fps,4-1/fps)))}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;F.playbackRate=B.playbackRate=rate;set('speed',rate+'×')};
$('screen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if($('player').requestFullscreen)$('player').requestFullscreen().catch(()=>{});else if(F.webkitEnterFullscreen)F.webkitEnterFullscreen()};
function align(main,second){if(!main.paused&&main.readyState>=2&&second.readyState>=2&&Math.abs(main.currentTime-second.currentTime)>.047&&!second.seeking)second.currentTime=main.currentTime}
function tick(){
 if(playing&&!F.paused){S.value=F.currentTime;set('time',F.currentTime.toFixed(2));if(split)align(F,B)}
 if(!$('trial').hidden)align($('a'),$('b'));requestAnimationFrame(tick)
}
const times=[0,24,47,72,95];
$('times').innerHTML=times.map(i=>'<button>'+String(i).padStart(2,'0')+' 帧</button>').join('');
$('times').querySelectorAll('button').forEach((e,i)=>e.onclick=()=>{frame=times[i];plates()});
function plates(){
 const k=$('matchScene').value;active($('times'),times.indexOf(frame));
 $('triptych').innerHTML=keys.slice(1).map(v=>'<a href="'+still(k,v,frame)+'" target="_blank" rel="noopener"><img loading="lazy" src="'+still(k,v,frame)+'" alt="'+shots[k][1]+' / '+names[v]+'"><span>↗</span>'+names[v]+'</a>').join('');
 set('matched',shots[k][5]+' · 帧号从 0 开始 · 展示图为 JPEG')
}
$('matchScene').onchange=plates;
$('go').onclick=e=>{e.preventDefault();pause();id=$('matchScene').value;mode='film';show(frame/24);$('studio').scrollIntoView();try{history.replaceState(null,'','#'+id)}catch(e){}};
let pair=[],stats={old:0,base:0,pinhole:0,film:0,tie:0};
const votes=Array.from(document.querySelectorAll('[data-vote]'));
function clearTrial(){$('a').pause();$('b').pause();$('trial').hidden=true}
$('blindMode').onchange=$('blindScene').onchange=clearTrial;
function replay(){for(const v of [$('a'),$('b')]){v.currentTime=0;v.play().catch(()=>{})}}
$('replay').onclick=replay;
$('draw').onclick=()=>{
 pause();clearTrial();$('trial').hidden=false;set('answer','');set('draw','换一组　↻');votes.forEach(e=>e.disabled=false);
 const presets=[['pinhole','film'],['base','pinhole'],['old','film']],ix=$('blindMode').selectedIndex;
 pair=ix?presets[ix-1]:[...presets.slice(0,2),['base','film']][Math.floor(Math.random()*3)];if(Math.random()<.5)pair.reverse();
 let pending=2;[$('a'),$('b')].forEach((el,i)=>{el.oncanplay=()=>{el.oncanplay=null;if(!--pending&&!$('trial').hidden)replay()};el.src=filename($('blindScene').value,pair[i]);el.load()});
};
votes.forEach(e=>e.onclick=()=>{
 const v=pair[+e.dataset.vote]||'tie';stats[v]++;votes.forEach(b=>b.disabled=true);
 set('answer','A 为'+names[pair[0]]+'，B 为'+names[pair[1]]+'。'+(v==='tie'?'本次未分出。':'你选择了'+names[v]+'。')+'本页已比较 '+Object.values(stats).reduce((a,b)=>a+b)+' 次。')
});
function table(i){
 active($('tabs'),i);const judge=i===2,cols=judge?ids:(i?keys.slice(1):keys),r=judge?DATA.pairs:ids;
 let h='<thead><tr><th>'+(judge?'匿名比较':'CLIP 摄影偏好差')+'</th>'+cols.map(v=>'<th>'+(judge?shots[v][0]:names[v])+'</th>').join('')+'</tr></thead><tbody>';
 const dict=i?DATA.control:DATA.video;
 for(const j of r){
  const vals=cols.map(k=>judge?DATA.votes[k+'-'+j]:dict[j+'-'+k]);
  h+='<tr><td>'+(judge?j.split('-').map(q=>names[q]).join(' / '):shots[j][0])+'</td>'+vals.map(v=>'<td class="'+(judge?v==='film'?'gold':'':v===Math.max(...vals)?'peak':'')+'">'+(judge?names[v]||'无结论':v.toFixed(2))+'</td>').join('')+'</tr>';
 }
 $('scores').innerHTML=h+'</tbody>';
 set('about',judge?'每个格子为交换上下位置后，两次都被选中的版本。无结论表示两次结果不一致。':'越高越偏向摄影描述，金色标出同行最高值。数值是余弦相似度差 × 1,000，不能解读成真实概率。'+(i?'每格为五张原始 PNG 的均值。':'每格为 16 帧的均值。'))
}
$('tabs').querySelectorAll('button').forEach((e,i)=>e.onclick=()=>table(i));
set('finding',DATA.finding);table(0);show();$('matchScene').value=$('blindScene').value=id;plates();tick();
const skies=['monbachtal_riverbank','pond','autumn_forest_04','river_rocks','lakeside_dawn'];
const light=(n,r)=>'lights/'+skies[n]+'-'+r+'.jpg';
function selectSky(n,r,index){
 $('sky').src=light(n,r);$('chosen').classList.toggle('on',index<0);active($('mapButtons'),index);
 set('skyText',(index<0?'定稿方向　':'')+skies[n].replace(/_/g,' ')+'　/　'+(360*r/2048).toFixed(1)+'°')
}
$('mapButtons').innerHTML=skies.map((s,n)=>'<div>'+Array.from({length:8},(_,j)=>'<button aria-label="'+s+' 方向 '+(j+1)+'"><img loading="lazy" alt="" src="'+light(n,j*256+112)+'"></button>').join('')+'</div>').join('');
$('mapButtons').querySelectorAll('button').forEach((e,i)=>e.onclick=()=>selectSky(Math.floor(i/8),(i%8)*256+112,i));
$('chosen').onclick=()=>selectSky(0,1262,-1);$('chosen').click();
const early=$('before'),late=$('after');let running=false;
function hold(){running=false;early.pause();late.pause();set('rerun','▶　同步播放')}
function revision(k){
 hold();active($('retouch'),k==='pond'?0:1);
 for(const [el,ln,v]of [[early,'early','film'],[late,'late','refine']]){
  el.poster=still(k,v,47);el.src=filename(k,v);$(ln).href=el.src;el.load();
 }
 set('comment',k==='pond'?'原来的叶柄有一圈连续的亮线。精修版让接触高光随局部水面起伏而断开，部分叶缘被水盖过。':'浓蒸汽容易看成烟。精修版保留相同的粒子轨迹，降低不透明度，让远离杯口的细丝更早消散。');
 set('editScore','CLIP 摄影偏好差　'+DATA.revisions[k+'-film'].toFixed(2)+' → '+DATA.revisions[k+'-refine'].toFixed(2)+'　/　每版 16 帧');
}
function alignEdits(){if(!running)return;align(early,late);requestAnimationFrame(alignEdits)}
$('rerun').onclick=()=>{
 if(running){hold();return}
 pause();clearTrial();running=true;set('rerun','Ⅱ　暂停对比');Promise.all([early.play(),late.play()]).then(()=>{if(running){early.currentTime=late.currentTime=0;alignEdits()}}).catch(hold)
};
$('retouch').children[0].onclick=()=>revision('pond');$('retouch').children[1].onclick=()=>revision('coffee');revision('pond');
$('draw').addEventListener('click',hold);
