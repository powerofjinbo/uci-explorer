import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,PLINTH_BLOCK,SANDED} from './mesh'
import {corner,curtainBack,floor,frame,lowGlass,metal,nightGlass,portalBack,reveal,shed,sill,silver,west} from './phoenixPlan'
import {raked} from './phoenixSteel'

// White lettering sits directly on the entrance glass, with two small
// notices below. The colored blocks stand in for changing menu artwork.
function decals(s:Section,t:Inscriptions|undefined,x:number){
  const label=(u:number,y:number,title:string,w:number,h:number,ink='#fffbed')=>
    t?.put(s.at(u,y,.052),s.grid.angle,title,w,h,ink)
  const y=floor+1.463
  label(x+.032,y+.361,'P H O E N I X',.49,.116)
  label(x+.032,y+.27,'F O O D   C O U R T',.49,.071)
  for(let i=0;i<3;i++){
    const a=x-.324+i*.019,b=y+.273+.038*i
    s.g.tri(s.at(a,b+.069,.05),s.at(a+.088,b-.023,.05),s.at(a+.051,b+.006,.05),'#fffcf4')
  }
  for(const d of [-.161,.161]){
    const a=x+d
    s.face(a-.145,a+.145,y-.201,y+.197,.028,d<0?'#eddf9f':'#2786a0')
    s.face(a-.132,a+.132,y-.157,y+.164,.033,d<0?'#f8e9c2':'#f6f4e5')
    if(d<0){
      label(a,y+.093,'UCI Dining',.182,.046,'#243953')
      s.face(a-.121,a+.121,y-.013,y+.053,.039,'#cc574b')
      s.face(a-.121,a+.121,y-.124,y-.092,.039,'#36aed2')
    }else{
      label(a,y+.11,'Phoenix Food Court',.24,.038,'#283d53')
      for(let j=0;j<4;j++){
        const b=a+(j%2-.5)*.127,c=y+.029-Math.floor(j/2)*.096
        s.face(b-.032,b+.032,c-.021,c+.025,.038,['#ab3c32','#9c7037','#659e36','#b54031'][j])
        s.face(b-.046,b+.046,c-.045,c-.031,.038,'#2b4151')
      }
    }
  }
}

function doors(s:Section,x:number,w:number,t:Inscriptions|undefined,detail:boolean){
  const head=floor+2.133
  for(const u of [x-w,x+w])s.box(u,(floor+head)/2,.031,.059,head-floor,.127,silver,ALUMINUM)
  s.box(x,head+.017,.034,2*w+.026,.083,.121,silver,ALUMINUM)
  s.box(x,floor-.016,.063,2*w,.04,.256,silver,ALUMINUM)
  for(const side of [-1,1]){
    const a=x+side*w/2
    s.box(a,floor+.126,.031,w-.013,.252,.073,silver,ALUMINUM)
    s.box(x+side*.025,floor+1.024,.042,.044,2.016,.097,silver,ALUMINUM)
    if(!detail)continue
    s.box(a,head-.054,.041,w-.009,.073,.086,silver,ALUMINUM)
    s.box(a,floor+1.069,-.01,w-.04,.044,.037,metal,ALUMINUM)
    const u=x+side*.098
    s.pipe([u,floor+.818,.137],[u,floor+1.179,.137],.017,silver,7)
    for(const y of [.829,1.168])s.pipe([u,floor+y,.031],[u,floor+y,.145],.017,silver,6)
    for(const h of [.258,1.034,1.883])s.box(x+side*(w-.016),floor+h,.112,.024,.088,.036,frame,ALUMINUM)
    if(side<0)decals(s,t,a)
    else{
      s.face(a-.157,a+.157,floor+1.493,floor+1.566,.034,reveal)
      t?.put(s.at(a,floor+1.532,.039),s.grid.angle,'PULL',.127,.045,'#f8f5e8')
    }
  }
}

