// 鱼跃开莲。The body of the fish, the landing leaf and the lotus are separate
// layers: the blossom belongs to a position in the pond, never to a fish.
(() => {
  'use strict'
  const RED='<>',ISH='<>}{',turn={'>':'<','<':'>','{':'}','}':'{'},direction=v=>v==='>'||v==='}'?1:-1
  const count=n=>n.toString(2).replace(/0/g,'').length,cn='零一二三四五六七八九'
  const R=Math.round,S=Math.sin,C=Math.cos
  const palR=['#492d24','#922f26','#cc4027','#f2652f','#ff9040','#ffcf77','#fff4d4','#171f24','#fff8bc']
  const palW=['#143745','#31586a','#6994a4','#a3c2c5','#dce7db','#f9f7e2','#fffef0','#132939','#ffd172']
  // Slightly asymmetrical spreading tail, striped flank, gold iris.
  const carp=[
   '..................0.............',
   '...............00020............',
   '00..........00023420............',
   '.010......00123432310...........',
   '..0320...012455666454000........',
   '...0431002344334654533100.......',
   '...014323434323554332222100.....',
   '....0234323334224333344554320...',
   '....01323323232333233467844210..',
   '...0321112232222333323478654420.',
   '..0320..011123212232234554432100',
   '.010......00012344323443321100..',
   '00..........0012332232111000....',
   '...........01245200000000.......',
   '...........00210.................',
   '.............00..................'
  ]
  const lotus=[
   '............6............',
   '...........656...........',
   '.......6...545...6.......',
   '.......65.55455.56.......',
   '..6....65554445556....6..',
   '...665.54443334445.566...',
   '...6545443566653445456...',
   '....54443888888834445....',
   '6....544455666554445....6',
   '.65554433456565433445556.',
   '..654443325545523344456..',
   '....54443324442333445....',
   '......4433222223344......',
   '.........2222222.........'
  ]
  const closed=[
   '.......6.......',
   '......656......',
   '.....65456.....',
   '....6554456....',
   '....6443446....',
   '...654434456...',
   '...544323445...',
   '...443323344...',
   '...343323343...',
   '....3432343....',
   '.....32223.....',
   '......222......'
  ]
  const rose=['','','#913442','#c5424e','#f55b55','#ff9890','#ffe7c9','','#ffb744']
  const ivory=['','','#548496','#8ebac2','#c5dedb','#f4f6df','#fffef6','','#ffbe50']
  function art(c,night,snow){
    const ink=night?'#0f2b3a':'#153c40', dark=night?'#18434c':'#25534e',
          jade=night?'#235a60':'#34695b',light=night?'#4e8882':'#698f68',rim=night?'#8ab3a2':'#a5b879',
          foam=night?'#c2e0db':'#fff7de'
    function dot(x,y,col,w=1,h=1){c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
    function stripe(x,y,width,col){dot(x-width,y,col,2*width+1)}
    function disk(x,y,w,h,col){
      for(let j=-h;j<=h;j++)stripe(x,y+j,R(w*Math.sqrt(1-j*j/(h+.2)**2)),col)
    }
    // Perspective is built into the drawing. Distant fins are shorter and the
    // foreground leaves cast longer, broken reflections.
    function sprite(x,y,pixels,colors,d=1,scale=1,tail=0){
      const w=R(pixels[0].length*scale),h=R(pixels.length*scale)
      for(let j=0;j<h;j++){
        const row=pixels[Math.floor((j+.5)/h*pixels.length)]
        for(let i=0;i<w;i++){
          const v=row[Math.floor((i+.5)/w*pixels[0].length)]
          if(v!=='.'&&v!==undefined)dot(x+d*(i-(w>>1)),y+j-(h>>1)+tail*Math.max(0,1-i/(w*.36)),colors[+v])
        }
      }
    }
    function leaf(x,y,w,h,d=1){
      const base=snow?'#416678':jade, low=snow?'#254859':dark, hi=snow?'#82a5af':light
      c.save();c.globalAlpha=.26
      stripe(x-1,y+h+3,R(w*.74),ink);stripe(x-2,y+h+5,R(w*.37),ink)
      stripe(x+d*R(w*.7),y+h+4,3,base)
      c.restore()
      disk(x,y+1,w,h,low);disk(x,y,w,h,base)
      stripe(x,y-h,R(w*.39),rim)
      stripe(x,y-h+1,R(w*.75),hi)
      for(let i=1;i<w;i++){
        const f=i/w
        if(f<.82)dot(x-i*d,y-h*.66*f,hi)
        dot(x+i*d,y+f*h*.47,low)
        if(f<.79)dot(x-i*d,y+f*h*.74,low)
        if(f<.58)dot(x-f*5*d,y+f*h,hi)
        if(f>.45)dot(x+i*d,y-f*h*.51,ink,1,R(1.7*f))
      }
      if(snow){
        stripe(x-d,y-h,R(w*.54),'#c1d6da')
        stripe(x-d*2,y-h+1,R(w*.48),'#eef4e9')
        dot(x-d*R(w*.45),y-h+2,'#ddebee',R(w*.48))
        dot(x+d*R(w*.65),y,'#ddebee',2)
      }else if(w>=10){
        dot(x-d*4,y-2,foam,2);dot(x-d*3,y-1,rim,2)
      }
    }
    function wake(x,y,t,a=1){
      c.save()
      for(let i=0;i<6;i++){
        let phase=(i*.375+t*.63)%1
        const d=i%2?1:-1,span=2+R(4*S(phase*3.14)),offset=R((.32+phase)*15)
        c.globalAlpha=(.22+.49*S(phase*3.14))*a
        dot(x+d*offset-span/2,y+1+R(phase*5),i===4?dark:foam,span)
      }
      c.restore()
    }
    function island(x,y,i,s){
      const d=S(i*2.13+x)>0?-1:1,dx=R(S(i*4.2)*5),w=R((12+3*C(.43*x))*s)
      const base=y-R(16*s+1.5*S(i*4.73)),h=R(w*.3),u=x+dx
      if(i%3!==1)leaf(u+d*R(w*.85),base+4,R(w*.64),R(h*.64),-d)
      leaf(u,base,w,h,d)
      if(i%3===1||i===0)leaf(u-d*R(w*1.1),base-3,5,2,d)
      if(i%3===2)leaf(x-9*d,base-5,4,1,-d)
      return [u,base,d]
    }
    function flower(x,y,d,type,open,flash,t,scale){
      const white=type==='w',p=white?ivory:rose
      const sway=R(S(x+t*1.33)+(flash?S(t*4)*1.6:0))
      const h=R((10+3*C(x*.18))*scale)+(flash>0?3:flash<0?-2:0)
      for(let j=0;j<h;j++){
        const u=x+(d*2+sway)*j/h
        dot(u,y-j,ink,2)
        if(!snow)dot(u-1,y-j,light)
      }
      x+=d*2+sway;y-=h+3
      if(flash>0){
        dot(x-5,y-1,p[4],3,3);dot(x+3,y-2,p[5],3,3)
      }
      sprite(x,y,open?lotus:closed,p,1,scale*(flash<0?.83:1))
      if(open)stripe(x,y,2,'#ffe584')
      if(snow){
        dot(x-1,y-R(scale*5),foam,3);dot(x+1,y-R(scale*4),foam,2)
        if(open){dot(x-7,y-2,foam,3);dot(x+5,y-1,foam,3)}
      }
      if(flash<0){
        const u=(t*.57)%1
        dot(x+10*d+u*d*7,y+u*11,p[5],3,2)
      }
    }
    function fish(x,y,v,t,hover,scale,air=false){
      const d=direction(v),red=RED.includes(v),phase=t*2.33+x*.077
      const wave=R(S(phase)*1.3)
      const a=x+(hover?d*4:S(phase*.57)*1.4),b=y+wave-(hover?3:0)
      c.save()
      if(!air){
        c.globalAlpha=.24
        stripe(a,b+6,R(10*scale),ink);stripe(a+d*4,b+8,R(6*scale),ink)
        c.globalAlpha=.2
        stripe(a-d*3,b+10,R(5*scale),red?palR[1]:palW[0])
        c.globalAlpha=hover?1:.95
      }
      const tail=hover?3.1*S(phase*3):1.7*S(phase*1.7)
      sprite(a,b,carp,red?palR:palW,d,scale,tail)
      dot(a+R(7*scale)*d,b,ink,2,2);dot(a+R(8*scale)*d,b,'#fffcef')
      if(!air){
        c.globalAlpha=hover?.84:.5
        dot(a-R(d*13*scale),b+3,foam,5)
        dot(a-R(d*6*scale),b+5,foam,9)
        dot(a+R(d*8*scale),b+4,foam,5)
        c.globalAlpha=.18
        dot(a-R(10*scale),b+4,night?'#729eac':'#a6c3bd',R(20*scale),3)
        const head=a+R(17*d*scale)
        for(let j=0;j<3;j++){
          const k=(t*.8+j/3)%1
          c.globalAlpha=.9*(1-k)
          dot(head+d*3*k,b-1-k*6,foam,k<.6?2:1)
        }
        wake(a-9*d,b+4,t,hover?1:.4)
      }
      c.restore()
    }
    function mirror(x,y,type,t,alpha=1){
      // Draw the petals from the same pixel rows as the flower, in reverse.
      const pal=type==='r'?rose:ivory
      c.save()
      for(let j=0;j<lotus.length;j++){
        const row=lotus[lotus.length-1-j]
        const offset=R(1.3*S(t*2+j*1.1+x)+.7*C(j*2.2))
        c.globalAlpha=(j%5===3?.48:.83)*alpha
        for(let k=0;k<row.length;k++)if(row[k]!=='.'){
          const u=x+offset+k-12
          dot(u,y+j,pal[row[k]])
          if(j===7||j===9)dot(u+1,y+j,pal[row[k]])
        }
      }
      c.globalAlpha=.56*alpha
      dot(x-16+S(t*2)*3,y+3,foam,8);dot(x+5,y+9,foam,11)
      dot(x-7+C(t*1.7)*4,y+15,foam,13)
      c.restore()
    }
    function birds(x,y,t,f,number=3){
      c.save();c.globalAlpha=1-f
      for(let j=0;j<number;j++){
        const u=x-14*j+f*(33+j*8),v=y-[0,7,3][j]-f*(26+7*j)+1.2*S(t*2+j)
        const size=6-j
        for(let k=0;k<=size;k++){
          const b=v-R(Math.sqrt(k/size)*size*(.64+.28*S(3.2*t+j+u*.043)))
          dot(u+k,b,ink,1,k<3?2:1)
          dot(u-k,b+(k>2?1:0),ink)
        }
        dot(u,v,ink,3);dot(u+3,v-1,'#8f4329',2)
      }
      c.restore()
    }
    function petals(x,y,t,f){
      c.save()
      for(let j=0;j<9;j++){
        const a=x-40+8*j+f*24+7*C(t*2+j),b=y+f*39+4*S(t+j*2)
        c.globalAlpha=S(f*Math.PI)*.95
        dot(a,b,rose[3+j%3],3);dot(a+1,b-1,rose[5+j%2],2)
      }
      c.restore()
    }
    return {fish,flower,island,wake,dot,mirror,birds,petals}
  }
  function pond(num,name,objects,grid,buds,whisper,idea,handoff){
    const n=grid.length,flocks=num===15,mirror=num>=17,colors=num===16,cloud=num===18
    const sites=n===5?[[187,207],[245,227],[315,239],[391,219],[458,214]]:
      num>=16?[[164,224],[218,218],[269,227],[315,221],[368,228],[420,219],[469,225]]:
      [[171,221],[220,236],[269,229],[311,210],[363,218],[419,240],[472,223]]
    const X=i=>sites[i][0],Y=i=>sites[i][1]+(mirror?19:0),scale=i=>.83+(sites[i][1]-205)*.006
    const target=[...buds].reduce((b,v,i)=>v===' '?b:b|1<<i,0)
    // A school facing a full bank turns to look for open water.
    function face(g){
      const lo=g.indexOf('.'),hi=g.lastIndexOf('.')
      return [...g].map((v,i)=>ISH.includes(v)&&((i<lo&&direction(v)<0)||(i>hi&&direction(v)>0))?turn[v]:v).join('')
    }
    const start={pond:face(grid),bloom:mirror?target:0,...(mirror?{shadows:cloud?buds:' rrrww '}:{})}
    const bounds={c:[-2,4]}
    function blow(w,d){
      const row=w.slice(1,-1)
      return ' '+row.slice(-d)+row.slice(0,-d)+' '
    }
    function afterMove(p,q){
      if(q.c<bounds.c[0]||q.c>bounds.c[1])return p
      q.shadows=blow(p.shadows,q.c-p.c)
      return q
    }
    function jump(q,i){
      const g=[...q.pond],v=g[i],d=direction(v),red=RED.includes(v)
      let j=i+d,mask=q.bloom
      while(j>=0&&j<n&&g[j]!=='.'){
        if(!mirror&&buds[j]!==' '){
          if(!colors||buds[j]===(red?'r':'w'))mask|=1<<j
          else mask&=~(1<<j)
        }
        j+=d
      }
      if(j<0||j>=n)return null
      g[i]='.';g[j]=v
      const next={...q,pond:face(g.join('')),bloom:mask}
      if(mirror){
        // Only the flowers above the fish leapt over turn in the water.
        const a=Math.min(i,j)+1,b=Math.max(i,j)
        next.shadows=q.shadows.slice(0,a)+[...q.shadows.slice(a,b)].reverse().join('')+q.shadows.slice(b)
      }
      return {i,j,v,next}
    }
    function actions(q){
      const a=[]
      for(let i=0;i<n;i++)if(ISH.includes(q.pond[i])){
        a.push({id:'fish'+i,label:'点从左数第'+cn[a.length+1]+'尾鱼',x:X(i),y:Y(i),r:18})
      }
      return a
    }
    function apply(q,id){
      const i=Number(id.slice(4))
      return ISH.includes(q.pond[i])?(jump(q,i)?.next||q):q
    }
    const clear=q=>Math.abs(q.c-q.m)>=3
    const solved=q=>mirror?q.shadows===buds&&(!cloud||clear(q)):(q.bloom&target)===target
    let prev=null,flight=null,clock=0,scatter=null,wind=null
    function draw(ctx,q,t,won,hover){
      ctx.save()
      const a=art(ctx,false,false)
      let hi=hover?.startsWith('fish')?Number(hover.slice(4)):-1
      if(won||!ISH.includes(q.pond[hi]))hi=-1
      if(!t||t<clock||t-clock>.9){prev=null;flight=null;scatter=null;wind=null}
      if(cloud){
        // Wisps still trail across the moon until the cloud reaches a bank.
        const x=320+45*q.c
        ctx.save()
        for(const side of [-1,1]){
          for(const [u,w,y,h,color] of [[30,49,76,2,'#d1b899'],[45,54,78,1,'#d4bb9a'],
            [27,64,83,3,'#a29d86'],[54,50,85,1,'#a29d86'],[20,53,88,2,'#90937f'],[59,22,91,1,'#d1b899']]){
            a.dot(x+side*u-(side<0?w:0),y,color,w,h)
          }
        }
        ctx.globalAlpha=.14*(1-Math.abs(q.c-q.m)/3)
        a.dot(0,0,'#17374a',640,268)
        ctx.restore()
        a.birds(224,42,t,0,2)
        if(prev&&prev.pond===q.pond&&prev.shadows!==q.shadows){
          flight=null
          const d=[-2,-1,1,2].find(d=>blow(prev.shadows,d)===q.shadows)
          wind=d?{d,at:t,source:prev.shadows}:null
        }
      }
      if(prev&&prev.pond!==q.pond){
        flight=null;wind=null
        const i=[...prev.pond].findIndex((v,k)=>ISH.includes(v)&&q.pond[k]==='.')
        if(i>=0){
          const s=jump(prev,i)
          if(s&&s.next.pond===q.pond&&s.next.bloom===q.bloom&&s.next.shadows===q.shadows){
            flight={...s,at:t,old:prev}
            if(flocks&&prev.bloom!==q.bloom)scatter={at:t+.16,bits:q.bloom&~prev.bloom}
          }
        }
      }
      prev=q;clock=t
      const h=hi>=0?jump(q,hi):null
      const f=flight?Math.min(1,(t-flight.at)/(mirror?.58:.4)):1
      if(f>=1)flight=null
      const breeze=wind?Math.min(1,(t-wind.at)/.36):1
      if(breeze>=1)wind=null
      if(scatter&&t-scatter.at>1.05)scatter=null
      const m=flight&&f<.5?flight.old.bloom:q.bloom
      const under=(s,k)=>s&&Math.min(s.i,s.j)<k&&k<Math.max(s.i,s.j)
      const leaves=[]
      for(let i=0;i<n;i++){
        const x=X(i),y=sites[i][1]
        const [u,v,d]=a.island(x,y,i,scale(i))
        leaves[i]=[u,v]
        if(buds[i]===' ')continue
        const bit=1<<i,on=m&bit,change=h&&((h.next.bloom^m)&bit)
        a.flower(u,v,d,buds[i],on,change?(on?-1:1):0,t,scale(i))
        if(flocks){
          const part=scatter&&(scatter.bits&bit)
          const z=part?Math.max(0,(t-scatter.at)/1.05):0
          const top=[0,56,0,33,0,50][i]
          if(!(q.bloom&bit)||part)a.birds(u+14,top,t,z)
          if(part)a.petals(u,v-20,t,z)
        }
      }
      if(mirror){
        for(let i=1;i<n-1;i++){
          const [u,v]=leaves[i],hit=under(flight,i)
          if(wind){
            const dest=i+wind.d,j=(dest+4)%5+1
            const [p,r]=leaves[j],slide=(1-C(breeze*Math.PI))*.5
            const y=v+9+(r-v)*slide
            if(dest===j)a.mirror(u+(p-u)*slide,y,wind.source[i],t)
            else{
              a.mirror(u+wind.d*31*slide,y,wind.source[i],t,1-slide)
              a.mirror(p-wind.d*31*(1-slide),y,wind.source[i],t,slide)
            }
            a.wake(u,v+13,t,.88)
            continue
          }
          const dest=hit?flight.i+flight.j-i:i
          const [p,r]=leaves[dest]
          const du=hit?(1-C(f*Math.PI))*.5:0
          const x=u+(p-u)*du,y=v+9+(r-v)*du+(hit?Math.sign(dest-i)*6*S(f*Math.PI):0)
          a.mirror(x,y,hit?flight.old.shadows[i]:q.shadows[i],t)
          if(under(h,i)||hit)a.wake(x,y+8,t,.93)
        }
      }
      if(h)a.wake(X(h.j),Y(h.j),t,.85)
      for(let i=0;i<n;i++){
        if(ISH.includes(q.pond[i])&&i!==flight?.j)a.fish(X(i),Y(i)-1,q.pond[i],t,hi===i,scale(i))
      }
      if(flight){
        const {i,j,v}=flight
        const x=X(i)+(X(j)-X(i))*f,y=Y(i)+(Y(j)-Y(i))*f
        a.fish(x,y-1-S(f*Math.PI)*(Math.abs(j-i)>1?(mirror?61:45):10),v,t,false,scale(i)+(scale(j)-scale(i))*f,true)
        a.wake(X(i),Y(i),t,1-f)
        if(f>.55)a.wake(X(j),Y(j),t,1)
      }
      ctx.restore()
    }
    const checks=mirror?[['五朵花和水里的花影颜色一一相同',q=>q.shadows===buds]]:colors?['r','w'].map((v,k)=>[(k?'白':'红')+'莲全部盛开',q=>[...buds].every((b,i)=>b!==v||(q.bloom&1<<i))]):[[flocks?'三处荷动，三群鸟散':'两朵莲花都盛开',solved]]
    if(cloud)checks.unshift(['浮云退到一岸，月轮全露',clear])
    const status=q=>mirror?'影合 '+[...buds].filter((v,i)=>v!==' '&&q.shadows[i]===v).length+' / 5':'莲开 '+count(q.bloom)+' / '+count(target)
    const enter=(entry,prior)=>({
      ...entry,pond:prior.pond,
      shadows:cloud?prior.shadows:entry.shadows
    })
    return {name,objects,start,actions,apply,solved,draw,whisper,idea,checks,status,handoff,quietSky:flocks||cloud,
      ...(mirror?{enter}:{}),
      ...(cloud?{steps:{c:{}},afterMove,bounds}:{})}
  }
  window.PondPuzzles={
    14:pond(14,'鱼跃',{m:1},'>>...',' x x ',
      '莲叶底下留一尾，另一尾才借得这一跃。',
      '点鱼，它会顺着鱼头游到前方最近的空位。让一尾鱼留在花苞下，再让另一尾跃过它，头顶的花就开了。无处可去时，鱼会转身。',
      '荷香引来三群飞鸟。'),
    15:pond(15,'鸟散',{m:1},'..><<..',' x x x ',
      '新荷动一处，飞鸟散一群。几尾并游，能动几处荷？',
      '还是跃过同伴，让它头顶的花开。几尾鱼排紧时，能一跃越过整排。让三朵荷花都开，惊起三群飞鸟。',
      '余花落尽，红白两色浮出水面。'),
    16:pond(16,'红白',{m:1},'>}.>...',' w rw  ',
      '红白共塘，认一认跃出水面的颜色。',
      '每次鱼跃，越过的同伴头顶的花都会回应。红鱼跃过，红莲开而白莲合。白鱼跃过则相反。让两色莲花同时开。',
      '红白莲又开两朵，水下却乱了影。'),
    17:pond(17,'花影',{m:1},'..>{<..',' wrrwr ',
      '从花往水中点对。一跃越过两尾，哪两朵影子换了地方？',
      '点鱼，让它一跃越过两尾或三尾同伴。只看被跃过的鱼，它们头顶那一段花影会左右倒转。先并鱼，再借跳跃调换花影，直到每一朵都和水面上的莲花同色。',
      '花影一一相合，云却遮住了月。'),
    18:pond(18,'弄影',{m:1,c:1},'..<}.>.',' wrrwr ',
      '云开一寸，花影也随风挪一寸。还记得谁能拨动两朵影子吗？',
      '将云移到最左或最右，让整轮月亮露出来。风会把花影带向同一边，尽头的影子从另一端回来。照上一景的办法，让一尾鱼跃过另外两尾，交换它们头顶的花影。月圆时，五朵花和影子要一一同色。',
      '月照花影，双鸟引雁归西楼。')
  }
})()
