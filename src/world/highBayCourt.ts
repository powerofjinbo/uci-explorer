import {Section} from './construction'
import {ALUMINUM,EXPOSED,type Batch} from './mesh'
import {highBayGrid as grid} from './surveySites'
import {north} from './highBayPlan'
import {highBayField as field,westRise} from './highBaySite'
import {courtPaving} from './highBayPaving'

export function highBayCourt(g:Batch){
  const s=new Section(g,grid),mark=courtPaving(s,field)
  const at=(u:number,v:number,h:number)=>s.at(u,field.level(u,v)!+h,v)
  // The two long lines turn at the west edge of the concrete drive.
  for(const v of [-16.46,-12.66]){
    mark([-17.54,v],[-5.85,v],.097,'#e2d5a6')
    mark([-21.01,v],[-17.56,v],.021)
  }
  for(const u of [-20.99,-17.54,-14.6,-10.68,-6.12,1.3,5.82,10.24,13.28])
    mark([u,-17.88],[u,north-.033])
  mark([-17.54,-16.46],[-17.54,-12.66],.081,'#e2d5a6',.008)
  for(const v of [-17.76,-16.49])mark([-23.16,v],[-18.76,v],.066,'#817c73')
  for(let i=0;i<4;i++){
    const u=-23.084+1.066*i
    mark([u,-16.61],[u+1.06,-17.65],.106,'#ece6da')
  }
  // The square inset and the small circular cover sit flush with the
  // apron. Lay them over the same crossfall as the surrounding concrete.
  const panel=(a:number,b:number,v:number,d:number,h:number,tint:string)=>
    g.quad(at(a,v,h),at(a,d,h),at(b,d,h),at(b,v,h),tint,EXPOSED)
  panel(-5.842,-2.814,-15.668,-13.526,.006,'#9e9988')
  panel(-5.61,-3.053,-15.509,-13.731,.011,'#92715e')
  for(const u of [-5.5,-4.33,-3.16])mark([u,-15.45],[u,-13.795],.033,'#706054',.016)
  mark([-5.52,-14.61],[-3.15,-14.61],.035,'#706054',.016)
  const cover=field.level(-22.028,-13.774)!
  s.post(-22.028,cover-.036,-13.774,.421,.04,'#756c60',20,.421,ALUMINUM)
  s.post(-22.028,cover-.021,-13.774,.363,.034,'#5d5349',20,.363,ALUMINUM)
  for(const v of [-9.13,-6.43,-4.08])mark([-21.31,v],[-17.58,v])
  for(const v of [-9.049,-8.954,-8.86,-8.765])mark([13.64,v],[14.54,v],.042,'#49453f')

  const {a,b,v,d,n}=westRise
  for(let i=0;i<n;i++){
    const z=v+(d-v)*i/n+.038
    mark([a+.026,z],[b-.026,z],.033,'#908575')
  }
  // Traffic paint remains below the raised service pavement. Break
  // the joints of the upper landing at the heads of the two retaining walls.
  for(let i=0;i<4;i++){
    const u=9.894+1.023*i
    const t=Math.min(1,(14.22-u)/2.93)
    mark([u,13.59],[u+2.93*t,13.59+3.79*t],.091,'#d9ccb4')
  }
  for(const u of [-19.55,-18.03,10.74,12.13])mark([u,11.09],[u,12.909])
  for(const u of [15.44,17.82,20.31,22.84])mark([u,11.08],[u,u<18?16.94:14.44])
  mark([14.78,12.959],[24.57,12.959],.022)
  mark([14.49,13.04],[14.49,17.63],.149,'#c6b999')
}