type Bay={u:number,v:number,angle:number,length:number,panes:number,start?:number}
function curtain(root:Section,film:Section|undefined,t:Inscriptions|undefined,
    bay:Bay,top:(u:number)=>number,tall:boolean){
  const {u,v,angle,length,panes,start}=bay
  const s=root.turn(u,v,angle),detail=!!(film||t)
  const f=film?.turn(u,v,angle)??s
  const base=floor+.407,w=length/panes
  const door=start===undefined?-1:(start+1)*w
  const part=(a:number,b:number)=>{
    if(b>a)s.block(a,b,3.051,base,-.203,.035,sill,PLINTH_BLOCK)
  }
  if(door>=0){
    part(0,door-w)
    part(door+w,length)
    doors(s,door,w,t,detail)
  }else part(0,length)
  const bands=tall?[base,6.107,7.138,8.173,9.208,10.241,11.27]:[base,6.176,7.248]
  for(let j=0;j<panes;j++){
    const l=w*j,r=l+w,lo=door>=0&&Math.abs(door-(l+r)/2)<w?floor:base
    const a=f.at(l,lo,0),b=f.at(r,lo,0),c=f.at(r,top(r),0),d=f.at(l,top(l),0)
    f.g.quad(a,b,c,d,nightGlass,GLASS,1,tall?6:3)
    if(film)f.g.quad(d,c,b,a,nightGlass,GLASS)
    for(const h of bands){
      const right=top(r),left=top(l)
      if(door>=0&&Math.abs(door-(l+r)/2)<w&&h<floor+2.219)continue
      if(h>=Math.max(left,right)-.025)continue
      const a=left<h?l+w*(h-left)/(right-left):l
      const width=(right<h?l+w*(h-left)/(right-left):r)-a
      if(width<.032)continue
      const heavy=h===8.173
      if(!detail&&!heavy)continue
      s.box(a+width/2,h,.009,width,heavy?.162:.042,heavy?.188:.066,heavy?frame:silver,ALUMINUM)
    }
  }
  for(let j=0;j<=panes;j++){
    const a=w*j,h=top(a),heavy=j===0||j===panes||j%3===1
    const lo=door>=0&&Math.abs(door-a)<w*1.1?floor+2.153:base
    if(!detail&&!heavy)continue
    s.box(a,(lo+h)/2,-.018,heavy?.089:.046,h-lo,heavy?.158:.094,heavy?frame:silver,ALUMINUM)
    if(heavy&&detail)s.box(a,(lo+h)/2,.073,.045,h-lo,.023,silver,ALUMINUM)
  }
  raked(s,0,length,top(0)+.012,top(length)+.012,.006,.151,.116,frame)
  if(detail&&tall&&door>=0){
    s.box(door,8.38,-.097,.426,.177,.057,'#29413a',SANDED)
    t?.put(s.at(door,8.38,-.136),s.grid.angle+Math.PI,'EXIT',.283,.131,'#fcf7e4')
  }
}

export function phoenixGlass(s:Section,film?:Section,t?:Inscriptions){
  const side= Math.PI/2
  curtain(s,film,t,{u:west,v:curtainBack,angle:side,length:corner-curtainBack,panes:10,start:5},
    x=>shed(curtainBack+x)-.151,true)
  curtain(s,film,t,{u:west,v:corner,angle:0,length:-6.41-west,panes:9},
    ()=>shed(corner)-.151,true)
  // The second pair of doors is behind the low masonry portal. Keep the
  // framing continuous up to the high pier where the two roofs interlock.
  curtain(s,film,t,{u:lowGlass,v:portalBack,angle:side,length:14.297-portalBack,panes:11,start:0},
    ()=>8.591,false)
  const angle=Math.atan(-.227)
  curtain(s,film,t,{u:lowGlass,v:14.297,angle,length:9.43,panes:9},
    ()=>8.591,false)
}
