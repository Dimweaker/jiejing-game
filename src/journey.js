// 借景 · 同一个状态机用于输入、撤回、存档和按需的下一步提示。
(() => {
const NAMES={s:'落日',m:'明月',b:'轻舟',t:'古塔',g:'归雁',a:'石桥',l:'河灯',c:'浮云',f:'莲花',v:'双峰',p:'孤亭',u:'上弦',d:'下弦'}
const chapters=[['照影'],['分光'],['荷动'],['归舟']]
const levels=[]
const idle=()=>[]
const setup={...window.InkPuzzles,...window.FirePuzzles,...window.PondPuzzles}
for(let i=0;i<24;i++){
  const cfg=setup[i+1]
  if(!cfg)throw Error('缺景 '+(i+1))
  const {objects={},steps={}}=cfg
  const keys=Object.keys(objects),ranges={},units={},start={...cfg.start}
  for(const k of keys){
    const values=[].concat(objects[k])
    start[k]=values[0]
    units[k]=values.map(p=>p-values[0])
    ranges[k]=[-4-Math.min(...units[k]),4-Math.max(...units[k])]
  }
  Object.assign(ranges,cfg.bounds||{})
  const L={actions:idle,checks:[],...cfg,steps,keys,ranges,units,start,idx:i,chapter:Math.floor(i/6),poem:window.Inscriptions[i]}
  L.fields=Object.keys(start)
  L.code=q=>L.fields.map(k=>q[k]).join('|')
  levels.push(L)
}
function shift(l,state,k,d){
  if(!l.steps[k]||!d||l.canMove&&!l.canMove(state,k))return state
  const q={...state}
  for(const [j,v] of Object.entries({[k]:1,...l.steps[k]})){
    const [a,b]=l.ranges[j]
    q[j]=Math.max(a,Math.min(b,state[j]+v*d))
  }
  if(q[k]===state[k])return state
  return l.afterMove?l.afterMove(state,q,k):q
}
const win=(l,q)=>l.solved(q)
function valid(l,q){
  return q&&typeof q==='object'&&l.fields.every(k=>typeof q[k]===typeof l.start[k])&&l.keys.every(k=>Number.isInteger(q[k])&&q[k]>=l.ranges[k][0]&&q[k]<=l.ranges[k][1])
}
function choices(l,q){
  const a=l.actions(q).map(obj=>({...obj,next:l.apply(q,obj.id)}))
  for(const k in l.steps)for(let d of [-1,1]){
    const next=shift(l,q,k,d)
    if(next!==q)a.push({k,d,id:k+d,label:'将'+(l.names?.[k]||NAMES[k])+'向'+(d===1?'右':'左')+'移一格',next})
  }
  return a
}
function solve(l,q){
  if(win(l,q))return []
  if(l.plan)return l.plan(q,l)
  const queue=[{q,par:-1,step:null}],seen=new Set([l.code(q)])
  for(let i=0;i<queue.length;i++){
    let state=queue[i].q
    for(const {next,...step} of choices(l,state)){
      const key=l.code(next)
      if(seen.has(key))continue
      if(win(l,next)){
        let path=[step]
        for(let j=i;j>0;j=queue[j].par)path.push(queue[j].step)
        return path.reverse()
      }
      seen.add(key);queue.push({q:next,par:i,step})
    }
  }
  return null
}
function hit(l,q,x,y){
  let a=l.actions(q),best=null,dist=Infinity
  for(const o of a){
    let d=((x-o.x)/(o.rx||o.r))**2+((y-o.y)/(o.ry||o.r))**2
    if(o.box)d=Math.max(Math.abs(x-o.x)/o.rx,Math.abs(y-o.y)/o.ry)
    if(o.ring){let z=Math.hypot(x-o.cx,y-o.cy);d=z>o.ring[0]&&z<=o.ring[1]?0:2}
    if(d<=1&&d<dist){dist=d;best=o}
  }
  return best
}
window.Journey={NAMES,chapters,levels,win,valid,choices,shift,solve,hit}
})()
