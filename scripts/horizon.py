"""100 m distant elevation grid around Irvine, resampled from AWS Terrain Tiles."""
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image
from terrain import OUT,LON,LAT,XM,ZM
from fetch import CACHE,fetch

def horizon():
    zoom=10
    n=2**zoom
    d=np.linspace(-30000,30000,601)
    x=((LON+d/XM+180)/360)*n
    y=(1-np.arcsinh(np.tan(np.radians(LAT-d/ZM)))/np.pi)*.5*n
    rows=[]
    for j in range(int(y[0]),int(y[-1])+1):
        tiles=[]
        for i in range(int(x[0]),int(x[-1])+1):
            path=CACHE/f'terrain-{i}-{j}.png'
            fetch(path,f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{i}/{j}.png')
            data=np.asarray(Image.open(path),dtype=np.float32)
            tiles.append(data[:,:,0]*256+data[:,:,1]+data[:,:,2]/256-32768)
        rows.append(np.hstack(tiles))
    grid=np.vstack(rows)
    u,v=np.meshgrid((x-int(x[0]))*256-.5,(y-int(y[0]))*256-.5)
    out=map_coordinates(grid,(v,u),order=1,mode='nearest')
    print('Heights',out.min(),out.max())
    np.rint(out).astype('<i2').tofile(OUT/'horizon.bin')

if __name__=='__main__':horizon()
