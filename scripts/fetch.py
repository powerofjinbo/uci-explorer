"""Download the small OSM extracts, the 3DEP terrain grid and lidar tiles for UCI."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse
import os
import subprocess
import time

# Route large downloads and derived grids to a high-capacity volume.
# All consumers share this root, including foliage.mjs and views.mjs.
CACHE = Path(os.environ.get('UCI_DATA_CACHE') or '.cache').expanduser()
CACHE.mkdir(parents=True, exist_ok=True)
RAW = CACHE / 'raw'
OSM_BOUNDS = [
    (-117.856,33.633,-117.842,33.646), (-117.842,33.633,-117.828,33.646),
    (-117.856,33.646,-117.842,33.658), (-117.842,33.646,-117.828,33.658),
    (-117.828,33.636,-117.822,33.654)
]
DEM = 'https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_CaliforniaGaps_B23/TIFF/USGS_1M_11_x42y373_CA_CaliforniaGaps_B23.tif'
LPC = ('https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/'
       'CA_CaliforniaGaps_B23/CA_CaliforniaGaps_2_B23/LAZ/USGS_LPC_CA_CaliforniaGaps_B23_11SMT')
TILES = [str(x)+str(y) for x in [421,422,420,423] for y in (723,722,724)]


def fetch(path, url):
    if path.exists():
        return
    print('Loading',path,flush=True)
    tmp = path.with_suffix(path.suffix+'.part')
    if tmp.exists():
        # A download may have finished before its original process exited.
        info=subprocess.run(['curl','--max-time','20','-sfIL',url],capture_output=True,text=True)
        sizes=[ln.split(':',1)[1].strip() for ln in info.stdout.lower().splitlines() if ln.startswith('content-length:')]
        if sizes and int(sizes[-1])==tmp.stat().st_size:
            tmp.replace(path)
            return
    for i in range(5):
        status = subprocess.call(['curl','-C','-','-sfSL','--connect-timeout','25','--speed-time','60',
                                  '--speed-limit','800','-A','IrvineExplorer/1.0 (campus map model)',
                                  url,'-o',str(tmp)])
        if status == 0:
            tmp.replace(path)
            print('Done',path,flush=True)
            return
        if status == 33:
            tmp.unlink(missing_ok=True)
        time.sleep(5+i*10)
    raise RuntimeError(f'Download failed: {path}')


def lidar(tile):
    fetch(RAW/f'{tile}.laz',LPC+tile+'.laz')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--no-lidar', action='store_true')
    args=parser.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    for i,bbox in enumerate(OSM_BOUNDS):
        fetch(CACHE/f'osm-{i}.json', 'https://api.openstreetmap.org/api/0.6/map.json?bbox='+','.join(map(str,bbox)))
    fetch(RAW/'gaps.tif',DEM)
    if not args.no_lidar:
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(lidar,TILES))
