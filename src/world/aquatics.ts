import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,EXPOSED,LIGHT,SANDED,shade,type Batch,type XYZ} from './mesh'
import {crawfordHallGrid} from './surveySites'
import {deckN,deckS,grounds} from './crawfordGrade'
import {bulkhead,coping,divider,eastSeats,floorY,lampBanks,left,north,poolU,poolV,right,
  scoring,shadeTent,south,spares,tiers,water} from './aquaticsPlan'

const white='#eceee8',rail='#bbc4c8',blue='#234578',navy='#173564',steel='#87919b'
const plaster='#e1e4df',tile='#31536e',gray='#b7ad9e'
function deck(s:Section,detail:boolean){
  for(const {a,b,c,finish} of grounds.faces){
    if(finish!=='step'||a[2]<deckN||a[2]>deckS||a[1]===water)continue
    s.g.tri(s.at(...a),s.at(...b),s.at(...c),plaster,CONCRETE)
  }
  // A narrow overflow gutter follows the lip. The dark tile return
  // extends below the moving surface, especially at the ladder cutouts.
  for(const [a,v,b,d] of [[left,north,right,north],[right,north,right,south],
    [right,south,left,south],[left,south,left,north]]){
    const t=s.turn((a+b)/2,(d+v)/2,Math.atan2(d-v,b-a)),w=Math.hypot(a-b,d-v)
    t.block(-w/2,w/2,water-.415,coping-.069,-.11,.009,tile)
    t.box(0,coping-.051,-.05,w+.122,.116,.133,white,SANDED)
    t.box(0,coping-.011,-.182,w,.03,.13,'#989fa0',ALUMINUM)
    if(!detail)continue
    for(const k of [-.237,-.194,-.151])t.box(0,coping+.009,k,w,.011,.017,white)
    const n=Math.ceil(w/2.416)
    for(let i=1;i<n;i++){
      const x=w*(i/n-.5)
      t.box(x,coping-.023,-1.415,.012,.057,2.331,'#a1a29c')
    }
  }
  // Far aerial views keep an opaque pool below the higher-detail film.
  s.lid(left-.02,right+.02,north-.02,south+.02,water-.066,'#189dba')
  const span=Math.abs(south-north)
  s.box(bulkhead,water-.168,poolV,divider,.969,span-.092,'#e1e2d8',SANDED)
  for(const k of [-1,1]){
    const x=bulkhead+k*(divider/2-.09)
    s.box(x,water+.318,poolV,.113,.058,span-.144,rail,ALUMINUM)
    for(let j=0;j<8;j++)s.box(x+k*.083,water+.042,poolV+(j-3.5)*2.736,.021,.247,.206,blue)
  }
  if(!detail)return
  for(let i=-5;i<=5;i++)s.box(bulkhead,water+.319,poolV+i*2.008,divider-.32,.012,.022,'#7b888a')
  for(let i=-3;i<=3;i++){
    const v=poolV+3.279*i
    s.box(bulkhead,water+.335,v,.53,.049,.739,'#a3a698',ALUMINUM)
    s.box(bulkhead-.032,water+.371,v,.396,.031,.587,'#606a74')
    for(const k of [-1,1])s.box(bulkhead-.032,water+.395,v+k*.181,.353,.033,.031,rail)
  }
  // Access ladders, deck anchor plates and joints in the perimeter.
  for(const [u,v,t] of [[-32.94,north,0],[-14.77,north,0],[8.686,north,0],[20.56,north,0],
    [-33.63,south,Math.PI],[-14.82,south,Math.PI],[11.067,south,Math.PI],[20.522,south,Math.PI]]){
    const f=s.turn(u,v,t)
    for(const x of [-.271,.271]){
      const path:XYZ[]=[[x,coping,-.813],[x,coping+.284,-.813],[x,coping+.639,-.436],[x,coping+.691,-.241],
        [x,coping+.691,-.078],[x,coping+.627,.062],[x,coping+.521,.112],[x,water-.49,.112]]
      for(let i=1;i<path.length;i++)f.pipe(path[i-1],path[i],.026,rail,7)
      f.post(x,coping-.049,-.813,.068,.061,steel,10,.055,ALUMINUM)
    }
    f.box(0,water-.052,.121,.58,.072,.195,steel,ALUMINUM)
  }
  for(let i=-6;i<=6;i++){
    const u=poolU+4.707*i
    for(const [a,b] of [[-63.444,deckN],[deckS,-27.734]])s.box(u,floorY+.008,(a+b)/2,.017,.023,b-a,'#857764')
  }
}

