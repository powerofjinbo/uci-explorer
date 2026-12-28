// Fixtures between the ground-floor brick piers, the lawn and Ring Mall.
import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED} from './mesh'
import {plazaPiers,plazaStation} from './gatewayHumanitiesPlan'
import {gatewayBeds,hg} from './humanitiesMallGateway'
import {mallGrade} from './humanitiesMallSite'
import {course} from './humanitiesMallWalls'
import {bin,stoneRing} from './humanitiesMallFurniture'
import {bankPath,frontBed,wingBed,wingFoot} from './humanitiesMallApproach'
import {mid,northRing,planterLip,southRing} from './humanitiesMallSouth'
import {type Station} from './humanitiesMallPlan'

const stone='#cbbda6',concrete='#c5bdaf',grey='#989083',metal='#464945'
function rib(s:Section){
  // Pale bands traverse the roadway from the tree strip to the south
  // bank. Their azimuth changes gradually past the side entrance.
  for(let i=1;i<northRing.length-1;i++){
    course(s,[northRing[i],mid[i],southRing[i]],.591,-.009,.008,stone,EXPOSED)
  }
  course(s,southRing,.531,-.019,.012,stone,EXPOSED)
  course(s,bankPath,.209,-.176,.029,stone,EXPOSED)
  course(s,planterLip,.136,-.179,.055,'#c4b59d',SANDED)
  course(s,frontBed,.174,-.216,.056,stone,SANDED)
  const east=[15.757,18,24,30,36,42,wingFoot].map((v):Station=>[wingBed,v,mallGrade.level(wingBed,v)!])
  course(s,east,.117,-.172,.048,stone,SANDED)
  for(const x of [-61.643,-60.838])bin(s.turn(x,79.016),mallGrade.level(x,79.016)!)
}
function recycle(s:Section,y:number){
  for(const k of [-1,1]){
    const x=k*.429
    s.box(x,y+.439,0,.805,.921,.796,'#a89c86',EXPOSED)
    s.box(x,y+.9,0,.799,.009,.79,'#81796b')
    s.box(x,y+.957,0,.778,.111,.772,k<0?'#705f45':'#365888',ALUMINUM)
    s.box(x,y+.986,.39,.431,.086,.017,'#363739')
    s.box(x,y+.709,.403,.207,.168,.023,'#bcb5a5')
  }
}
function cafe(s:Section,y:number){
  s.post(0,y-.034,0,.258,.094,metal,8,.203)
  s.post(0,y+.06,0,.045,.642,grey,6,.042,ALUMINUM)
  s.post(0,y+.701,0,.369,.061,metal,14,.376)
  for(const sign of [-1,1]){
    const chair=s.turn(.668*sign,0,sign*Math.PI/2)
    for(const x of [-.204,.204]){
      for(const z of [-.161,.159])chair.pipe([x,y,z*1.31],[x,y+.43,z],.021,metal)
      chair.pipe([x,y+.41,-.171],[x,y+.856,-.231],.019,metal)
    }
    chair.box(0,y+.431,0,.443,.046,.412,metal)
    for(const x of [-.151,-.076,0,.076,.151])chair.pipe([x,y+.46,-.175],[x,y+.848,-.231],.014,metal)
    chair.box(0,y+.851,-.231,.452,.043,.038,metal)
  }
}
function arrival(s:Section){
  // Low cast benches run out from the piers. The long ends remain open
  // for the two paths through the loggias on either side of the passage.
  for(const t of plazaPiers){
    const [u,v]=hg(plazaStation(t)),q=hg(plazaStation(t+.035))
    const p=s.turn(u,v,Math.atan2(q[1]-v,q[0]-u))
    p.block(-.358,.358,-.293,.361,-.055,2.376,concrete,EXPOSED)
    p.block(-.354,.354,.361,.388,-.055,2.376,'#d1c9ba',SANDED)
  }
  for(const [t,d] of [[11.14,-1.091],[14.149,-1.776],[26.894,-1.334],[29.986,-1.362]]){
    const [u,v]=hg(plazaStation(t,d)),[x,z]=hg(plazaStation(t+.05,d))
    cafe(s.turn(u,v,Math.atan2(z-v,x-u)),mallGrade.level(u,v)!)
  }
  const bins=(u:number,v:number,a:number)=>recycle(s.turn(u,v,a),mallGrade.level(u,v)!)
  bins(-28.109,47.023,.015)
  bins(-50.668,14.152,Math.PI)
  // Blue wayfinding panel facing the garden walk below the round piers.
  const p=s.turn(-39.597,44.613,-.427)
  const y=mallGrade.level(-39.597,44.613)!
  p.post(0,y-.052,0,.048,2.486,grey,7,.048,ALUMINUM)
  p.box(0,y+2.089,0,.366,.624,.068,'#285686')
  p.box(0,y+2.235,0,.326,.12,.076,'#d6d5ce')
  p.box(0,y+2.091,0,.282,.035,.079,'#bcc4c6')
}
export function gatewayCourt(s:Section){
  for(const well of gatewayBeds)stoneRing(s,well)
  rib(s)
  arrival(s)
}
