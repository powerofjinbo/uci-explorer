# 地图制作与资料

[项目说明](../README.md) · [地点目录](directory.md) · [完整署名](../public/credits.txt)

## 这张地图覆盖什么

游戏以 Aldrich Park 附近的 `33.64593, −117.84274` 为本地坐标原点。东西约 3.07 公里，南北约 2.30 公里。核心包括 Ring Road、各学院和学生中心，也向东延伸至宿舍区与 ARC，向北包含 University Center 一带。为了避免玩家从模型边缘掉出去，活动边界比地形网格略小。

| 文件 | 当前版本的内容 |
| --- | --- |
| `public/data/campus.json` | 校园和周边共 1,804 个建筑轮廓、4,464 段道路与步道、1,213 块地表区域、17,332 条树冠模型记录、110 个长椅位置及校车数据 |
| `public/data/contours.bin` | 3,073 × 2,305 个高程样本，间隔 1 米，以厘米为单位的二维差分，分字节平面做 DEFLATE 压缩 |
| `public/data/relief.bin` | 兼容网格，769 × 577 个高程样本，间隔 4 米，小端有符号 16 位整数，每单位 1 厘米，零点取 NAVD88 以上 24 米 |
| `public/data/horizon.bin` | 601 × 601 个远景样本，间隔 100 米，小端有符号 16 位整数，每单位 1 米 |
| `public/data/aerial.webp` | 4096 × 3072 航摄颜色网格，间隔 0.75 米，与高程数据同向 |
| `public/data/meadow.webp` | 树下地表与草坪的明暗变化，上半张覆盖公园中心的 384 米见方区域，下半张覆盖 1,920 米见方区域 |
| `public/data/basepaths.webp` · `subsoil.webp` | 远景路面与近景地块。近景底图的透明度通道记录草地覆盖比例，绘制前分别还原混凝土与草地的底色。更改地块、遮阴或草地编码后，运行 `node scripts/bake.mjs` 同步更新两张图。 |
| `public/data/skylight-*.bin` | 4096 × 4096 天空可见度、2048 × 2048 的可见天空方向系数与两次漫反射数据、八个太阳方向的反射系数、分块索引和表面采样坐标 |
| `public/data/union.webp` · `bear.webp` | 室外两面旗帜使用的图案 |
| `public/data/portraits.bin` · `portraits.webp` | 六种行人头部的压缩几何和纹理 |
| `src/content/stops.json` | 61 个打卡点的中英文说明、入口位置、出处和检索别名 |
| `src/content/stars.json` · `public/data/moon.webp` | 2,370 颗亮星的天球坐标、星等与色指数，以及月面颜色贴图 |
| `src/content/waves.json` | 三个事件各 40 秒的三分量历史波形及其时间和缩放信息 |

`x` 朝东，`z` 朝南，`y` 向上，单位是米。经纬度到本地平面的近似变换为 `x = (lon + 117.84274) × 92767`，`z = (33.64593 − lat) × 110917`。地面网格从 `(−1280, −1152)` 开始，行内向东，逐行向南。建筑的 `p` 是外轮廓平铺坐标，`holes` 是中庭，`h` 是处理后的高度，`base` 是地面基准，`c` 是楼号。楼号和邮寄地址的数字含义不同。

### 平面、道路与站点