// A regulation-size floating goal in each end of the two playing areas.
// The cord net tapers back to a floating rail, leaving the mouth open.
function goal(s:Section,detail:boolean){
  const h=water+.944
  for(const k of [-1,1]){
    const x=k*1.534
    s.box(x,water+.423,0,.082,1.075,.091,white)
    s.box(x,water+.062,-.346,.14,.213,1.074,white)
    s.box(x,water+.047,-.715,.095,.156,.518,blue)
    s.pipe([x,h-.029,-.015],[x,water+.067,-.847],.025,rail,6)
  }
  s.box(0,h,0,3.146,.083,.09,white)
  s.box(0,water+.066,-.852,3.15,.098,.115,steel,ALUMINUM)
  if(!detail)return
  for(let i=1;i<22;i++){
    const x=3.04*(i/22-.5)
    s.pipe([x,h-.019,-.022],[x,water+.096,-.842],.0054,'#748187',3)
  }
  for(let i=1;i<8;i++){
    const a=i/8,v=-.021-.823*a,y=h-.033-a*.806
    s.pipe([-1.535,y,v],[1.535,y,v],.0052,'#849299',3)
    for(const x of [-1.535,1.535])s.pipe([x,y,v],[x,y,-.023],.0052,'#758289',3)
  }
}
// Separate frames are stored against the north fence and nested
// at the west end. Their lower tubes sit directly on the concrete.
function rack(t:Section){
  for(const x of [-1.54,1.54]){
    t.box(x,floorY+.571,0,.077,1.031,.091,white)
    t.box(x,floorY+.062,-.402,.127,.127,1.044,white)
    t.pipe([x,floorY+1.003,-.036],[x,floorY+.083,-.889],.029,rail)
  }
  t.box(0,floorY+1.068,0,3.164,.082,.093,white)
  t.box(0,floorY+.082,-.864,3.139,.067,.077,rail,ALUMINUM)
}
function lines(s:Section,detail:boolean){
  if(detail){
    for(const [u,v] of spares)rack(s.turn(u,v))
    for(const x of [-40.483,-40.91])rack(s.turn(x,-47.962,-Math.PI/2))
  }
  const ranges=[[left+.09,bulkhead-divider*.5],[bulkhead+divider*.5,right-.09]]
  for(const [a,b] of ranges){
    for(const [x,side] of [[a+1.106,-1],[b-1.18,1]])goal(s.turn(x,poolV,side*Math.PI/2),detail)
    for(const side of [-1,1]){
      const v=poolV+side*10.028,y=water+.032,n=detail?43:1
      for(let i=0;i<n;i++){
        const tint=(i<4||i>=n-4)&&detail?'#317c80':i%2?white:blue
        s.pipe([a+(b-a)*i/n,y,v],[a+(b-a)*(i+1)/n,y,v],.058,tint,detail?5:4)
      }
    }
  }
}

