import {Section} from './construction'
import {ALUMINUM,type Batch,type XYZ} from './mesh'
import {parkviewGrid as grid} from './surveySites'
import {parkviewField as field} from './parkviewSite'
import {courtPaving} from './highBayPaving'

const level=(u:number,v:number)=>field.level(u,v)!

// Bend the ends of the low stainless loops right down into the concrete.
function loop(s:Section,u:number,v:number,angle:number){
  const t=s.turn(u,v,angle),r=.073,y=level(u,v)+.786
  const steel='#aaa9a1'
  t.pipe([-.336,y,0],[.336,y,0],.019,steel)
  for(const k of [-1,1]){
    let p:XYZ=[k*.336,y,0]
    for(let i=1;i<=4;i++){
      const a=i*Math.PI/8
      const q:XYZ=[k*(.336+r*Math.sin(a)),y-r*(1-Math.cos(a)),0]
      t.pipe(p,q,.019,steel)
      p=q
    }
    const x=u+k*.409*Math.cos(angle),z=v+k*.409*Math.sin(angle)
    const h=level(x,z)
    s.post(x,h-.019,z,.019,y-r-h+.022,steel,7,.019,ALUMINUM)
    s.post(x,h-.008,z,.057,.022,'#827e74',8,.052,ALUMINUM)
  }
}

// The end-wall photograph shows a yellow hydrant at the bend and a low
// green pipe behind the ground cover. Position and paint are approximate.
function fixtures(s:Section){
  const gold='#d9ab34',nut='#997935',green='#406c66',dark='#385652'
  const u=-27.184,v=-2.859,h=level(u,v),t=s.turn(u,v)
  t.post(0,h-.163,0,.113,1.068,gold,12,.104,ALUMINUM)
  for(const y of [.097,.826])t.post(0,h+y,0,.142,.052,gold,12,.141,ALUMINUM)
  t.post(0,h+.91,0,.119,.061,gold,12,.047,ALUMINUM)
  t.post(0,h+.971,0,.042,.042,nut,5)
  for(const k of [-1,1]){
    t.pipe([.042*k,h+.638,0],[.181*k,h+.638,0],.061,gold,9)
    t.pipe([.164*k,h+.638,0],[.204*k,h+.638,0],.075,nut,9,.053)
  }
  t.pipe([0,h+.539,0],[0,h+.539,-.178],.083,gold,10)
  t.pipe([0,h+.539,-.142],[0,h+.539,-.188],.095,nut,10,.072)

  const x=-24.51,z=-.991,end=z+.688,y=level(x,z)+.786
  for(const a of [z,end]){
    const ground=level(x,a)
    s.post(x,ground-.138,a,.083,y-ground-.043,green,10,.083,ALUMINUM)
    s.post(x,y-.266,a,.117,.042,dark,10,.117,ALUMINUM)
  }
  let p:XYZ=[x,y-.187,z]
  for(let k=1;k<=10;k++){
    const a=k*Math.PI/10
    const q:XYZ=[x,y-.187+.266*Math.sin(a),z+.344*(1-Math.cos(a))]
    s.pipe(p,q,.086,green,9)
    p=q
  }
  s.post(x,y+.023,z+.348,.062,.157,dark,8)
  s.post(x,y+.169,z+.348,.112,.029,'#7c4741',9,.112,ALUMINUM)
  for(const x of [-.725,-1.206,-1.684])loop(s,x,-14.579,Math.PI/2)
  for(const x of [-21.225,-20.177])loop(s,x,-3.101,0)
}

export function parkviewCourt(g:Batch){
  const s=new Section(g,grid),mark=courtPaving(s,field)
  // Score lines stop at the bedding strips and both sets of stair nosings.
  for(const u of [11.64,13.57,15.61])
    mark([u,u<12?-23.38:u<14?-24.462:-22.587],[u,-18.179])
  mark([10.674,-20.375],[17.783,-20.375])
  mark([11.055,-19.664],[17.783,-19.664],.01)
  for(const u of [1.187,3.394,5.609,7.828,10.046,11.529,13.575,15.621])
    mark([u,u<11?-14.254:-16.162],[u,u<13.74?-13.135:-12.83])
  mark([11.386,-14.278],[17.796,-14.278])
  mark([-2.61,-14.996],[-2.61,-5.878])
  for(const v of [-13.112,-10.834,-8.675,-7.174])mark([-4.619,v],[1.113,v])
  for(const u of [-11.64,-9.84,-8.046,-6.249,-4.64,-.489])
    mark([u,-7.17],[u,u< -10?-2.061:-5.885])
  mark([-15.789,-7.188],[-13.702,-7.188])
  mark([-13.659,-5.867],[-9.884,-5.867])
  mark([-12.829,-3.921],[-9.766,-3.921])
  for(const u of [-25.91,-24.143,-22.367,-20.62,-18.656,-16.721,-14.786,-12.85])
    mark([u,-3.16],[u,-2.05])
  for(const z of [-1.68,.368,1.973,7.801])mark([-22.308,z],[-20.657,z])
  for(let u=-20.48;u<13;u+=3.124)mark([u,8.912],[u,11.804],.018)
  mark([-20.471,10.25],[14.201,10.25],.012)
  fixtures(s)
}
