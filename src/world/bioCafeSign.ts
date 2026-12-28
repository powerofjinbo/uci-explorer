import {ALUMINUM,LIGHT,SANDED,type XYZ} from './mesh'
import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {sansLetters,sansWidth} from './sansLetters'
import {cabinet,counter,jamb} from './bioCafePlan'

// Three circular signs: on both faces of the eastern corner and above
// the service doors. An original coffee-bean and steam relief inside
// the green roundels keeps them legible independently of the lettering.
export function roundel(s:Section,h:number,r:number,detail:boolean){
  const p=(x:number,y:number,z:number):XYZ=>[x*r,h+y*r,z]
  const face=.115
  const count=detail?40:16,frame='#243b32',green='#006342'
  s.pipe(p(0,0,-.019),p(0,0,face-.007),r,frame,count)
  s.pipe(p(0,0,face-.007),p(0,0,face),r*.97,green,count)
  // A pipe only supplies the rim. Close the painted disk and its bezel,
  // including in the distant mesh where the relief is too small to read.
  const rim=(i:number,rad:number,z:number)=>s.at(...p(rad*Math.cos(2*Math.PI*i/count),rad*Math.sin(2*Math.PI*i/count),z))
  for(let i=0;i<count;i++){
    s.g.tri(s.at(...p(0,0,face)),rim(i,.97,face),rim(i+1,.97,face),green)
    s.g.quad(rim(i,.97,face-.007),rim(i,1,face-.007),rim(i+1,1,face-.007),rim(i+1,.97,face-.007),frame)
  }
  if(!detail)return
  const ivory='#f9f3dc'
  const stroke=(x:number,y:number,a:number,b:number,w:number,color=ivory,z=face+.009)=>
    s.pipe(p(x,y,z),p(a,b,z),r*w,color,6)
  for(let i=0;i<40;i++){
    const q=Math.PI*i/20,t=q+Math.PI/20
    stroke(.861*Math.cos(q),.861*Math.sin(q),.861*Math.cos(t),.861*Math.sin(t),.024)
  }
  // Split bean, with two opposing leaves and three plumes of steam.
  for(let i=0;i<24;i++){
    const at=(t:number)=>p(.336*Math.cos(t)+.147*Math.sin(t),-.227+.36*Math.sin(t),face+.012)
    s.g.tri(s.at(...p(0,-.227,face+.012)),s.at(...at(i*Math.PI/12)),s.at(...at((i+1)*Math.PI/12)),ivory,LIGHT)
  }
  const split=[[.149,.14],[-.049,.003],[.043,-.294],[-.163,-.581]]
  for(let i=1;i<split.length;i++)stroke(split[i-1][0],split[i-1][1],split[i][0],split[i][1],.039,'#006342',face+.023)
  for(const d of [-1,1])for(let i=0;i<3;i++){
    const u=(.27+i*.091)*d,v=-.436+i*.126
    stroke(u,v,(.46+i*.065)*d,v+.08,.032)
    stroke((.46+i*.065)*d,v+.08,(.596+i*.048)*d,v+.264,.031)
  }
  for(const d of [-1,0,1]){
    const x=.225*d,y=.694-Math.abs(d)*.133
    stroke(x-.04,.207,x+.044,y*.72,.041)
    stroke(x+.044,y*.72,x-.012,y,.039)
  }
}

const title='STARBUCKS COFFEE'
export function titleSign(s:Section,detail:boolean){
  const x=1.298,y=10.236,length=4.844,h=length*100/sansWidth(title,16)
  for(const k of [.043,h-.046])s.box(x,y+k,.069,length-.099,.044,.144,'#403731',ALUMINUM)
  if(!detail)return
  const t=s.turn(x-length*.5)
  sansLetters(t,title,0,y,h,'#f8f2e6',.089,.112,16)
}

function print(s:Section,text:Inscriptions|undefined,words:string,x:number,y:number,z:number,w:number,h:number,c:string){
  text?.put(s.at(x,y,z),s.grid.angle,words,w,h,c)
}

// The exterior menu is two dark, framed panels above the stone shelf.
// Their small illustrations are geometry so they also read from Ring Mall.
export function menu(s:Section,x:number,y:number,w:number,h:number,t:Inscriptions|undefined,food=false){
  s.box(x,y,.036,w,h,.079,cabinet,ALUMINUM)
  s.face(x-w*.45,x+w*.45,y-h*.459,y+h*.459,.078,'#292828')
  const pale='#f2e2bf'
  print(s,t,food?'BAKERY':'COFFEE',x,y+h*.37,.09,w*.57,h*.075,pale)
  for(let i=0;i<3;i++){
    const v=y+h*(.185-.244*i)
    for(let j=0;j<3;j++){
      const a=x+(j-1)*w*.267
      s.box(a,v,.085,w*.223,h*.19,.013,['#6d5138','#73553e','#312e2c'][(i+j)%3],SANDED)
      if(food){
        s.box(a,v-.009,.098,w*.163,h*.047,.018,'#dba665')
        for(let k=-1;k<=1;k++)s.box(a+w*.045*k,v+h*.016,.099,w*.02,h*.017,.019,'#f0cf8d')
      }else{
        s.post(a,v-.06*h,.106,.039*w,.099*h,['#deb67d','#b89477','#eddfbb'][(i+j)%3],7,.056*w)
        s.box(a,v+h*.044,.106,.118*w,h*.012,.033,pale)
      }
      s.box(a,v-h*.073,.097,w*.14,h*.011,.012,pale)
    }
  }
}

export function pavementSign(s:Section,t:Inscriptions|undefined){
  const base=7.271
  for(const d of [-1,1]){
    for(const u of [-.243,.243])s.pipe([u,base,d*.289],[u,base+.883,0],.019,jamb)
    s.box(0,base+.091,d*.262,.515,.036,.047,jamb)
    const a=s.turn(0,d*.155,d===1?0:Math.PI)
    menu(a,0,base+.456,.441,.631,t)
  }
  s.box(0,base+.865,0,.509,.043,.069,cabinet)
  s.box(0,base+.778,0,.46,.139,.076,jamb)
}

export function notices(s:Section,t:Inscriptions|undefined){
  for(const [x,w,h,food] of [[-3.054,.661,.951,0],[-2.416,.447,.951,1]]){
    menu(s,x,counter+.566,w,h,t,!!food)
  }
  const end=s.turn(0,-.594)
  menu(end,4.824,counter+.569,.899,.714,t,true)
  for(const [x,name] of [[-1.75,'ORDER'],[2.95,'PICK UP']] as const){
    s.box(x,9.318,-.05,.61,.113,.028,'#163c2d')
    print(s,t,name,x,9.318,-.032,.414,.063,'#ffeed8')
  }
}