// Cast-in-place footings support two banks of eight stadium lights.
// The lower and upper crossbars are set out from distinct return bands.
function masts(s:Section,detail:boolean){
  for(const [u,v] of lampBanks){
    const t=s.turn(u,v,Math.PI)
    t.post(0,-3.44,0,.324,1.363,gray,10,.286,EXPOSED)
    t.post(0,-2.079,0,.208,17.221,steel,detail?12:6,.086,ALUMINUM)
    t.box(0,-.387,.184,.398,1.41,.291,'#7b8487',ALUMINUM)
    if(detail){
      t.post(0,-2.11,0,.264,.093,rail,10,.264,ALUMINUM)
      t.pipe([-.145,-1.56,.029],[-.099,13.949,.054],.018,steel)
      for(const x of [-.185,.185])t.box(x,-.387,.334,.022,1.292,.027,rail)
    }
    for(const h of [14.263,15.126]){
      t.box(0,h,0,3.422,.107,.129,steel,ALUMINUM)
      for(const x of [-1.446,-.482,.482,1.446]){
        const uv=x/13.31
        t.pipe([x,h,-.187],[x+uv,h-.103,.267],.124,'#757a7d',detail?10:6,.308)
        t.pipe([x+uv,h-.103,.259],[x+uv*1.02,h-.122,.322],.295,'#e0ded2',detail?10:6,.295)
        if(detail){
          t.box(x,h-.027,-.189,.185,.149,.141,'#4e5153',ALUMINUM)
          // Circular lenses cap the open ends of the tapered reflectors.
          // The bottom of each rim is tilted back towards the mast.
          const lens=(a:number)=>t.at(x+uv*1.02+.269*Math.cos(a),h-.122+.258*Math.sin(a),.324+.078*Math.sin(a))
          const middle=t.at(x+uv*1.02,h-.122,.324)
          for(let j=0;j<10;j++)t.g.tri(middle,lens(j*Math.PI/5),lens((j+1)*Math.PI/5),'#e9e9dc',LIGHT)
        }
      }
    }
  }
}

