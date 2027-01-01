import {Section} from './construction'
import {ALUMINUM, GLASS, HALL_GLASS, SANDED, type Batch} from './mesh'
import {
  ballroom,bistro,clubFloor,entryHalf,entryGlass,entryU,frame,gardenGlass,hallHip,
  ivory,linkSoffit,memorial,sill,steel,trim,westHip,
} from './universityClubPlan'

const jamb='#272623'
const pane='#506164'

// A single reflective sheet behind actual pressure plates keeps the garden
// visible through both sets of doors. At distance the plates remain in place
// on an opaque window so that the proportions of the openings do not change.
function sheet(t:Section,film:Batch|undefined,a:number,b:number,lo:number,y:number,v:number){
  if(film)new Section(film,t.grid).face(a,b,lo,y,v,pane,GLASS)
  else t.face(a,b,lo,y,v,pane,HALL_GLASS)
}

function door(t:Section,film:Batch|undefined,top:number,detail:boolean,foyer=false){
  const y=clubFloor,d=.942,half=foyer?entryHalf:1.713
  const transom=foyer?16.561:16.355,lintel=16.173
  sheet(t,film,-half,half,y+.028,top,-.028)
  for(const side of [-1,1]){
    for(const x of [d,half-.032])t.box(x*side,(y+top)/2,-.01,.068,top-y,.106,frame,ALUMINUM)
    t.box(side*.033,(y+lintel)/2,.005,.065,lintel-y,.104,jamb,ALUMINUM)
    t.box(side*d/2,y+.093,.009,d,.182,.104,jamb,ALUMINUM)
    t.box((half+d)*side*.5,y+.643,-.012,half-d,.057,.117,steel,ALUMINUM)
    if(!detail)continue
    const u=side*.135
    t.pipe([u,y+.763,.157],[u,y+1.212,.157],.017,steel,7)
    for(const h of [y+.778,y+1.191])t.pipe([u,h,.039],[u,h,.157],.016,steel,6)
    t.box(side*.475,y+.988,-.138,.731,.051,.066,sill,ALUMINUM)
    t.box(side*.745,lintel-.095,-.082,.271,.076,.114,steel,ALUMINUM)
    for(const h of [y+.285,y+1.854])t.box(side*(d-.048),h,.043,.017,.121,.03,sill,ALUMINUM)
  }
  for(const h of [y+.033,transom,top-.031])t.box(0,h,0,half*2,.059,.105,frame,ALUMINUM)
  t.box(0,lintel,.006,foyer?half*2:2*d,.085,.133,jamb,ALUMINUM)
  t.box(0,y+.024,.04,d*2,.037,.25,sill,ALUMINUM)
}

type Front={section:Section,width:number,bays:number,pier:number,head:number,detail:boolean,film?:Batch}
function glazing(f:Front,doors=-1,blank=-1){
  const {section:t,width,bays,pier,head,film,detail}=f
  const step=(width-pier)/bays,y=clubFloor+.049,top=head-.079,z=-.269
  const high=head>17.33,bar=top-(high?.611:.563)
  t.block(0,width,10.94,y-.053,-.518,-.26,ivory,SANDED)
  t.block(0,width,top,head+.019,-.471,-.203,trim,SANDED)
  for(let i=0;i<=bays;i++){
    const x=i*step
    t.block(x,x+pier,10.914,head+.009,-.537,0,ivory,SANDED)
    if(i===bays)break
    const l=x+pier,r=x+step,w=r-l,c=(l+r)/2
    if(blank===i){
      t.block(l,r,y-.054,top,-.463,-.211,ivory,SANDED)
      continue
    }
    if(i===doors){
      door(t.turn(c,z),film,top,detail)
      for(const k of [-1,1])t.box(c+k*(1.713+w/2)*.5,(top+y)/2,z,w/2-1.711,top-y+.109,.25,ivory,SANDED)
      continue
    }
    sheet(t,film,l,r,y,top,z)
    t.block(l,r,y-.122,y,-.515,-.116,trim,SANDED)
    for(const h of [y+.03,bar,top-.03])t.box(c,h,z+.016,w,.056,.108,jamb,ALUMINUM)
    for(const a of [l+.028,c,r-.028])t.box(a,(y+top)/2,z+.011,.049,top-y,.091,frame,ALUMINUM)
    if(high)t.box(c,y+.627,z+.022,w,.063,.11,frame,ALUMINUM)
    if(!detail)continue
    t.box(c,y-.019,z+.08,w,.035,.183,sill,ALUMINUM)
    for(const a of [l+.072,r-.072])t.box(a,(y+top)/2,z+.029,.016,top-y,.062,'#736e63',ALUMINUM)
  }
}

export function clubGlazing(s:Section,film:Batch|undefined,detail:boolean){
  const half=Math.PI/2,main=ballroom,west=bistro
  const hall={head:hallHip.soffit,pier:.742,detail,film}
  // Three pairs of tall panes face the ceremony lawn. The east return
  // stops short at the opaque kitchen. The west runs towards the stair.
  glazing({...hall,section:s.turn(main.right,main.back,Math.PI),width:main.right-main.left,bays:3})
  glazing({...hall,section:s.turn(main.left,main.back,half),width:10.678,bays:2})
  glazing({...hall,section:s.turn(main.right,-11.971,-half),width:5.352,bays:1})
  s.block(main.left,main.left+.531,11.083,hallHip.soffit,main.back+10.678,gardenGlass,ivory,SANDED)
  s.block(main.right-.511,main.right,11.083,hallHip.soffit,-11.971,-1.175,ivory,SANDED)
  const b={head:westHip.soffit,pier:.627,detail,film}
  glazing({...b,section:s.turn(west.left,west.front),width:memorial.left-west.left,bays:2})
  glazing({...b,section:s.turn(west.right,west.back,Math.PI),width:west.right-west.left,bays:3},1)
  glazing({...b,section:s.turn(west.left,west.back,half),width:west.front-west.back,bays:3},-1,1)
  s.block(west.right-.5,west.right,11.314,westHip.soffit,west.back,gardenGlass,ivory,SANDED)
  door(s.turn(entryU,entryGlass),film,linkSoffit,detail,true)
  door(s.turn(entryU,gardenGlass,Math.PI),film,linkSoffit,detail,true)
}
