import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,GLASS,GLAZED_TILE, LIGHT} from './mesh'
import {check,cream,baseboard,ink,greyGlass,straw,seal,graphite,sconce} from './studentDetails'

export function shopfront(s:Section,a:number,b:number,floor:number,head:number,z:number,
                          count:number,detail:boolean,doors=-1,metal=graphite,height=2.293,glazing=GLASS){
  const w=(b-a)/count,high=floor+height,H=head-floor
  const cut=doors<0?-12:doors
  if(!detail){
    s.face(a,b,floor,head,z,greyGlass,glazing,count,head-floor>3?2:1)
    return
  }
  for(let i=0;i<count;i++){
    const x=a+w*i,u=x+w*.5
    const jamb=i===cut||i===cut+1
    const dark=i%3===0?'#2d3d48':'#374755'
    const q=z-(jamb?.045:0)
    s.face(x,x+w,floor+.021,high,q,dark,glazing)
    if(head>high+.07)s.face(x,x+w,high,head,z,greyGlass,glazing)
    if(jamb){
      const sign=i===cut?1:-1
      for(const k of [1,-1])s.box(u+k*(.5*w-.043),floor+.5*height,q+.054,.076,height,.118,metal,ALUMINUM)
      for(const [y,h] of [[floor+.083,.165],[high-.054,.109]])s.box(u,y,q+.046,w-.077,h,.117,metal,ALUMINUM)
      const at=u+sign*(w*.5-.168)
      s.pipe([at,floor+.793,q+.203],[at,floor+1.182,q+.203],.018,cream,7)
      for(const h of [.81,1.161])s.pipe([at,floor+h,q+.111],[at,floor+h,q+.199],.016,cream,6)
      s.box(at,floor+1.353,q+.113,.088,.061,.026,seal)
    }else s.box(u,floor+.056,z+.046,w,.102,.091,metal,ALUMINUM)
  }
  for(let i=0;i<=count;i++){
    const x=a+w*i
    const size=i===0||i===count?.105:.067
    s.box(x,floor+.5*H,z+.061,size,H,.144,metal,ALUMINUM)
    if(i%2===0)s.box(x,floor+.5*H,z+.131,size-.019,H,.023,'#949392',ALUMINUM)
  }
  for(const y of [head,high])s.box((a+b)/2,y,z+.05,b-a,.086,.136,metal,ALUMINUM)
}

export function arcade(s:Section,w:number,n:number,floor:number,h:number,detail:boolean,
                       depth=1.46,pier=.807,name=straw){
  const module=w/n
  const top=floor+2.73
  s.block(0,w,top,h,-depth,0,name,BUFF_BLOCK)
  for(let i=0;i<=n;i++){
    const x=module*i
    const a=Math.max(0,x-pier/2),b=Math.min(x+pier/2,w)
    s.block(a,b,floor-.105,floor+.61,-depth,0,baseboard,BUFF_BLOCK)
    s.block(a,b,floor+.61,top,-depth,0,name,BUFF_BLOCK)
    if(!detail||i===n)continue
    check(s,x+pier*.5,x+module-pier*.5,top)
    if(i)sconce(s,x,floor+2.418)
    s.box(x+module/2,top-.023,-depth*.5,.329,.04,.263,'#dbb77c',LIGHT)
  }
}
export function pilasterBase(s:Section,x:number,v:number,w:number,d:number,base:number){
  s.box(x,base+.362,v,w+.095,.728,d+.095,baseboard,GLAZED_TILE)
  for(const y of [.089,.614])s.box(x,base+y,v,w+.112,.047,d+.112,ink,ALUMINUM)
}

// Shaded doors along Pacific Ballroom. The wider centre bays have
// operable paired doors on both ends of the glass run.
export function ballroomDoors(s:Section,ground:number,detail:boolean){
  const courses=[
    [17.242,21.919],[23.338,28.015],[29.434,37.054],[38.578,46.199],
    [47.722,55.342],[56.866,64.486],[66.009,70.689],[72.105,76.775],
  ]
  let start=15.868
  const head=-1.914
  for(const [a,b] of courses){
    const t=s.turn(start,0)
    t.block(0,a-start,ground-.1,ground+.791,-.61,0,baseboard,BUFF_BLOCK)
    t.block(0,a-start,ground+.791,head,-.61,0,straw,BUFF_BLOCK)
    if(detail){
      sconce(s,(start+a)/2,-2.714)
      for(const y of [ground+.82,ground+1.906])t.box((a-start)/2,y,.011,a-start,.103,.031,seal,GLAZED_TILE)
    }
    const n=b-a<5?4:7
    shopfront(s,a,b,ground,head,-.301,n,detail,n===4?1:2,'#2f4063',2.37)
    if(detail){
      check(s,a,b,head)
      s.lid(a,b,-.393,.061,ground+.013,baseboard)
      for(const x of [a,b])s.box(x,(ground+head)/2,-.195,.047,head-ground,.384,cream)
    }
    start=b
  }
  s.block(start,78.147,ground-.1,head,-.562,0,straw,BUFF_BLOCK)
  s.block(15.868,78.147,head,-.612,-.818,0,straw,BUFF_BLOCK)
}