// All seating looks down local -v. Stepped cross aisles divide the
// long bank into four groups below Crawford's north balcony.
function bank(s:Section,w:number,depth:number,n:number,detail:boolean){
  const step=depth/n,rise=.273,h=floorY+.396
  for(let i=0;i<n;i++){
    const y=h+i*rise,v=(i+.57)*step
    s.box(0,y,v,w,.112,.306,'#d2d6d4',ALUMINUM)
    s.box(0,y-.059,v-.148,w,.113,.041,'#34619c')
    s.box(0,y-.362,v-step*.42,w,.057,step*.632,rail,ALUMINUM)
    if(detail)s.box(0,y-.202,v+.098,w,.211,.046,steel,ALUMINUM)
  }
  const top=h+(n-1)*rise+.91
  s.box(0,top-.479,depth-.007,w,.811,.048,blue)
  for(let j=0;j<=2;j++)s.pipe([-w/2,top-j*.382,depth],[w/2,top-j*.382,depth],.036,rail)
  const m=Math.ceil(w/2.056)
  for(let i=0;i<=m;i++){
    const x=w*(i/m-.5)
    s.pipe([x,floorY-.187,depth],[x,top,depth],.036,steel)
    s.pipe([x,floorY-.046,.052],[x,h+(n-1)*rise-.142,depth],.048,steel)
    if(detail){
      s.pipe([x,floorY-.058,depth],[x,h+(n-1)*rise-.155,depth*.93],.051,steel)
      for(let j=0;j<n;j++)s.box(x,h+j*rise-.267,(j+.57)*step,.073,.456,.112,steel,ALUMINUM)
    }
  }
  for(const x of [-w/2,w/2]){
    const mid=h+rise*(n-1)
    for(let j=0;j<2;j++)s.pipe([x,h+.239+j*.411,.1],[x,mid+.423+j*.411,depth],.026,rail)
    s.pipe([x,floorY-.044,.1],[x,h+.64,.1],.031,steel)
    if(detail)s.pipe([x,floorY-.041,depth],[x,h+.239,.127],.03,rail)
  }
}
function bleachers(s:Section,detail:boolean){
  for(const [a,b] of tiers)bank(s.turn((a+b)*.5,-27.463),b-a,4.881,7,detail)
  for(let i=1;i<tiers.length;i++){
    const u=tiers[i-1][1],b=tiers[i][0]
    for(let j=0;j<13;j++)
      s.box((u+b)/2,floorY+.136*(j+1),-27.337+j*.351,b-u-.068,.079,.355,rail,ALUMINUM)
  }
  for(const [a,b] of eastSeats)bank(s.turn(33.153,(a+b)/2,-Math.PI/2),b-a,2.681,4,detail)
}
function board(s:Section,text?:Inscriptions){
  const [a,b,v,z]=scoring
  const t=s.turn((a+b)*.5,(v+z)*.5,Math.PI/2),w=z-v
  for(const x of [-2.465,2.465]){
    t.box(x,-.364,0,.295,5.045,.25,'#485464',ALUMINUM)
    for(const k of [-1,1])t.box(x,-1.281,k*.131,.327,3.018,.036,'#677683',ALUMINUM)
    t.post(x,floorY-.34,0,.222,.54,gray,8,.219,EXPOSED)
  }
  t.box(0,1.651,0,w,2.937,.288,navy)
  t.box(0,3.109,0,w+.072,.073,.371,rail,ALUMINUM)
  for(const h of [.319,1.73,2.95])t.box(0,h,-.202,w-.357,.124,.146,steel,ALUMINUM)
  for(const x of [-1.111,1.173])t.box(x,1.69,.152,1.838,.968,.042,'#162336')
  t.box(0,.679,.159,2.475,.451,.04,'#0c1d31')
  t.box(0,2.39,.155,w-.278,.055,.019,'#dab85a')
  if(!text)return
  const gold='#f5cb58'
  for(const [x,label] of [[-1.109,'HOME'],[1.184,'GUEST']] as const){
    text.put(t.at(x,2.666,.164),t.grid.angle,label,1.081,.25,'#f3f1dc')
    text.put(t.at(x,1.705,.185),t.grid.angle,'0',.4,.641,gold)
  }
  text.put(t.at(0,.692,.21),t.grid.angle,'8:00',1.129,.319,gold)
  text.put(t.at(-2.806,1.761,.188),t.grid.angle,'UCI',1.057,.466,gold)
  for(const x of [-.479,0,.479])t.box(x,3.483,0,.04,.732,.04,rail,ALUMINUM)
}
function timing(s:Section,detail:boolean){
  const [a,b,v,z]=shadeTent,m=(a+b)/2,d=(v+z)/2
  for(const x of [a,m,b])for(const k of [v,z])s.post(x,floorY-.2,k,.042,3.313,steel,6,.042,ALUMINUM)
  for(const x of [(a+m)/2,(m+b)/2]){
    s.box(x,.298,d,m-a,.316,z-v,navy)
    const top=s.at(x,1.443,d)
    const ring=[[x-1.565,v],[x-1.565,z],[x+1.565,z],[x+1.565,v]].map(([u,b])=>s.at(u,.444,b))
    for(let i=0;i<4;i++)s.g.tri(top,ring[i],ring[(i+1)%4],'#2b4270')
    if(!detail)continue
    s.box(x,floorY+.756,d,2.372,.058,.757,plaster)
    for(const k of [-1,1])s.box(x+k*.933,floorY+.373,d,.055,.734,.673,steel,ALUMINUM)
    s.box(x,floorY+.827,d,.437,.056,.376,'#343846')
    s.box(x,floorY+1.006,d-.181,.436,.341,.024,shade(navy,.45))
  }
}

export function aquatics(g:Batch,text?:Inscriptions){
  const s=new Section(g,crawfordHallGrid),detail=!!text
  deck(s,detail)
  lines(s,detail)
  masts(s,detail)
  bleachers(s,detail)
  board(s,text)
  timing(s,detail)
}
