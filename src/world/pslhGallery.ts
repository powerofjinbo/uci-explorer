import {ALUMINUM,EXPOSED,LIGHT,SANDED} from './mesh'
import type {Section} from './construction'
import {bins} from './plazaGarden'
import {arc,beam,front,grade,landing,parapet,plinth,posts,postWidth,underside} from './pslhPlan'
import {bay,bone,bronze,bronzeEdge,cast,cornice,ring,shadow,stone,sweep} from './pslhCast'

function column(t:Section,even:boolean,detail:boolean){
  const r=postWidth/2
  t.block(-r,r,grade-.32,plinth,-postWidth,.002,stone,EXPOSED)
  t.block(-r,r,plinth,beam,-postWidth,0,bone,SANDED)
  if(even)t.block(-r,r,parapet,underside,-postWidth,0,bone,SANDED)
  if(!detail)return
  t.box(0,plinth+.006,.002,postWidth,.012,.004,'#a2927e')
  for(const k of [-1,1]){
    t.box(r*k,plinth+.006,-r,.003,.012,postWidth,'#a2927e')
    // A small softened corner and the vertical panel joint on the beam.
    t.box(r*k,beam+.006,-r,.005,.02,postWidth,'#a39480')
  }
  t.box(0,beam+.908,.008,.013,parapet-beam-.033,.011,'#b0a393')
  if(even)return
  // Bronze plates carry the upper rail outside the face of the gallery.
  t.box(0,18.885,.031,.582,.628,.064,bronze,ALUMINUM)
  t.box(0,19.527,.093,.082,1.088,.091,'#69464a',ALUMINUM)
  t.box(0,20.051,-.127,.084,.087,.52,bronzeEdge,ALUMINUM)
  for(const k of [-1,1]){
    t.box(k*.07,18.833,.079,.055,.058,.042,'#4a302d',ALUMINUM)
    t.pipe([k*.07,18.833,.095],[k*.07,18.833,.113],.018,'#bc9c87')
  }
}

function downlight(t:Section,h:number){
  t.post(0,h-.019,0,.114,.023,'#504233',12,.123,ALUMINUM)
  t.post(0,h-.028,0,.079,.01,'#fff0cf',12,.087,LIGHT)
}

function poster(t:Section,height:number,plaque:boolean){
  const w=plaque ? .286:.19,h=plaque ? .36:.254
  t.box(0,height,.015,w,h,.023,plaque?'#3d343d':'#efe7d3',ALUMINUM)
  for(let i=0;i<3;i++){
    t.box(-.012,height+h*(.24-i*.1),.028,w*(.74-i*.1),.011,.003,plaque?'#ddd3be':'#747783')
  }
}

export function lectureGallery(s:Section,detail:boolean){
  const a=posts[0],b=posts[8],r=front
  // Underside, gallery deck and separate front apron.
  sweep(s,a,b,6.54,beam,r,beam,'#cfc0aa')
  sweep(s,a,b,r-.2,landing,6.54,landing,'#baad97',EXPOSED)
  sweep(s,a,b,r,beam,r,parapet,bone)
  sweep(s,a,b,r,parapet,r-.212,parapet,cornice)
  sweep(s,a,b,r-.212,parapet,r-.212,landing-.024,cast)
  ring(s,a,b,r-.163,r+.013,parapet-.033,parapet+.008,'#b6a897',ALUMINUM)
  ring(s,a,b,r-.128,r+.012,19.636,19.863,bronze,ALUMINUM)
  if(detail){
    ring(s,a,b,r-.132,r+.017,19.842,19.868,bronzeEdge,ALUMINUM)
    ring(s,a,b,9.273,9.506,20.996,underside,'#cfbfa4')
    ring(s,a,b,r-.64,r-.427,beam-.09,beam,'#c7b69e')
    ring(s,a,b,r-.084,r-.066,beam-.012,beam,shadow)
  }
  for(const [i,angle] of posts.entries()){
    const t=bay(s,angle,r)
    if(i>0&&i<8)column(t,i%2===0,detail)
    else t.block(-.33,.33,parapet-.033,underside,-.658,0,bone,SANDED)
    if(!detail)continue
    if(i===3||i===5)poster(t,16.289,i===3)
    if(i===0||i===8){
      t.post(0,17.927,.023,.099,.136,'#a34b37',8,.091,ALUMINUM)
      t.box(0,17.984,.053,.098,.055,.134,'#c24832')
    }
    if(i%2===1)downlight(bay(s,angle,11.378),underside)
    if(i<8)downlight(bay(s,angle+6.25,10.982),beam)
  }
  if(detail){
    const c=bay(s,45,12.932)
    bins(c,grade)
    for(const a of [7.5,82.5]){
      const [x,z]=arc(a,11.742)
      const q=s.turn(x,z)
      q.post(0,grade-.003,0,.196,.046,'#867460',16,.202,ALUMINUM)
    }
  }
}
