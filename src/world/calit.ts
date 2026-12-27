import {Section} from './construction'
import {type Batch,ALUMINUM,BRICK,GLASS,LIGHT,SANDSTONE,LOUVER} from './mesh'
import type {Inscriptions} from './craft'
import {calGrid,calLabs,calWing,northStart,northEnd,northFace,southFace,entryPlane,rect} from './surveySites'
import {calFacade,brick,stone,alloy,ink,glass} from './calitFacade'
import {calitRoof} from './calitRoof'
import {calAtrium} from './calitAtrium'

function colonnade(s:Section){
  const {box}=s
  const y=15.172
  // Each exposed beam connects a brick pier to a wall bracket. A pair
  // of end plates takes the lighting conduit past the last pier.
  for(let i=0;i<8;i++){
    const x=18.628+i*2.957
    const z=i<5?-5.894:-2.895
    box(x,17.082,-8.139,.338,3.842,.467,brick,BRICK)
    box(x,19.029,-8.139,.393,.078,.528,'#cdbaa4')
    box(x,y+.066,-8.139,.427,.143,.538,stone,SANDSTONE)
    box(x,19.14,(z-8.645)*.5,.087,.209,z+8.706,'#9a9e9b',ALUMINUM)
    for(const h of [19.069,19.24])box(x,h,(z-8.644)*.5,.173,.041,z+8.79,alloy,ALUMINUM)
    const v=i<5?-6.03:-3.032
    box(x,18.224,v,.127,.716,.196,ink)
    for(const h of [18.016,18.368]){
      s.post(x,h,v-.061,.091,.153,'#ebdabe',6,.091,LIGHT)
    }
  }
  for(const v of [-7.994,-8.293])box(28.574,19.058,v,21.732,.137,.109,alloy,ALUMINUM)
  box(40.146,16.974,-6.517,1.268,3.602,7.261,brick,BRICK)
  box(40.146,18.794,-6.517,1.353,.091,7.373,alloy)
}

export function calit(g:Batch,text?:Inscriptions,films?:Batch){
  const detailed=!!text
  const s=new Section(g,calGrid)
  const wing=new Section(g,calWing)
  s.edges(calLabs,(wall,i,l)=>{
    if(i===6){
      const w=30.823-entryPlane
      calFacade(wall,w,'loggia',detailed)
      calFacade(wall.turn(w,0),l-w,'labs',detailed,true)
      return
    }
    if(i===5){
      // Only the part of the west divider facing the atrium is exposed.
      calFacade(wall,l*.596,'blank',detailed,true)
      return
    }
    if(i===8){
      wall.face(l-2.738,l,15.042,33.814,.016,glass,GLASS,3,9)
      if(detailed){
        wall.ribbon(l-2.738,l,15.126,33.801,.044,3,'#729199',alloy,.067)
        for(let j=0;j<5;j++){
          const y=15.172+j*4.357
          wall.box(l-1.369,y+.047,.149,2.775,.124,.217,alloy,ALUMINUM)
          wall.box(l-1.369,y+.945,.082,2.72,.894,.093,'#627e89',GLASS,3)
        }
        wall.box(l-1.378,33.843,-.055,2.832,.169,.616,alloy)
      }
      const span=l-2.738
      calFacade(wall,span,'blank',detailed)
      if(text){
        const line=(label:string,y:number,w:number)=>text.put(wall.at(span/2,y,.053),
          wall.grid.angle,label,w,.201,'#423f3c')
        line('CALIFORNIA INSTITUTE',21.342,3.914)
        line('FOR TELECOMMUNICATIONS',21.069,4.367)
        line('AND INFORMATION TECHNOLOGY',20.796,5.089)
      }
      return
    }
    if(i===13){
      wall.face(0,l,15.136,33.927,0,glass,GLASS,2,5)
      if(detailed)wall.ribbon(0,l,15.134,33.857,.017,2,glass,alloy)
      return
    }
    const pattern=i===16?'back':i===0?'plant':i===1||i===2?'office':
        i===9||i===12||i===15||i===18||i===21?'slot':'blank'
    calFacade(wall,l,pattern,detailed)
  })
  wing.edges(rect(northStart,northFace,northEnd,southFace),(wall,i,l)=>{
    const kind=i===1?'corner':i===3?'blank':'office'
    if(i===3){
      const outside=l*.502
      calFacade(wall,outside,kind,detailed)
    }else calFacade(wall,l,kind,detailed,i===2)
  })
  if(text){
    text.put(s.at(29.877,33.21,22.156),s.grid.angle,'325',.821,.299,ink)
    for(const x of [-33.89,-29.315]){
      s.box(x,17.054,-6.144,2.82,3.37,.531,'#716658')
      s.box(x,17.001,-6.437,2.571,3.153,.17,'#525451',LOUVER)
    }
    colonnade(s)
    const pole=s.turn(20.091,-10.394,-1.579)
    const label=(y:number,title:string,w:number,h:number)=>text.put(
      pole.at(.683,y,.021),pole.grid.angle,title,w,h,'#faf5e9')
    label(19.19,'UCI',.617,.293)
    label(18.616,'CALIT2',.842,.243)
    label(18.314,'IRVINE',.71,.152)
    const door=s.turn(entryPlane,-5.914,-Math.PI*.5)
    text.put(door.at(6.969,18.703,-.063),door.grid.angle,'CALIT2',.693,.157,'#edf1ee')
    text.put(door.at(9.239,16.998,.292),door.grid.angle,'325',.346,.118,'#e8ddc5')
  }
  calAtrium(s,films?new Section(films,calGrid):undefined)
  calitRoof(s,detailed)
}
