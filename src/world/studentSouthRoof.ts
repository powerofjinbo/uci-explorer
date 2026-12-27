import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SOLAR} from './mesh'
import {terraceIntervals,officePlan,crest,southMembrane,solarRows,solarFront,solarBack,solarY,
  enclosure,screenTop,banks,bankTop,rear,roofCoping} from './studentSouthPlan'

const steel='#6a6a6a',pewter='#aaa9a1',dark='#473e3c',lip='#948381'
function sheeting(s:Section){
  for(const [l,r,z] of terraceIntervals){
    for(const [a,b] of [[z,crest],[crest,rear]]){
      const y=southMembrane(a),h=southMembrane(b)
      s.g.quad(s.at(l,y,a),s.at(l,h,b),s.at(r,h,b),s.at(r,y,a),'#8b5953',MEMBRANE,r-l,b-a)
    }
  }
  s.edges(officePlan,(e,_i,w)=>{
    e.box(w/2,13.342,-.137,w,.66,.272,'#d0a977')
    e.box(w/2,roofCoping-.024,-.132,w+.015,.048,.307,lip,ALUMINUM)
    e.box(w/2,13.425,-.281,w-.206,.48,.032,'#86564c')
  })
}

// Each row descends both along the roof drainage plane and across the
// short dimension of the modules. The observations support 25 separate
// runs with one missing position opposite the plant room.
function photovoltaics(s:Section,detail:boolean){
  const width=1.644
  for(const x of solarRows){
    const p=(u:number,v:number,dy=0)=>s.at(x+u,solarY(u,v)+dy,v)
    const a=solarFront,b=solarBack
    s.g.quad(p(0,a),p(0,b),p(width,b),p(width,a),'#274059',SOLAR,1,11)
    if(!detail)continue
    for(const u of [0,width]){
      const t=u===0?b:a,k=u===0?a:b
      s.g.quad(p(u,k,-.069),p(u,t,-.069),p(u,t),p(u,k),pewter,ALUMINUM,b-a,.069)
    }
    for(const v of [a,b]){
      const t=v===a?width:0,k=v===a?0:width
      s.g.quad(p(t,v,-.069),p(k,v,-.069),p(k,v),p(t,v),steel,ALUMINUM,width,.069)
    }
    // Two aluminium rails and an open rack. A solid block here would
    // incorrectly occlude the strips of sky along the lower edges.
    for(const u of [.244,1.396]){
      for(let i=0;i<4;i++){
        const z=a+(b-a)*(.075+.28333*i)
        const low=southMembrane(z),high=solarY(u,z)
        s.box(x+u,(low+high)/2,z,.044,high-low,.061,steel,ALUMINUM)
        s.box(x+u,low+.026,z,.178,.052,.261,dark)
      }
      s.pipe([x+u,solarY(u,a)-.047,a],[x+u,solarY(u,b)-.047,b],.049,steel,5)
    }
  }
}

function equipment(s:Section,detail:boolean){
  const [x,X,z,Z]=enclosure
  // A louvred screen rises high above a service walk. Two independent
  // cooler footprints project just above the metal capping.
  const post='#817d70',panel='#999289',slat='#756e63'
  for(const [e,w] of [
    [s.turn(x,Z),X-x],[s.turn(X,z,Math.PI),X-x],
    [s.turn(x,z,Math.PI/2),Z-z],[s.turn(X,Z,-Math.PI/2),Z-z],
  ] as const){
    e.box(w/2,14.981,-.126,w,2.914,.234,panel,LOUVER)
    e.box(w/2,screenTop-.035,-.112,w+.056,.07,.31,pewter,ALUMINUM)
    if(detail){
      const n=Math.round(w/2.93)
      for(let j=0;j<=n;j++)e.box(w*j/n,14.99,-.25,.108,2.966,.165,post,ALUMINUM)
      for(const h of [14.25,15.54])e.box(w/2,h,.033,w,.097,.072,slat)
    }
  }
  for(const [a,b] of banks){
    const d=b-a,f=18.666,g=23.066
    s.block(a,b,13.618,bankTop-.105,f,g,'#b7b8b1',LOUVER)
    s.block(a-.037,b+.037,bankTop-.105,bankTop,f-.033,g+.033,'#dbdbd0',ALUMINUM)
    if(!detail)continue
    for(let j=0;j<=9;j++){
      const q=a+j*d/9
      s.box(q,bankTop+.026,(f+g)/2,.051,.059,g-f,'#b8b9b1',ALUMINUM)
      if(j>0)s.box(q-d/18,15.21,f-.048,d/9-.094,1.88,.106,'#696d67',LOUVER)
    }
    for(const v of [f+.41,g-.45])s.box((a+b)/2,13.616,v,d+.32,.237,.244,steel,ALUMINUM)
  }
  if(detail){
    for(const [u,v,h] of [[26.62,17.233,15.24],[66.104,17.308,15.329],[70.164,22.01,15.049],[47.596,20.079,14.047]]){
      s.box(u,(h+13.46)/2,v,1.995,h-13.46,1.574,steel,LOUVER)
      s.box(u,h-.041,v,2.106,.082,1.612,pewter,ALUMINUM)
      s.post(u,h+.015,v,.492,.053,dark,18)
    }
  }
}

function raisedEdge(s:Section,detail:boolean){
  // Recess above the stage and two short returns beside the clerestory.
  const x=36.422,r=57.481,f=10.191,b=13.279,w=r-x
  const shell='#cb9f6a'
  for(const m of [x+.902,r-.902]){
    s.box(m,13.891,(f+b)/2,1.804,1.778,b-f,shell)
    s.box(m,14.745,(f+b)/2,1.866,.064,b-f+.064,lip,ALUMINUM)
  }
  s.box((x+r)/2,13.861,11.243,w-3.445,1.503,.291,shell)
  s.box((x+r)/2,14.644,11.237,w-3.271,.072,.393,lip,ALUMINUM)
  if(detail)for(let j=1;j<5;j++)s.box(x+1.802+j*(w-3.604)/5,13.978,11.494,.156,1.272,.36,steel)
}

export function southRoof(s:Section,detail:boolean){
  sheeting(s)
  photovoltaics(s,detail)
  equipment(s,detail)
  raisedEdge(s,detail)
}
