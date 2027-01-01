import {Section} from './construction'
import {ALUMINUM,FORMED,LOUVER,STANDING_SEAM,type Batch} from './mesh'
import {courtPaving} from './highBayPaving'
import {bankLine,plantGrade} from './centralPlantSite'
import {centralPlantGrid as grid,chillerTankGrid,metric,plan} from './surveySites'
import {mainRadius,mains,type Main} from './chillerTankPlan'
import {centreline,hose} from './chillerTankPipes'

const steel='#7f7c73',ivory='#dcdcd6',zinc='#aca89e',base='#aaa396',shade='#494945'

// The two white jackets were cut off just outside the earlier model.
// Match the physical ends first, then turn the pair behind the enclosure.
export const continuations=mains.map((line,i):Main=>{
  const [a,b,y]=line[line.length-1]
  const [u,v]=metric(grid,...plan(chillerTankGrid,a,b))
  const x=28.746+i*1.34,z=-38.721+1.752*i
  return [[u,v,y],[u+.289,v+.901,y+.099],[x-.175,-48.449,.61],
    [x,-46.017,1.134],[x,-43.515,1.512],[x,z-1.29,1.642],[x-.243,z-.385,1.669],
    [x-.86,z,1.696],[26.418,z,1.723]]
})
function jacket(s:Section){
  for(const [i,path] of continuations.entries()){
    const line=centreline(path,.644)
    hose(s,line,mainRadius,12,ivory)
    for(let j=3;j<line.length-2;j+=3){
      const {p,t}=line[j]
      hose(s,[-.016,.016].map(d=>({p:[p[0]+t[0]*d,p[1]+t[1]*d,p[2]+t[2]*d],t})),
        mainRadius+.012,12,'#a09e95')
    }
    for(const [x,v,h] of path.slice(2,6)){
      const y=plantGrade.level(x,v)??-1.12
      s.box(x,(h+y-.992)/2,v,.572,h-y-.873,.274,base,FORMED)
      s.box(x,h-.971,v,1.074,.129,.187,steel,ALUMINUM)
      if(i===1&&v< -40)s.box(x-.669,h-1.061,v,1.73,.162,.158,zinc)
    }
  }
}

// The stepped terrace has a deep concrete face at the bottom and a
// narrow, pale rail on the skyline. It turns on the corner of the gable.
function wall(s:Section,l:number,y:number,h:number,rail=true){
  s.box(l*.5,(h+y)*.5,0,l,h-y,.297,base,FORMED)
  s.box(l*.5,h+.042,0,l+.022,.09,.361,'#d3ccbf',FORMED)
  if(!rail)return
  const n=Math.ceil(l/2.431)
  for(let i=0;i<=n;i++)s.box(.073+(l-.146)*i/n,h+.572,0,.055,1.042,.055,steel,ALUMINUM)
  for(const z of [.593,1.078])s.box(l*.5,h+z,0,l,.049,.054,zinc,ALUMINUM)
}

function gallery(s:Section){
  wall(s.turn(6.731,-50.56,Math.PI/2),59.377,-6.242,-1.379)
  wall(s.turn(-1.392,8.817),8.123,-6.157,-1.292)
  wall(s.turn(13.014,4.473,Math.PI/2),29.696,-2.014,1.761)
  const du=bankLine(60.235)-bankLine(56.083),dv=60.235-56.083
  wall(s.turn(bankLine(56.083),56.083,Math.atan2(dv,du)),Math.hypot(du,dv),-6.41,1.761)
  // A pencil of bright parallel lines above the shadow at the base
  // of the old hall, carried by a dark braced gallery.
  const cross=[-46.51,-39.398,-32.286,-25.174,-18.062,-10.95,-3.838,3.274,8.072]
  for(const [i,v] of cross.entries()){
    for(const x of [4.576,8.743]){
      const y=x>6?-1.613:-5.879
      s.box(x,(y-.346)*.5,v,.196,-.19-y,.216,steel,ALUMINUM)
      s.box(x,y+.079,v,.474,.318,.482,base,FORMED)
      if(i%2&&x<6){
        s.pipe([x,y+.278,v],[x,-.641,cross[i-1]],.07,zinc,4)
        s.pipe([x,y+.278,cross[i-1]],[x,-.641,v],.07,zinc,4)
      }
    }
    s.box(6.659,-.421,v,4.671,.286,.264,zinc,ALUMINUM)
  }
  for(const [x,r] of [[4.62,.297],[5.341,.184],[6.253,.399],[7.484,.401],[8.562,.283]]){
    s.pipe([x,r-.286,-46.523],[x,r-.286,8.063],r,x>6?ivory:'#bab9ac',10)
    for(const v of cross)s.pipe([x,r-.286,v-.046],[x,r-.286,v+.046],r+.028,zinc,10)
  }
  for(const v of [-35.516,-33.684,-28.273,-19.876,-13.451,-7.439,6.493]){
    const u=v< -30?-5.345:-1.431
    s.box((5.195+u)*.5,-.478,v,5.195-u,.329,1.491,steel,ALUMINUM)
    for(const z of [-.377,.382])s.pipe([u,-.013,v+z],[5.419,-.013,v+z],.296,ivory,10)
  }
  // The top of the southern link is visible above the retaining wall.
  for(const u of [1.654,5.635,9.616,13.597,17.578,21.559,25.54,29.521]){
    const ground=plantGrade.level(u,14.34)??-1.604
    for(const z of [13.014,15.796]){
      s.box(u,(ground+2.165)*.5,z,.14,2.462-ground,.156,steel,ALUMINUM)
      s.box(u,ground+.097,z,.372,.269,.391,base,FORMED)
    }
    s.box(u,2.382,14.404,.161,.213,3.243,steel,ALUMINUM)
  }
  for(const z of [13.276,14.383,15.49]){
    s.pipe([-1.331,2.919,z],[29.403,2.919,z],.425,ivory,10)
    s.pipe([29.402,2.919,z],[29.402,1.491,z],.425,zinc,10)
  }
}

