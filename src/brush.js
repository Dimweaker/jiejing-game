// Hand-drawn pixel details for the landscape. All coordinates are local to the foot of each motif.
(() => {
  'use strict';
  const ink = ['#152f31','#274748','#45615a','#82937a','#bec1a0','#f6eed9','#b54a2c','#ffc369'];
  const round = Math.round, min = Math.min, max = Math.max, abs = Math.abs;
  function quill(ctx, x, y, height, seed, direction, colours, size) {
    const s = height / size, ox = round(x), oy = round(y), d = direction < 0 ? -1 : 1;
    let state = (seed | 0) ^ 0x15a37bb7;
    const rand = () => {
      state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
    const pick = (a,b) => a + Math.floor(rand() * (b - a + 1));
    let colour;
    const rect = (u,v,w,h,c) => {
      if (colour !== c) { colour = c; ctx.fillStyle = colours?.[c] || ink[c]; }
      ctx.fillRect(ox + (d > 0 ? u : 1-u-w), oy + v, w, h);
    };
    const dot = (u,v,c) => rect(u,v,1,1,c);
    const z = n => round(s * n);
    const box = (u, v, w, h, c) => rect(z(u),z(v),max(1,z(u+w)-z(u)),max(1,z(v+h)-z(v)),c);
    const line = (x0,y0,x1,y1,c) => {
      const n = max(1,abs(x1-x0),abs(y1-y0));
      for (let i=0;i<=n;i++) dot(round(x0+(x1-x0)*i/n),round(y0+(y1-y0)*i/n),c);
    };
    const stroke = (u,v,a,b,c) => line(z(u),z(v),z(a),z(b),c);
    const path = (c,...points) => {
      for(let k=2;k<points.length;k+=2) stroke(points[k-2],points[k-1],points[k],points[k+1],c);
    };
    return {s,z,pick,rand,rect,dot,line,box,stroke,path};
  }

  // The boughs spread into small fans. Mottled ink washes along each fan stay on the pixel grid.
  function pine(ctx,x,y,h=78,seed=1,dir=1,palette=ink) {
    if (!(h>0)) return;
    ctx.save();
    const {s,z,pick,rand,rect,dot,line} = quill(ctx,x,y,h,seed,dir,palette,100);
    for (let i=0;i<3;i++) rand();
    const bend = rand()*.25-.125, reach = .9+rand()*.19;
    const curve = pick(-6,8), swing = pick(-5,6);
    const px = (u,v) => {
      const drift = curve*Math.sin(v*.05) + swing*Math.sin(v*.088);
      return round((u*reach-v*bend + drift * min(1,abs(v)/22) * max(0,1-abs(v+31)/62))*s);
    };
    if(h < 32) {
      const tall=round(h), width=max(1,round(h*(.23+rand()*.19)));
      const lean=pick(-1,1), u=round(width*.19), crook=pick(-1,1);
      const mid=round(-tall*.46);
      line(0,0,crook,mid,0);
      line(crook,mid,lean+u,-tall+1,0);
      function crown(a,b,r) {
        const t=max(1,round(r*.32)), l=round(r*.84);
        rect(a-l,b,2*l+1,1,0);
        rect(a-r,b-1,2*r+1,1,1);
        rect(a-l,b-1,max(1,r),1,0);
        if(r>1) rect(a-l,b-2,2*l,1,2);
        if(r>2) {
          rect(a-t,b-3,2*t+1,1,2);
          dot(a-t-1,b-2,1);
          dot(a+t+1,b-2,1);
          dot(a+pick(-l,l),b+1,0);
          dot(a+pick(-l,l),b-3,1);
        }
      }
      for(let k=0;k<(h<15?3:5);k++) {
        const sign=(k%2?-1:1);
        const v=round(-h*(.33+k*(h<15?.18:.12)));
        const i=v>=mid?crook:round(crook+(lean+u-crook)*(v-mid)/(-tall-mid));
        const w=max(1,round((1-k*.12)*width*(.63+.34*rand())));
        const tip=i+sign*w;
        const cy=v-round(h*(.04+.07*rand()));
        line(i,v,tip,cy,0);
        crown(tip,cy,max(1,round(w*.59)));
      }
      const cap=max(1,round(width*.51));
      crown(lean+u,-tall+min(3,cap),cap);
      ctx.restore();
      return;
    }

    function limb(width,...pts) {
      const n = pts.length/2-1;
      for(let k=0;k<n;k++){
        const i=k*2, a=px(pts[i],pts[i+1]), b=z(pts[i+1]),
          u=px(pts[i+2],pts[i+3]), v=z(pts[i+3]);
        const dx=u-a, dy=v-b, steps=max(1,abs(dx),abs(dy));
        for(let j=0;j<=steps;j++){
          const t=j/steps, amount=(k+t)/n;
          const w=max(1,round(s*width*(1-.88*amount)));
          const q=round(a+t*dx), r=round(b+t*dy), half=w>>1;
          if(w<3) rect(q-half,r-half,w,w,0);
          else {
            rect(q-half+1,r-half,w-2,w,0);
            rect(q-half,r-half+1,w,w-2,0);
          }
        }
      }
    }
    // Exposed roots, split trunk, and a few leafless forks.
    limb(5, 2,-6, -5,-3, -9,-3, -14,0);
    limb(4, -1,-6, 5,-3, 7,-3, 10,-1, 14,0);
    limb(4, 1,-5, 2,-1, 6,0);
    limb(8, 0,-2, -1,-9, 1,-16, 8,-25, 10,-29, 10,-36, 6,-48,
      6,-52, 11,-57, 11,-62, 8,-68, 8,-74, 13,-80, 16,-85, 16,-94);
    limb(2, 9,-31, 14,-38, 21,-40, 25,-45);
    limb(1, 17,-39, 21,-42, 21,-45);
    limb(1, 10,-29, 13,-27, 16,-27);
    limb(2, 6,-47, 1,-50, -2,-56, -7,-59, -11,-63);
    limb(1, -3,-57, -4,-63);
    limb(1.7, 9,-67, 15,-70, 20,-69, 26,-74);
    limb(1, 21,-69, 21,-73, 23,-76);
    // Give each bough its own outline. Coordinates of the last knot locate its spray.
    const sprays=[];
    function bough(w,span, ...pts) {
      const n=pts.length;
      const endX=pts[n-2]+=pick(-3,3), endY=pts[n-1]+=pick(-2,2);
      const lowX=pts[n-4], lowY=pts[n-3];
      limb(w,...pts);
      const r=span*(.85+.24*rand());
      limb(1.3,lowX,lowY, endX-round(r*.55),endY+1, endX-round(r*.68),endY-2);
      limb(1.4,lowX,lowY, endX+round(r*.62),endY+1, endX+round(r*.72),endY-2);
      sprays.push([endX,endY-2,r]);
    }
    bough(3.2,13, 9,-36, 5,-34, -1,-34, -9,-38, -12,-44);
    bough(2.1,10, -2,-34, -9,-33, -18,-36, -24,-36, -28,-40);
    bough(3.8,14, 7,-47, 14,-49, 28,-47, 37,-49, 39,-54);
    bough(2.7,14, 28,-47, 39,-46, 46,-47, 52,-46, 59,-48, 63,-52);
    bough(2,12, 46,-47, 49,-51, 49,-58);
    bough(2.2,12, 12,-49, 16,-53, 18,-58, 23,-62);
    bough(2.8,13, 11,-58, 5,-57, -6,-54, -13,-54, -17,-58);
    bough(1.8,11, 5,-57, 2,-61, 1,-65);
    bough(2.8,13, 9,-73, 16,-77, 21,-75, 30,-76, 36,-79);
    bough(1.8,12, 19,-76, 22,-80, 25,-85);
    bough(2.4,12, 13,-80, 8,-78, 1,-78, -6,-81);
    bough(1.8,10, 8,-78, 4,-82, 3,-88);
    bough(1.6,13, 14,-81, 14,-86, 16,-91);
    if ((seed & 3)===1) bough(2.8,12, 6,-22, -2,-20, -9,-22, -15,-28, -20,-29);
    if ((seed & 3)===2) bough(2.1,12, 35,-48, 42,-44, 50,-41, 55,-42);
    if (h>=58) {
      function grain(c,...pts) {
        for(let n=2;n<pts.length;n+=2) line(px(pts[n-2],pts[n-1]),z(pts[n-1]),px(pts[n],pts[n+1]),z(pts[n+1]),c);
      }
      grain(1,-7,-3,-3,-4,-2,-9,-2,-13,2,-20,6,-25,8,-30,8,-37,5,-46,4,-51,8,-56);
      grain(2,-10,-3,-6,-4,-3,-7,-3,-10);
      grain(2,-2,-14,0,-17,5,-23);
      grain(1,0,-4,0,-10,2,-15,5,-18);
      grain(2,7,-27,8,-31,8,-33);
      grain(2,7,-39,5,-46);
      grain(1,1,-3,4,-3,8,-1);
      grain(1,8,-53,11,-57,9,-59);
      grain(2,11,-49,15,-50,21,-49);
      grain(1,24,-48,32,-48,38,-50);
      grain(1,-3,-35,-7,-37,-10,-40);
      grain(1,10,-59,9,-66,7,-69);
      grain(2,7,-74,13,-81);
      grain(1,13,-77,21,-76,28,-76);
    }
    function tuft(cx,cy,width,depth,light) {
      const rx=max(2,round(width*s)), ry=max(1,round(depth*s));
      const noise=pick(0,6);
      // Bottoms broken up into dark needles, upper curves rendered as lit dabs.
      for(let i=-rx;i<=rx;i++) {
        let dome=Math.sqrt(max(0,1-(i/rx)**2));
        let a=cy-round((.25+.72*dome)*ry)+pick(-1,0);
        const b=cy+round(ry*.35*dome)+pick(0,1);
        const column=cx+i;
        rect(column,a,1,b-a+1,0);
        const end=max(1,round((b-a)*(.45+.32*rand())));
        rect(column,a,1,end,1);
        if(rand()<.76) rect(column,a,1,max(1,round(end*.55)),2);
        if((i+rx+noise)%4<2 && rand()<light) {
          rect(column,a-1,1,1,pick(0,5)===0?3:2);
        }
        if(s>.6 && rand()<.3) dot(column,b+1,0);
      }
      if(s>.7) {
        for(let i=0;i<rx*.6;i++) {
          const sign=rand()<.5?-1:1;
          const u=cx+sign*pick(round(rx*.55),rx+1), v=cy-pick(0,ry-1);
          dot(u,v,1);
          if(rand()<.55)dot(u+sign,v-1,2);
        }
      }
    }
    for(const [u,v,w] of sprays) {
      const a=px(u,v), b=z(v), depth=w*.38;
      tuft(a-z(w*.52),b+z(.6),w*.55,depth*.75,.18);
      tuft(a+z(w*.52),b,w*.54,depth*.84,.34);
      tuft(a+z(w*(rand()*.43-.3)),b-z(1.4),w*.67,depth*1.04,.78);
      if(h>=60) {
        tuft(a+z(w*(rand()>.5?.8:-.85)),b+z(2),w*.26,depth*.48,.25);
      }
    }
    ctx.restore();
  }

  // Courses of glazed tile, rising from the ridge out to two flared eaves.
  function roof(p, base, half, rise, flare, details, top=0) {
    const {z,rect,dot,line}=p;
    const r=max(2,z(half)), cy=z(base), dy=max(2,z(rise)), f=max(1,z(flare));
    const ridge=z(top);
    for(let i=-r;i<=r;i++){
      const t=max(0,(abs(i)-ridge)/(r-ridge));
      const upper=cy-dy+round((dy-max(1,z(2)))*(1-(1-t)**2.15)-f*t**4.5);
      const edge=cy-round(f*t**4);
      const e=cy+1-round(f*t**3.5);
      rect(i,upper,1,max(1,e-upper+1),0);
      if(t<.92) {
        const shade=(i<0?2:1);
        if(edge-upper>2) rect(i,upper,1,edge-upper-1,shade);
        if(details && edge-upper>3 && !(i%3)) rect(i,upper+1,1,edge-upper-2,i<0?1:0);
        if(details && !(i%2)) dot(i,edge,1);
      }
      dot(i,upper,i<=0 || t>.75?3:2);
      if (t>.56 && t<.91 && !((i+r)%3)) dot(i,e+1,0);
    }
    for(const sign of [-1,1]){
      line(sign*(r-1),cy-f+1,sign*(r+1),cy-f-1,0);
      dot(sign*(r+1),cy-f-2,1);
      if (details) {
        dot(sign*(r-1),cy-f-2,2);
        dot(sign*(r-2),cy-f-3,1);
        dot(sign*(r-3),cy-f-2,3);
      }
    }
  }

  function lantern(p,u,v,scale) {
    const {z,rect}=p, a=z(u), b=z(v), r=max(1,z(scale)), l=max(1,z(scale*1.6));
    rect(a,b-2,1,2*l+5,0);
    rect(a-r,b,r*2+1,2*l,6);
    rect(a-r+1,b,r*2-1,2*l,7);
    rect(a-r+1,b-1,2*r-1,1,0);
    rect(a-r+1,b+2*l,2*r-1,1,0);
    rect(a,b+2*l+1,1,2,6);
  }

  function pavilion(ctx,x,y,h=44,seed=1,dir=1,palette=ink) {
    if (!(h>0)) return;
    ctx.save();
    const p=quill(ctx,x,y,h,seed,dir,palette,44),{box,path}=p;
    // Worn stone plinth and steps.
    box(-24,-3,49,4,0);
    box(-26,-4,53,2,1);
    box(-25,-4,48,1,3);
    box(-23,-2,12,1,2);
    box(12,-2,9,1,2);
    box(-9,-3,19,4,2);
    box(-10,-2,21,1,3);
    box(-11,0,23,1,3);
    // Interior screen and side railings.
    for (const side of [-1,1]) {
      const u=side>0?7:-20;
      box(u,-8,14,4,1);
      box(u,-7,14,2,2);
      box(u,-8,14,1,3);
      for(let a=9;a<=19;a+=3) box(side*a,-9,1,5,0);
      box(u,-5,14,1,0);
      box(u,-9,14,1,0);
      for(const a of [8,20]) {
        box(side*a-1,-22,2,18,0);
        box(side*a-1,-18,1,12,1);
        box(side*a-2,-6,4,2,0);
        box(side*a-2,-20,4,2,1);
        box(side*a-2,-19,4,1,0);
      }
      path(0,side*20,-15,side*16,-19,side*11,-19,side*8,-16);
      path(0,side*8,-17,side*6,-19,side*4,-19);
      path(0,side*20,-17,side*23,-20,side*26,-21);
      box(side*25,-22,1,6,0);
      lantern(p,side*25,-17,1.4);
    }
    box(-25,-23,51,4,0);
    box(-22,-21,45,1,2);
    box(-19,-20,39,1,1);
    box(-5,-21,11,4,0);
    box(-4,-21,9,1,3);
    for(const u of [-2,0,2]) box(u,-19,1,1,4);
    for(let a=-24;a<25;a+=4) box(a,-23,2,3,0);
    roof(p,-24,33,13,6,true,1);
    path(1,-7,-32,0,-36,7,-32);
    box(-1,-39,3,3,0);
    box(-4,-38,9,1,0);
    box(-2,-39,5,1,1);
    box(-1,-42,3,3,0);
    box(0,-44,1,3,0);
    box(-1,-42,1,1,3);
    box(0,-41,1,1,4);
    ctx.restore();
  }

  function pagoda(ctx,x,y,h=80,seed=1,dir=1,palette=ink) {
    if (!(h>0)) return;
    ctx.save();
    const p=quill(ctx,x,y,h,seed,dir,palette,80), {box}=p;
    box(-14,-2,29,3,0);
    box(-15,-3,31,2,1);
    box(-16,-4,33,1,3);
    box(-5,-4,11,5,2);
    for(let j=0;j<5;j++) {
      const v=[-4,-19,-32,-44,-55][j], r=12-j, floor=[13,10,10,9,8][j], e=v-floor;
      box(-r,e,2*r+1,floor,0);
      box(-r+1,e+2,2*r-2,floor-3,2);
      box(-r+1,e+2,r,floor-3,3);
      box(-r+2,e+2,2*r-4,1,0);
      if(j===0) {
        box(-3,v-8,7,8,0);
        box(-2,v-9,5,1,0);
        for(let a of [-8,8]) box(a-1,v-7,3,5,1);
        for(let a of [-5,5]) box(a-1,v-10,2,10,0);
      } else {
        for(let i=-1;i<=1;i++) {
          const u=round(i*r*.55);
          box(u-1,e+3,3,floor-4,0);
          box(u,e+4,1,max(1,floor-6), ((j+i+seed)%5) ? 4 : 7);
        }
        box(-r-2,v-2,2*r+5,3,0);
        box(-r-2,v-2,2*r+5,1,2);
        if(h>65)for(let a=-r;a<=r;a+=3) box(a,v-3,1,2,0);
      }
      box(-r-2,e+1,2*r+5,2,0);
      box(-r-1,e+2,2*r+3,1,1);
      for(let a=-r;a<=r;a+=4) box(a,e+1,2,2,0);
      roof(p,e,18-j*1.2,j===4?8:5,2.5,false,j===4?0:5);
    }
    box(-2,-72,5,2,0);
    box(0,-80,1,9,0);
    for(let v=-77;v<=-73;v+=2) box(-1,v,3,1,0);
    box(-1,-77,1,1,3);
    ctx.restore();
  }

  function boat(ctx,x,y,h=18,seed=1,dir=1,palette=ink) {
    if (!(h>0)) return;
    ctx.save();
    const p=quill(ctx,x,y,h,seed,dir,palette,18),{box,path,stroke}=p;
    // Woven bamboo hood with tied ribs and an open, shadowed prow.
    for(let u=-16;u<=8;u++) {
      const k = u<-11 ? -11-u : u>3 ? u-3 : 0;
      const rise=round(.30*k*k);
      box(u,-15+rise,1,max(1,11-rise),1);
      box(u,-15+rise,1,1,0);
      if(u<4) {
        box(u,-14+rise,1,max(1,7-rise),3);
        box(u,-14+rise,1,2,4);
        if(u%4===0) box(u,-14+rise,1,9-rise,2);
        box(u,-7,1,3,2);
      }
    }
    box(-11,-12,5,1,4);
    box(-4,-12,3,1,4);
    for(let i of [-13,-6,1]) path(1,i-2,-5,i-2,-10,i,-14,i+1,-15);
    path(0,-16,-5,-14,-12,-12,-14,-8,-15,4,-15,7,-12,9,-5);
    box(3,-11,6,6,0);
    box(4,-12,3,1,0);
    stroke(2,-11,2,-6,0);
    path(0,13,-5,13,-18,18,-18);
    stroke(17,-18,17,-14,0);
    lantern(p,17,-14,1.3);
    // Stern sweep and the interrupted highlight along the gunwale.
    stroke(-31,0,-14,-11,1);
    stroke(-32,0,-29,-1,0);
    stroke(-22,-5,-21,-11,0);
    box(-23,-7,7,1,0);
    box(-22,-6,7,2,0);
    box(-22,-5,44,4,0);
    box(-18,-2,38,2,0);
    box(-23,-6,46,1,1);
    box(-23,-5,44,1,3);
    box(-15,-3,31,1,1);
    box(-14,-5,10,1,4);
    box(8,-5,7,1,4);
    for(let sign of [-1,1]) {
      for(let a=20;a<=27;a++) {
        const i=a-20, v=-6-round(i*i*.07);
        box(a*sign,v,1,max(2,6-round(i*.56)),0);
        if (a>21)box(a*sign,v+1,1,1,2);
      }
    }
    path(0,22,-6,26,-9,29,-11);
    path(0,-20,-5,-25,-7,-27,-10);
    box(22,-7,4,1,3);
    ctx.restore();
  }
  window.Brush={pine,pavilion,pagoda,boat};
})();
