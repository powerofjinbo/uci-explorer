import type {Batch} from './mesh'
import {jaoSites,type JaoSite} from './jaoPlan'
import {Carving} from './jaoCarving'
import {quYuan,liBai} from './jaoPoets'
import {maGu,laoZi} from './jaoImmortals'

const figures={quYuan,liBai,maGu,laoZi}

export function jaoFigure(g:Batch,site:JaoSite){
  figures[site.id](Carving.on(g,site))
}
export function jaoFigures(g:Batch){
  for(const site of jaoSites)jaoFigure(g,site)
}
