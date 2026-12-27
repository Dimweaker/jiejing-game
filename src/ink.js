// 借景 · 雁声、镜水、载月与山雨。
(() => {
'use strict'
const puzzles=window.InkPuzzles={}
const {round:R,floor:F,sin,cos,sqrt,abs:A,PI}=Math, X=p=>R(320+p*45)
const dark='#152f34',ink='#24464a',red='#ba482a',gold='#ffb247',milk='#fff2c8'
let g
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function dot(x,y,c){rect(x,y,1,1,c)}
function line(x,y,u,v,c,w=1,space=1){
  const h=Math.max(A(x-u),A(y-v),1)
  for(let i=0;i<=h;i+=space)rect(x+(u-x)*i/h,y+(v-y)*i/h,w,w,c)
}
function ellipse(x,y,a,b,c,edge=false){
  if(edge){
    const n=R(Math.max(a,b)*7)
    for(let i=0;i<n;i++){let th=2*PI*i/n;dot(x+a*cos(th),y+b*sin(th),c)}
    return
  }
  for(let j=-b;j<=b;j++){
    const p=F(a*sqrt(1-(j/(b+.32))**2))
    rect(x-p,y+j,2*p+1,1,c)
  }
}
function glow(x,y,r,c,alpha){
  const grd=g.createRadialGradient(x,y,0,x,y,r)
  grd.addColorStop(0,c);grd.addColorStop(1,c+'00')
  g.save();g.globalAlpha*=alpha;rect(x-r,y-r,r*2,r*2,grd);g.restore()
}
const submit=(i,config)=>puzzles[i]=config
function goldRipple(x,y,t,c=gold){
  g.save();glow(x,y,16,c,.29)
  for(let j=0;j<9;j++){
    g.globalAlpha=.81-j*.062
    rect(x-3+R(2*sin(j*3.4+t*1.7)+1.6*sin(j*2.2-t)),y-7+2*j,4+j%4,1,j%3?c:milk)
  }
  g.restore()
}
function diskInWater(x,y,t,full){
  g.save()
  glow(x,y,36,'#fffac9',full?.56:.22)
  for(let j=-13;j<=13;j++){
    const w=R(16*sqrt(1-(j/13.4)**2))
    g.globalAlpha=(full?.91:.68)*(j%4===1?.45:1)
    rect(x-w+sin(j*2+t)*2+(j%3===0?2:0),y+j,w*2+1,1,j>5?'#f6d689':'#fff4bf')
  }
  g.restore()
}
function flock(k,x,y,t,wet,col=ink){
  g.save()
  if(wet){g.globalAlpha=.77;g.translate(0,2*y);g.scale(1,-1)}
  const count=Number(k)
  for(let i=0;i<count;i++){
    const u=(i%2===0?-1:1)*R(i*.5),off=R(A(u)*8)
    const xx=x+u*17,yy=y-off+R(sin(i+t*1.9))
    const size=i===0?9:6
    for(let j=0;j<=size;j++){
      const a=R(size*(.47*sqrt(j/size)+.24*j/size))
      rect(xx-j,yy-a,2,j<size/2?2:1,col);rect(xx+j,yy-a,2,j<size/2?2:1,col)
    }
    rect(xx-1,yy,3,3,col)
    if(wet){g.globalAlpha=.54;rect(xx-8+sin(t+i)*3,yy-3,11,1,'#fff5d8');g.globalAlpha=.77}
  }
  g.restore()
}
function rain(q,t){
  const f=1-Math.min(1,A(q.c-q.s))
  if(!f)return
  g.save();g.globalAlpha=.19*f;rect(0,0,640,268,'#17374a');g.globalAlpha=.38*f
  for(let i=0;i<94;i++){
    const v=(i*89.13+t*(42+7*(i%5)))%183,x=(i*273.51)%535+93-v*.16,y=83+v
    if(y<173&&A(x-X(q.c))>y-29)continue
    line(x,y,x-1,y+3+i%4,milk)
  }
  g.restore()
}
submit(1,{
  name:'日边来',objects:{s:1,b:-2},steps:{b:{}},solved:q=>q.s===q.b,
  whisper:'“日边”也在水上。看那条随落日铺开的金路。',idea:'向右拖动红帆，停在落日照亮的水道上。画下的箭头也能移船。',
  checks:[['孤帆入日影',q=>q.b===q.s]],handoff:'孤帆泊在一线金光里，入夜换了月色。'
})
const pass=q=>q.g===q.v&&q.v===q.m
submit(2,{
  name:'山衔月',objects:{g:-3,m:0,v:-2,b:1},steps:{g:{m:1},v:{m:-1}},moonY:112,
  whisper:'“引”字落在雁上。试试让它们领月走一小段，再看山口。',idea:'让雁、月、山口排在同一条竖线上。雁带月同行，山动时月亮反向走。船停在上一景的水路上，不必移动。',
  solved:pass,checks:[['雁引月行',q=>q.g===q.m],['山口衔月',q=>q.m===q.v]],
  handoff:'山口衔住明月，雁阵也落进了水里。'
})
const flip=(s,i,j,span=true)=>{
  let a=[...s],lo=Math.min(i,j),hi=Math.max(i,j)
  if(span)a.splice(lo,hi-lo+1,...a.slice(lo,hi+1).reverse())
  else [a[i],a[j]]=[a[j],a[i]]
  return a.join('')
}
const drift=(s,d)=>d>0?s.slice(-1)+s.slice(0,-1):s.slice(1)+s[0]
const same=q=>q.water===q.bank
const label={p:'亭',t:'塔',b:'红帆',a:'桥',r:'松',j:'篷舟',o:'月亮',1:'孤雁',3:'三雁',5:'五雁'}
function mirror(i,name,bank,water,sites,objects,extra){
  const n=bank.length,geese=i===3,span=i>4
  const x=k=>X(sites[k][0]),y=k=>sites[k][1]
  const above=i===11||i===20
  function actions(q){
    const a=[]
    for(let j=0;j<n;j++){
      const thing=q.bank[j],w=geese?54:40
      a.push({id:'wash'+j,x:x(j),y:y(j)+(geese?0:22),rx:w,ry:geese?25:25,box:true,label:'点从左数第'+'一二三四五'[j]+'处水影'})
      if(above)a.push({id:'real'+j,x:x(j),y:y(j)-22,rx:w,ry:20,box:true,label:'点岸上从左数第'+'一二三四五'[j]+'景（'+label[thing]+'）'})
    }
    return a
  }
  function apply(q,id){
    const j=Number(id.slice(4))
    if(id.startsWith('real')){
      const u=j===n-1?j-1:j
      return {...q,pick:-1,bank:flip(q.bank,u,u+1),water:flip(q.water,n-2-u,n-1-u)}
    }
    if(q.pick<0)return {...q,pick:j}
    return {...q,pick:-1,water:flip(q.water,q.pick,j,span)}
  }
  let prev=null,when=0,last=null
  function draw(ctx,q,t,won,h){
    g=ctx
    if(!t||!last||q.water!==last.water||q.bank!==last.bank){
      prev=t&&last?last:null;last=q;when=t
    }
    const phase=t?Math.min(1,Math.max(0,(t-when)*3.2)):1
    if(i===6)rain(q,t)
    if(i===4){
      g.save()
      flock('3',188,44,t,false);flock('1',278,29,t,false);flock('5',456,51,t,false)
      g.restore()
    }
    for(let j=0;j<n;j++){
      const u=x(j),v=y(j),sel=q.pick===j,hot=h==='wash'+j||h==='real'+j
      const k=q.bank[j],o=q.water[j],ok=k===o
      const bob=['b','j'].includes(k)?R(sin(t*1.5+j)*.6):0
      if(geese)flock(k,u,[39,61,40][j],t,false)
      else if(k!=='o')Paint.motif(ctx,k,u,v+bob,false,t,1)
      const wet=(r,a)=>{
        g.save()
        if(geese)flock(r,u,v,t,true)
        else if(r==='o')diskInWater(u,v+22,t,ok)
        else Paint.motif(ctx,r,u,v,true,t,a)
        g.restore()
      }
      const changed=prev&&phase<1&&prev.water[j]!==o&&!geese
      if(changed&&prev.water[j]!=='o')wet(prev.water[j],1-phase)
      wet(o,changed?phase:1)
      if(k==='a'&&(i===4||i===11||i===20)){
        const on=ok&&(i===4||X(q.m)===u)
        if(on){glow(u,v-13,22,'#ffc247',.73);goldRipple(u,v+10,t)}
        rect(u-3,v-18,7,8,dark);rect(u-4,v-16,9,5,red)
        rect(u-2,v-17,5,6,on?'#ffb240':'#b34c30')
        rect(u,v-16,1,4,on?milk:'#da9361');rect(u,v-10,1,4,red)
      }
      if(i===6&&k==='p'&&q.s===-1&&q.c===-1){glow(u,154,23,'#ffbb61',.7);if(ok)goldRipple(u,196,t)}
      if(sel||hot||changed){
        for(let z=0;z<4;z++)rect(u-23+R(sin(z+t)*9),v+(geese?19:7)+4*z,11+z*5,1,sel?'#ffb450':'#fff7da')
        if(sel)glow(u,v+(geese?10:21),26,'#ffd782',.33)
      }
      if(ok&&(hot||won))glow(u,v,24,'#ffe3a1',.2)
    }
  }
  // A real object swap determines a matching disturbance across the lake.
  // Settle the skyline first, then settle reflections. The hint planner only
  // needs to explore at most 5! shoreline permutations for these two scenes.
  function plan(q,l){
    let p=q
    const path=[]
    const use=o=>{
      const {next,...a}=o
      path.push(a);p=next
    }
    const opts=()=>Journey.choices(l,p)
    const click=id=>use(opts().find(o=>o.id===id))
    if(i===20)while(p.m!==0)use(opts().find(o=>o.k==='m'&&o.d===-Math.sign(p.m)))
    const ok=i===20?gate:eastWest
    if(!ok(p)){
      const queue=[{q:p,r:[]}],seen=new Set([p.bank])
      for(const e of queue){
        if(ok(e.q)){for(const id of e.r)click(id);break}
        for(let j=0;j<n-1;j++){
          const id='real'+j,v=apply(e.q,id)
          if(seen.has(v.bank))continue
          seen.add(v.bank);queue.push({q:v,r:[...e.r,id]})
        }
      }
    }
    if(p.pick>=0){
      const k=p.pick
      let best=k,score=-1
      const first=[...p.bank].findIndex((x,j)=>x!==p.water[j])
      for(let j=0;j<n;j++){
        const v=apply(p,'wash'+j),matches=[...v.bank].filter((x,i)=>x===v.water[i]).length
        if(k===first){best=p.water.indexOf(p.bank[k]);break}
        if(matches>score){score=matches;best=j}
      }
      click('wash'+best)
    }
    for(let j=0;j<n-1&&!same(p);j++)if(p.bank[j]!==p.water[j]){
      const u=p.water.indexOf(p.bank[j])
      click('wash'+j);click('wash'+u)
    }
    return path
  }
  submit(i,{name,objects,...(above?{plan}:{}),start:{water,bank,pick:-1},mirror:true,pair:true,actions,apply,draw,quietSky:geese||i===4||i===6,solved:same,checks:[['水影与实景一一相合',same]],...extra})
}
mirror(3,'雁影','315','531',[[-3,208],[0,233],[3,207]],{m:1},{
  whisper:'“水中飞”的也该是天上那几行。找一找，孤雁脚下是谁的影子？',
  idea:'依次点两处水里的雁影，或把一处拖向另一处，它们会交换。让每群雁与正下方的影子数量相同。',
  handoff:'雁影归位，水面澄明如镜。'
})
mirror(4,'双桥','paba','apab',[[-4,183],[-2,183],[0,222],[2,183]],{s:-1},{
  whisper:'“明镜”照得见桥的另一半。上一景寻雁影，这次看看两个桥洞缺了什么。',
  idea:'照刚才的方法交换水影，让两座桥各自合成一个圆。桥下的灯会亮。亭与船也要照出自己的模样。',
  checks:[['两座拱桥各自成圆',q=>q.water[1]==='a'&&q.water[3]==='a'],['水面如镜',same]],
  handoff:'桥影成双，长波把远处的楼台也卷进来。'
})
mirror(5,'入池塘','rpbat','btrap',[[-4,187],[-2,181],[0,218],[2,185],[4,181]],{s:-1},{
  whisper:'“楼台倒影”跑远了。长波一翻，两端之间的景物也一同翻过去。',
  idea:'依次点两处倒影，这次它们之间的整段倒影都会左右反转。点相邻两处仍是互换。让每一处倒影归位。',
  handoff:'池水照见楼阁，西天的云低了下来。'
})
const covers=q=>q.c===q.s&&q.s===-1
mirror(6,'日沉阁','rpat','rpat',[[-3,189],[-1,181],[1,186],[3,180]],{s:2,c:1},{
  steps:{s:{},c:{}},afterMove:(p,q,k)=>k==='c'?{...q,pick:-1,water:drift(p.water,q.c-p.c)}:q,
  solved:q=>same(q)&&covers(q),checks:[['云掩落日，日沉亭阁',covers],['雨中水影复原',same]],
  whisper:'“日沉阁”，先看亭顶那一线天空。雨来之前，风吹云，也吹水。',
  idea:'把云和落日都移到亭子正上方。云每动一格，水影也顺风轮转一格。交换两端，整段翻回，让四处水影归位。',
  handoff:'雨暗江天，亭前只辨得船上的灯火。'
})
mirror(10,'上下月','rtoap','parto',[[-4,191],[-2,181],[0,190],[2,187],[4,182]],{m:0},{
  whisper:'“上下两月”里，有一轮不在天上。把它放回月光流下来的地方。',
  idea:'把水中月影送到天空明月的正下方，其他景物也要相合。点两处水影，会把中间整段一起翻转。',
  checks:[['上下两月相对',q=>q.water[2]==='o'],['其余各影归位',same]],
  handoff:'两月照在江心，两艘船从两岸驶来。'
})
const eastWest=q=>q.bank[2]==='a'&&A(q.bank.indexOf('b')-2)===2&&A(q.bank.indexOf('j')-2)===2
mirror(11,'东船西舫','pbjta','pbjta',[[-4,199],[-2,202],[0,196],[2,202],[4,199]],{m:0},{
  solved:q=>same(q)&&eastWest(q),checks:[['两船分泊最东与最西',eastWest],['江心月明，水影相合',same]],
  whisper:'两船分泊东西，江心的月要从桥洞穿过。水面上的景能不能换？',
  idea:'点水上的一景，它会与右邻互换，最右一景与左邻换。对岸的倒影也会换位。让两艘船分居最外两端，月光穿过正中的桥，再翻转水影归位。',
  handoff:'两船靠岸，桥下的月色伸手可掬。'
})
const gate=q=>q.bank[2]==='a'&&q.m===0
mirror(20,'桥中月','tpjra','jrtap',[[-4,184],[-2,187],[0,192],[2,191],[4,182]],{m:-2},{
  steps:{m:{}},afterMove:(p,q)=>({...q,pick:-1,water:drift(p.water,p.m-q.m)}),
  solved:q=>same(q)&&gate(q),checks:[['拱桥居中，月在桥心',gate],['水上水下重合',same]],
  whisper:'“虹桥影倒”时，桥与影是一轮圆月。把这轮月放在江心，再看天上的月。',
  idea:'点岸上景物与相邻景物互换，桥要在正中。移动月亮到江心，水影会反向轮转。再点两处水影，整段反转，直到都对齐。',
  handoff:'桥洞盛着一轮月，红帆自远处来。'
})
// 光落在帆上，便可随船送出。引月、点灯、归舟都借同一条水路。
function leaf(x,y,on,t){
  if(on){Paint.flower(g,x,y);glow(x,y-8,20,'#ffdeb5',.39);return}
  ellipse(x-5,y+1,11,3,ink);ellipse(x+8,y+2,6,2,'#375850')
  rect(x-12,y-1,10,1,'#83a17f');rect(x,y-8,1,9,dark)
  ellipse(x,y-8,4,5,'#ae4650');ellipse(x-1,y-10,3,5,'#ec9685')
  rect(x-1,y-15,2,4,'#ffe5bb');rect(x-7,y+6,12,1,'#dcd9ae')
}
function torch(x,y,on,t){
  const c=on?gold:'#547684'
  rect(x-7,y+5,15,2,dark);rect(x-5,y+7,11,1,ink)
  rect(x-4,y-6,9,11,dark);rect(x-5,y-4,11,7,on?red:ink)
  rect(x-3,y-5,7,9,c);rect(x-4,y-7,9,1,dark)
  rect(x-1,y-4,2,6,on?milk:'#97b1b5')
  if(on){glow(x,y,22,gold,.52);goldRipple(x,y+15,t)}
}
function bankSprig(x,d,on,t){
  // A low branch reaching out from either snowy bank.
  const c=on?'#db5033':'#834844'
  const path=[[0,244],[15,246],[32,243],[52,247],[68,257],[84,263]]
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[u,v]=path[j]
    line(x+d*a,b,x+d*u,v,dark,j<3?2:4);line(x+d*a,b-1,x+d*u,v-1,'#e5eae8')
    const h=x+d*a,w=b-4-(j%3)*4
    line(h,b,h+d*6,w,ink)
    if(on){ellipse(h+d*6,w,5,3,c);rect(h+d*6-1,w-4,4,8,c);rect(h+d*6-1,w-1,2,2,'#ffe49c')}
    else{rect(h+d*6-2,w-1,4,3,c);rect(h+d*6-1,w-2,3,1,milk)}
  }
  if(on)glow(x,240,29,'#ffca70',.43)
  for(let j=0;j<6;j++){
    const a=(j*.37+t*.19)%1
    rect(x+d*(a*66-14),227-j*2+sin(t*2+j)*4,2,1,on?'#de6d32':'#d4ebee')
  }
}
function ferry(num){
  const fin=num===24,bridge=num===21
  const places=num===12?[-2,2]:[-3,3]
  const lit=(q,i)=>!!(q.buds&(1<<i)),all=q=>q.buds===3
  const solved=q=>all(q)&&(!fin||pass(q)&&q.b===q.m)
  const ready=q=>q.b===q.m&&!all(q)&&(!bridge||q.a===q.m)
  const actions=q=>{
    const options=[]
    if(ready(q)&&!q.dew){
      options.push({id:'take',label:'点水中月影',x:X(q.m),y:238,r:17})
      options.push({id:'moon',label:'点月亮',x:X(q.m),y:74,r:22})
      options.push({id:'shine',label:'点月下船帆',x:X(q.b),y:205,r:19})
    }
    if(q.dew){
      const i=places.findIndex((x,i)=>x===q.b&&!lit(q,i))
      if(i>=0)options.push({id:'give',label:fin?'点岸边的梅枝':bridge?'点船下的河灯':'点船下的花苞',x:X(q.b),y:240,rx:fin?29:19,ry:19})
    }
    return options
  }
  const apply=(p,id)=>{
    if(id!=='give')return {...p,dew:1}
    const q={...p,buds:p.buds|1<<places.indexOf(p.b),dew:0}
    if(fin)q.m=0-p.b
    return q
  }
  const steps=fin?{b:{},g:{},v:{}}:bridge?{b:{},a:{}}:{b:{}}
  const near=(x)=>Math.min(4,Math.max(-4,x))
  function afterMove(p,q,k){
    if(bridge&&p.dew)q.m=q.b
    if(fin&&all(p)){
      if(k==='b')q.m=near(p.m+p.b-q.b)
      if(k==='g')q.b=near(p.b+q.g-p.g)
      if(k==='v')q.g=near(p.g+q.v-p.v)
    }
    return q
  }
  const canMove=(q,k)=>!fin||k==='b'||all(q)
  function draw(ctx,q,t,won,h){
    g=ctx
    const x=X(q.b),on=ready(q),carry=q.dew
    const reflected=!all(q)&&!carry&&(!bridge||q.a===q.m)
    if(reflected)diskInWater(X(q.m),241,t,on)
    if(!won&&(carry||on)){
      glow(x-9,201,carry?32:16,carry?milk:'#ffe18a',carry?.58:.28+.12*sin(4*t))
      if(carry){
        for(let j=0;j<22;j++){
          if(j%5===4)continue
          let w=R(4+j*.42+sin(j*.14)*6),dx=x+R((24-j)*.07)-2
          rect(dx-w,189+j,w,1,j<9?'#fff8d8':'#ffdd91')
        }
      }
      for(let j=0;j<12;j++){
        const u=(t*.45+j*.267)%1
        g.save();g.globalAlpha=sin(PI*u)
        rect(x+sin(t*1.2+j*1.7)*12-5,239-u*(carry?47:57),2,1,milk);g.restore()
      }
    }
    if(on&&!carry)glow(x,74,36,'#ffed9d',.14+.12*sin(t*3))
    for(let i=0;i<2;i++){
      const u=X(places[i]),y=244+R(sin(i*2.4)*3),hit=lit(q,i)
      if(carry&&x===u&&!hit)glow(u,y-5,26,'#ffca65',h==='give'?.89:.65)
      if(bridge)torch(u,y-5,hit,t)
      else if(fin)bankSprig(u,i?1:-1,hit,t)
      else leaf(u,y,hit,t)
    }
    if(bridge&&q.a===q.m){glow(X(q.a),173,25,'#fff19a',.75);goldRipple(X(q.a),190,t,milk)}
  }
  const objects=fin?{b:3,g:3,m:3,v:0}:bridge?{b:-3,a:0,m:0}:{b:-3,m:0,a:0}
  const checks=[[fin?'两岸梅花都已开放':bridge?'两盏河灯都已点亮':'两朵荷花都沾过月色',all]]
  if(fin)checks.push(['雁、月、舟重聚山口',solved])
  submit(num,{name:fin?'孤舟归月':bridge?'月随船':'掬月',objects,start:{dew:0,buds:0},
    enter:(s,q)=>num===12&&q.bank?.endsWith('b')?{...s,b:3}:s,
    steps,actions,apply,afterMove,canMove,draw,solved,checks,
    whisper:fin?'“两岸”各有一枝待放的梅。还记得如何把月色送给花，又如何让山衔月吗？':bridge?'先从桥洞掬月。月亮随船去了远处，下一次得让桥来找它。':'“掬水”要到水里去。还记得第一景，帆停在哪里才有光？',
    idea:fin?'让船驶到月下，点水中月影取光。把光送到一岸，点亮梅枝，月会去对岸。两岸花开后，山动雁随，雁动舟随，舟动月逆。让雁、月、舟在山口相会。':bridge?'船与月、桥相合时，点水中月影取光。月随船走，点亮两侧的河灯。放下一盏后，移桥到新的月下，才能再次掬月。':'先把红帆停在月下，点水中月影，帆会染上月光。再把船移到花苞上方，点花让它开放。回到月下再掬一次。',
    handoff:fin?'孤帆曾迎日而来，今夜载月而归。':bridge?'两盏灯火引来渔舟，水上已结薄冰。':'月色送到了两朵莲上，船正泊在花间。'
  })
}
ferry(12);ferry(21);ferry(24)
const full=q=>q.petals===31
submit(13,{
  name:'入荷',objects:{b:-2,m:0},start:{petals:10},steps:{b:{}},
  enter:(s,q)=>A(q.b)===2?{...s,b:q.b}:s,
  afterMove(p,q){
    const j=[-3,-2,0,2,3].indexOf(q.b)
    if(j>=0)q.petals^=1<<j
    return q
  },
  draw(ctx,q,t){
    g=ctx
    for(const [i,k] of [-3,-2,0,2,3].entries()){
      const x=X(k),y=244+R(sin(i*2.4)*3)
      leaf(x,y,q.petals&(1<<i),t)
      if(k===q.b)goldRipple(x,y+12,t)
    }
    if(full(q))for(const x of [187,245]){
      ellipse(x,211,9,4,'#dc5f31');rect(x+5,209,2,2,dark);rect(x-4,208,6,1,'#ffd382')
      for(let i=0;i<6;i++)rect(x-10-i,211-R(i/2),1,i+1,'#bb4a26')
    }
  },
  solved:full,checks:[['五处荷花同时舒开',full]],
  whisper:'“船冲荷叶开”。上一景开过的两朵还在，再经过一次会怎样？',
  idea:'帆每次驶过一处花苞，花就打开。再驶过一朵开的花，它会合拢。让五朵同时打开。可以一格一格走，也能连续拖动。',
  handoff:'小舟分开荷叶，露出两尾红鲤。'
})
const west=q=>q.g===q.t&&q.m===q.t&&A(q.c-q.m)>=2
submit(19,{
  name:'月满西楼',objects:{g:2,m:1,t:-2,c:4},steps:{g:{m:1},c:{m:-1}},
  enter:(s,q)=>({...s,c:q.c===-2?-2:4}),
  solved:west,checks:[['雁归西楼',q=>q.g===q.t],['月照楼头，云归远处',q=>q.m===q.t&&A(q.c-q.m)>=2]],
  draw(ctx,q,t){
    g=ctx
    if(q.m===q.t&&A(q.c-q.t)>=2){glow(X(q.t),138,28,gold,.58);goldRipple(X(q.t),199,t)}
  },
  whisper:'西楼在左。雁还像第二景那样引月，天边的云也记得风向。',
  idea:'把雁和月都移到左侧塔楼正上方，云与月相隔至少两格。雁领月同向走，云牵月反向走。月抵岸会停。',
  handoff:'月光从西楼洒下，照见桥下半轮圆。'
})
const moored=q=>q.b===q.p&&q.g===q.p
submit(23,{
  name:'岸火',objects:{p:3,m:-2,g:-2,b:-3},steps:{g:{b:1,m:1},b:{g:-1,m:-1}},
  solved:moored,checks:[['船泊岸火下',q=>q.b===q.p],['归雁飞到亭上',q=>q.g===q.p]],
  draw(ctx,q,t){
    g=ctx;const x=X(q.p)
    torch(x,152,true,t)
    if(q.g===q.p)glow(x,155,22,'#ffcd87',.51)
    if(q.b===q.p)goldRipple(x,234,t)
  },
  whisper:'“宿”和“还”都指向岸边那盏火。带雁同行的月光，也得落回那里。',
  idea:'把船和雁都带到亮灯的亭子面前。雁带着船和月一起走，船行却惊得雁反向飞。借两岸让跟随的景物停下。',
  handoff:'舟与雁都回到了右岸，风又吹响两岸的枝叶。'
})
})()
