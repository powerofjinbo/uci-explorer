import type { Section } from './construction'
import { ALUMINUM, FORMED, LOUVER, MEMBRANE, PANTILES, SANDED } from './mesh'
import { bay, flat, tower, upper } from './steinhausPlan'
import { parapet, profile } from './steinhausShell'

const ochre='#edbd82',edge='#674838',tile='#9b614e'
const ridge=25.495,eave=23.764,wellX=18.234,wellZ=4.395
const fascia=23.298

// The clay roof is a ring of four trapezoids, steeper on the short
// sides. Their high edges form a rectangular opening over the plant.
function pitch(s:Section,end:boolean,detail:boolean){
  const x=(end?3:5)*bay,z=(end?5:3)*bay
  const a=end?wellZ:wellX,v=end?wellX:wellZ
  const p=s.at
  s.g.quad(p(x,eave,z),p(a,ridge,v),p(-a,ridge,v),p(-x,eave,z),
    tile,PANTILES,x*2,Math.hypot(z-v,ridge-eave),1,x-a)
  s.g.quad(p(-a,flat,v),p(-a,ridge,v),p(a,ridge,v),p(a,flat,v),'#aa8660',FORMED)
  s.box(0,ridge-.017,v,2*a+.148,.102,.177,edge)
  s.box(0,eave-.092,z,x*2,.182,.12,edge)
  s.g.quad(p(x,eave,z),p(-x,eave,z),p(-x,fascia,z),p(x,fascia,z),ochre,SANDED)
  s.block(-x,x,flat,fascia,z-1.302,z,ochre,SANDED)
  const lip=1.192
  s.block(-x-.025,x+.025,22.901,fascia,z-.3,z+lip,ochre)
  s.block(-x-.025,x+.025,22.837,22.907,z-.2,z+.942,'#bc8656')
  // Deep air intake screens behind the projecting eaves.
  for(let j=-x;j<=x+.05;j+=bay){
    const t=s.turn(j,z)
    if(j<x-.05)t.face(.237,bay-.237,21.035,22.796,.011,'#72604c',LOUVER,4,13)
    profile(t,-.185,.185,[[-.026,flat],[-.026,23.881],[.602,23.881],[1.282,22.235],
      [1.282,21.867]],ochre,SANDED)
    if(detail){
      profile(t,-.024,.024,[[.568,23.841],[.608,23.881],[1.289,22.235],[1.234,22.239]],'#c39465')
      if(j<x-.05)t.box(bay/2,21.054,.049,bay-.39,.117,.181,'#ca955c')
    }
  }
}
function stack(s:Section,h:number,r:number,detail:boolean){
  // Most returns are from the flared shoulder, a metre below the lip.
  // Both rows have open discharges. The inside lining falls to the fan.
  const n=detail?24:12
  const edge=(i:number,y:number,r:number)=>s.at(r*Math.cos(i*Math.PI*2/n),y,r*Math.sin(i*Math.PI*2/n))
  const turn=(y:number,a:number,t:number,b:number,color:string)=>{
    for(let i=0;i<n;i++){
      s.g.quad(edge(i,y,a),edge(i,t,b),edge(i+1,t,b),edge(i+1,y,a),color,ALUMINUM)
    }
  }
  turn(23.072,r*1.031,h-1.329,r*1.135,'#949792')
  turn(h-1.329,r*1.135,h-.846,r*1.126,'#c7c9c4')
  turn(h-.846,r*1.126,h-.719,r*.986,'#a7a7a2')
  turn(h-.719,r*.986,h-.083,r*.986,'#c5c5bc')
  turn(h-.083,r*.986,h-.083,r*1.049,'#727471')
  turn(h-.083,r*1.049,h,r*1.049,'#85867f')
  turn(h,r*1.049,h,r*.925,'#dedbcf')
  turn(h,r*.925,h-.908,r*.925,'#363a39')
  s.post(0,h-.935,0,r*.925,.028,'#222827',n)
}
function plant(s:Section,detail:boolean){
  s.block(-wellX,wellX,flat,20.782,-wellZ,wellZ,'#a59f92',MEMBRANE)
  // Separate trunk ducts, their returns to the plant, and the open
  // longitudinal service aisles can be read in both city orthophotos.
  function duct(u:number,b:number,v:number,d:number,h:number,t:number,c='#a5a69c'){
    s.block(u,b,h-t,h,v,d,c,ALUMINUM)
    if(!detail)return
    const along=b-u>d-v,n=Math.floor((along?b-u:d-v)/1.176)
    for(let i=1;i<n;i++){
      const x=along?u+(b-u)*i/n:(u+b)/2,z=along?(v+d)/2:v+(d-v)*i/n
      s.box(x,h+.008,z,along?.04:b-u+.022,.037,along?d-v+.022:.04,'#c9c8bd',ALUMINUM)
    }
    for(const x of [u+.153,b-.153])s.box(x,(20.782+h-t)/2,(d+v)/2,.114,h-t-20.78,.129,'#756e60')
  }
  duct(-17.943,-16.48,-3.427,2.042,24.017,.824)
  duct(-16.58,-12.124,-3.805,-3.194,24.128,.421,'#a49884')
  duct(-16.543,.007,-2.688,-1.518,23.693,.885)
  duct(-16.214,-12.636,1.094,2.216,24.041,.666)
  duct(-12.65,-8.649,1.354,2.319,23.183,.761)
  duct(-8.667,1.199,1.124,2.747,23.191,.827)
  duct(-4.199,.153,-4.176,-2.412,23.816,1.221,'#e1e0d8')
  duct(-13.714,-11.184,-3.831,-2.874,24.12,1.023,'#c8b99e')
  duct(-.242,7.62,.875,3.013,23.947,1.352)
  duct(.01,2.194,-3.216,-1.117,22.803,.747)
  duct(2.147,6.752,-3.512,-1.278,23.335,.923)
  duct(6.681,12.883,-2.709,-1.186,22.849,.706)
  duct(3.806,9.424,-.629,.823,23.847,1.145)
  duct(8.95,10.205,-1.006,2.545,24.397,.885)
  duct(10.38,12.03,2.836,4.171,24.119,1.043)
  duct(11.894,13.574,.123,2.877,23.211,.606)
  duct(14.154,17.867,1.464,3.062,24.221,.894)
  duct(16.518,17.873,-1.332,1.438,24.274,.792)
  duct(14.058,16.49,-.817,.554,24.261,.763)
  duct(1.021,3.887,-1.059,.517,23.806,.907)
  duct(11.914,14.361,-3.451,.411,24.099,.743,'#c1ad91')
  for(const u of [1.104,3.64,6.244])stack(s.turn(u,1.971),27.515,.986,detail)
  for(const u of [3.456,5.582])stack(s.turn(u,-2.367),26.437,.811,detail)
  for(const u of [-16.592,-13.799,-9.238,-4.631,9.302,13.706,17.636]){
    for(const v of [-3.352,3.382])s.box(u,22.54,v,.121,3.528,.141,'#806f60')
    s.box(u,24.147,-.054,.34,.218,8.53,'#b6ad9e')
  }
  if(detail){
    for(const [u,v,d,h] of [[-16.388,-1.91,.586,24.328],[-9.329,-.614,.862,24.133],
      [-6.466,-1.399,1.15,23.716],[-3.533,-.304,1.082,22.965],[8.354,-3.151,.907,23.397]]){
      duct(u,u+.667,v,d,h,.442)
    }
    for(const [u,d,v,h,r] of [[-17.311,-4.504,-3.745,24.2,.122],[-16.475,-.15,1.111,24.167,.087],
      [-17.332,-4.206,-.646,24.269,.154],[-16.77,-3.916,-1.157,24.201,.167],
      [-16.363,-4.612,.268,22.792,.17],[-16.626,-5.311,.657,22.846,.127],
      [-16.499,-8.483,.904,24.082,.066],[-13.984,-5.173,-3.155,24.118,.13],
      [-16.383,-3.422,-.192,23.914,.106],[-17.061,-11.194,1.997,24.201,.149],[-.244,7.084,3.491,24.238,.097],
      [1.607,13.694,-3.822,24.274,.118],[9.111,17.699,-1.462,24.195,.129],
      [9.265,17.269,-.978,24.174,.132],[13.878,17.303,.112,24.233,.089]]){
      s.pipe([u,h,v],[d,h,v],r,'#c8c0ae',8)
      for(const x of [u,d])s.pipe([x,20.78,v],[x,h,v],r,'#b5ad9a',8)
    }
    for(const [u,v,d,h] of [[-17.526,-3.685,2.427,24.12],[-12.569,-1.483,2.532,23.94],
      [-6.332,-2.288,1.465,23.984],[-2.582,-3.133,1.627,23.202],[.158,-2.196,1.476,23.518],
      [9.77,-3.86,.862,25.114],[13.31,-2.652,3.825,24.113],[16.315,-1.445,3.456,24.226]]){
      s.pipe([u,h,v],[u,h,d],.148,'#c2b9a9',8)
      s.pipe([u-.687,h,d],[u,h,d],.142,'#aaa594',8)
      s.pipe([u,h,v],[u,20.792,v],.147,'#aaa594',8)
    }
  }
  const {x,end,v,front,top}=tower
  s.block(x,end,flat,top-.116,v,front,'#c1aa91',FORMED)
  s.block(x-.033,end+.033,top-.17,top-.042,v-.034,front+.034,'#b0aa9a',MEMBRANE)
  s.curb(x,end,v,front,top-.1,top-.054,'#afa597','#ccc8bd',.143)
}
export function steinhausRoof(s:Section,detail:boolean){
  const {x,z}=upper
  s.block(-x+.075,x-.075,flat-.344,flat,-z+.075,z-.075,'#d4cbb7',MEMBRANE)
  parapet(s,x,z,flat,detail)
  for(let k=0;k<4;k++)pitch(s.turn(0,0,k*Math.PI/2),k%2===1,detail)
  for(const d of [-1,1])for(const side of [-1,1]){
    const a:[number,number,number]=[d*wellX,ridge,side*wellZ]
    const b:[number,number,number]=[d*5*bay,eave,side*3*bay]
    s.pipe(a,b,.074,'#ae7662')
  }
  // Small, isolated returns on the roof apron outside the plant well.
  for(const u of [-9.144,-4.572]){
    s.post(u,flat,15.36,.251,1.056,'#958875',10,.262,ALUMINUM)
    s.post(u,21.704,15.36,.381,.118,'#bcb3a1',10,.288,ALUMINUM)
  }
  for(const [u,v,w,d] of [[17.538,-15.655,1.478,.922],[24.456,-11.07,.607,1.524]]){
    s.box(u,20.938,v,w,.585,d,'#aaa9a1',ALUMINUM)
    s.box(u,21.274,v,w+.079,.094,d+.085,'#adb7bb',ALUMINUM)
  }
  plant(s,detail)
}
