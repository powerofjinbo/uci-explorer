"""Prepare a magnitude-limited star catalogue and lunar albedo for UCI."""
import math
import json
import gzip
from pathlib import Path
from PIL import Image
from fetch import fetch, CACHE

solar = CACHE / 'solar'
solar.mkdir(parents=True, exist_ok=True)
cat=solar/'bsc5p.gz'
moon=solar/'moon.jpg'
fetch(cat,'https://heasarc.gsfc.nasa.gov/FTP/heasarc/dbase/tdat_files/heasarc_bsc5p.tdat.gz')
fetch(moon,'https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/lroc_color_poles_1k.jpg')
stars=[]
years=26.35
with gzip.open(cat,'rt',encoding='ascii',errors='replace') as f:
    for line in f:
        if line.startswith('line[1] ='):
            fields=line.split('=')[1].split()
        if line.startswith('<DATA>'):
            break
    for line in f:
        star=dict(zip(fields,line.split('|')))
        if not star.get('vmag') or not star.get('ra') or not star.get('dec'):
            continue
        magnitude=float(star['vmag'])
        ra=float(star['ra'])
        dec=float(star['dec'])
        if magnitude>5.42 or dec< -57.5:
            continue
        color=float(star['bv_color'] or '.51')
        ra += years*float(star['pmra'] or 0)/(3600*math.cos(math.radians(dec)))
        dec += years*float(star['pmdec'] or 0)/3600
        stars.append([round(ra,4),round(dec,4),magnitude,color])
stars.sort(key=lambda r:r[2])
print(len(stars), 'bright stars visible at Irvine latitude')
Path('src/content/stars.json').write_text(json.dumps(stars,separators=(',',':'))+'\n')
Image.open(moon).save('public/data/moon.webp',quality=93,method=6)
