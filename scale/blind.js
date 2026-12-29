'use strict';
(()=>{
const $=id=>document.getElementById(id), key='avl-05-blind-pairs-1';
const m=$('sample'),pair=$('pair'),v=$('source'),seek=$('seek'),cards=[$('canvasA'),$('canvasB')],vote=$('vote');
const rows=new Map(window.library.map(x=>[x[0],x])),publicIDs=window.library.filter(x=>!x[4]&&x[1]!=='count').map(x=>x[0]);
const labels=['旧版末轮','CG 初稿','CG R1','CG R2','CG R3','自动选片 A','专项返工'];
const choices=['甲','乙','相当','难判断'],keys=['photo','match'],names=['摄影感','题意'];
let id=null,order=[],decided=false,ready=false,answers={},votes=[],tok=0,request=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,positions=[];
try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))votes=data.filter(q=>rows.has(q.id)&&['all','featured','reshoot'].includes(q.sample)&&['04','05','14','45','56'].includes(q.pair)&&Array.isArray(q.order)&&q.order.map(Number).sort().join('')===q.pair&&keys.every(k=>[0,1,2,3].includes(q[k])))}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(votes))}catch{$('local').textContent='无法写入本地存储。关闭页面前请导出 CSV。'}}
function valid(){vote.disabled=decided||!ready||!keys.every(k=>k in answers)}
for(const k of keys)choices.forEach((name,j)=>{
 const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed','false');
 b.onclick=()=>{if(!ready||decided)return;answers[k]=j;for(const c of $(k).children)c.setAttribute('aria-pressed',String(c===b));valid()};
 $(k).append(b)
});
function advanceVideo(){v.play().catch(()=>{})}
function render(){
 if(!ready||v.readyState<2||!id)return;
 const scale=m.value==='reshoot'?2:6,w=v.videoWidth/scale,h=v.videoHeight;
 cards.forEach((e,j)=>e.getContext('2d').drawImage(v,positions[j]*w,0,w,h,0,0,512,288));
 seek.value=v.currentTime;$('stamp').textContent=v.currentTime.toFixed(2)+' / 4 s';
}
function loop(){cancelAnimationFrame(request);render();if(!v.paused)request=requestAnimationFrame(loop)}
v.onplaying=()=>{$('pause').textContent='暂停';loop()};v.onpause=()=>{$('pause').textContent='播放';render()};v.onseeked=render;
$('pause').onclick=()=>{playing=v.paused;if(playing)advanceVideo();else v.pause()};
seek.oninput=()=>{v.currentTime=+seek.value;render()};
$('slow').onclick=()=>{v.playbackRate=v.playbackRate===1?.5:v.playbackRate===.5?.25:1;$('slow').textContent=v.playbackRate+'×'};
function cohort(){return m.value==='all'?publicIDs:m.value==='reshoot'?Object.keys(window.extra.retakes):window.showcase.focus}
function tally(){
 const active=votes.filter(q=>q.sample===m.value&&q.pair===pair.value),n=cohort().length;
 $('count').textContent='已评 '+active.length+' / '+n;$('export').disabled=!votes.length;
 const table=document.createElement('table'),methods=Array.from(pair.value,Number);
 const make=(data,head=false)=>{const r=document.createElement('tr');for(const a of data){const c=document.createElement(head?'th':'td');c.textContent=a;r.append(c)}table.append(r)};
 make(['当前分组',...methods.map(i=>labels[i]+' 胜'),'相当','难判断'],true);
 keys.forEach((k,i)=>{const counts=[0,0,0,0];for(const q of active)counts[q[k]>1?q[k]:methods.indexOf(Number(q.order[q[k]]))]++;make([names[i],...counts])});
 $('tally').replaceChildren(table);return new Set(active.map(q=>q.id))
}
function next(){
 v.pause();cancelAnimationFrame(request);const t=++tok;ready=false;decided=false;answers={};valid();
 $('a').textContent='甲';$('b').textContent='乙';$('reveal').replaceChildren();$('next').textContent='跳过 →';$('slow').textContent='1×';
 for(const k of keys)for(const b of $(k).children){b.setAttribute('aria-pressed','false');b.disabled=true}
 for(const c of cards)c.getContext('2d').clearRect(0,0,512,288);
 const seen=tally(),ids=cohort().filter(x=>!seen.has(x)),pool=ids.length>1?ids.filter(x=>x!==id):ids;
 id=pool[Math.floor(Math.random()*pool.length)];$('next').disabled=!id;
 if(!id){$('prompt').textContent='当前分组评完了。可以导出记录或切换分组。';return}
 order=Array.from(pair.value,Number);if(Math.random()<.5)order.reverse();
 const retake=m.value==='reshoot';positions=order.map(j=>retake?j-5:j);
 $('prompt').textContent=rows.get(id)[2];
 $('quality').textContent=(retake||m.value==='featured'?'每格 512 × 288，12 fps':'每格 192 × 108，8 fps')+'　·　4 秒静音，同源同步预览。';
 v.onloadeddata=()=>{if(t!==tok)return;ready=true;for(const k of keys)for(const b of $(k).children)b.disabled=false;render();if(playing)advanceVideo()};
 v.onerror=()=>{$('quality').textContent='视频加载失败，可以跳过或稍后重试。'};
 v.src=retake?'retakes/'+id+'-pair.mp4':(m.value==='featured'?'focus/':'bank/')+id+'.mp4';v.load()
}
vote.onclick=()=>{
 if(vote.disabled)return;
 decided=true;valid();for(const k of keys)for(const b of $(k).children)b.disabled=true;
 const row={id,sample:m.value,pair:pair.value,order,photo:answers.photo,match:answers.match};
 votes.push(row);persist();tally();$('next').textContent='下一题 →';
 $('a').textContent='甲　/　'+labels[order[0]];$('b').textContent='乙　/　'+labels[order[1]];
 const link=document.createElement('a');link.href='./?id='+id+'#viewer';link.target='_blank';link.rel='noopener';link.className='link';link.textContent=id+'　查看同题六版 ↗';$('reveal').append(link)
};
m.onchange=()=>{const r=m.value==='reshoot';pair.options[4].disabled=!r;pair.value=r?'56':pair.value==='56'?'04':pair.value;pair.disabled=r;next()};
pair.onchange=next;$('next').onclick=next;
$('export').onclick=()=>{
 const content=['id,sample,system_A,system_B,camera_vote,prompt_vote,selected_branch',...votes.map(q=>[q.id,q.sample,...q.order.map(j=>labels[j]),choices[q.photo],choices[q.match],window.choice[q.id][0]].join(','))].join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='agent-video-lab-05-votes.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)
};
next()
})();
