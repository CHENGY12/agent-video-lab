'use strict'
// An unmodified study ZIP stays on this device. Only selected MP4 ranges enter the video elements.
const localMovies=new Map()
const toHex=u=>[...new Uint8Array(u)].map(v=>v.toString(16).padStart(2,'0')).join('')
async function filmDigest(buf){return toHex(await crypto.subtle.digest('SHA-256',buf))}
async function checkPack(file){
 const meta=window.reviewLab.packs.find(v=>v.bytes===file.size)
 if(!meta)throw new Error('文件大小不匹配，请选用本次实验的完整原片包。')
 const [start,sha,sums]=window.packsTable[meta.suite]
 const raw=await file.slice(start).arrayBuffer()
 if(await filmDigest(raw)!==sha)throw new Error('ZIP 目录校验失败。')
 const v=new DataView(raw),decoder=new TextDecoder(),clips=new Map()
 let manifest
 for(let i=0;i<v.byteLength-22;){
  if(v.getUint32(i,true)!==0x02014b50)throw new Error('无法读取影片目录。')
  const size=v.getUint32(i+20,true),n=v.getUint16(i+28,true),off=v.getUint32(i+42,true)+30+n
  const name=decoder.decode(new Uint8Array(raw,i+46,n))
  if(name==='SHA256SUMS')manifest=file.slice(off,off+size)
  if(name.startsWith('media/'))clips.set(name.slice(6),{file,off,size})
  i+=46+n
 }
 if(!manifest||clips.size!==meta.clips)throw new Error('原片包不完整。')
 const stream=manifest.stream().pipeThrough(new DecompressionStream('deflate-raw'))
 const sumfile=await new Response(stream).arrayBuffer()
 if(await filmDigest(sumfile)!==sums)throw new Error('档案内的影片清单校验失败。')
 for(const row of decoder.decode(sumfile).split('\n')){
  const rec=clips.get(row.slice(72))
  if(rec)rec.sha=row.slice(0,64)
 }
 if([...clips.values()].some(rec=>!rec.sha))throw new Error('视频校验值缺失。')
 for(const [name,rec]of clips)localMovies.set(name,rec)
 return meta
}
async function movieUrl(path){
 const shot=localMovies.get(path.slice(6))
 if(!shot)return path
 const {file,off,size,sha}=shot
 const blob=file.slice(off,off+size,'video/mp4')
 if(await filmDigest(await blob.arrayBuffer())!==sha)throw new Error('这段视频校验失败，请重新下载原片档案。')
 return URL.createObjectURL(blob)
}
async function openMovies(players,paths,active,seekTo){
 for(const [j,player]of players.entries()){
  const path=paths[j]
  if(player.dataset.take===path)continue
  if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src)
  player.dataset.take='';player.removeAttribute('src')
  const source=await movieUrl(path)
  if(!active()){if(source.startsWith('blob:'))URL.revokeObjectURL(source);return}
  player.onloadedmetadata=()=>{if(active())player.currentTime=seekTo()}
  player.dataset.take=path;player.src=source;player.load()
 }
}
