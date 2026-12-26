# 地图制作与资料

[项目说明](../README.md) · [地点目录](directory.md) · [完整署名](../public/credits.txt)

## 这张地图覆盖什么

游戏以 Aldrich Park 附近的 `33.64593, −117.84274` 为本地坐标原点。东西约 3.07 公里，南北约 2.30 公里。核心包括 Ring Road、各学院和学生中心，也向东延伸至宿舍区与 ARC，向北包含 University Center 一带。为了避免玩家从模型边缘掉出去，活动边界比地形网格略小。

| 文件 | 当前版本的内容 |
| --- | --- |
| `public/data/campus.json` | 校园和周边共 1,804 个建筑轮廓、4,464 段道路与步道、1,213 块地表区域、14,320 个树木位置、110 个长椅位置及校车数据 |
| `public/data/relief.bin` | 769 × 577 个高程样本，间隔 4 米，小端有符号 16 位整数，每单位 1 厘米，零点取 NAVD88 以上 24 米 |
| `public/data/horizon.bin` | 601 × 601 个远景样本，间隔 100 米，小端有符号 16 位整数，每单位 1 米 |
| `src/content/stops.json` | 60 个打卡点的中英文说明、入口位置、出处和检索别名 |
| `src/content/waves.json` | 三个事件各 40 秒的三分量历史波形及其时间和缩放信息 |

`x` 朝东，`z` 朝南，`y` 向上，单位是米。经纬度到本地平面的近似变换为 `x = (lon + 117.84274) × 92767`，`z = (33.64593 − lat) × 110917`。地面网格从 `(−1280, −1152)` 开始，行内向东，逐行向南。建筑的 `p` 是外轮廓平铺坐标，`holes` 是中庭，`h` 是处理后的高度，`base` 是地面基准，`c` 是楼号。楼号和邮寄地址的数字含义不同。

### 平面、道路与站点

- 建筑轮廓、路网、地表和部分设施来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。五个小区域的范围写在 [fetch.py](../scripts/fetch.py) 中。衍生校园数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，可在游戏的「设置 → 关于」下载，也可直接使用 [campus.json](../public/data/campus.json)。
- 名称、简称与楼号参考 [UCI 校园地图](https://map.uci.edu/) 和 [校园地图 PDF](https://ce.uci.edu/uci/media/Documents/campus-map.pdf)。[地点目录](directory.md) 中每个打卡点的英文名称均链接至相应资料。入口坐标经过游戏内碰撞校验。
- 游戏巴士参考 [Anteater Express 线路图中的 M Line](https://shuttle.uci.edu/wp-content/uploads/2025/10/all-routes.pdf#page=9)。地图显示 20 个站点，其中 11 站组成游戏环线。Puerta del Sol South 为估算位置。构建时在有向道路上连接各段，运行时沿平滑曲线行驶，转弯前减速。线路、车道、停站点、车速和发车方式为模拟，实际信息请查 [校车官网](https://shuttle.uci.edu/)。
- 步行导航在 1.6 米网格上做 A* 搜索，优先走步道，避开建筑、水面和桥栏等障碍。游戏有跨路天桥、台阶和坡地。路线不包含实时施工、门禁和无障碍通行信息。

### 地形和外观

[USGS 3DEP](https://www.usgs.gov/3d-elevation-program) 的 `CA_CaliforniaGaps_B23` 项目提供了地面高程和[激光点云](https://registry.opendata.aws/usgs-lidar/)。脚本从 1 米 DEM `USGS_1M_11_x42y373_CA_CaliforniaGaps_B23` 截取校园，平滑后按 4 米采样。West Peltason 一处人行天桥下的道路做了局部插值，避免原始高程把道路抬到桥面。桥面另行建模。

12 个 LAZ 瓦片用于估计树冠和屋顶。以建筑轮廓内缩 0.8 米后的点为样本，从点云表面估算屋顶高度，同时参考地面高程。当前数据中 1,755 个建筑轮廓使用了点云高度，其余结合楼层数、地图标签或人工估算。近处对部分建筑单独建模，远处减小几何细节。立面、窗户、楼层、屋顶设备和入口有简化。

远山使用 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 瓦片，按 100 米间距重采样，详见 [Mapzen 地形来源](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。树木位置结合地图库、点云的局部极大值和程序化补植。树种、开花状态、行人、声音、天气和室内陈设都是游戏表现。18 个可进入地点使用 13 类示意室内场景，未按楼层图复刻。

### 历史波形

回放使用 [SCEDC](https://doi.org/10.7909/C3WD3xH1) 存档的 [Southern California Seismic Network](https://doi.org/10.7914/SN/CI) 数据。选取 CI.STG 台站的 HNE、HNN 和 HNZ 三个通道，事件资料来自 USGS。

| 事件 | 数据入口 |
| --- | --- |
| [2008 Chino Hills](https://earthquake.usgs.gov/earthquakes/eventpage/ci14383980) | [SCEDC 事件存档](https://scedc-pds.s3.amazonaws.com/event_waveforms/2008/2008_211/14383980.ms) |
| [2014 Brea / La Habra](https://earthquake.usgs.gov/earthquakes/eventpage/ci15481673) | [SCEDC FDSN](https://service.scedc.caltech.edu/fdsnws/dataselect/1/) |
| [2019 Ridgecrest](https://earthquake.usgs.gov/earthquakes/eventpage/ci38457511) | [SCEDC FDSN](https://service.scedc.caltech.edu/fdsnws/dataselect/1/) |

按当时的通道灵敏度换算 100 Hz 记录，使用 0.28–8 Hz 四阶巴特沃斯带通滤波与双向零相位处理，降到 25 Hz，再截取包含强振动的 40 秒。各事件分别按峰值归一化。回放没有完整反演仪器响应，画面摇动仅供体验，不能据此比较建筑安全性或推算校园实际震动。应用不提供实时监测或预警。

## 可选的数据重建

正常开发、构建和游玩都可以使用现成文件。只在需要更新原始地图时运行以下命令。请先保留当前数据副本。建议使用 Python 3.11 或更高版本和 `curl`，为原始文件和缓存预留数 GB 空间。所有命令在项目根目录执行。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/fetch.py
python scripts/campus.py
python scripts/horizon.py
node scripts/directory.mjs
npm test
```

下载缓存保存在 `.cache/` 中，包括原始数据和派生的点云网格。重建已更新的瓦片时，使用一个新的工作目录或同时更新对应网格缓存。`campus.py` 会调用 `terrain.py` 和 `shuttle.py`。OSM 会随时间变化，重新抓取时标识符、建筑和道路连接可能改变。若站点或楼号失配，请检查 `scripts/campus.py`、`scripts/shuttle.py` 与 `src/content/` 中的对应关系并重跑测试。

单独更新历史波形需要 ObsPy。

```bash
python -m pip install 'obspy>=1.4'
python scripts/seismograms.py
npm test
```

制作后的三维场景、地图与声音资源均在本地运行。音乐和两条环境声为本项目生成。随包提供 Three.js、Lucide 和 Manrope 的[署名与许可](../public/credits.txt)。
