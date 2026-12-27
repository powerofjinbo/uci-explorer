import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,MEMBRANE,SANDED,type Batch} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {fan} from './roofFan'
import {back,left,yard} from './pslhPlan'
import {bone,bronze,cast,sand,stone} from './pslhCast'

// The two red end roofs stop at the diagonal plant enclosure. The fans
// inside sit more than three metres below the level of the screen top.
const service=18.454,low=22.037,sill=22.214
const north:XY[]=[[left+.011,-.69],[left+.011,9.069],[-15.39,4.321],[-15.39,-.69]]
const east:XY[]=[[-7.71,back-.011],[2.208,back-.011],[2.208,16.714],[-3.102,16.714]]
const returnCorners:XY[]=[...yard.slice(0,-1),[left,back],[2.219,back]]

function plant(s:Section,detail:boolean){
  const body='#a29784',screen='#71695f'
  const q=s.turn(-10.007,13.403,.78)
  q.box(0,19.593,0,3.671,2.18,2.353,body,SANDED)
  q.box(0,20.721,0,3.757,.147,2.441,'#b9ae9d',ALUMINUM)
  for(const d of [-1,1]){
    q.box(0,19.583,d*1.19,3.368,1.575,.045,screen,LOUVER)
    for(const k of [-1,1])fan(q,d*.906,k*.556,20.794,.465,detail)
  }
  for(const [x,z,r] of [[-5.714,14.769,.334],[-13.781,7.01,-.43]]){
    const t=s.turn(x,z,r)
    t.box(0,19.117,0,1.538,1.416,1.451,body,ALUMINUM)
    t.box(0,19.903,0,1.608,.173,1.534,'#bfb5a2')
    if(detail){
      fan(t,0,0,19.988,.478,true)
      t.box(0,19.274,.728,1.37,.905,.036,screen,LOUVER)
    }
  }
  if(!detail)return
  for(const x of [-14.363,-13.962])
    for(const z of [6.318,10.231]){
      s.pipe([x,18.528,z],[x,18.755,z],.063,screen)
      s.pipe([x,18.755,z],[left,18.755,z],.061,'#aba490')
    }
}

function flank(t:Section,w:number,detail:boolean){
  // Tight construction joints, continuous scored base and service doors.
  t.face(0,w,12.128,15.092,0,stone,EXPOSED)
  t.face(0,w,15.092,22.151,0,cast,SANDED)
  if(detail){
    for(const y of [15.107,16.984,18.552,20.265]){
      t.box(w/2,y,.002,w,.017,.011,'#897b69')
      t.box(w/2,y-.014,.002,w,.008,.013,bone)
    }
    const n=Math.ceil(w/3.84)
    for(let i=1;i<n;i++)t.box(w*i/n,18.561,.001,.013,6.919,.013,'#968773')
  }
}

export function serviceRoof(s:Section,detail:boolean){
  const cap=(g:Batch,p:XY[],y:number,c:string)=>g.cap(outlineAt(s.grid,p),[],y,c,MEMBRANE)
  cap(s.g,returnCorners,service,'#bdaa95')
  for(const rim of [north,east]){
    cap(s.g,rim,low,'#b6715f')
    s.edges(rim,(t,i,w)=>{
      t.face(0,w,service-.029,sill-.04,0,sand,SANDED)
      if(i===2||i===3||i===1){
        t.box(w/2,sill-.068,0,w+.032,.108,.148,'#d4c5a9')
        t.box(w/2,sill-.015,0,w+.036,.031,.173,'#e0cfab',ALUMINUM)
      }
    })
  }
  s.edges(returnCorners,(t,i,w)=>{
    if(i>3){
      if(i===4||i===5)t.face(0,w,service,21.328,0,cast,SANDED)
      return
    }
    flank(t,w,detail)
    t.box(w/2,20.262,-.127,w,3.788,.244,sand,SANDED)
    t.box(w/2,sill-.039,-.1,w+.096,.083,.276,bone,ALUMINUM)
  })
  plant(s,detail)
  // The rear stage volume continues behind the recessed end porches.
  const rear=(t:Section,w:number,a:number,u:number)=>{
    flank(t,w,detail)
    t.face(a,u,12.24,16.756,.01,stone,EXPOSED)
    t.box((a+u)/2,15.345,.039,u-a-.218,2.456,.066,bronze,ALUMINUM)
    if(detail){
      t.box((a+u)/2,15.34,.075,.037,2.43,.041,'#281e22')
      t.box((a+u)/2,16.69,.187,u-a+.09,.09,.452,cast,SANDED)
    }
  }
  rear(s.turn(left,-9.319,Math.PI/2),8.601,2.8,5.13)
  rear(s.turn(2.219,back),8.354,3.695,5.8)
}
