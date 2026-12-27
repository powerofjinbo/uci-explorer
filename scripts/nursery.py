"""Fetch CC0 material channels used to generate the foliage geometry atlas."""
import hashlib
import json
import subprocess
from fetch import fetch, CACHE
from terrain import OUT

SRC=CACHE/'botany'
WOODS=[
    ('pine_bark','bark-pine'),('bark_bluegum','bark'),
    ('palm_tree_bark','bark-palm'),('jolcham_oak_bark_01','bark-dark')
]
LEAF=[
    ('pine_tree_01','twig'),('fir_tree_01','twig'),('island_tree_03','leaves'),
    ('tree_small_02','leaves'),('jacaranda_tree','leaves'),('shrub_03',''),
]

def material(name,channel,dest):
    index=SRC/(name+'.json')
    if not index.exists():
        raw=subprocess.check_output(['curl','-fLsS','--retry','2','--max-time','38','-A','UC-Irvine-Explorer/4.0 (offline botanical materials)','https://api.polyhaven.com/files/'+name])
        index.write_bytes(raw)
    spec=json.loads(index.read_text())[channel]['1k']['jpg']
    fetch(dest,spec['url'])
    if hashlib.md5(dest.read_bytes()).hexdigest()!=spec['md5']:
        raise ValueError('Channel checksum mismatch: '+str(dest))

def main():
    SRC.mkdir(exist_ok=True,parents=True)
    for name,label in WOODS:
        for suffix,channel,out,q in [('','Diffuse','',86),('-normal','nor_gl','-n',89)]:
            path=SRC/(name+suffix+'.jpg')
            material(name,channel,path)
            subprocess.run(['convert',str(path),'-strip','-define','webp:method=5','-quality',str(q),str(OUT/(label+out+'.webp'))],check=True)
    for name,stem in LEAF:
        for prop in ['diff','alpha']:
            channel=stem+'_'+prop if stem else {'diff':'Diffuse','alpha':'Alpha'}[prop]
            material(name,channel,SRC/('spray-'+name+'-'+prop+'.jpg'))
    print('Ready to run node scripts/foliage.mjs')

if __name__=='__main__':main()
