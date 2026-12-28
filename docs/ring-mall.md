# 从人文桥下到 Brandywine

[英文漫游](https://powerofjinbo.github.io/uci-explorer/?en) · [地点目录](directory.md) · [坐标与数据来源](data.md) · [返回项目](../README.md)

## 从拱顶下面进入公园

[站在公园一侧看桥洞](https://powerofjinbo.github.io/uci-explorer/?en#view/jao-bridge)，或[从拱顶下朝公园走](https://powerofjinbo.github.io/uci-explorer/?en#view/jao-vault)。沿小路往南走就能到饶氏雕塑园。桥上沿 Ring Mall 横穿，桥下沿沥青道往返。桥面和桥下的路径可以落在同一平面坐标上。角色高度、运动方向和所在层共同决定脚下的地面，骑车进洞后也可以下车步行。

![桥下的拱腹、沥青路和出口](ring-underpass.jpg)

[公园实景](https://udisc.com/courses/uci-aldrich-park-PKGN/photos)能看见浅色拱口没入草坡。两端的曲线分别拟合，模型横向跨度约 12.7 米。路面宽度和转弯取自点云里沥青和草地的反射强度变化。拱顶、两侧护墙和路肩共用一套断面。拱腹从两端接受天空光与地面反射，亮度随日照方向变化。

## 饶氏雕塑园

[站在小径旁看四座石雕](https://powerofjinbo.github.io/uci-explorer/?en#view/jao)。[校报的现场报道和照片](https://newuniversity.org/2025/05/02/frozen-in-time-taking-a-tour-of-the-statues-at-uci/)标出李白、麻姑、屈原和老子。麻姑的塑像位于圆形绿篱中央。模型根据每座像的衣袖、手势、发饰和底座单独塑形。下表按模型由北到南排列，点击名字可以在游戏中近看每座石雕。原点和单位见[地图说明](data.md)。

| 人物 | 建模时的辨认特征 | 向东坐标（米） | 向南坐标（米） |
| --- | --- | ---: | ---: |
| [老子](https://powerofjinbo.github.io/uci-explorer/?en#view/jao-lao-zi) | 坐姿，长须垂向胸前 | −32.16 | −197.31 |
| [屈原](https://powerofjinbo.github.io/uci-explorer/?en#view/jao-qu-yuan) | 立姿，宽袖在身前相合 | −22.46 | −191.25 |
| [麻姑](https://powerofjinbo.github.io/uci-explorer/?en#view/jao-magu) | 一手托举寿桃，衣带向外飘起 | −28.13 | −185.21 |
| [李白](https://powerofjinbo.github.io/uci-explorer/?en#view/jao-li-bai) | 仰首举杯，站在窄石台上 | −22.48 | −179.13 |

![游戏中的雕塑园和四座不同的基座](ring-garden.jpg)

台座中心和圆形种植池参考尔湾市 [2024 年航片](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2024/ImageServer)、[2026 年航片](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer)与 USGS 3DEP。坐标便于开发者核对模型，人物背面、局部纹理和受遮挡的物件依照可见的比例补全。铭牌只列出能核实的名字。

## 台阶、坡道和入口

- [Gateway 广场](https://powerofjinbo.github.io/uci-explorer/?en#view/gateway-ramp)的斜坡在楼梯旁从低处上到平台。坡底、平台和两侧花池分别接地。游戏中的坡度和净宽是场景估计值。
- [McGaugh Hall](https://powerofjinbo.github.io/uci-explorer/?en#view/bio-steps) 前的台阶、扶手和上层平台接向讲堂。[BC’s Cavern 露台](https://powerofjinbo.github.io/uci-explorer/?en#view/bio-north)另有通往下层的阶梯。参照[广场平面](https://www.studentcenter.uci.edu/wp-content/uploads/2026/03/Plaza-Biological-Sciences.pdf)、[讲堂资料](https://classrooms.uci.edu/classrooms/hslh/)和[实景照片](https://evanescentlight.com/UCI/BioSci.html)。
- [星巴克](https://powerofjinbo.github.io/uci-explorer/?en#view/bio-cafe)的两个服务窗口对着弧形长凳。门侧石材、深色雨棚、外露拉杆与设备百叶参考[建筑事务所照片](https://www.sternarchitects.com/uci.html)。屋顶开口和机柜位置根据航片与高程推定。圆形标志采用原创咖啡豆和蒸汽图案。
- [Brandywine 和中土双塔](https://powerofjinbo.github.io/uci-explorer/?en#view/brandywine)的首层有折角玻璃、水平檐带和[退入的门厅](https://powerofjinbo.github.io/uci-explorer/?en#view/brandywine-hall)。向上能看到宿舍窗格、彩色窗套和露台。上层步道绕过天井与花池。参照[设计团队的项目资料](https://mithun.com/project/university-california-irvine-middle-earth-expansion/)和[入口照片](https://commons.wikimedia.org/wiki/File:Brandywine_Front_Shot.jpg)。

![生命科学广场的点餐窗口和弧形长凳](ring-kiosk.jpg)

![餐厅在低处，上方是双塔宿舍](ring-brandywine.jpg)

## 屋面复核

[逐栋结果](ring-roofs.csv)包含 v12 和 v13 两个版本。每一组都对同一批点从上向下发射射线，比较首个命中面与点云的高差绝对值，无命中时取楼底高度。固定墙线使用 v13 的同一份轮廓并排除天井。原图外扩六米的结果保留在表中，便于发现轮廓以外和相邻建筑的影响。例如小店在外扩范围的第 90 百分位仍有 8.20 米，单独看店内会漏掉这个问题。

| 固定墙线 | 样本数 | 高差中位数（米） | 第 90 百分位（米） | 高差在 1 米内的占比 |
| --- | ---: | ---: | ---: | ---: |
| Brandywine 与双塔 | 29,782 | 0.280 → 0.040 | 20.020 → 0.150 | 67.57% → 91.30% |
| 生科广场星巴克 | 381 | 1.650 → 0.058 | 3.505 → 0.388 | 21.00% → 93.70% |
| 工程塔 | 10,457 | 0.036 → 0.028 | 1.331 → 0.170 | 83.46% → 94.03% |
| 工程楼 | 17,813 | 0.049 → 0.018 | 0.205 → 0.062 | 94.64% → 96.78% |
| 科学图书馆 | 26,599 | 0.058 → 0.030 | 0.357 → 0.166 | 91.91% → 93.82% |
| Natural Sciences II | 21,705 | 0.060 → 0.060 | 0.200 → 0.210 | 97.39% → 96.85% |

这些点云也参与了建模。表中的数值描述屋面与建模资料的吻合程度，无法衡量立面、室内或雕像的精度。各处采集时间不同，树木遮挡和设备更新也会带来偏差。测量方法见 [check_roofs.py](../scripts/check_roofs.py)。复测时先用 [registered_roofs.mjs](../scripts/registered_roofs.mjs) 保存一份墙线，再将同一份文件用于两版模型。

渲染和通行检查见 [桥下通道](../tests/jaoBridge.test.mjs)、[雕像](../tests/jaoFigures.test.mjs)、[种植池与小径](../tests/jaoGarden.test.mjs)、[坡道](../tests/gatewayRamp.test.mjs)、[店面](../tests/bioCafe.test.mjs)与[餐厅平台](../tests/brandywineCourt.test.mjs)。
