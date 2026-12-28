import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,LIGHT,SAIL,SANDED} from './mesh'

export const metal='#a9a9a1',bronze='#493b35',lamp='#fce8c1'
export const quarter=Math.PI/2
export function reveal(t:Section,a:number,b:number,y:number,h:number,d:number,c:string){
  // Finish all four returns, including the threshold between the wall
  // face and the recessed doors.
  t.turn(a,0,-quarter).face(0,d,y,h,0,c,SANDED)
  t.turn(b,-d,quarter).face(0,d,y,h,0,c,SANDED)
  t.lid(a,b,-d,0,y,metal,ALUMINUM)
  const p=t.at
  t.g.quad(p(a,h,0),p(a,h,-d),p(b,h,-d),p(b,h,0),c,SANDED)
}

export function pull(t:Section,u:number,y:number,v:number,h:number,r=.016){
  for(const b of [y+.074,y+h-.074])t.pipe([u,b,v],[u,b,v+.076],r,metal)
  t.post(u,y,v+.075,r,h,'#d1c9b8',8)
}

export function canopy(t:Section,a:number,b:number,h:number,d:number,detail:boolean,red=false){
  const lip=red?'#9a2822':'#999891',fascia=red?'#74231c':'#5d5e59'
  t.block(a+.052,b-.051,h-.306,h-.108,-.026,d-.057,fascia,ALUMINUM)
  t.block(a,b,h-.139,h-.005,-.025,d,lip,ALUMINUM)
  t.block(a+.127,b-.127,h-.317,h-.295,.01,d-.144,'#d6c3a4',SANDED)
  if(!detail)return
  t.lid(a+.06,b-.06,.058,d-.054,h,red?'#752821':'#686665',ALUMINUM)
  for(const y of [h-.274,h-.167])
    t.block(a+.047,b-.043,y,y+.017,d-.062,d-.037,bronze,ALUMINUM)
  for(const x of [.263,.736]){
    const u=a+x*(b-a)
    t.post(u,h-.329,.579*d,.118,.016,bronze,12)
    // The underside is viewed through the trim ring.
    const v=.579*d,y=h-.33,p=t.at
    for(let j=0;j<12;j++){
      const q=(k:number)=>p(u+.089*Math.cos(Math.PI*k/6),y,v+.089*Math.sin(Math.PI*k/6))
      t.g.tri(p(u,y,v),q(j),q(j+1),lamp,LIGHT)
    }
  }
}

export function flag(s:Section,x:number,h:number,height:number,w:number,title:string,text?:Inscriptions){
  const y=h-height,uag=title!=='BEALL',v=uag?.634:.124,c='#a7282c'
  s.box(x,(h+y)/2,v+w/2,.027,height,w,c,SAIL)
  s.post(x,y-.051,v-.063,.023,height+.108,metal,7)
  for(const b of [h+.024,y-.024]){
    s.box(x,b,v+w*.5-.047,.043,.046,w+.213,metal,ALUMINUM)
    const depth=uag?v-.019:.049
    s.box(x,b,depth/2-.004,.074,.077,depth,metal,ALUMINUM)
  }
  if(!text)return
  for(const k of [-1,1]){
    const t=s.turn(x,v+w/2,k*quarter),u=.5*(h+y)+(uag?.204:0)
    if(uag){
      t.face(-w/2,w/2,y,y+.43,.016,'#d5ceba')
      text.put(t.at(0,y+.216,.024),t.grid.angle,'UAG',w*.824,.146,c,0,-quarter)
    }
    text.put(t.at(0,u,.024),t.grid.angle,title,uag?height-.523:1.003,
      uag?.166:w*.796,'#faf4e9',0,-quarter)
    for(const z of [-1,1])t.box(z*(w/2-.01),(h+y)/2,.016,.011,height,.005,'#862523')
  }
}
