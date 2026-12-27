// 渔火。The first three cells are boats, the last three their rippled images.
// A second light travels on the stern. It is a real spare flame, not a counter.
(() => {
'use strict'
const {sin,cos,PI,round:R,abs,min,max,pow}=Math
const dyes=[
  null,
  ['#0b1d2b','#162e43','#254157','#466275','#94a9aa','#ffe9b1','#32475a','#354b5f'],
  ['#1b3032','#2e4240','#5b6553','#867d54','#cdab6f','#ffe6b3','#34484a','#48574b'],
  ['#102639','#213c52','#3a5a6d','#688696','#d4e2d9','#fff2c9','#32536a','#375368']
]
const positions=['左舟','中舟','右舟']
const lightName=i=>positions[i%3]+(i<3?'的灯':'的倒影')
const columns=[4,5,3,0,1,2]
const uniform='111111'
function family(no,name,objects,layout,lamps,whisper,idea){
  const first=no<=9,wind=no===22,winter=no===22,night=no<=9
  const palette=dyes[night?1:winter?3:2]
  const start={lamps}
  const lone=q=>['100100','010010','001001'].includes(q.lamps)
  const light=q=>no===7?lone(q):q.lamps===uniform
  const sky=q=>no===7?q.c===q.m:no===9?Math.abs(q.c-q.m)>=2:true
  const solved=q=>light(q)&&sky(q)
  const sprites=[]
  // The bow speaks to the next boat's reflection, the reflection to its own
  // bow. In wind, a lone light on the water drifts downstream instead.
  function target(q,i){
    if(wind&&i>=3&&q.lamps[i]==='1')return 3+(i+1)%3
    return columns[i]
  }
  function allowed(q,i){
    return first||(+q.lamps[i]>0&&+q.lamps[target(q,i)]<2)
  }
  function actions(q){
    if(solved(q))return []
    const moves=[]
    for(let i=0;i<6;i++)if(allowed(q,i)){
      const [x,y,h]=layout[i%3]
      moves.push({id:'wick'+i,x,y:y+(i<3?-1:1)*R(h*.65)+(i>=3?2:0),r:16,rx:R(h*1.75)+5,ry:R(h*.65)+1,box:true,label:'点'+lightName(i)})
    }
    return moves
  }
  function apply(q,id){
    const i=Number(id.slice(4))
    if(!Number.isInteger(i)||i<0||i>=6||!allowed(q,i))return q
    const j=target(q,i),a=Array.from(q.lamps,Number)
    if(first){
      a[i]^=1;a[j]^=1
      if(i>=3&&no!==7)a.push(a.splice(3,1)[0])
    }
    else {a[i]--;a[j]++}
    return {...q,lamps:a.join('')}
  }
  function lamp(i,second=false){
    const [x,y,h,dir]=layout[i%3],a=x+dir*R((second?-19:17)*h/18)
    const height=R((second?11:13)*h/18)
    return [a,y+(i>=3?2+height:-height)]
  }
  // Untinted boat sprite cached once. The reflection is individually
  // resampled by row, so a dark boat may still throw a second lamp.
  function skin(i){
    if(sprites[i])return sprites[i]
    const [, ,h,d]=layout[i]
    const c=document.createElement('canvas');c.width=88;c.height=26
    const g=c.getContext('2d')
    Brush.boat(g,44,25,h,7+i,d,palette)
    return sprites[i]=c
  }
  let prev=null,flight=null,clock=0
  function draw(ctx,q,t,won,hover){
    ctx.save()
    const pick=won||!hover?.startsWith('wick')?-1:Number(hover.slice(4))
    if(!t||t<clock||t-clock>.8){prev=null;flight=null}
    if(prev&&prev.lamps!==q.lamps){
      flight=null
      const m=actions(prev).find(a=>apply(prev,a.id).lamps===q.lamps)
      if(m){
        const i=Number(m.id.slice(4)),j=target(prev,i)
        flight={at:t,i,j,was:prev,from:lamp(i,prev.lamps[i]==='2'),to:lamp(j,q.lamps[j]==='2')}
      }
    }
    prev=q;clock=t
    let progress=flight?min(1,(t-flight.at)/.51):1
    if(progress>=1)flight=null
    function box(x,y,w,h,c,a=1){
      ctx.globalAlpha=a;ctx.fillStyle=c
      ctx.fillRect(R(x),R(y),R(w),R(h))
    }
    function haze(x,y,r,c,a){
      const g=ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,c);g.addColorStop(1,c+'00')
      box(x-r,y-r,2*r,2*r,g,a)
    }
    function coal(x,y,a=1){
      haze(x,y,6,'#ffbb44',.78*a)
      box(x-1,y-1,3,3,'#c75620',.65*a)
      box(x-1,y-1,2,2,'#fff5ac',a)
      box(x,y,1,1,'#fffbe6',a)
    }
    const ybob=layout.map(([x],k)=>R(.64*sin(t*1.25+k*4+x)))
    function hull(i){
      const [x,y,h,dir]=layout[i],ship=skin(i),bob=ybob[i]
      ctx.globalAlpha=1;ctx.drawImage(ship,x-44,y-25+bob)
      for(let j=0;j<=h+1;j++){
        const dy=R(sin(j*.89+t*2)*j*.09+sin(j*1.7-t*.8)*.7)
        ctx.globalAlpha=(.67-.38*j/h)*(j%4===2?.52:1)
        ctx.drawImage(ship,0,25-j,88,1,x-44+dy,y+2+j-bob,88,1)
      }
      for(let j=0;j<7;j++){
        const xx=x+dir*((j%2===1?-1:1)*(8+j*3)+3*sin(t+j*.7))
        box(xx-6,y+j%3,5+j,1,palette[5],.45-j*.036)
      }
      const [px,py]=lamp(i)
      box(px-dir*2,y-5+bob,3,1,palette[4],.65)
    }
    function lantern(i,spare,on,active){
      const [x,y]=lamp(i,spare),[u,base,h,dir]=layout[i%3]
      const wave=ybob[i%3],water=i>=3,yy=y+(water?-wave:wave),flame=.5+.5*sin(t*3.1+x)
      const dark=palette[0],wick=on?'#e46524':palette[2],a=water?.88:1
      const strength=active?.88:night?.59:.48
      if(spare){
        const pole=x-dir*3,top=yy+(water?5:-5),foot=base+(water?7:wave-R(h*.29))
        box(pole,min(foot,top),1,abs(top-foot)+1,dark,a*.9)
        box(min(pole,x),top,4,1,dark,a)
      }
      if(on||active)haze(x,yy,on?19:11,'#ffb440',on?strength+.13*flame:.29)
      if(!water){
        box(x-2,yy-4,5,1,dark)
        box(x-3,yy-3,7,7,dark)
        box(x-2,yy-3,5,6,wick)
        box(x-1,yy-2,3,4,on?'#ffca49':palette[1])
        box(x,yy-2,1,4,on?'#fffbd5':palette[3])
        box(x-2,yy+3,5,1,dark);box(x,yy+4,1,2,on?'#d54b22':dark)
        if(on){
          box(x-6*dir,base-7+wave,5,1,'#ffc26a',.53)
          for(let k=0;k<4;k++)box(x+sin(t+2*k)*3-k,base+3+k*3,4+k,1,'#ffd77a',.49-k*.08)
        }
      }else{
        const dx=R(sin(t*1.72+i))
        box(x-3,yy-3,6,1,dark,.76)
        box(x-3+dx,yy-2,7,5,on?'#cc5227':dark,.82)
        box(x-2,yy-2,5,2,on?'#ffb53a':palette[2],.95)
        box(x-2+dx,yy+1,5,2,on?'#ffdc72':palette[1],.96)
        box(x-1,yy-1,3,2,on?'#fffbdb':palette[3],.92)
        box(x-3+dx,yy+3,7,1,dark,.7)
        if(on){
          for(let j=0;j<7;j++){
            const dr=R(3*sin(t*1.6+j+x))
            box(x+dr-4,yy+5+2*j,j%3+4,1,j%2?'#ff993b':'#fff1a2',(.79-j*.09)*(.8+.2*sin(t+j)))
          }
        }
      }
      if(active){
        haze(x,yy,11,'#ffeb9c',.48)
        for(let j=0;j<2;j++){
          const v=t*.8+j*.47
          coal(x+9*cos(v*2+j*3),yy-4-5*sin(v+j),.76)
        }
      }
    }
    function floe(i,a=1){
      const [x,y,h]=layout[i],base=y+h+5
      for(let j=-3;j<=3;j++){
        const xx=x+j*9,yy=base+(j*j%3)*3-R(abs(j)*1.7)
        const w=6+(j+4)%4
        box(xx-4,yy+2,w,2,'#375976',.86*a)
        box(xx-5,yy,w+1,2,'#96c2d2',a)
        box(xx-3,yy-1,w-3,2,'#eefaf9',a)
        box(xx-3+j%3,yy+1,w-2,1,'#caecec',a)
        box(xx+j*2,yy+5,4,1,'#efffff',a)
      }
    }
    for(let i=0;i<3;i++){
      hull(i)
      if(winter&&q.lamps[i+3]==='0')floe(i)
      else if(winter&&flight&&flight.was.lamps[i+3]==='0'){
        floe(i,1-progress)
        const [x,y,h]=layout[i]
        for(let j=0;j<13;j++)box(x+sin(j*2.3)*(23+progress*12),y+h+5+cos(j)*progress*11,3,2,'#f7ffff',1-progress)
      }
    }
    for(let i=0;i<6;i++){
      const n=+q.lamps[i],active=i===pick
      lantern(i,false,n>0,active&&n<2)
      if(n===2)lantern(i,true,true,active)
      if(n>0){
        const [x,y]=lamp(i)
        if(i<3)for(let k=0;k<(night?4:2);k++){
          const speed=.65+k*.13
          let a=.48+.42*cos(2*t*speed+i+k)
          const u=x+cos(t*speed+k*1.96+i)*(13+k*8),v=y-6+sin(t*1.25+i+k*3)*(7+k*2)
          haze(u,v,3,'#ffe17a',a*.42)
          box(u,v,1,1,'#fff18e',a)
        }
      }
    }
    function lift(from,to,f,a=1){
      const [x,y]=from,[u,v]=to
      const xx=x+(u-x)*f+sin(f*PI)*(abs(x-u)<40?16:0)
      const yy=y+(v-y)*f-sin(f*PI)*(abs(x-u)<40?2:16)
      coal(xx,yy,a)
    }
    if(flight){
      const {from,to}=flight
      lift(from,to,progress)
      if(progress>.11)lift(from,to,progress-.1,.4)
    }else if(pick>=0&&allowed(q,pick)){
      const other=target(q,pick),from=lamp(pick,q.lamps[pick]==='2'),to=lamp(other,q.lamps[other]==='1'&&!first)
      const f=(t*.89)%1
      lift(from,to,f,.88);haze(to[0],to[1],11,'#ffce67',.32+.16*sin(t*4))
    }
    if(no===8||no===9){
      const f=flight&&flight.i>=3?progress:-1
      for(let j=0;j<24;j++){
        const x=169+(373+j*15.49-(f<0?t*7%373:f*80))%373
        const y=218+(j*17.3)%42
        box(x,y,4+(j%5),1,'#ffedc2',f<0?.12:.46*(1-f))
      }
    }
    if((no===8||no===9)&&q.lamps==='111111'){
      for(let j=0;j<80;j++){
        let xx=154+(j*43.67)%338,yy=180+(j*13.73)%84
        let k=.35+.33*sin(t*1.7+xx)
        if(j%5===0)haze(xx,yy,5,'#ffdf80',k*.65)
        box(xx+sin(t+j)*2,yy,j%4+1,1,'#ffeda4',k)
      }
    }
    ctx.restore()
  }
  const checks=[['船上的三盏灯各归一舟',q=>q.lamps.slice(0,3)==='111'],['水中的三盏灯各归一影',q=>q.lamps.slice(3)==='111']]
  if(no===7)checks.splice(0,2,['云掩明月',sky],['只留一盏灯与它的影子',lone])
  if(no===9)checks.unshift(['云退到江畔，露出整轮月亮',sky])
  const steps=no===7||no===9?{c:{}}:{}
  function afterMove(p,q,k){
    if(no!==9)return q
    const j=(Math.min(p.c,q.c)+6)%3
    return apply(q,'wick'+j)
  }
  return {name,objects,start,actions,apply,solved,draw,whisper,idea,checks,steps,afterMove,quietSky:true}
}
const boats=[[190,204,15,1],[307,226,19,1],[455,198,14,-1]]
const reach=q=>['100100','010010','001001'].includes(q.lamps)
const lamps=window.FirePuzzles={
  7:family(7,'孤光',{m:0,c:-1},boats,'101110',
    '“月黑”可借上一景的云。只留一点灯，别忘了水中那一点也该是它的。',
    '移云遮月。点船灯，它与右邻的灯影一起变亮或熄灭，最右边连到最左。点水里的灯影，它和自己的船灯一起明灭。最后只留一盏船灯和正下方的影子。'),
  8:family(8,'满河星',{m:0,c:0},boats,'010010',
    '还是方才那一点萤。读到“簇浪”，试着碰一下暗处的水。',
    '点水中灯影，它和正上方的灯一起明灭，随后风会把三道灯影向左推一位。点船灯仍带动右邻灯影。让三舟三影同时亮起。'),
  9:family(9,'千灯一月',{m:0,c:0},boats,'111111',
    '“千灯”已在水上，“一月”却还藏在云里。云起风生，灯也会摇。',
    '把云移到左边或右边的远山上，离月亮至少两格。风会拨动船灯与右邻灯影。点船仍带动右邻灯影。点影会带动上方的灯，随后灯影一起向左。让六点灯光与明月同时照亮。'),
  22:family(22,'灯灯不绝',{m:-3},boats,'202200',
    '“一灯一灯”，每舟一盏，每影一盏。有些船的尾巴上，多了什么？',
    '船灯送往右邻的水影，最右连回最左。水中单灯随波向右，双灯才能分一盏回自己的船。让三船三影各亮一盏，薄冰自会消融。')
}
lamps[7].handoff='一点渔火落在水里，江上起了微风。'
lamps[8].enter=(start,q)=>reach(q)?{...start,lamps:q.lamps}:start
lamps[8].handoff='万点金光铺满河面，还欠天上一月。'
lamps[9].handoff='云开月明，水底的月却漂远了。'
lamps[22].enter=(start,q)=>q.m===3?{...start,lamps:'022002',m:3}:start
lamps[22].handoff='冰消了，渔舟沿着火光找到了岸。'
})()
