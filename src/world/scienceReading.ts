import { type Section } from './construction'
import {
  GLASS, COATED_GLASS, SANDSTONE, ALUMINUM, WOOD, LIGHT, GRANITE, LOUVER, shade,
} from './mesh'
import {
  slate, tile, cap, ink, roof, join, curtain, heights, zinc, lime, ivory, plum,
} from './sciencePlan'

// The stacks stop well short of the three-storey folded windows. There is
// open space in front of the floor edges. The slope of each light changes
// the reflected sky and the depth of the shadow below the lintel.
const metal='#637178', pewter='#a6abad', varnish='#ab8261'
const bindings=['#613a33','#b79c71','#52686e','#666b58','#a45339','#827054','#c2b99b']
function stacks(s:Section,x:number,y:number,v:number,n:number){
  const w=2.269,h=2.134
  s.box(x,y+h*.5,v,w,h,.369,'#776c59',WOOD)
  for(let k=0;k<6;k++){
    const z=v+.328
    s.box(x,y+.071+k*.39,z-.076,w,.045,.392,varnish,WOOD)
    if(k===5)continue
    for(let j=0;j<6;j++){
      const random=(k*712+j*97+n*613)%89
      const d=.219+.117*random/89
      const u=x-w*.5+.217+j*.368
      s.box(u,y+.093+k*.39+d*.5,z,.351,d,.154,bindings[random%7])
    }
  }
  for(const q of [x-w*.5,x+w*.5])s.box(q,y+h*.5,v+.08,.068,h,.60,varnish,WOOD)
}
function table(s:Section,x:number,y:number,v:number,shift:number){
  s.box(x,y+.746,v,2.605,.062,.84,'#cab496',WOOD)
  for(const sign of [-1,1]){
    s.box(x+sign*1.09,y+.369,v,.081,.74,.697,'#79756b')
    const k=x+sign*.642,z=v-.56-shift
    s.box(k,y+.427,z,.483,.077,.534,'#4e6065')
    s.box(k,y+.746,z-.201,.491,.514,.072,'#6e786d')
    s.post(k,y,z,.063,.417,ink,6)
  }
  s.box(x+.431,y+1.034,v,.621,.381,.071,ink)
  s.box(x+.431,y+.885,v-.081,.062,.221,.215,slate)
}

function readingFloors(s:Section,w:number){
  s.face(-w,w,join,roof,-6.931,'#a29684')
  for(let i=3;i<6;i++){
    const y=heights[i],h=heights[i+1]
    const ceiling=h-.293
    s.box(0,y-.143,-4.492,2*w,.327,4.983,'#a89a85')
    s.box(0,y-.062,-1.981,2*w,.215,.119,zinc,ALUMINUM)
    s.box(0,ceiling-.042,-4.508,2*w,.096,5.057,'#d6cebd')
    const count=Math.floor(w/1.323)
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*(1.86*w/count)
      if(i!==5||j!==1)stacks(s,x,y,-6.114,j+3*i)
      else s.box(x,y+1.563,-6.677,1.811,2.982,.361,'#7e857d',LOUVER)
      const light=ceiling-.347
      s.box(x,light,-4.335,.19,.103,2.374,slate,ALUMINUM)
      s.box(x,light-.051,-4.335,.153,.052,2.316,'#ffeccc',LIGHT)
      for(const v of [-5.32,-3.348])s.post(x,light,v,.011,.323,slate,5)
      if(i===3||j!==(i-3)%3)table(s,x,y,-3.413,.048*((i*17+j*27)%7))
    }
    if(i<5){
      for(let j=0;j<=6;j++)s.post(-w+2*w*j/6,y,-2.121,.034,1.083,metal,6)
      for(const h of [.237,.708,1.049])s.box(0,y+h,-2.121,2*w,.056,.051,pewter,ALUMINUM)
    }
  }
  for(const sign of [-1,1]){
    s.box(sign*(w-.169),22.127,-3.614,.354,11.795,6.31,'#a99a83',SANDSTONE)
    s.box(sign*(w-.179),22.056,-2.089,.498,11.711,.433,'#b4a995')
  }
}

// The crease of each folded pane is carried through the bottom and top
// closures. The fascia runs straight, leaving a scalloped ceiling behind it.
export function folds(s:Section,film:Section|undefined,half:number,teeth=3){
  const w=half-.693, n=teeth*2, dx=2*w/n
  const head=27.526
  for(const sign of [-1,1]){
    s.box(sign*(half-.347),(roof+join)*.5,-.737,.695,roof-join,1.474,lime,SANDSTONE)
  }
  s.box(0,(roof+head)*.5,-.84,2*w+.013,roof-head,1.68,ivory,SANDSTONE)
  s.box(0,head-.046,-.868,2*w,.095,1.729,'#978e81')
  s.box(0,join-.173,-.613,2*half+.338,.519,1.665,'#71443d',GRANITE)
  s.box(0,join+.073,-.59,2*half+.373,.067,1.72,'#926154',GRANITE)
  if(film){
    readingFloors(s,w)
    s.box(0,join+.022,-1.154,2*w,.143,2.353,plum,GRANITE)
    s.box(0,roof-.331,-1.257,2*w,.317,2.524,tile,SANDSTONE)
    for(let i=0;i<13;i++)s.box((i-6)*half/6,join-.183,.228,.012,.417,.012,'#513b37')
  }
  for(let i=0;i<n;i++){
    const x=-w+i*dx,v=i%2?-.126:-.838
    const dz=i%2?-.712:.712
    const angle=Math.atan2(dz,dx),l=Math.hypot(dx,dz)
    const a=s.turn(x,v,angle)
    if(film)film.turn(x,v,angle).face(0,l,join+.066,head-.016,-.021,'#4a687a',COATED_GLASS)
    else a.face(0,l,join,head,0,curtain,GLASS,1,3)
    if(film){
      for(let j=0;j<7;j++){
        const y=join+.124+j*(head-join-.209)/6
        a.box(l/2,y,-.043,l+.055,.061,.148,metal,ALUMINUM)
        a.box(l/2,y-.008,.031,l,.029,.024,pewter,ALUMINUM)
      }
      if(!(i%2)){
        s.box(x+.052,(head+join)*.5,v-.086,.083,head-join,.351,ink)
        for(let k=1;k<3;k++)s.box(x+.058,heights[k+3],-1.493,.141,.168,1.274,metal)
      }
    }
    const size=i%2?.137:.083
    s.box(x,(head+join)*.5,v-.049,size,head-join,.247,metal,ALUMINUM)
    if(film)s.box(x,(head+join)*.5,v+.081,size*.68,head-join,.031,shade(pewter,.87),ALUMINUM)
  }
  s.box(w,(head+join)*.5,-.887,.093,head-join,.247,metal,ALUMINUM)
  if(film){
    for(const x of [-w,0,w])s.box(x,27.894,-.537,.096,.052,1.137,cap,ALUMINUM)
  }
}
