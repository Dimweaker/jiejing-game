// 借景 · 像素皴法。画稿按 640 × 268 的格子落笔，静景分层缓存。
(() => {
'use strict'
const W=640,H=268,horizon=172,space=45,mid=320
const {round:R,floor:F,ceil:C,abs:A,max:M,min:N,sin,cos,sqrt,pow}=Math
const day=['#f3e9d3','#fff2d6','#d5d9bf','#adc6b5','#86ada2','#618f87','#40716b','#235253','#153a3d','#0e2d32','#bdd2bc','#699790','#ea6640','#b44328','#fff5d9','#ffbc5b']
const night=['#263f55','#637f8c','#96a6a7','#788e95','#5b7887','#415f73','#2d4e62','#203c52','#142c3d','#0c2031','#788e99','#30556a','#f1c26f','#cd5740','#fff3cc','#ffbb55']
const fall=['#f3d7b9','#ffe5be','#e1c4a3','#c0ac8c','#9a9783','#788573','#546e64','#3c5450','#263e40','#182e34','#e7c29b','#7b9790','#e65b32','#b3462b','#fff2d9','#ffba4b']
const snow=['#87a7ba','#dde2dc','#eff3e8','#c1d5d6','#9ebbc2','#749ca9','#537c91','#36566c','#223f56','#152e44','#c6dad9','#6a98ab','#fcdda0','#d04b37','#fffbe3','#ffbf5c']
const themes=[day,night,fall,snow]
let P=day,seed=1,L,ctx,sky,far,front,land,water,sprites={}
const buf=(w=W,h=H)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296}
const n=(a,b)=>a+F(rand()*(b-a+1))
const mix=(c,d,t)=>{
  const x=parseInt(c.slice(1),16),y=parseInt(d.slice(1),16),r=1-t
  return '#'+((1<<24)+(R((x>>16)*r+(y>>16)*t)<<16)+(R((x>>8&255)*r+(y>>8&255)*t)<<8)+R((x&255)*r+(y&255)*t)).toString(16).slice(1)
}
const setPal=(p)=>[p[9],p[8],p[7],p[6],p[4],p[14],p[13],p[15]]
function tint(depth,alpha=1){
  const palette=setPal(P)
  if(depth)for(let i=0;i<5;i++)palette[i]=mix(P[M(3,9-depth-i)],P[1],1-alpha)
  return palette
}
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(R(x),R(y),M(1,R(w)),M(1,R(h)))}
function line(x,y,a,b,c){
  const k=M(A(a-x),A(b-y),1)
  for(let j=0;j<=k;j++)box(x+(a-x)*j/k,y+(b-y)*j/k,1,1,c)
}
function strip(y,z,c,d,w=W,x=0){
  const g=ctx.createLinearGradient(0,y,0,z)
  g.addColorStop(0,c);g.addColorStop(1,d);box(x,y,w,z-y,g)
}
function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++){
    const a=F(w*sqrt(1-j*j/((h+.32)*(h+.32))))
    box(x-a,y+j,2*a+1,1,c)
  }
}
function glow(x,y,r,col,power=.3){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col+'00')
  ctx.save();ctx.globalAlpha*=power;box(x-r,y-r,r*2,r*2,g);ctx.restore()
}
// Layered contours use a seeded displacement at several scales. In the closer
// washes the vertical ledges are retained as clusters instead of smooth gradients.
function contour(points,rough=1) {
  let top=[]
  function edge(x,y,a,b){
    if(a-x<=1){top[x]=R(y);top[a]=R(b);return}
    const m=(x+a)>>1, w=a-x
    const h=y+(b-y)*(m-x)/w + (rand()-.5)*rough*pow(w,.6)
    edge(x,y,m,h);edge(m,h,a,b)
  }
  for(let i=0;i<points.length-2;i+=2)edge(points[i],points[i+1],points[i+2],points[i+3])
  return top
}
function mountain(path,bottom,depth,rough=1,style={}){
  const a=path[0],end=path[path.length-2],t=contour(path,rough),tone=P[depth]
  const shades=[mix(tone,P[1],.23),mix(tone,P[1],.115),tone,mix(tone,P[8],.14),mix(tone,P[9],.26)]
  const treePal=tint(8-depth,.85)
  let d=0,k=0,len=1,layer=buf(W,bottom+2),save=ctx
  ctx=layer
  const sunlight=style.facing||1
  for(let x=a;x<=end;x++){
    let y=t[x],hh=bottom-y
    if(hh<=0)continue
    box(x,y,1,hh,tone)
    if(!style.flat){
      if(x>=k){
        k=x+n(2,10);len=rand()*.58+.29
        const slope=(t[N(end,x+3)]-t[M(x-3,a)])*sunlight
        d=N(4,M(0,n(1,3)+(slope>3?-1:slope<-2?1:0)))
      }
      box(x,y,1,hh*len+n(-1,1),shades[d])
      if(rand()<.4)box(x,y+n(1,4),1,hh*rand()*.59,shades[n(0,3)])
    }
  }
  if(!style.flat){
    for(let i=0;i<(end-a)*.7;i++){
      const x=n(a,end),y=t[x]+n(0,13),hh=bottom-y,drift=rand()<.65?1:-1
      if(hh<4)continue
      let xx=x,yy=y
      const c=shades[n(0,4)], h=hh*rand()*.85,w=n(1,3)
      for(let j=0;j<h;j+=2){
        if(xx>=a&&xx<=end&&yy>=t[xx])box(xx,yy,w,2,c)
        if(rand()<.45)xx+=drift
        yy+=2
      }
    }
    for(let i=0;i<(end-a)*.34;i++){
      let x=n(a,end),y=t[x]+(rand()<.48?0:n(2,22)),c=rand()<.62?shades[4]:shades[1]
      for(let j=0;j<n(2,5);j++){
        if(y>=bottom-1)continue
        box(x+n(-3,3),y+n(-2,2),n(1,3),n(1,2),c)
      }
    }
    if(P===snow)for(let x=a;x<end;x++)box(x,t[x],1,n(1,3),P[2])
  }
  if(style.trees)for(let i=0;i<(end-a)*style.trees;i++){
    let x=n(a,end),y=t[x]+n(1,6)
    if(y>bottom-3)continue
    const h=n(4,style.tall||10)
    Brush.pine(ctx,x,y,h,n(1,1000),n(0,1)?1:-1,treePal)
  }
  if(style.fog){
    ctx.globalCompositeOperation='source-atop'
    ctx.globalAlpha=style.fog
    strip(style.start||bottom-66,bottom,P[2]+'00',P===night?P[3]:P[1])
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  ctx=save;ctx.drawImage(layer.canvas,0,0)
  return t
}
function cloudWisp(x,y,w,c,amplitude=4){
  box(x,y,w,1,c)
  for(let j=0;j<w/6;j++){
    const xx=n(0,w),h=n(1,amplitude)
    box(x+xx,y-h+1,n(4,22),h,c)
  }
  box(x+n(-15,15),y+2,w*.45,1,c)
}
function mist(y,h=4){
  for(let i=0;i<21;i++){
    const x=n(-45,W-40)
    ctx.globalAlpha=.1+rand()*.28
    cloudWisp(x,y+n(-h,h),n(12,89),P===night?P[3]:P[1],n(1,3))
  }
  ctx.globalAlpha=1
}
function drawSky(){
  ctx=sky
  strip(0,horizon,P[0],P[1])
  if(P===night||P===snow){
    for(let i=0;i<145;i++){
      ctx.globalAlpha=rand()*.65+.12
      box(n(0,W),n(0,147),1,1,P[14])
    }
  }
  for(let i=0;i<36;i++){
    ctx.globalAlpha=rand()*.26+.045
    let x=n(-80,W-10),y=n(1,149)
    cloudWisp(x,y,n(20,136),rand()>.45?P[14]:P[2],n(1,3))
  }
  ctx.globalAlpha=1
  for(let i=0;i<3800;i++){
    const x=n(0,W),y=n(0,horizon)
    box(x,y,1,1,rand()<.5?'#35251c09':'#fffff528')
  }
}
function drawRange(){
  ctx=far
  const alt=L.idx%6
  let path=[-5,114]
  for(let x=12;x<660;x+=n(13,29)) {
    let a=R(24*sin(x/67+L.idx*.71)+8*sin(x*.06))
    // The register of the luminaries stays clear.
    path.push(x,M(99,122+n(-10,10)+a))
  }
  if(!alt)path=[-3,115,162,121,208,128,234,110,256,101,268,111,281,107,295,121,315,128,331,125,347,142,368,138,398,126,410,131,473,104,647,111]
  if(alt===3)path=[-3,115,185,135,235,145,251,131,273,150,329,162,350,142,375,136,412,146,450,140,498,127,646,98]
  if(alt===5)path=[-4,118,143,126,175,120,212,122,232,111,268,130,293,152,317,149,355,145,389,128,411,136,457,112,540,116,643,87]
  mountain(path,164,2,1.25,{fog:.96,start:95})
  const A=n(-9,14), B=n(0,11)
  const valley=[0,8,-9,22,13,6][alt],tall=[0,-12,9,27,0,-16][alt]
  mountain([-4,109,38,120,85,99+A,103,78+B+valley,115,84+B+valley,128,113,153,102+B,175,121,183,116,216,132,239,124,277,151,304,147,369,171],171,3,1.3,{fog:.95,facing:1,start:106})
  mountain([253,171,277,161,306,154,336,157,365,134+B,383,137+B,403,111,416,101,432,115,448,117,477,95,490,110,512,93+tall,528,79+tall,535,84+tall,548,81+A+tall,564,96+A+tall,582,87+tall,610,44+B+tall,646,54],170,3,1.36,{fog:.93,facing:-1,start:80})
  mist(138)
  // Main shoulders of the valley
  mountain([-4,123,21,110,48,127,68,111,74,92+B+valley,87,88+B+valley,107,115,122,130,146,118,162,143,186,132,220,150,256,160,293,171],172,4,1.4,{fog:.93,start:101,trees:.12})
  mountain([325,172,388,150,406,142,438,126,449,130,467,110,480,105+B,507,121,510,106+tall,523,91+tall,536,87+B+tall,551,101+B+tall,565,104+tall,583,106+tall,595,87+tall,617,56-A+tall,646,39+tall],172,4,1.4,{fog:.96,facing:-1,start:82,trees:.12})
  mist(152,5)
  mountain([354,172,413,158,447,157,482,138,495,142,526,115,540,110,565,115+B+tall,579,111+tall,589,98+tall,607,91+tall,628,70+tall,648,91+tall],172,5,1.4,{fog:.92,facing:-1,start:102,trees:.23})
  mountain([-5,124,36,130,71,112+B,94,123,102,142,129,137,167,157,180,149,208,158,226,164,270,172],172,5,1.35,{fog:.85,trees:.22})
  mist(165,3)
  // Tree-covered foothills reach into the water.
  mountain([-4,144,24,126,53,138,82,151,120,157,132,164,162,161,193,170,233,173],173,6,1.1,{fog:.72,start:142,trees:.31,tall:12})
  mountain([411,173,449,167,467,165,497,161,518,153,537,157,560,138,602,120,638,134,647,136],173,6,1.15,{fog:.75,start:138,trees:.28,tall:10})
  if(!L.quietSky&&P!==night&&!L.keys.includes('g')) {
    for(const [x,y,z] of [[193,62,4],[207,67,3],[215,56,4],[185,70,2],[230,55,2],[240,49,3],[249,49,2]]){
      bird(x+(alt?29:0),y-(alt?11:0),z,P[7])
    }
  }
  // Trees and buildings are always outside the movable section.
  const perch=L.keys.includes('t')||alt===2||alt===4
  let towerX=564,base=133+R(A/3)
  mountain([462,175,495,170,516,157,530,157,547,base,557,base-1,580,base,590,149,613,125,647,118],176,7,1.5,{fog:.47,start:138,facing:-1,trees:.24,tall:11})
  if(!L.mirror&&!perch&&alt!==3){
    Brush.pagoda(ctx,towerX,base,alt===0?72:57,n(0,5),-1,tint(2))
  }else if(!L.mirror&&!L.keys.includes('p')&&alt!==3){
    Brush.pavilion(ctx,towerX,base,36,n(0,5),-1,tint(2))
  }
  for(let i=0;i<10;i++){
    let x=n(514,604)
    if(Avoid(x,towerX,16))continue
    Brush.pine(ctx,x,base+(x<towerX?19:6),n(13,31),n(0,20),-1,tint(2))
  }
  if(!L.mirror&&!L.quietSky&&!L.keys.includes('b')&&alt%2===0&&!L.start.lamps) Brush.boat(ctx,188,172,7,1,1,tint(3))
  for(let i=0;i<16;i++){
    const x=n(-40,W-10),y=n(171,174)
    box(x,y,n(9,42),1,P[2])
  }
}
function Avoid(x,z,r){return A(x-z)<r}
function bird(x,y,z,c){
  for(let i=0;i<=z;i++){
    const j=R(z*(.52*sqrt(i/z)+.19*i/z))
    box(x+i,y-j,1,1,c)
    box(x-i,y-j+(i>z*.5?1:0),1,1,c)
    if(i<z*.7&&z>3)box(x+i,y-j+1,1,1,c)
  }
}
function reflection(canvas,base,len,opacity,x=0,w=W) {
  ctx.save();ctx.globalAlpha=opacity
  for(let j=0;j<len;j++){
    const b=j/len,d=n(-1,1)+R(sin(j*.75)*2.2*b+n(-4,4)*b)
    ctx.globalAlpha=opacity*(1-b*.9)*(rand()<.22?.29:1)
    ctx.drawImage(canvas,x,M(0,base-1-j),w,1,x+d,base+j,w,1)
  }
  ctx.restore()
}
function lake(){
  ctx=water
  strip(horizon,H,P[10],P[11])
  strip(horizon,horizon+53,P[1]+'cd',P[1]+'00')
  reflection(far.canvas,175,85,.45)
  for(let i=0;i<930;i++){
    const x=n(0,W),y=n(173,H),w=n(2,24),p=(y-173)/(H-173)
    ctx.globalAlpha=.08+rand()*.32
    box(x,y,w*(.34+p*.95),1,rand()>.52?P[14]:P[6])
    if(rand()<.25)box(x+w+3,y,n(2,6),1,P[14])
  }
  ctx.globalAlpha=1
}
function stone(x,y,w,h,depth){
  const p=P[depth],left=mix(p,P[4],.36),right=mix(p,P[9],.7)
  let a=x-w/2,b=x+w/2
  const d=n(-2,2),m=n(11,38)*.01, top=P===snow?P[2]:mix(p,P[3],.3)
  for(let i=0;i<h;i++){
    const j=i/h,k=x+w*(.15+m*(j-.5))+d
    let l=R(a+w*M(.3-j,0)+rand()*2+(1-j)*d),r=R(b-w*M(.17-j/2,0)+rand()*1)
    box(l,y+i-h,r-l,1,p)
    if(i<h*.2)box(l,y+i-h,r-l-(rand()*w*.2),1,top)
    else{
      box(l,y+i-h,M(1,w*.1-j*2+n(-1,2)),1,left)
      box(k,y+i-h,M(1,r-k),1,right)
      if(rand()<.55)box(n(R(l),R(k)),y+i-h,n(1,3),1,left)
    }
  }
}
function bush(x,y,z){
  const s=P===fall||P===day&&rand()<.27
  const hues=s?[P[13],mix(P[13],P[12],.75),mix(P[12],P[15],.45),P[7]]:[P[8],P[7],P[6],P===snow?P[2]:P[5]]
  for(let j=0;j<z*3;j++){
    let a=n(-z,z),b=n(-R(z*.66),0),u=F(-b/z*3)
    let q=u+n(0,1)
    box(x+a,y+b,n(2,5),n(1,3),hues[N(q,3)])
    if(rand()<.5)box(x+a+3,y+b-1,1,1,hues[2])
  }
}
// Each season uses a different silhouette to frame the bank.
function bamboo(){
  const ink=P[9],leaf=(x,y,d,h,c)=>{
    for(let j=0;j<h;j++){
      const f=j/h
      box(x+R(d*(f*.72+sin(f*1.56)*.28)),y+j,N(4,1+sin(f*3.14)*3),1,c)
    }
  }
  for(let j=0;j<8;j++){
    let x=n(-16,51),y=225,len=n(51,125),lean=n(-18,26),c=P[j>3?9:8]
    for(let i=0;i<len;i++){
      let u=x+lean*i/len+sin(i*.04)*2,v=y-i
      box(u,v,2,1,c)
      if(i%18===6){
        box(u-1,v,4,1,P[7])
        const d=n(0,2)?1:-1
        let a=u+d*n(12,26),b=v-n(10,16)
        line(u,v,a,b,c)
        for(let k=0;k<5;k++){
          const xx=a-k*d*3,yy=b+k*2
          leaf(xx,yy,d*n(-5,17),n(7,22),k===3?P[7]:c)
          if(k===0||k===2)leaf(xx,yy-6,d*n(6,14),10,c)
        }
      }
    }
  }
}
function branch(winter){
  const bark=P[9],accent=winter?'#d44f3d':'#b53622'
  function blossom(x,y,size){
    if(winter){
      for(let i=0;i<n(1,4);i++){
        let a=x+n(-5,5),b=y+n(-4,4),c=rand()<.57?accent:'#ed7962'
        box(a-2,b-1,5,2,c);box(a-1,b-2,2,5,c)
        box(a,b,1,1,P[15])
      }
      if(rand()<.65)box(x-6,y+1,n(3,9),2,P[2])
    }else{
      const w=R(size*1.4)
      for(let i=0;i<size*5;i++){
        const u=n(-w,w),v=n(-size,size),c=v>3?n(0,1):n(1,4)
        const palette=['#642a24','#8c3622','#ab3c1f','#c85523','#e88031']
        if(A(u)+A(v)>w*1.27)continue
        box(x+u,y+v,n(1,4),n(1,3),palette[c])
        if(rand()<.25)box(x+u-3,y+v+2,1,1,palette[c])
      }
    }
  }
  function limb(nodes,r){
    let steps=nodes.length/2-1
    for(let j=0;j<steps;j++){
      const [x,y,u,v]=nodes.slice(j*2,j*2+4),h=M(A(u-x),A(v-y))
      for(let i=0;i<=h;i++){
        const t=i/h,b=M(1,R(r*(1-(j+t)/steps))),a=x+(u-x)*t,o=y+(v-y)*t
        box(a-b*.5,o-b*.5,b+1,b+1,bark)
        if(b>2&&rand()>.18)box(a-b*.5,o-b*.5,b/2,1,P[7])
        if(winter&&b>=4&&rand()<.84)box(a-b*.5,o-b*.5-1,b/1.2,2,P[2])
      }
      if(j===steps-1||j>=steps*.4){
        const d=n(0,3)?1:-1,xx=u+n(7,18)*d,yy=v+n(-13,8)
        line(u,v,xx,yy,bark)
        const tx=xx+n(3,10)*d,ty=yy+n(-12,-4)
        line(xx,yy,tx,ty,bark)
        blossom(tx,ty,n(5,10));blossom(xx,yy,n(5,11))
        if(!winter||rand()<.4)blossom(u,v,n(6,12))
      }
    }
  }
  limb([25,224,22,211,32,195,28,177,36,151,51,139,59,120,75,114],13)
  limb([30,197,39,183,58,180,79,163,100,161],8)
  limb([30,180,23,166,11,161,4,143,12,124],8)
  limb([36,154,56,155,69,148,81,148],4)
  limb([53,137,49,122,35,108],4)
  limb([29,178,40,170,53,166],3)
  limb([36,203,64,201,82,189],4)
}
function shores(){
  ctx=front
  const alt=L.idx%6
  // Island rock flanks
  mountain([-5,151,31,168,51,171,82,189,114,188,144,199,171,202],202,7,1.28,{fog:.37,start:162,trees:.19,tall:17})
  mountain([493,195,526,187,537,180,551,176,590,167,610,141,646,125],195,7,1.25,{fog:.21,start:156,trees:.25,tall:22})
  reflection(front.canvas,202,60,.61,0,175)
  reflection(front.canvas,195,62,.5,486,154)
  if(!L.mirror&&(alt===1||alt===3)){
    Brush.pavilion(ctx,86,191,34,7,-1,tint(1))
  }
  // Curved old pine on the near bank.
  const side=alt===1||alt===3||alt===5
  function bank(right,main){
    ctx.save()
    if(right){ctx.translate(W,0);ctx.scale(-1,1)}
    mountain([-3,main?186:211,29,main?197:215,52,main?210:223,62,220,93,231,115,238,135,248,159,260,191,267,215,273],H,8,1.5,{})
    for(let i=0;i<32;i++){
      let xx=n(0,154), yy=R(201+xx*.43+n(4,19))
      stone(xx,yy,n(12,37),n(4,16),n(8,9))
      if(rand()<.58)bush(xx,n(yy-13,yy-5),n(4,12))
    }
    if(main&&P===night&&alt!==3){
      bamboo()
    }else if(main&&(P===fall||P===snow)&&alt!==2){
      ctx.save();ctx.translate(0,right?0:13);branch(P===snow);ctx.restore()
    }else if(main){
      Brush.pine(ctx,29,213,101+(alt===0?0:n(-10,9)),n(1,50),1,tint(0))
      Brush.pine(ctx,-3,224,69,n(1,50),1,tint(0))
      Brush.pine(ctx,87,231,39,2,1,tint(0))
    }else{
      Brush.pine(ctx,4,222,72,13,1,tint(0))
      Brush.pine(ctx,48,235,43,n(1,50),1,tint(0))
    }
    mountain([-4,213,32,220,48,231,73,236,104,255,116,254,163,270],H,9,2)
    for(let j=0;j<26;j++){
      let xx=n(-3,153),yy=R(222+xx*.33+n(0,14))
      stone(xx,yy,n(9,33),n(4,18),9)
      if(rand()<.5)bush(xx,yy-11,n(5,11))
    }
    for(let i=0;i<48;i++){
      const x=n(0,148), y=n(248,273), h=n(2,13)
      for(let j=0;j<6;j++){
        const dx=n(-6,6)
        line(x,y,x+dx,y-n(1,h),P[n(7,9)])
      }
    }
    ctx.restore()
  }
  bank(false,!side);bank(true,side)
  if(L.idx===0){
    for(let [x,y] of [[51,222],[58,224],[553,241],[546,244],[542,246]]){
      for(let j=0;j<12;j++){
        const v=n(-3,2)
        box(x+n(-6,6),y+v,n(1,4),n(1,2),v<-1?'#f1924d':v<1?'#d7562c':'#a3361f')
      }
    }
  }
}
function light(x,y,h=0){
  glow(x,y,15,'#ffd278',.58)
  box(x-4,y+3,9,1,P[9]);box(x-3,y+4,7,1,P[7])
  box(x-4,y-2,9,5,'#d55e2a');box(x-3,y-3,7,6,'#ffac49');box(x-2,y-2,5,4,'#ffe088')
  box(x,y-2,1,3,'#fffbd4');box(x-4,y-4,9,1,P[8]);box(x-3,y-5,7,1,P[7]);box(x,y-6,1,1,P[8])
  line(x,y+5,x,y+7,P[13])
  if(h)for(let i=0;i<7;i++)box(x-n(0,3),y+6+i*2,n(2,6),1,i>4?P[15]:'#ffda76')
}
function ship(x,y,theme=P){
  const a=theme,d=a[9],b=a[7],sail='#c64b2d',dark='#8b3424'
  box(x-28,y-1,59,1,a[14]);box(x+15,y+1,23,1,a[1]);box(x-35,y+2,20,1,a[14])
  line(x-29,y-9,x-21,y-1,d)
  line(x+20,y-1,x+30,y-8,d)
  for(let j=0;j<5;j++)box(x-20-j,y-j,39+j*2,1,j===2?'#855337':d)
  box(x-26,y-5,53,1,d);box(x-28,y-6,9,1,d);box(x+18,y-6,10,1,d)
  box(x+24,y-7,5,1,d);box(x+28,y-8,3,1,d)
  box(x-17,y-9,16,4,b);box(x-15,y-10,11,1,b)
  box(x-16,y-8,14,3,d);box(x-15,y-8,3,2,a[15]);box(x-10,y-8,3,2,a[4])
  line(x-21,y-7,x+1,y-35,b);line(x+2,y-35,x+21,y-7,b)
  line(x,y-5,x+2,y-40,d)
  box(x+2,y-40,7,2,dark);box(x+8,y-39,4,1,sail)
  for(let j=0;j<25;j++){
    let w=R(4+j*.42+sin(j*.14)*6),off=R((24-j)*.07)
    const xx=x+off-2, yy=y-35+j
    box(xx-w,yy,w,1,j%5===4?dark:sail)
    box(xx-w,yy,2,1,j%5===4?dark:'#ee7846')
    if(j>2&&j%5===4)box(xx-w-1,yy,w+4,1,dark)
    if(j>=7){
      let wide=R((j-7)*.62+sin((j-7)*.17)*3)
      box(xx+4,yy+2,wide,1,j%5===4?'#c07342':'#e68a48')
      box(xx+4+wide,yy+2,1,1,'#ffbb63')
    }
  }
  box(x-25,y-15,1,10,d);box(x-26,y-15,5,1,d)
  box(x-23,y-13,3,4,dark);box(x-22,y-13,1,3,'#ffdf82')
  box(x+1,y-7,5,2,d);box(x+10,y-8,1,3,d)
}
function bloom(x,y){
  for(let j=0;j<6;j++){
    const a=x+n(-18,17),b=y+n(-1,5)
    oval(a,b,n(4,8),2,P[8]);box(a-4,b-1,n(3,8),1,P[5])
  }
  line(x-2,y+3,x,y-6,P[8])
  for(let j=0;j<6;j++){
    let a=x+(j-3)*2
    line(a,y-5,a+(j-3),y-n(8,12),'#f5ae91')
    oval(a,y-6-(j%3),2,3,'#d86159')
    box(a-1,y-8-(j%3),3,2,'#f8a292')
    box(a,y-9-(j%3),2,2,'#ffe1be')
  }
  box(x-1,y-7,3,2,P[15])
}
function arch(x,y){
  for(let i=-39;i<=39;i++){
    const j=A(i),h=F(26-21*(1-cos(j*.036))),hole=j>=18?0:R(sqrt(324-j*j))
    box(x+i,y-h,1,h-hole,P[8])
    box(x+i,y-h,1,2,P[5])
    if(j<19)box(x+i,y-hole-2,1,2,P[3])
    if(j%4===0)box(x+i,y-h-4,1,5,P[7])
    box(x+i,y-h-3,1,1,P[6])
    if(j%4===0)box(x+i,y-h-5,1,2,P[5])
    if(j>=20&&j%3)box(x+i,y-4,1,3,P[7])
  }
  for(let d of [-1,1]){
    if(L.idx===3){
      for(let j=0;j<10;j++){
        const u=36+j*3
        stone(x+d*u,y,n(8,15),M(2,R((68-u)*.28)+n(-1,2)),n(6,8))
      }
      for(let j=0;j<23;j++){
        const u=n(42,62),v=R(y-(64-u)*.21)
        line(x+d*u,v,x+d*(u+n(-3,5)),v-n(2,9),P[n(5,8)])
      }
      box(x+(d<0?-68:31),y,38,1,P[7])
    }
    for(let j=0;j<3;j++)stone(x+d*(33+j*4),y,11,n(3,8),7)
    box(x+d*26,y-25,1,11,P[8]);box(x+d*26-2,y-25,5,1,P[9]);box(x+d*26-1,y-24,3,4,L.quietSky?P[6]:P[15])
  }
}
function art(k){
  const big=k==='v',w=big?400:144,off=w>>1
  let g=buf(w,H),x=off
  ctx=g;seed=118030+k.charCodeAt(0)*3+L.idx
  if(k==='b'){
    ship(x,224);reflection(g.canvas,225,34,.62)
  }
  if(k==='j')Brush.boat(ctx,x,181,18,2,-1,tint(0))
  if(k==='r'){
    stone(x,181,51,6,8);stone(x+9,178,19,4,7)
    Brush.pine(ctx,x-4,176,44,22,1,tint(0))
  }
  if(k==='l')light(x,241,1)
  if(k==='a'){arch(x,183);reflection(g.canvas,183,27,.68)}
  if(k==='p'||k==='t'){
    const h=k==='p'?41:61
    for(let i=0;i<8;i++)stone(x+n(-22,22),181,n(12,24),n(3,9),7)
    stone(x,177,k==='p'?56:34,7,7)
    Brush[k==='p'?'pavilion':'pagoda'](ctx,x,171,h,1,1,tint(1))
    if(k==='t')Brush.pine(ctx,x+23,176,23,7,1,tint(2))
    reflection(g.canvas,181,33,.54)
  }
  if(k==='f')bloom(x,246)
  if(k==='g'){
    const c=P===night?P[14]:P[9]
    bird(x,38,8,c)
    for(const [u,v,z] of [[-14,-7,5],[13,-6,5],[-26,-12,4],[25,-9,4],[33,-16,3]])bird(x+u,38+v,z,c)
  }
  if(k==='c'){
    // Wind shears the lower layers into threads. Leave a pale backlit rim.
    const rim=mix(P[1],P[14],.5),lit=mix(P[3],P[1],.44),
          body=mix(P[4],P[1],.29),shade=mix(P[4],P[5],.18),rain=mix(P[4],P[5],.62)
    const crests=[[-42,82,13,6],[-31,76,13,12],[-18,70,16,15],
      [-5,62,15,14],[7,68,18,17],[24,76,15,12],[36,78,10,8],[43,83,13,5]]
    for(let [u,y,w,h] of crests){
      oval(x+u,y,w,h,rim)
      oval(x+u+1,y+1,w,h,lit)
      oval(x+u+3,y+4,w,h,body)
    }
    oval(x,78,26,17,body)
    for(let [u,y,w,h] of [[-40,85,15,5],[-22,81,16,12],[-9,76,15,10],[7,80,19,15],[26,82,15,9],[41,86,12,4],[0,89,38,8]]){
      oval(x+u,y,w,h,shade)
    }
    for(let [u,y,w,h] of [[-31,88,15,3],[-16,88,16,7],[3,85,18,9],[16,89,17,5],[1,93,23,3]]){
      oval(x+u,y,w,h,rain)
    }
    for(const [u,y,w,c] of [[-62,86,29,body],[-68,89,38,shade],[-45,94,39,shade],
        [24,89,41,shade],[38,92,17,body],[-18,99,50,body],[-45,81,21,lit],[-54,79,21,rim],
        [16,72,32,lit],[-11,82,20,shade],[9,93,32,shade],[-40,97,14,lit],[55,86,13,rim]])
      box(x+u,y,w,1,c)
  }
  if(k==='v'){
    // A deep saddle. The axis is the narrow notch cut between both summits.
    ctx.translate(-120,0)
    mountain([129,172,176,155,196,151,221,131,234,134,253,105,266,92,277,100,286,118,293,118,305,143,316,152,320,159,330,142,341,135,349,113,358,108,363,86,372,83,383,104,395,112,411,139,432,145,453,160,504,172],172,6,1.1,{trees:.16,tall:8,fog:.72,start:99})
    ctx.setTransform(1,0,0,1,0,0)
    reflection(g.canvas,172,41,.29)
  }
  sprites[k]={img:g.canvas,off}
}
function disk(x,y,isSun,trans){
  const r=isSun?21:19
  glow(x,y,r*2.9,isSun?'#ffd598':'#fffddd',.34*trans)
  const c=isSun?'#ea5a36':'#fff6ce'
  for(let j=-r;j<=r;j++){
    const w=F(sqrt((r+.38)**2-j*j))
    box(x-w,y+j,w*2+1,1,isSun?(j<-9?'#e85734':j<4?'#eb5e38':j<13?'#ef6940':'#f17a46'):c)
  }
  if(!isSun&&P!==night){
    for(let j=0;j<135;j++)box(x+R(r*cos(j*.047)),y+R(r*sin(j*.047)),1,1,'#ebcb8b')
  }
  if(isSun){
    box(x-29,y+7,19,1,'#f9c08d');box(x-24,y+8,10,1,'#f9b984')
    box(x+7,y+12,18,1,'#f99b66');box(x-8,y+16,37,1,'#f5ae73')
  }else{
    ctx.globalAlpha=.24;oval(x-7,y+6,6,4,'#e6c483');oval(x-12,y+2,2,3,'#e6c483');oval(x+3,y-9,4,3,'#e6c483');ctx.globalAlpha=1
  }
}
function sunpath(x,isSun,t,trans,win){
  ctx.save()
  const c=isSun?'#ffd987':'#fffacf',b=isSun?'#ed8750':'#ffd978'
  ctx.globalAlpha=trans
  glow(x,205,56,c,.24)
  seed=318173
  for(let i=0;i<176;i++){
    const j=n(1,92),y=173+j,r=rand()
    const u=R((rand()+rand()-1)*(8+j*.24)),w=n(1,7)+(j>30?3:0)
    let spark=.7+.28*sin(t*2.4+r*13)
    ctx.globalAlpha=trans*(1-j*.006)*spark
    box(x+u+sin(t*1.25+i*.47)*1.7-w/2,y,w,1, i%3===0?P[14]:i%3===1?c:b)
  }
  if(win)glow(x,189,46,c,.28)
  ctx.restore()
}
function prepare(level){
  // A poem spanning several scenes keeps its shore and mountain contours.
  const base=level.idx>=6&&level.idx<=8?6:level.idx>=15&&level.idx<=17?15:level.idx
  L=base===level.idx?level:{...level,idx:base};P=themes[L.chapter]
  sky=buf();far=buf();front=buf();water=buf();sprites={}
  seed=(106983+L.idx*34113)
  drawSky();drawRange();lake();shores()
  for(let k of new Set([...L.keys,...(L.mirror?L.start.bank:'')]))if(k!=='s'&&k!=='m')art(k)
  // Keep inactive layers flattened, leaving the sky clear for changing light.
  land=buf();land.drawImage(far.canvas,0,0);land.drawImage(water.canvas,0,0)
}
const at=(pos)=>R(mid+pos*space)
function draw(c,Q,t=0,won=false,active='',hover=''){
  ctx=c;ctx.drawImage(sky.canvas,0,0)
  const places=k=>L.units[k]?L.units[k].map(a=>at(Q[k]+a)):[]
  const stars=[]
  for(let k of ['m','s'])for(let x of places(k)){
    let v=N(1,...places('c').map(u=>A(u-x)/space))
    if(!L.moonY)disk(x,74,k==='s',v)
    stars.push([x,k==='s',v])
  }
  ctx.drawImage(land.canvas,0,0)
  if(L.moonY)for(let a of stars)disk(a[0],L.moonY,false,1)
  for(let a of stars)sunpath(a[0],a[1],t,a[2],won)
  seed=1746567
  for(let i=0;i<94;i++){
    const u=n(0,W),v=n(178,H),f=sin(t*1.75+u)
    ctx.globalAlpha=.23+f*.21
    box(u+2*cos(t*.8+i),v,n(2,8),1,P[14])
  }
  ctx.globalAlpha=1
  for(let k of ['v','g','c','a','t','p','b'])for(let x of places(k)){
    const {off,img}=sprites[k]
    const y=(k==='b'||k==='l')?R(.68*sin(t*1.53+x*.036)):k==='g'?R(sin(t*2.5)):0
    if(active===k){ctx.save();ctx.filter='brightness(1.1)'}
    ctx.drawImage(img,x-off,y)
    if(active===k)ctx.restore()
  }
  ctx.drawImage(front.canvas,0,0)
  for(let k of ['l','f'])for(let x of places(k)){
    const {off,img}=sprites[k];ctx.drawImage(img,x-off,k==='l'?R(.68*sin(t*1.53+x*.036)):0)
  }
  if(L.draw){ctx.save();L.draw(ctx,Q,t,won,won?'':hover);ctx=c;ctx.restore()}
  if(active==='s'||active==='m')for(const x of places(active))glow(x,74,30,'#ffdf87',.25)
  if(P===snow||P===fall||P===night||won){
    seed=73175
    let snowing=P===snow
    for(let i=0;i<(snowing?127:36);i++){
      const a=n(0,700),b=n(0,285),r=rand()
      let x=(a+sin(t*.46+i)*8)%W,y=P===night?b%100:(b+t*(6+r*12))%285
      ctx.globalAlpha=.4+.32*sin(t*1.8+a)
      if(P===fall)x=(x+t*5)%W
      box(x,y,P===fall?2:1,1,P===fall?P[12]:P[14])
    }
    ctx.globalAlpha=1
  }
}
const targets={b:[210,32,23],s:[74,22,22],m:[74,21,21],c:[74,37,22],a:[172,37,18],t:[148,23,33],p:[155,32,26],g:[31,31,16],l:[241,14,15],f:[242,20,12],v:[129,67,33]}
function pick(Q,x,y){
  for(let k of ['l','f','b','g','c','m','s','a','t','p','v']){
    if(!L.steps[k]||(L.canMove&&!L.canMove(Q,k)))continue
    const [cy,rx,ry]=targets[k]
    for(let a of L.units[k])if(A(at(Q[k]+a)-x)<rx+6&&A(cy-y)<ry+4)return k
  }
  return ''
}
function icon(canvas,k){
  // Miniatures use a light paper palette independently of the scene.
  const old=P,c=canvas.getContext('2d'); P=day;ctx=c
  seed=73653;c.clearRect(0,0,48,40)
  switch(k){
    case 'b':
      c.save();c.translate(0,4);c.scale(.78,.78);ship(30,41,day);c.restore();break
    case 'a':c.save();c.translate(0,2);c.scale(.56,.65);arch(43,45);c.restore();break
    case 's':oval(24,19,14,14,'#e5633e');box(4,23,14,1,'#efd4ac');box(23,27,21,1,'#edd8b5');break
    case 'm':oval(24,20,15,15,P[7]);oval(24,19,14,14,'#ffda8c');oval(20,23,4,3,'#f5bd78');break
    case 'g':c.save();c.scale(2,2);bird(13,15,7,P[8]);bird(5,8,4,P[7]);bird(18,7,3,P[8]);c.restore();break
    case 'p':Brush.pavilion(c,24,36,28,1,1);break
    case 't':Brush.pagoda(c,24,38,37,1,1);break
    case 'l':c.save();c.scale(2,2);light(12,10);c.restore();break
    case 'f':bloom(24,26);break
    case 'c':oval(23,18,11,10,P[5]);oval(12,22,10,6,P[5]);oval(34,21,11,8,P[5]);box(6,25,37,4,P[5]);box(12,31,28,1,P[4]);box(4,23,29,1,P[4]);break
    case 'v':
      for(let i=-21;i<22;i++){let h=R(2+M(0,19-A(i+9)*1.5,25-A(i-9)*1.75)+rand()*2);box(24+i,33-h,1,h,i<-9||i>=-1&&i<10?P[5]:P[7])}
  }
  P=old
}

// Render a dry reference and a reflected, rippled wash from the very same sprig.
function motif(c,k,x,y,wet,t,alpha=1){
  const {img,off}=sprites[k],base=k==='b'?225:k==='a'?183:181
  const high=k==='r'?50:k==='t'?76:k==='a'?38:k==='j'?21:46
  y=R(y)
  if(!wet){c.drawImage(img,0,base-high,img.width,high, x-off,y-high,img.width,high);return}
  c.save()
  const h=R(high*.85)
  for(let j=0;j<h;j++){
    const v=j/h,D=R((1+v*2.4)*sin(j*1.43+t*1.1+x)+sin(j*2.7+t)*.8)
    c.globalAlpha=alpha*(.89-v*.38)*(j%5===1?.36:1)
    c.drawImage(img,0,base-1-F(v*high),img.width,1,x-off+D,y+j+1,img.width,1)
  }
  if(k==='a'||k==='j'){
    c.globalAlpha=.4*alpha
    for(let j=0;j<5;j++){
      c.fillStyle=P[14]
      c.fillRect(x+R(sin(j*4+t)*11)-12,y+h+j*2,9+j*3,1)
    }
  }
  c.restore()
}
function flower(c,x,y){ctx=c;seed=71+x;bloom(x,y)}
window.Paint={draw,prepare,pick,icon,space,targets,at,motif,flower}
})()
