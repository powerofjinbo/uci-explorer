import {parkBays,parkBaskets,parkSeats,parkLamps} from './parkSurvey'

// Draw the bays on the same signed distance field as the paths. Both live
// close to ground level. A coplanar slab disappears into grass on a slope.
export function drawParkDistances(field:Uint8Array,left:number,top:number,scale:number,n:number){
  if(left>162||top>162||left+n/scale< -162||top+n/scale< -162)return
  for(const [x,z,theta,w,d,gravel,r] of parkBays) {
    const a=x-left,b=z-top,c=Math.cos(theta),s=Math.sin(theta)
    const span=Math.hypot(w,d)*.5+1.37
    const x0=Math.max(0,Math.floor((a-span)*scale)),x1=Math.min(n,Math.ceil((a+span)*scale))
    const z0=Math.max(0,Math.floor((b-span)*scale)),z1=Math.min(n,Math.ceil((b+span)*scale))
    const channel=gravel?2:1
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      const dx=(i+.5)/scale-a,dz=(j+.5)/scale-b
      const u=Math.abs(c*dx+s*dz)-w*.5+r
      const v=Math.abs(c*dz-s*dx)-d*.5+r
      const distance=(u>0&&v>0?Math.sqrt(u*u+v*v):Math.max(u,v))-r
      const index=(j*n+i)*4+channel
      const old=(field[index]-128)*.01
      // Radius where the apron meets the walkway.
      const bend=gravel?0:Math.max(0,.77-Math.abs(distance-old))
      const sd=Math.min(distance,old)-bend*bend/.77*.25
      field[index]=Math.max(0,Math.round(sd*100+128))
    }
  }
}

export function drawPark(c:CanvasRenderingContext2D,chart:boolean) {
  for(const [x,z,yaw,w,d,surface,r] of parkBays){
    c.save()
    c.translate(x,z)
    c.rotate(yaw)
    c.beginPath()
    c.roundRect(-w*.5,-d*.5,w,d,r)
    c.fillStyle=chart?'#fffdf3':surface?'#c9b38d':'#88807c'
    c.fill()
    c.restore()
  }
}

// A seated position lies inside the bench capsule. Walking ends at the
// front edge. Allow the sitting interaction to move the eye over the seat.
export function parkObstacles(line:(ax:number,az:number,r:number,bx:number,bz:number)=>void) {
  for(const [x,z,theta,w] of parkSeats) {
    const u=w*.5-.164,dx=u*Math.cos(theta),dz=u*Math.sin(theta)
    line(x-dx,z-dz,.237,x+dx,z+dz)
  }
  for(const [x,z,theta]of parkBaskets){
    const dx=.383*Math.cos(theta),dz=.383*Math.sin(theta)
    line(x-dx,z-dz,.345,x+dx,z+dz)
  }
  for(const [x,z]of parkLamps)line(x,z,.123,x,z)
}
