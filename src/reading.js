// 游标停在诗的某一行时，画里相应的水面、帆影或枝叶略有回应。
(() => {
const {abs:A,round:R,sin}=Math
const X=k=>320+45*k
const watch=[
 ['s','b'],['g','v'],['flights','water'],['water','arches'],['towers','water'],['c','pavilion'],
 ['c','boats'],['under','boats'],['boats','c'],['m','water'],['bank','middle'],['pool','buds'],
 ['b','leaves'],['m','fish'],['fish','sky'],['fish','pond'],['flowers','fish'],['sky','wind'],
 ['g','t'],['bank','water'],['pool','lights'],['boats','under'],['p','g'],['sprigs','v']
]
const clues=['孤帆停在日边，也就停在了水上的日光里。','雁能“引”，山能“衔”。抬头看雁，低头看两峰之间。','雁飞天外，也飞水中。天上有几只，水下便有几只。','单看桥是一弯弧，算上桥影，才是一轮满月。','池水如长卷，两端之间，楼台一同翻过去。','哪一座楼阁正等着落日？风从云上来，波从水面起。',
'天上看不见月，江中只余一点灯火和它的影子。','上一句的一点光，随水波散成满河的星。','若能留住满河灯火，又能拨云见月呢？','水中缺了天上的那一轮。先照见月，再照见岸。','东与西各有一船，月照江心的拱桥。','掬的是水，带走的是月，花是收下它的地方。',
'花有开合。留心船过一处与两次经过的分别。','“跃”要有东西可越。两尾鱼，一尾留在花下。','鱼动荷，荷惊鸟。天上的鸟群记着水上的动静。','一双颜色，一塘荷。跃过花下的是红鱼还是白鱼？','看看水里的颜色。鱼跃越远，翻过的影子越多。','掩月的云也能拨乱花影。风停之后，鱼还能动。',
'西楼在左。雁飞回时，月也得照在楼头。','天上有一轮圆月，水中有桥拱合成的一轮圆月。','月光装上船，也会随船到下一盏灯前。','一灯映一影。要化开冰，先让两点火靠在一起。','岸上灯火是船与雁的归处。月色一路跟随。','风先过两岸，月才照孤舟。回想最初的水路与山口。']
function echo(g,L,q,t,row){
  const i=L.idx, key=watch[i][row]
  const points=[]
  const mark=(x,y,r=14)=>points.push([x,y,r])
  const act=(prefix,cond=()=>true)=>L.actions(q).filter(o=>o.id.startsWith(prefix)&&cond(o)).forEach(o=>mark(o.x,o.y))
  switch(key){
    case 's':mark(X(q.s),199);break
    case 'g':mark(X(q.g),38,22);break
    case 't':mark(X(q.t),138);break
    case 'p':mark(X(q.p),156);break
    case 'v':mark(X(q.v),126,20);break
    case 'b':mark(X(q.b),213);break
    case 'c':mark(X(q.c),83,28);break
    case 'm':mark(X(q.m),74,23);break
    case 'pavilion':mark(X(-1),160);break
    case 'pool':mark(X(q.dew?q.b:q.m),q.dew?204:241);break
    case 'flights':for(let j=0;j<3;j++)mark(X(-3+3*j),[39,61,40][j]);break
    case 'water':act('wash');break
    case 'arches':mark(X(-2),176);mark(X(2),176);break
    case 'towers':if(q.s===q.c){mark(X(3),132);mark(X(-1),154)}else{mark(X(4),132);mark(X(-2),154)}break
    case 'boats':act('wick',o=>+o.id[4]<3);break
    case 'under':act('wick',o=>+o.id[4]>=3);break
    case 'middle':mark(320,190);break
    case 'bank':act('real',o=>(i===10?'bj':'a').includes(q.bank[o.id[4]]));break
    case 'buds':mark(X(q.v!=null?-3:-2),238);mark(X(q.v!=null?3:2),238);break
    case 'leaves':for(const k of [-3,-2,0,2,3])mark(X(k),238);break
    case 'fish':act('fish');break
    case 'pond':for(const u of [218,315,368])mark(u,190);break
    case 'flowers':for(const u of [218,269,315,368,420])mark(u,219);break
    case 'wind':mark(X(q.c),78,24);act('fish');break
    case 'sky':if(i===17)mark(224,42,16);else {mark(220,56);mark(311,33);mark(419,50)}break
    case 'lights':case 'sprigs':mark(X(-3),239);mark(X(3),239);break
  }
  g.save()
  for(const [x,y,r] of points){
    const shine=g.createRadialGradient(x,y,0,x,y,r*1.8)
    shine.addColorStop(0,'#ffcf64b8');shine.addColorStop(1,'#ffdf9800')
    g.globalAlpha=.62+.18*sin(t*4);g.fillStyle=shine
    g.fillRect(x-r*2,y-r*2,r*4,r*4)
    if(y<172)continue
    for(let j=0;j<4;j++){
      let f=(t*.68+j*.25)%1
      g.globalAlpha=.8*Math.sin(f*Math.PI)
      g.fillStyle=j%2?'#ffdf8f':'#fffbe7'
      for(let d of [-1,1])g.fillRect(R(x+d*(5+f*16)-4),R(y+f*6+6),R(3+f*7),1)
    }
  }
  g.restore()
}
window.Reading={echo,clues}
})()
