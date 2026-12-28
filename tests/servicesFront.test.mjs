import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [m,{studentServices},site,s,west,{careerLights},seats,{settings},ground,{cornerWalk,courtY}]=await modules(
  'world/mesh','world/studentServices','world/surveySites','world/servicesPlan',
  'world/servicesLantern','world/servicesShopfront','world/servicesSeats','world/servicesFurniture',
  'world/servicesSite','world/servicesPaths')
const {servicesGrid:R,plan,pivot,metric}=site
const near=new m.Batch(),far=new m.Batch(),film=new m.Batch(),names=[]
studentServices(near,{put(at,angle,label){names.push([label,at,angle])}},film)
studentServices(far)
const material=new MeshBasicMaterial({side:FrontSide})
const solid=near.mesh(material),distant=far.mesh(material),panes=film.mesh(material)
const westWall=pivot(R,s.westX,0,Math.PI/2)
const career=pivot(R,s.cornerX,s.courtZ,Math.PI)
const east=pivot(R,...s.wingC,s.officeTurn-Math.PI/2)
const face=([x,z],[u,v])=>pivot(R,x,z,Math.atan2(v-z,u-x))
function close(a,b,e=.003){
  assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`)
}
function xyz(grid,[u,h,v]){
  const [x,z]=plan(grid,u,v)
  return new Vector3(x,h,z)
}
function ray(grid,a,b,model=solid){
  const p=xyz(grid,a),q=xyz(grid,b)
  return new Raycaster(p,q.clone().sub(p).normalize(),0,p.distanceTo(q)).intersectObject(model,false)[0]
}
const check=(g,u,h,model=solid)=>ray(g,[u,h,.8],[u,h,-1],model)
const finish=hit=>hit.object.geometry.attributes.finish.getX(hit.face.a)

test('four recessed entry leaves meet the measured shallow header and overlights',()=>{
  for(const [a,b] of west.westLeaves){
    for(const t of [.25,.75]){
      const u=a+(b-a)*t
      close(check(westWall,u,.927,panes).distance,.994)
      close(check(westWall,u,2.42,panes).distance,1.016)
      assert.equal(check(westWall,u,1.763,panes),undefined)
      for(const model of [solid,distant]){
        assert.equal(finish(check(westWall,u,1.763,model)),m.SANDED)
        assert.equal(finish(check(westWall,u,1.567,model)),m.ALUMINUM)
      }
    }
  }
  close(west.doorHead,1.661)
  close(west.transomSill,1.913)
  const lamp=ray(westWall,[7.291,2.561,.025],[7.291,3.1,.025])
  assert.equal(finish(lamp),m.LIGHT)
  close(lamp.point.y,s.entryHead-.0505)
})

test('the saddle seat and two block-wall windows stay clear of the lantern entrance',()=>{
  const low=face(s.blockCorner,s.blockEnd)
  for(const g of [solid,distant]){
    for(const u of [1.384,2.611]){
      assert.equal(finish(check(low,u,2.33,g)),m.GLASS)
      assert.equal(finish(check(low,u,1.48,g)),m.PLINTH_BLOCK)
    }
    assert.equal(finish(check(low,2,2.3,g)),m.PLINTH_BLOCK)
    const upper=pivot(R,s.titleCorner[0],0,Math.PI/2)
    assert.equal(finish(check(upper,12.439,5.181,g)),m.GLASS)
    assert.equal(finish(check(upper,12.439,5.042,g)),m.SANDED)
  }
  const seat=ray(low,[2,1.12,.342],[2,-1.33,.342])
  close(seat.point.y,s.westGrade+.413)
  assert.equal(finish(seat),m.CONCRETE)
})

test('the angled name wall has two separate rows of cast capitals and a raised number',()=>{
  const wall=face(s.titleCorner,s.titleEnd)
  const {position,finish}=solid.geometry.attributes
  for(const [base,h,left,right] of [[2.401,.108,.96,5.993],[2.853,.156,2.151,4.877],[3.268,.155,6.49,6.884]]){
    let min=20,max=0,count=0
    for(let i=0;i<position.count;i++){
      const y=position.getY(i)
      if(y<base-.005||y>base+h+.005||finish.getX(i)!==m.BRONZE)continue
      const [x,d]=metric(wall,position.getX(i),position.getZ(i))
      if(d<.013||d>.0265)continue
      min=Math.min(min,x)
      max=Math.max(max,x)
      count++
    }
    assert.ok(count>150)
    close(min,left,.012)
    close(max,right,.012)
  }
})

test('Career Pathways has two door pairs and a clear four-light display between piers',()=>{
  const [a,b,c,d,e,f]=careerLights
  for(const [l,r] of [[a,b],[e,f]]){
    for(const t of [.25,.75]){
      const u=l+(r-l)*t
      close(check(career,u,2.163,panes).distance,1.377)
      close(check(career,u,3.472,panes).distance,1.378)
      assert.equal(finish(check(career,u,1.397)),m.ALUMINUM)
    }
    assert.equal(finish(check(career,(l+r)/2,1.684)),m.ALUMINUM)
  }
  for(const u of [(b+c)/2,(d+e)/2]){
    assert.equal(check(career,u,2.71,panes),undefined)
    assert.equal(finish(check(career,u,2.71)),m.SANDED)
  }
  for(let j=0;j<4;j++){
    const u=c+(d-c)*(j+.5)/4
    close(check(career,u,3.058,panes).distance,1.378)
    assert.equal(check(career,u,3.058),undefined)
    assert.equal(finish(check(career,u,1.437)),m.ALUMINUM)
    assert.equal(finish(check(career,u,2.315,distant)),m.GLASS)
  }
  assert.ok(names.some(([n])=>n==='Career Pathways'))
  assert.ok(names.some(([n])=>n==='COUNSELING CENTER'))
})

test('the shaded return has two divided windows, plaster between and a narrow last light',()=>{
  const g=pivot(R,s.wingC[0],s.courtZ,-Math.PI/2)
  for(const model of [solid,distant]){
    for(const x of [.719,1.937,3.693,4.817,5.591]){
      assert.equal(finish(check(g,x,2.761,model)),m.GLASS)
      assert.equal(finish(check(g,x,1.038,model)),m.SANDED)
    }
    assert.equal(finish(check(g,2.881,2.332,model)),m.SANDED)
  }
  for(const x of [4.08,4.933,6.044,8.238,10.457]){
    close(check(east,x,1.822,panes).distance,1.377,.002)
  }
})

test('the roof returns below the membrane on both projected office bands',()=>{
  for(const g of [career,east]){
    for(const model of [solid,distant]){
      for(const x of [.963,2.863,4.626,7.892,10.287]){
        const lip=ray(g,[x,7.512,-.098],[x,8.51,-.098],model)
        assert.ok(lip,'exposed roof at '+x)
        assert.ok(lip.face.normal.y<-.82)
        assert.equal(finish(lip),m.SANDED)
      }
    }
  }
})

test('the seat caps and the planter surface participate in the ground query',()=>{
  for(const {front,back,top} of seats.careerSeats){
    for(let i=1;i<front.length-1;i++){
      const [u,v]=front[i].map((x,j)=>(x+back[i][j])/2)
      const point=plan(R,u,v)
      close(ground.serviceSurface(...point),top)
      assert.ok(ground.serviceSubstrate(...point,2)<top-.04)
      for(const model of [solid,distant]){
        const hit=ray(R,[u,1,v],[u,.25,v],model)
        close(hit.point.y,top,.006)
      }
    }
  }
  close(ground.serviceSurface(...plan(R,-11.704,-2.12)),seats.mulchY)
})

test('tables have a continuous top and shades have distinct faces above and below the fabric',()=>{
  for(const [u,v,theta,canopy] of settings){
    const y=courtY(u,v),g=pivot(R,u,v,theta)
    const hit=ray(g,[.249,y+1.07,.052],[.249,y+.69,.052])
    close(hit.point.y,y+.754)
    assert.equal(finish(hit),m.PERFORATED_STEEL)
    const top=ray(g,[.422,y+3,.112],[.422,y+1.9,.112])
    const under=ray(g,[.422,y+1.9,.112],[.422,y+3,.112])
    if(canopy){
      assert.equal(finish(top),m.SAIL)
      assert.equal(finish(under),m.SAIL)
      assert.ok(top.point.y>under.point.y+.004)
    }else assert.ok(!top&&!under)
  }
})

test('the short walk between both upper doors follows the changed grade at the corner',()=>{
  const point=(u,v)=>ground.serviceSurface(...plan(R,u,v))
  for(const field of cornerWalk){
    const [a,b,c]=field.path
    for(const f of [.12,.36,.72]){
      const [x,z]=a.map((v,i)=>v*f+(b[i]+c[i])*(1-f)/2)
      if(seats.courtEdge(x,z)!==undefined)continue
      close(point(x,z),field.level(x,z))
      for(const model of [solid,distant]){
        close(ray(R,[x,.57,z],[x,.17,z],model).point.y,field.level(x,z),.006)
      }
    }
  }
  // The through line curves between two seat ends. Check the width
  // of a pedestrian at the pinch point as well as the centre line.
  for(let z=-5.853;z<=-3.318;z+=.036){
    const mid=z< -4.34?-9.94:-9.793
    for(const x of [mid-.24,mid,mid+.24]){
      const h=point(x,z)
      assert.ok(h>.3&&h<.48,'missing return at '+x+', '+z)
      close(h,point(x,z+.02),.009)
    }
  }
})
