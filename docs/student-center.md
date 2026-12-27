# 113 号楼 · 从下沉庭院到屋顶

[项目说明](../README.md) · [建筑校核记录](architecture.md) · [数据来源](data.md)

从 [Ring Mall 的南楼](student-south.jpg) 往北走，经过[舞台](terrace-stage.jpg)和临街餐厅，正对着高玻璃幕墙下的入口。门楣上方的食蚁兽由悬杆吊起，玻璃两侧的石墙一直伸到檐下。在西侧，餐厅楼上的桌椅和遮阳伞露在栏板上方。从露台走到[西庭](west-court.jpg)，可以看见坡道、分层栏杆和桥面的高差。

| [露台主入口](student.jpg) | [桥下的 Doheny Patio](doheny.jpg) |
| --- | --- |
| ![主入口玻璃墙、深挑檐和悬挂雕塑](student.jpg) | ![廊架、餐桌与上方的 Mesa Court 步行桥](doheny.jpg) |

## 同机位对照

左右两张由浏览器在同一世界坐标、视线、视角、日期、时刻和天气下渲染。第一组以学生中心重建前的校园为基准。地面标高、植被、渲染和建筑同时发生过变化。

| 重建前 | 重建后 |
| --- | --- |
| ![原有入口](sc-gate-prior.jpg) | ![主入口与柱下空间](sc-gate-new.jpg) |
| ![原南侧通道](sc-portal-prior.jpg) | ![透过两翼间隙看露台](sc-portal-new.jpg) |
| ![原广场](sc-stage-prior.jpg) | ![舞台与两侧遮阳构件](sc-stage-new.jpg) |
| ![原有书店一侧](sc-hill-photo-prior.jpg) | ![The Hill 门面与铺地](sc-hill-photo-new.jpg) |
| ![原楼顶](sc-roof-prior.jpg) | ![多层屋面及错开的庭院](sc-roof-new.jpg) |

下面四组各自采用相关构件细化前的版本。上方屋面和下层入口需要同时检查。从楼顶看，天窗和百叶的高度决定投影长短。从廊架下看，挡土墙的收口和树根标高决定花池是否完整。

| 局部修正前 | 修正后 |
| --- | --- |
| ![原天窗](ro-glass-prior.jpg) | ![斜天窗与相邻百叶](ro-glass-new.jpg) |
| ![原设备区](ro-iron-prior.jpg) | ![钢桁架、导水面与设备](ro-iron-new.jpg) |
| ![原西侧转角](ro-tables-prior.jpg) | ![上层露台、遮阳伞及入口退深](ro-tables-new.jpg) |
| ![原先穿过露台的坡面](cf-garden-prior.jpg) | ![花池和树丛绕过廊架末端](cf-garden-new.jpg) |

## 定位依据