// Small cladding changes and vents break up the silhouettes of the
// equipment grouped in pairs on opposite sides of the upper apron.
function housings(s:Section){
  for(const [l,r,a,b,y,h] of [[25.533,32.536,16.512,20.393,1.669,4.154],
    [1.219,10.426,19.874,26.371,-1.417,1.197]]){
    const u=(l+r)/2,v=(a+b)/2,w=(r-l)*.5-.288,d=b-a-.661
    s.block(l,r,y-.503,y,a,b,base,FORMED)
    for(const sign of [-1,1]){
      const x=u+sign*(w*.5+.09),top=h+(sign===1?.604:0)
      s.box(x,(top+y)*.5,v,w,top-y,d,'#aeada3',ALUMINUM)
      s.box(x,top+.013,v,w+.134,.172,d+.154,'#d0cabd',ALUMINUM)
      const q=s.turn(x,v+d*.5)
      q.face(-w*.367,w*.367,y+.389,top-.456,.026,'#666964',LOUVER)
      for(let j=0;j<=2;j++){
        q.box(w*.383*(j-1),(y+top)*.5,.06,.086,top-y,.153,zinc,ALUMINUM)
        q.box(w*.383*(j-1),top+.113,-d*.5,.127,.129,d+.176,steel,ALUMINUM)
      }
      if(sign>0){
        const t=s.turn(x+w*.5,v,-Math.PI*.5)
        t.face(-d*.386,d*.386,y+.317,top-.366,.026,'#61625c',LOUVER)
        for(const z of [-1,1])t.box(z*d*.393,(y+top)*.5,.057,.078,top-y,.14,ivory)
      }
    }
    for(const x of [l+.17,r-.17]){
      s.post(x,y-.6,b+.386,.098,1.53,'#cd9b43')
      s.post(x,y+.67,b+.386,.103,.075,ivory)
    }
  }
}

function canopies(s:Section){
  const x=-7.895
  s.box(x,-1.163,-22.85,11.22,.458,5.151,zinc,LOUVER)
  s.box(x,-.89,-22.85,11.306,.174,5.206,'#aea99d',STANDING_SEAM,11.306,5.206)
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*3.571
    for(const v of [-25.19,-20.931])s.box(u,-3.684,v,.206,4.891,.181,steel)
    s.box(u,-.765,-22.85,.13,.106,5.24,'#dedacf',ALUMINUM)
  }
  for(const x of [-10.215,-5.641]){
    s.box(x,-4.07,-23.13,4.448,3.588,3.499,'#858077',ALUMINUM)
    s.box(x,-2.236,-23.13,4.553,.134,3.667,'#b8b6ab',ALUMINUM)
    for(const h of [-4.816,-3.619])s.box(x,h,-24.901,4.381,.824,.114,shade,LOUVER)
  }
}

export function plantCourt(g:Batch){
  const s=new Section(g,grid)
  const mark=courtPaving(s,plantGrade)
  for(let j=0;j<14;j++){
    const z=-19.865+4.129*j
    mark([-32.55,z],[-29.28,z])
  }
  for(let j=0;j<6;j++){
    const u=-31.823+3.518*j
    mark([u,34.632],[u,41.503])
  }
  for(const v of [-28.87,-26.271,-23.678])mark([-33.257,v],[-28.227,v],.079,'#d7cdb4')
  for(const u of [17.248,20.011,22.774,25.537,28.3,31.063])
    mark([u,48.175],[u,52.91],.085,'#e2dcca')
  for(const v of [42.104,43.363,44.622,45.881])mark([-27.618,v],[-23.6,v],.056,'#e1c695')
  for(const u of [17.118,19.845,22.572,25.299,28.026,30.753])mark([u,32.639],[u,37.683],.072,'#d2c6a5')
  // The paved cut is edged by a straight cast kerb. The one-metre
  // hillside mesh is deliberately buried below its inner arris.
  for(let j=0;j<10;j++){
    const l=-31.246+j*4.07,r=l+4.07
    const y=(plantGrade.level((l+r)*.5,60.176)??-5.76)+.088
    s.box((l+r)*.5,y-.36,60.218,4.067,.718,.295,base,FORMED)
    s.box((l+r)*.5,y+.034,60.213,4.063,.084,.359,'#d2cdc1',FORMED)
  }
  gallery(s)
  housings(s)
  canopies(s)
  jacket(s)
}
