(() => {
'use strict'
const $=s=>document.querySelector(s), el=n=>document.createElement(n)
const {NAMES,chapters,levels,shift,win,solve}=Journey
const scene=$('#scene'), context=scene.getContext('2d',{alpha:false}), rack=$('#rack')
const dialog=$('#panel'), content=$('#content'), pic=$('#picture')
let hover='',reading=-1,entry=null,verse=null
const cn='〇一二三四五六七八九十',number=n=>n<=10?cn[n]:(n>=20?'二十':'十')+(n%10?cn[n%10]:'')
const two=n=>String(n).padStart(2,'0')
const icons={
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  help:'<circle cx="12" cy="12" r="9.2"/><path d="M9 9a3 3 0 1 1 4.2 2.6Q12 12 12 14"/><path stroke-width="2.5" d="M12 17h.01"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8.4c2.1 2 2.1 5.2 0 7.2M19 5.5a9 9 0 0 1 0 13"/>',
  off:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  small:'<path d="M9 4v5H4m11-5v5h5m-5 11v-5h5M9 20v-5H4"/>',
  undo:'<path d="M9 5 3 11l6 6m-5-6h9q7 0 8 8"/>',
  reset:'<path d="M4 4v6h6M4.5 9a8 8 0 1 1-.25 5"/>',
  lamp:'<g stroke-width="1.45"><path d="M12 1v3M8 4h8m-7 0C5 5 4 8 4 11s1 6 5 7h6c4-1 5-4 5-7s-1-6-5-7M8 18h8m-4 1v4m-2-2v1m4-1v1M4 8h16M4 14h16M10 4Q6 11 10 18M14 4Q18 11 14 18"/></g>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  prev:'<path stroke-width="2.1" d="m15.5 4-8 8 8 8"/>',
  forward:'<path stroke-width="2.1" d="m8.5 4 8 8-8 8"/>'
}
const icon=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(btn=>btn.insertAdjacentHTML('afterbegin',icon(btn.dataset.icon)))
function grain(){
  let c=el('canvas');c.width=c.height=228
  const g=c.getContext('2d'),img=g.createImageData(228,228)
  for(let j=0;j<img.data.length;j+=4){
    const bright=Math.random()<.48
    img.data[j]=bright?255:67;img.data[j+1]=bright?255:61;img.data[j+2]=bright?235:39;img.data[j+3]=Math.random()*(bright?88:39)
  }
  g.putImageData(img,0,0)
  for(let i=0;i<120;i++){
    g.strokeStyle='#6f623c15';g.lineWidth=.55;g.beginPath()
    let x=Math.random()*228,y=Math.random()*228
    g.moveTo(x,y);g.lineTo(x+Math.random()*11-6,y+Math.random()*9-5);g.stroke()
  }
  $('.paper').style.backgroundImage='url('+c.toDataURL()+')'
}
grain()
const storageKey='jiejing.ink.v3'
let prefs={done:[],last:0,silent:false},canSave=true
try{const v=JSON.parse(localStorage.getItem(storageKey));if(v&&Array.isArray(v.done))prefs=v}catch{canSave=false}
if(!prefs.album)prefs.album={}
const done=new Set(prefs.done.filter(n=>levels[n]))
let L,Q,U=[],won=false,active='',drag=null,frame=0,from=null,since=0,need=true,toastHandle,stampHandle
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
function save(){
  if(!canSave)return
  prefs.done=Array.from(done);prefs.last=L.idx;prefs.q=Q;prefs.entry=entry;prefs.undo=U.slice(-128)
  try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{canSave=false}
}
function alertText(text,ms=2400){
  const t=$('#toast');t.textContent=text;t.hidden=false;clearTimeout(toastHandle)
  toastHandle=setTimeout(()=>t.hidden=true,ms)
}
function updateSound(){
  const s=$('#sound'),msg=prefs.silent?'开启音效':'关闭音效'
  s.innerHTML=icon(prefs.silent?'off':'sound')
  s.setAttribute('aria-label',msg);s.title=msg
  SFX.mute(prefs.silent)
}
updateSound()
$('#sound').onclick=()=>{prefs.silent=!prefs.silent;updateSound();save();SFX.play('step')}
function fullText(){
  const b=$('#expand'),f=!!document.fullscreenElement||document.body.classList.contains('full')
  b.innerHTML=icon(f?'small':'expand')
  b.setAttribute('aria-label',b.title=f?'退出全屏':'全屏')
}
document.addEventListener('fullscreenchange',()=>{document.body.classList.toggle('full',!!document.fullscreenElement);fullText()})
$('#expand').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.body.classList.contains('full'))document.body.classList.remove('full')
    else await document.documentElement.requestFullscreen()
  }catch{document.body.classList.toggle('full')}
  fullText()
}
function recap(){
  const p=$('#progress')
  let html=levels.map((l,i)=>'<i class="'+(i===L.idx?'now':done.has(i)?'done':'')+'"></i>').join('')
  p.innerHTML=html+'<span><strong>'+two(L.idx+1)+'</strong> <s>/</s> 24</span>'
  p.title='第'+number(L.idx+1)+'景 · 已完成 '+done.size+' 景'
}
function createControls(){
  rack.replaceChildren()
  const available=Object.keys(L.steps).filter(k=>!L.canMove||L.canMove(Q,k))
  rack.dataset.count=available.length
  rack.dataset.keys=available.join('')
  document.querySelector('.play').classList.toggle('still',!available.length)
  for(const k of available){
    const unit=el('div')
    unit.className='unit';unit.dataset.key=k
    unit.innerHTML='<div class="control"><button data-dir="-1" aria-label="'+NAMES[k]+'向左">'+icon('prev')+'</button><span class="label"><canvas aria-hidden="true" width="48" height="40"></canvas>'+NAMES[k]+'</span><button data-dir="1" aria-label="'+NAMES[k]+'向右">'+icon('forward')+'</button></div>'
    Paint.icon(unit.querySelector('canvas'),k)
    unit.onpointerenter=e=>{if(e.pointerType!=='touch'&&!drag)highlight(k)}
    unit.onpointerleave=()=>{if(!drag)highlight('')}
    unit.querySelectorAll('button').forEach(b=>{
      b.onclick=()=>move(k,Number(b.dataset.dir))
      b.onfocus=()=>{if(b.matches(':focus-visible'))highlight(k)}
      b.onblur=()=>{if(!unit.matches(':hover'))highlight('')}
    })
    rack.append(unit)
  }
}
function update(){
  if(Object.keys(L.steps).filter(k=>!L.canMove||L.canMove(Q,k)).join('')!==rack.dataset.keys)createControls()
  $('#undo').disabled=!U.length
  for(const u of rack.children){
    const k=u.dataset.key, [a,b]=L.ranges[k]
    u.querySelector('[data-dir="-1"]').disabled=Q[k]===a
    u.querySelector('[data-dir="1"]').disabled=Q[k]===b
  }
}
function highlight(k){
  active=won?'':k
  $('#inscription').classList.toggle('respond',!won&&!!(active||hover))
  for(const unit of rack.children)unit.classList.toggle('on',unit.dataset.key===active)
  scene.classList.toggle('grab',!!active);scene.classList.remove('nudge');need=true
}
function display(t){
  if(!from)return Q
  const elapsed=Math.min(1,Math.max(0,(t-since)/175))
  if(quiet.matches||elapsed>=1){from=null;return Q}
  const q={...Q}
  for(const k of L.keys)q[k]=Q[k]+(from[k]-Q[k])*Math.pow(1-elapsed,3)
  return q
}
function animate(t){
  if(!document.hidden&&(need||from||(!quiet.matches&&t-frame>65&&!dialog.open))){
    Paint.draw(context,display(t),quiet.matches?0:t/1000,won,active,hover)
    if(reading>=0&&!won)Reading.echo(context,{...L,idx:verse.idx},Q,t/1000,reading)
    need=false;frame=t
  }
  requestAnimationFrame(animate)
}
function translate(next){
  const t=performance.now();from=display(t);since=t
  Q=next;need=true;update()
}
function move(k,d){
  if(won||drag)return
  hover=''
  const n=shift(L,Q,k,d)
  if(n===Q)return
  U.push(Q);translate(n);commit()
}
function commit(){
  inscribe()
  const w=win(L,Q)
  if(w)celebrate(true)
  else SFX.play('step')
  save()
}
function celebrate(isNew){
  won=true;highlight('');need=true
  done.add(L.idx);prefs.album[L.idx]={...Q};recap()
  $('#toolbar').hidden=true;$('.victory').hidden=false
  $('#next').innerHTML=(L.idx===23?'合卷':L.idx%6===5?'下一卷':'下一景')+icon('next')
  $('#line').innerHTML='<span class="endnote">'+L.handoff+'</span>'
  $('#inscription').classList.remove('respond')
  reading=-1
  if(isNew){SFX.play('win');stampHandle=setTimeout(()=>pic.classList.add('solved'),200)}
  else pic.classList.add('solved')
}
// 旧句只在相应的一步浮现。通关与收藏时，以本景主诗落款。
function inscribe(){
  let page=L.idx
  if(!win(L,Q)){
    if(L.idx===5&&Q.s===-1&&Q.c===-1)page=4
    if(L.idx===17&&Math.abs(Q.c-Q.m)>=3)page=16
    if(L.idx===23){
      if(Q.buds!==3)page=11
      else if(Q.g!==Q.v||Q.m!==Q.v)page=1
    }
  }
  if(verse===levels[page])return
  const changed=!!verse
  verse=levels[page];reading=-1
  $('#inscription').innerHTML=poemHTML(verse)
  const script=$('#inscription')
  script.classList.remove('respond')
  script.querySelectorAll('.inkcol').forEach((col,row)=>{
    col.onpointerenter=()=>{if(!won){reading=row;need=true}}
    col.onpointerleave=()=>{reading=-1;need=true}
  })
  script.onclick=()=>{reading=-1;need=true;source(verse,true)}
  script.setAttribute('aria-label',verse.poem.a+'，'+verse.poem.b+'。品读题诗及出处')
  $('#inscription').classList.toggle('long',Math.max(verse.poem.a.length,verse.poem.b.length)>5)
  if(changed&&!quiet.matches)script.animate([{opacity:.14},{opacity:1}],{duration:680,easing:'ease-out'})
}
function load(i,restore=false,prior=null,replay=false){
  clearTimeout(stampHandle);$('#toast').hidden=true
  if(drag){drag=null;scene.classList.remove('drag')}
  pic.classList.remove('solved','enter')
  L=levels[i]||levels[0]
  const valid=q=>Journey.valid(L,q)
  entry=replay&&valid(prior)?prior:restore&&valid(prefs.entry)?prefs.entry:prior&&L.enter?L.enter({...L.start},prior):L.start
  Q=restore&&valid(prefs.q)?prefs.q:entry
  reading=-1
  U=restore&&Array.isArray(prefs.undo)?prefs.undo.filter(valid):[]
  active='';from=null;won=false
  hover=''
  $('#line').innerHTML='<small>第'+number(L.idx+1)+'景</small><span id="title">'+L.name+'</span>'
  verse=null;inscribe()
  $('#chapter').innerHTML='<b>卷'+number(L.chapter+1)+'</b><em></em>'+chapters[L.chapter][0]
  pic.classList.toggle('dark',L.chapter===1)
  $('#toolbar').hidden=false;$('.victory').hidden=true
  Paint.prepare(L);createControls();update();recap();highlight('')
  Paint.draw(context,Q,performance.now()/1000)
  if(win(L,Q))celebrate(false)
  if(!restore){void pic.offsetWidth;pic.classList.add('enter');save()}
}
$('#reset').onclick=()=>{if(drag)return;U=[];translate(entry);inscribe();save();SFX.play('reset')}
$('#undo').onclick=()=>{if(U.length&&!drag){translate(U.pop());inscribe();save();SFX.play('undo')}}
$('#again').onclick=()=>{load(L.idx,false,entry,true);SFX.play('reset')}
$('#next').onclick=()=>{
  if(L.idx===23){if(done.size===24){SFX.play('open');album()}else book(true)}
  else {SFX.play('level');load(L.idx+1,false,Q)}
}
// Dragging snaps to a register. Followers are always evaluated from the grab
// point, so a detour and return during the same gesture does not cost a turn.
function point(e){
  const r=scene.getBoundingClientRect()
  return [(e.clientX-r.left)/r.width*640,(e.clientY-r.top)/r.height*268]
}
function focusAt(x,y){
  if(won)return
  const obj=Journey.hit(L,Q,x,y)
  hover=obj?.id||''
  const k=Paint.pick(Q,x,y)
  highlight(k)
  scene.classList.toggle('nudge',!!obj)
}
function touch(o){
  if(!o||won)return
  const q=L.apply(Q,o.id)
  if(q===Q||L.code(q)===L.code(Q)){
    SFX.play('undo');return
  }
  U.push(Q)
  translate(q)
  commit()
}
scene.onpointerdown=e=>{
  if(won||drag||e.button!==0)return
  const [x,y]=point(e),k=Paint.pick(Q,x,y),obj=Journey.hit(L,Q,x,y)
  if(!k&&!obj)return
  e.preventDefault();drag={x,y,k,q:Q,obj,id:e.pointerId}
  highlight(k);scene.setPointerCapture(e.pointerId)
  if(k)scene.classList.add('drag')
}
scene.onpointermove=e=>{
  if(won)return
  const [x,y]=point(e)
  if(!drag){
    if(e.pointerType!=='touch')focusAt(x,y)
    return
  }
  if(drag.id!==e.pointerId||!drag.k)return
  const {q,k}=drag
  const dist=Math.round((x-drag.x)/Paint.space)
  let n=q
  for(let j=0;j<Math.abs(dist);j++){
    const next=shift(L,n,k,Math.sign(dist))
    if(n===next)break
    n=next
  }
  if(n[k]===Q[k])return
  hover='';translate(n)
}
function release(e,cancel=false){
  if(!drag||e.pointerId!==drag.id)return
  const {q,k,obj,x,y}=drag;drag=null
  scene.classList.remove('drag')
  if(scene.hasPointerCapture(e.pointerId))scene.releasePointerCapture(e.pointerId)
  highlight('');hover=''
  const [u,v]=point(e)
  if(cancel)translate(q)
  else if(k&&Q[k]!==q[k]){U.push(q);commit()}
  else if(obj&&Math.hypot(u-x,v-y)<20)touch(obj)
  else if(obj&&L.mirror&&obj.id.startsWith('wash')&&'pick' in Q&&L.pair){
    const target=Journey.hit(L,Q,u,v)
    if(target&&target.id!==obj.id){
      U.push(Q);translate(L.apply(L.apply({...Q,pick:-1},obj.id),target.id));commit()
    }
  }
  if(!cancel&&e.pointerType!=='touch')focusAt(u,v)
}
scene.onpointerup=e=>release(e)
scene.onpointercancel=scene.onlostpointercapture=e=>release(e,true)
scene.onpointerleave=()=>{if(!drag){hover='';highlight('')}}
function openPanel(title,html){
  $('#panelTitle').textContent=title;content.innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function dismiss(){SFX.play('close');dialog.close()}
$('#close').onclick=dismiss
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}})
dialog.oncancel=()=>SFX.play('close')
function book(end=false){
  SFX.play('open')
  let html='<div id="levels">'
  for(let j=0;j<4;j++){
    html+='<div class="vol"><h3><span>卷'+number(j+1)+'</span>'+chapters[j][0]+'</h3>'
    for(let i=j*6;i<(j+1)*6;i++){
      html+='<button data-index="'+i+'" class="'+(L.idx===i?'current':'')+'"><small>'+two(i+1)+'</small>'+levels[i].name+(done.has(i)?'<em aria-label="已完成">✓</em>':'')+'</button>'
    }
    html+='</div>'
  }
  html+='</div><p id="summary">'+(done.size===24?'廿四景俱全':'已成 '+done.size+' / 24 景')+(done.size?'<button id="openAlbum">翻阅画册 '+icon('next')+'</button>':' · 可自由选关')+'</p>'
  openPanel(end&&done.size===24?'山水长卷已成':'山水廿四景',html)
  if(!canSave)$('#summary').append('　当前浏览器仅保留本次进度')
  if($('#openAlbum'))$('#openAlbum').onclick=()=>{SFX.play('open');album()}
  content.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.index)
    dialog.close()
    if(L.idx===i&&!won)return
    SFX.play('level');load(i)
  })
}
$('#shelf').onclick=$('#progress').onclick=()=>book()
function poemHTML(l){
  const {a,b,author,eye}=l.poem
  const accents=s=>[...s].map(v=>eye.includes(v)?'<span class="keychar">'+v+'</span>':v).join('')
  return '<span class="inkcol">'+accents(a)+'</span><span class="inkcol">'+accents(b)+'</span><span class="author">'+author+'</span>'
}
function source(l,current=false){
  const p=l.poem
  openPanel('品题','<div class="verseCard"><p>'+p.a+'，<br>'+p.b+'。</p><div>'+p.author+'《'+p.title+'》</div>'+(current&&!won?'<p class="reading">'+Reading.clues[l.idx]+'</p>':'')+'<a target="_blank" rel="noopener noreferrer" href="'+p.url+'">查看原诗出处 ↗</a></div>')
}
$('#guide').onclick=()=>{
  SFX.play('open')
  openPanel('借景之法','<div class="desc how"><div><b>观</b><p>鼠标停在一句诗上，看看画里谁在回应。解到一半，旧句也可能再现。点题诗可读诗意与出处。</p></div><div><b>试</b><p>点或拖动画中的景物，水下的倒影也能回应。留意上一景结束时留下了什么。</p></div><div><b>悟</b><p>每一景都可以撤回、重试。若一时没有头绪，点「提示」，再由你决定看多少。</p></div><button class="strong" id="ok">回到画中</button></div>')
  $('#ok').onclick=dismiss
}
$('#hint').onclick=()=>{
  SFX.play('hint')
  openPanel('画中有意','<div class="desc"><h3>'+L.name+'</h3><p>'+(verse!==L?Reading.clues[verse.idx]:L.whisper)+'</p><div id="hintmore"><button id="more">再想一层 '+icon('next')+'</button></div></div>')
  $('#more').onclick=()=>{
    $('#hintmore').innerHTML='<p class="idea">'+L.idea+'</p><ul>'+L.checks.map(([s,ok])=>'<li class="check '+(ok(Q)?'yes':'')+'"><i></i>'+s+(ok(Q)?' ✓':'')+'</li>').join('')+'</ul><button id="walk">看下一步 '+icon('next')+'</button>'
    $('#walk').onclick=()=>{
      const path=solve(L,Q)
      let msg='先撤回上一步'
      if(path?.length){
        const {k,d,label}=path[0];msg=label
        if(k){
          let n=1
          while(path[n]?.k===k&&path[n].d===d)n++
          msg=label.slice(0,-2)+number(n)+'格'
        }
      }
      $('#walk').outerHTML='<button class="strong" id="go">'+msg+' · 回画中</button>'
      $('#go').onclick=()=>{dismiss();alertText(msg,3600)}
    }
  }
}
function portrait(l,q){
  const base=el('canvas')
  base.width=640;base.height=268
  if(l!==L)Paint.prepare(l)
  Paint.draw(base.getContext('2d'),q,0,true)
  if(l!==L)Paint.prepare(L)
  return base
}
function keep(l,base){
  const out=el('canvas'),g=out.getContext('2d')
  out.width=2560;out.height=1072
  g.imageSmoothingEnabled=false;g.drawImage(base,0,0,out.width,out.height)
  const font=getComputedStyle(document.documentElement).getPropertyValue('--type')
  g.fillStyle=l.chapter===1?'#faefd8':'#203f38';g.textAlign='center';g.textBaseline='middle'
  const longer=Math.max(l.poem.a.length,l.poem.b.length)>5
  g.font='bold '+(longer?39:46)+'px '+font
  const {a,b,author}=l.poem
  ;[a,b].forEach((line,col)=>Array.from(line).forEach((t,i)=>g.fillText(t,longer?215-57*col:239-65*col,78+i*(longer?43:52)+col*18)))
  g.fillStyle='#ad472f'
  const lines=Array.from(author)
  g.fillRect(98,85,39,lines.length*29+20);g.fillStyle='#fff5df';g.font='bold 25px '+font
  lines.forEach((t,i)=>g.fillText(t,117,112+i*29))
  out.toBlob(blob=>{
    if(!blob)return
    const a=el('a');a.href=URL.createObjectURL(blob);a.download='借景-'+two(l.idx+1)+'-'+l.name+'.png'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
}
function album(){
  const entries=levels.filter(l=>done.has(l.idx)&&prefs.album[l.idx])
  if(!entries.length){book();return}
  let pos=Math.max(0,entries.indexOf(L))
  function showPage(){
    const l=entries[pos]
    const base=portrait(l,prefs.album[l.idx])
    openPanel(entries.length===24?'廿四景长卷':'藏景册','<div id="album"><div class="art-page '+(l.chapter===1?'dark':'')+'"><button class="inscription" id="cardSource" aria-label="查看诗句出处">'+poemHTML(l)+'</button></div><div class="browse"><button aria-label="上一幅" id="earlier">'+icon('prev')+'</button><p>'+l.name+'</p><button aria-label="下一幅" id="later">'+icon('forward')+'</button></div><div class="albbar"><button id="backToBook">'+icon('grid')+'选关</button><small>'+two(pos+1)+' / '+two(entries.length)+'</small><button id="download">'+icon('save')+'收藏画卷</button></div></div>')
    $('.art-page').prepend(base)
    $('#cardSource').classList.toggle('long',Math.max(l.poem.a.length,l.poem.b.length)>5)
    $('#cardSource').onclick=()=>source(l)
    $('#earlier').disabled=$('#later').disabled=entries.length===1
    $('#earlier').onclick=()=>{pos=(pos+entries.length-1)%entries.length;SFX.play('open');showPage()}
    $('#later').onclick=()=>{pos=(pos+1)%entries.length;SFX.play('open');showPage()}
    $('#download').onclick=()=>keep(l,base)
    $('#backToBook').onclick=()=>book()
  }
  showPage()
}
$('#keep').onclick=()=>keep(L,portrait(L,Q))
load(prefs.last,true)
requestAnimationFrame(animate)
})()