- 建筑轮廓、路网、地表和部分设施来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。五个小区域的范围写在 [fetch.py](../scripts/fetch.py) 中。衍生校园数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，可在游戏的「设置 → 关于」下载，也可直接使用 [campus.json](../public/data/campus.json)。
- 名称、简称与楼号参考 [UCI 校园地图](https://map.uci.edu/) 和 [校园地图 PDF](https://ce.uci.edu/uci/media/Documents/campus-map.pdf)。[地点目录](directory.md) 中每个打卡点的英文名称均链接至相应资料。入口坐标经过游戏内碰撞校验。
- 游戏巴士参考 [Anteater Express 线路图中的 M Line](https://shuttle.uci.edu/wp-content/uploads/2025/10/all-routes.pdf#page=9)。地图显示 20 个站点，其中 11 站组成游戏环线。Puerta del Sol South 为估算位置。构建时在有向道路上连接各段，运行时沿平滑曲线行驶，转弯前减速。线路、车道、停站点、车速和发车方式为模拟，实际信息请查 [校车官网](https://shuttle.uci.edu/)。
- 步行导航在 1.6 米网格上做 A* 搜索，优先走步道，避开建筑、水面和桥栏等障碍。沉浸步行另有近距离选点寻路，会检查树干、路灯、长椅、扶手与路面高度变化。游戏有跨路天桥、台阶和坡地。路线不包含实时施工、门禁和无障碍通行信息。

### 地形和外观

[USGS 3DEP](https://www.usgs.gov/3d-elevation-program) 的 `CA_CaliforniaGaps_B23` 项目提供了地面高程和[激光点云](https://registry.opendata.aws/usgs-lidar/)。脚本从 1 米 DEM `USGS_1M_11_x42y373_CA_CaliforniaGaps_B23` 截取校园，滤去孤立尖峰后保留 1 米网格，另存 4 米网格供兼容模式使用。West Peltason 一处人行天桥下的道路做了局部插值，避免原始高程把道路抬到桥面。桥面另行建模。

12 个 LAZ 瓦片用于估计树冠和屋顶。以建筑轮廓内缩 0.8 米后的点为样本，从点云表面估算屋顶高度，同时参考地面高程。当前数据中 1,755 个建筑轮廓使用了点云高度，其余结合楼层数、地图标签或人工估算。近处对部分建筑单独建模，远处减小几何细节。立面、窗户、楼层、屋顶设备和入口有简化。

远山使用 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 瓦片，按 100 米间距重采样，详见 [Mapzen 地形来源](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。树木位置结合地图库、点云的局部极大值和程序化补植。树种、开花状态、行人、声音、天气和室内陈设都是游戏表现。18 个可进入地点使用 13 类示意室内场景，未按楼层图复刻。

### 近景建模与实拍对照

[USDA NAIP](https://planetarycomputer.microsoft.com/dataset/naip) 在 2024 年 5 月 6 日拍摄的 [60 厘米原始影像](https://naipeuwest.blob.core.windows.net/naip/v002/ca/2024/ca_060cm_2024/33117/m_3311718_sw_11_060_20240506.tif) 经 `scripts/aerial.py` 重采样。屋顶、绿地和地面在着色时读取局部颜色。路面近景独立绘制步道边缘、接缝和材质。航摄影像只提供俯视信息。

`scripts/details.py` 从地表高程网格和航摄影像提取 214 幢建筑上的 713 组屋顶凸起，并对部分树冠估算长短轴和方位。地形、航片、地图和照片的时间不同，树冠尺度、设备用途和建筑细节都可能与今天的现场有差异。

[学生中心建模记录](student-center.md)列出 113 号楼的楼层图、露台布置、设备层与桥面测量。局部位置参考尔湾市 [2024](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2024/ImageServer)、[2025](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2025/ImageServer) 和 [2026](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer) 航片的地面控制点。航片用于辨认边界和植被，立面按实景照片和可见测点手工建模。西庭、书店入口和咖啡店附近的一部分树木被重新定位或补植，因此场景加载后有 17,375 条乔木记录。灌木、花带和独立建模的庭院树不计入文件内的原始树木总数。

[克劳尔楼、跨文化中心和学生服务楼](campus-entrances.md)列出入口照片、场地资料、校准方法和前后误差。参考照片用于辨认构件、尺度与方位。文档中的对照图均来自本项目的三维场景。

[环路桥洞与广场](ring-mall.md)记录上下两层走面、雕塑人物和位置、两处台阶、Gateway 坡道与餐厅入口。附表把同一批屋顶回波用于两个版本，分别报告固定墙线以内和原始轮廓周围的结果。

### Aldrich Park 与树木

`scripts/park-survey.json` 保存内环与公园中 19 段路径的线位和宽度拟合值。重建时，`park.py` 按两端点匹配路段，同步调整邻接小径。绘图、寻路与碰撞检测使用同一份几何。路边的长椅、花丛和灌木有独立的近景模型。

`scripts/forest.py` 把点云中的树冠与 [WCA 的 UC Irvine 树木清查图层](https://services2.arcgis.com/zzN1kKcv4jyJtkCg/arcgis/rest/services/WCA_UCIrvine_TreeInv_072623/FeatureServer/0) 作局部匹配，结合航片、冠幅、株高与树干估计值分成 22 组外形。`growth.py` 和 `crowns.py` 将分布与冠层剖面编码成建模参数。画面中的枝干与叶片由这些参数生成。17,332 条记录涵盖整个游戏区域，包含周边街道和社区，不能当作校内树木总数或逐株树种鉴定。

`scripts/understory.py` 结合近地面点云的反射强度、航片中的红光与近红外信息，推算树荫下的地表差异。着色器在草地范围内混合裸土、落叶和草叶，用同一位置的值控制草叶长度。反射强度受遮挡与扫描角度影响，颜色、草地干湿与各类花期均为视觉模拟。

### 建筑和参考照片

[UCI 广场平面](https://studentcenter.uci.edu/events/venue-information/outdoor-plazas/)、[Ring Mall 资料](https://studentcenter.uci.edu/events/venue-information/ring-mall/)、[校园设计文件](https://planningandsustainability.uci.edu/physical/pdf/UCI-Physical-Design-Framework.pdf)、[Langson Library](https://evanescentlight.com/UCI/LangsonLibrary.html) 与[物理科学区照片](https://evanescentlight.com/UCI/Physical%20Sciences.html)用于比对广场、楼体轮廓、柱距和铺装。台阶和露台的可行走面与模型共享标高。天气、光照和天空均为模拟。天空和表面素材来自 [Poly Haven](https://polyhaven.com/license) 与 [ambientCG](https://docs.ambientcg.com/license/)。行人的面部使用 [MakeHuman 核心资源](https://static.makehumancommunity.org/about/license.html)，服饰、步态和校园角色由应用生成。

[UCI Admissions 的虚拟导览](https://tour.admissions.uci.edu/uci/home/)按需在独立面板中打开。`src/content/panoramas.ts` 保存 44 个可切换的站点链接，按地点匹配到附近的三维区域。各站实际镜位与三维镜头可能不同。实景和讲解由原服务提供，离线包不含校方播放器的素材。

### 从旗杆广场到 University Center

[Aldrich Hall](https://www.dfa.uci.edu/aldrich-hall/about/index.php) 的体量、钟面和架空走廊参照[校园照片](https://evanescentlight.com/UCI/Aldrich%20Hall_Langston%20Library.html)与点云搭建。[旗杆场地平面图](https://studentcenter.uci.edu/wp-content/uploads/2025/09/Ring-Mall-Flag-Poles.pdf)用于放置旗杆。加州旗的图案取自[公有领域矢量图](https://commons.wikimedia.org/wiki/File:Flag_of_California.svg)。配送机器人的外形参考[设备尺寸](https://collection.sciencemuseumgroup.org.uk/objects/co8697500/starship-technologies-self-driving-delivery-robot)，路线与让行逻辑为模拟。玫瑰园中央的青铜造型是对 [Form No. 2](https://brianpellar.com/form-no-2-gallery) 的简化表现。剧院入口、玻璃幕墙和广场参照[市政资料](https://irvine.granicus.com/MetaViewer.php?event_id=2755&meta_id=179728&view_id=#page=44)，透过门窗看到的厅内陈设为推测。

[Watson Bridge](https://newuniversity.org/2025/07/21/building-history-forty-years-of-uc-irvines-watson-bridge/) 的桥面、折返梯和螺旋坡道从激光点云拟合，用[桥头照片](https://www.physics.uci.edu/~silverma/build/bridgeouter.jpg)比对。两端接入地面路网，同一平面位置可能有不同高度的通路。选点和自动步行用所在层区分桥下、桥上和坡道。对岸的办公塔楼和临街店铺分别参考[塔楼资料](https://orionpropertypartners.com/content/uploads/2015/09/University-Tower-Brochure3.pdf)与[商场总平面图](https://assets.ctfassets.net/l16b5usqno44/umb-media-18825/1b0f3155b68e61da0b86be23bb7c2e7d/SitePlan_6100_UniversityCenter.pdf)。沿街业态、门牌和铺装存在简化。

### 光影

时间以 `America/Los_Angeles` 计算，含加州夏令时。默认日期为 2026 年 5 月 6 日。太阳和月亮的位置、月相及日出日落由 [Astronomy Engine](https://github.com/cosinekitty/astronomy) 根据校区坐标计算。地平线时间不计附近楼群和树木遮挡。夜空取自 [HEASARC 亮星表](https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html)，月面使用 [NASA CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) 的 LROC 彩色图。星光亮度、云层、雨和地面积水均作了艺术处理。

固定建筑和广场的漫射天光用 Embree 预计算。每个面按实际尺寸分配采样点，对法线一侧的半球做遮挡测试。地面使用独立的 1,024 × 1,024 米区域。运行时按网格校验数据，叠加动态阳光、树影和近处的屏幕空间遮蔽。玻璃反射会依据可见性选择最多三个主要平面，用裁切过的镜像相机重绘街景。其余玻璃仍使用近似的环境反射。分块拍照时各块沿用同一镜面和投影。

可见天空按方位、仰角和地平线附近的亮度分布做积分。用 `python scripts/project_sky.py` 可从项目自带的日间和黄昏全景重新算出六组 RGB 系数。离线积分的四个分量写入 `UCI7` 格式的光照数据，每个分量用 4 位带符号数表示。绘制时按太阳高度和云量插值，区分同一栋楼朝向天空不同区域的墙面、挑檐和窗洞。日光的硬阴影由单独的阴影贴图处理。

第一轮漫反射保留受光面的颜色和太阳方向。第二轮由另一个采样序列追踪到已计算的表面，叠加其反射光。没有对应坐标的表面、背面和植被不传递第二轮光。树冠本身用光线穿过椭球的长度近似叶片遮挡与透光。画面曝光依据中心加权的对数亮度和高光范围调整。这些计算以实时浏览为目标，不能用于建筑采光分析。

### 历史波形

回放使用 [SCEDC](https://doi.org/10.7909/C3WD3xH1) 存档的 [Southern California Seismic Network](https://doi.org/10.7914/SN/CI) 数据。选取 CI.STG 台站的 HNE、HNN 和 HNZ 三个通道，事件资料来自 USGS。

| 事件 | 数据入口 |
| --- | --- |
| [2008 Chino Hills](https://earthquake.usgs.gov/earthquakes/eventpage/ci14383980) | [SCEDC 事件存档](https://scedc-pds.s3.amazonaws.com/event_waveforms/2008/2008_211/14383980.ms) |
| [2014 Brea / La Habra](https://earthquake.usgs.gov/earthquakes/eventpage/ci15481673) | [SCEDC FDSN](https://service.scedc.caltech.edu/fdsnws/dataselect/1/) |
| [2019 Ridgecrest](https://earthquake.usgs.gov/earthquakes/eventpage/ci38457511) | [SCEDC FDSN](https://service.scedc.caltech.edu/fdsnws/dataselect/1/) |

按当时的通道灵敏度换算 100 Hz 记录，使用 0.28–8 Hz 四阶巴特沃斯带通滤波与双向零相位处理，降到 25 Hz，再截取包含强振动的 40 秒。各事件分别按峰值归一化。回放没有完整反演仪器响应，画面摇动仅供体验，不能据此比较建筑安全性或推算校园实际震动。应用不提供实时监测或预警。

## 可选的数据重建

正常开发、构建和游玩都可以使用现成文件。只在需要更新原始地图时运行以下命令。请先保留当前数据副本。建议使用 Python 3.11 或更高版本和 `curl`，将原始文件与点云中间结果放在空间充足的磁盘上。可先设置 `UCI_DATA_CACHE` 为大容量目录的绝对路径，默认保存在项目的 `.cache/` 内。所有命令在项目根目录执行。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/fetch.py
python scripts/campus.py
python scripts/aerial.py
python scripts/details.py
python scripts/crowns.py
python scripts/forest.py
python scripts/understory.py
python scripts/horizon.py
python scripts/night.py
npx playwright install chromium
node scripts/bake.mjs
SKY_RAYS=144 BOUNCE_RAYS=192 SECONDARY_RAYS=72 SOLAR_SAMPLES=72 node scripts/skylight.mjs
node scripts/directory.mjs
npm test
```

烘焙脚本将同一条压缩流分成不超过 16 MiB 的文件，保存在 `public/data/skylight-<摘要>-<序号>.bin`。开发服务器和网页构建会校验完整数据的摘要及顺序。浏览器并行读取各段，按原顺序交给同一个解压器。离线 HTML 内嵌相同的各段。可在构建后执行 `node tests/daylightBuild.mjs`，逐字节比较构建产物和原文件，并检查实景加载的光照批次数。

运行 `node` 命令前先执行 `npm ci`。`bake.mjs` 和预览图脚本调用 ImageMagick 的 `convert`，需要 WebP 编码支持。修改街道、树木、地块或 `src/world/paint.ts` 后运行 `node scripts/bake.mjs`。修改固定建筑或广场网格后重新运行 `node scripts/skylight.mjs`。默认每个采样点使用 64 条天空可见度射线和 96 条间接光射线，每个太阳方向使用 48 个反射样本，第二次漫反射另取最多 72 条射线。发布版使用 144 条天空可见度射线、192 条间接光射线，每个太阳方向上抽取 72 个反射样本，并用另 72 条射线计算第二次漫反射。通过 `SKY_JOBS` 限制进程数，用 `SKY_CACHE` 指定可恢复的计算缓存目录。原始数据以及预览图可放到 `UCI_DATA_CACHE`。建筑坐标、精度对照和复核方法见[建筑校核记录](architecture.md)。`node scripts/flags.mjs <加州旗.svg>` 生成旗帜纹理。修改近景外观后可运行 `node scripts/views.mjs` 重拍所有起点，或用 `node scripts/views.mjs langson infinity` 指定场景。树皮和树叶素材用 `python scripts/nursery.py` 下载和处理，随后执行 `node scripts/foliage.mjs` 生成树叶图集。可选的 `python scripts/portraits.py` 从 CC0 素材重建行人头像。这些资源都已随源码提供。

缓存包括原始数据和派生的点云网格。重建已更新的瓦片时，使用一个新的工作目录或同时更新对应网格缓存。`campus.py` 会调用 `terrain.py` 和 `shuttle.py`。OSM 会随时间变化，重新抓取时标识符、建筑和道路连接可能改变。若站点或楼号失配，请检查 `scripts/campus.py`、`scripts/shuttle.py` 与 `src/content/` 中的对应关系并重跑测试。

单独更新历史波形需要 ObsPy。

```bash
python -m pip install 'obspy>=1.4'
python scripts/seismograms.py
npm test
```

制作后的三维场景、地图与声音资源均在本地运行。音乐和两条环境声为本项目生成。随包提供 Astronomy Engine、Three.js、Lucide 和 Manrope 的[署名与许可](../public/credits.txt)。
