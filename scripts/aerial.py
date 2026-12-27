"""Register USDA's May 2024 NAIP survey on the same east/south grid as the lidar.

Material shaders sample this raster for local colour variation, roof patterns
and planting. The game remains fully local, including the standalone release.
"""

import rasterio
from rasterio import Affine
from rasterio.warp import reproject, Resampling
import numpy as np

from terrain import origin, basis, OUT, WIDTH, DEPTH, LEFT, TOP
from fetch import CACHE, fetch

SOURCE = (
    "https://naipeuwest.blob.core.windows.net/naip/v002/ca/2024/"
    "ca_060cm_2024/33117/m_3311718_sw_11_060_20240506.tif"
)
CELL = 0.75


def survey(path):
    CACHE.mkdir(exist_ok=True)
    fetch(path, SOURCE)
    corner = origin + basis @ [LEFT, TOP]
    tx = Affine(
        basis[0, 0] * CELL, basis[0, 1] * CELL, corner[0], basis[1, 0] * CELL, basis[1, 1] * CELL, corner[1]
    )
    pixels = np.empty((3, round(DEPTH / CELL), round(WIDTH / CELL)), dtype="uint8")
    with rasterio.open(path) as f:
        assert f.crs.to_epsg() == 26911 and f.count == 4
        reproject(
            source=rasterio.band(f, (1, 2, 3)),
            destination=pixels,
            dst_transform=tx,
            dst_crs=f.crs,
            num_threads=4,
            resampling=Resampling.cubic,
        )
    with rasterio.Env(GDAL_PAM_ENABLED="NO"):
        with rasterio.open(
            OUT / "aerial.webp",
            "w",
            driver="WEBP",
            dtype="uint8",
            count=3,
            height=pixels.shape[1],
            width=pixels.shape[2],
            QUALITY=82,
        ) as f:
            f.write(pixels)


if __name__ == "__main__":
    survey(CACHE / "naip.tif")
