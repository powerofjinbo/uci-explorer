import type {XY} from './surveySites'

// u runs towards the southeast name wall. v faces the CNLM courtyard.
// The service drive is one full level below the two courtyard doors.
export const west=-12.31,east=15.31,north=-11.96,south=9.55
export const basement=.363,court=4.045,upper=7.785,eave=11.55
export const crown={u:-7.097,v:4.459,y:15.405}
export const stair={a:1.186,b:7.982,door:2.792,face:12.103}
export const tower={a:7.982,b:9.448,back:8.104,front:12.103,top:14.167}
export const rear={edge:-14.102,start:-6.545,end:.239,door:-.942}
export const quresheyOutline:XY[]=[
  [west,north],[east,north],[east,south],[tower.b,south],[tower.b,tower.front],
  [stair.a,stair.face],[stair.a,south],[west,south],
  [west,rear.end],[rear.edge,rear.end],[rear.edge,rear.start],[west,rear.start],
]

// Twelve-foot steel framing with three-foot folds in the fabric.
export const x0=-.428,z0=11.362,bay=3.6576
export const column=(i:number)=>x0+bay*i
export const row=(i:number)=>z0+bay*i
export const branches={library:3.478,garden:15.106,half:.947}
export const mainPosts:XY[]=[]
for(let j=0;j<=3;j++)for(let i=0;i<=4;i++){
  if((j===0&&i>0&&i<3)||(j===3&&i===4))continue
  // Where a narrow branch opens into the main pavilion the two
  // outside beams land on separate posts, keeping the opening clear.
  if(j===1&&i===4){
    for(const side of [-1,1])mainPosts.push([column(i),branches.garden+side*branches.half])
  }else if(j===3&&i===1){
    for(const side of [-1,1])mainPosts.push([branches.library+side*branches.half,row(j)])
  }else mainPosts.push([column(i),row(j)])
}
export const quresheyWalls:XY[][]=[
  quresheyOutline,...mainPosts.map(([x,z]):XY[]=>[
    [x-.062,z-.062],[x+.062,z-.062],[x+.062,z+.062],[x-.062,z+.062],
  ]),
]