- [校方楼层图](https://studentcenter.uci.edu/wp-content/uploads/2025/04/uci-student-center-map.pdf)用于区分入口、各翼和上下层。通过转角、内院、入口线和高处激光点对齐局部网格。主楼与露台分别在两个坐标系中建模，夹角为 45°。模型保留原有地图 ID，可与同一批测点比较。
- [Student Center Terrace 的活动平面](https://studentcenter.uci.edu/wp-content/uploads/2026/03/Ring-Mall-Student-Center-Terrace-new.pdf)、[Anteater Steps 平面](https://studentcenter.uci.edu/wp-content/uploads/2025/09/Ring-Mall-Anteater-Steps.pdf)及[校方入口照片](https://news.uci.edu/2021/04/20/uci-announces-employee-student-back-to-campus-plans/)帮助确定舞台、台阶、花池和进深。活动占地与墙体边界分开处理。悬挂雕塑用独立的三维曲线截面塑形。
- [Doheny Patio 一侧](https://studentcenter.uci.edu/wp-content/uploads/2026/08/venue-info-doheny-patio-1.jpg)、[反向视角](https://studentcenter.uci.edu/wp-content/uploads/2026/08/venue-info-doheny-patio-2.jpg)和[室内照片](https://studentcenter.uci.edu/wp-content/uploads/2026/08/venue-info-doheny-bcd-classroom.jpg)用于比对三组门、方砖、外挑窗和廊架。沿墙的桌子和藤蔓是对现场布置的近似。门后用有视差的房间表现玻璃后的深度。
- [步行桥施工照片](https://news.uci.edu/2016/06/20/walk-this-way-new-pedestrian-bridge-to-connect-campus-community/)提供了腹杆和护栏参照。[桥面](mesa-bridge.jpg)沿里程分别拟合两端坡道和中跨拱度。模型中桥轴长约 114 米，16 格钢桁架沿桥面起伏。接露台的一端较原表面提高约 6 米，桥下仍保留低处的道路。
- [The Hill](hill.jpg) 的低屋面延伸到下层车道上方。[北侧入口](hill-stairs.jpg)沿弧墙展开，半径约 5.22 米。两道楼梯在下层门前汇合。下方卸货区、坡道、桥底与地面均单独建模。远离激光可见范围的室内部分根据邻接标高延伸。
- [咖啡店外的花池](cafe.jpg)沿路缘转弯。路面使用八排横断面控制内外侧坡度。树丛按树木清查位置、航片和树冠回波定位。挡墙砌块、压顶石的顶面和底面在转角共用斜接线。近景检查覆盖墙的外角、檐下背面和铺装与周边地形之间的接缝。

## 透光和阴影

| [Ma Garden](ma-garden.jpg) | [夏至下午的帆影](ma-june.jpg) |
| --- | --- |
| ![两面玻璃之间的下沉庭院](ma-garden.jpg) | ![桌面、木条座椅、帆影和花架](ma-june.jpg) |

参考[校方庭院照片](https://studentcenter.uci.edu/wp-content/uploads/2023/02/study-ma-atrium.jpg)，用四块独立曲面重建相互遮挡的遮阳帆。逐块计算两面的入射光，并按织物的颜色估计反射和透射。下层能看到通过上层的有色光，两层交叠处仍会减光。遮阳帆的散射参数是视觉估计，网格拟合只约束形状。室内亮度、家具、门扇开合、植栽品种和设备用途也含推断。

[斜天窗和屋面设备](ro-iron-new.jpg)使用独立几何。斜天窗分成 18 跨，倾斜玻璃沿自身法线计算反射。桁架下的导水面、格栅、风管弯头与风机分开接光。相邻屋面采用各自的排水坡度，矮女儿墙沿坡线收边。

## 怎样理解误差

用 [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) 的同一批高处点，沿竖直方向投到浏览器使用的建筑网格。比较以米计的绝对高差。采样区域以原始地图轮廓向外扩展六米，按原楼高及邻域点密度筛选。整个流程也用这些数据指导建模，因此下表衡量模型与输入的吻合程度，不能据此推断独立测绘精度。

| 原始地图记录 | 高处点 | 高差中位数（米） | 第 90 百分位（米） | 一米以内 | 高处覆盖率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 157979894 主楼 | 29,127 | 2.790 → 0.029 | 11.280 → 7.443 | 5.73% → 83.35% | 84.94% → 82.16% |
| 157979900 南楼 | 25,734 | 0.840 → 0.029 | 3.343 → 0.472 | 68.75% → 95.09% | 94.54% → 99.33% |

主楼的高处覆盖率略降。覆盖率统计射线碰到的模型高度是否达到原始楼高的 65%，原外扩范围内有低翼、露天空间和树冠。**主楼仍有一成样本高差达到约 7.4 米或更多。** 为区分边界和内部，另取落在新模型平面内的 24,232 与 25,203 个点，分别有 95.47% 和 95.89% 落在一米内。这两组是诊断子集，不能替代上表。

### 分层和立面近景

平面上相同的位置可能同时有桥、道路、窗顶和走廊。每一行都使用适合该层的射线起点和固定样本。道路检查将地形和人工铺面中较高的表面计入。从每个帆面测点向上和向下寻找最近的表面，保留相互重叠的布层。帆面与庭院的中位误差超过 0.5 米时按 0.5 米报告。

| 模型表面 | 点数 | 高差中位数（米） | 十厘米以内 |
| --- | ---: | ---: | ---: |
| Mesa Court 桥板 | 2,531 | 0.0129 | 100.00% |
| Ma Garden 遮阳帆 | 994 | 0.0189 | 91.95% |
| Ma Garden 庭院地面 | 115 | 0.0220 | 93.91% |
| 书店屋面 | 29,472 | 0.0139 | 93.53% |
| 北侧入口雨篷 | 131 | 0.0306 | 87.79% |
| 直梯 | 16 | 0.0334 | 93.75% |
| 斜向梯段 | 66 | 0.0349 | 87.88% |
| 门前平台 | 61 | 0.0220 | 96.72% |
| Pereira Drive | 2,263 | 0.0157 | 99.73% |
| 书店侧巷 | 2,965 | 0.0096 | 100.00% |
| 咖啡店弯道 | 622 | 0.0209 | 99.20% |
| 卸货台 | 207 | 0.0091 | 99.52% |
| 卸货台坡道 | 151 | 0.0256 | 96.69% |
| 书店下方车道入口 | 94 | 0.0209 | 95.74% |
| 斜天窗 | 170 | 0.0517 | 74.71% |
| 桁架下的导水面 | 1,315 | 0.0126 | 99.85% |
| 金属格栅与桁架 | 1,163 | 0.0620 | 65.09% |
| 书店设备围屏 | 133 | 0.0710 | 59.40% |

激光能分辨梁、围屏和楼板的大致高度，窄杆件和百叶间的空隙仍会使部分射线穿过。直梯的样本尤其少，踏步级数、窗棂、门把手、扶手截面依据照片和可用长度推断。

### 屋面坡度

[拟合脚本](../scripts/fit_membranes.py)把场地划分为边长 1.6 米的小方格，整格留出约五分之一的点，比较平板和坡面的高差。屋面的分区线由人工对照全图选取，留出测试只检查拟合系数。最终网格使用全部样本重新估计。

| 分区 | 留出点 | 中位高差（毫米） | 第 90 百分位（毫米） |
| --- | ---: | ---: | ---: |
| 西翼 | 1,996 | 68 → 12 | 198 → 50 |
| 连接段 | 3,260 | 32 → 14 | 102 → 54 |
| 东翼 | 4,132 | 65 → 13 | 145 → 43 |
| 入口屋面 | 61 | 372 → 18 | 412 → 126 |
| 办公翼 | 2,092 | 33 → 11 | 77 → 35 |

### 复核命令

按[建筑校核记录](architecture.md#在本地复核)准备点云、安装依赖并导出场景。使用同一版 `student.json` 向前后的模型投射相同的分层样本。重新拟合的坡面参数先写入临时目录，方便逐字节核对。

```bash
python scripts/check_roofs.py "$BAKE_DIR" 157979894 157979900
python scripts/check_mesa.py "$BAKE_DIR"
python scripts/check_atrium.py "$BAKE_DIR"
python scripts/check_service.py "$BAKE_DIR"
python scripts/check_bookstore.py "$BAKE_DIR" --sites "$BAKE_DIR/student.json"
python scripts/check_plant.py "$BAKE_DIR" --sites "$BAKE_DIR/student.json"
python scripts/fit_membranes.py "$BAKE_DIR/student.json" --out "$BAKE_DIR/studentFalls.ts"
cmp src/world/studentFalls.ts "$BAKE_DIR/studentFalls.ts"
node --test tests/student*.test.mjs tests/mesa.test.mjs tests/doheny.test.mjs tests/atrium.test.mjs tests/service.test.mjs tests/bookstore.test.mjs
```
