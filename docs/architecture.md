# 建筑校核记录

几何坐标以米为单位，x 向东，z 向南，y 为相对项目高程基准的高度。楼号与 [UC Irvine 校园图](https://map.uci.edu/) 对照。各楼的局部坐标系、首层实体边界和标记位置集中在 [surveySites.ts](../src/world/surveySites.ts)。项目保留了原始地图轮廓，以便改进后的网格仍能和同一批测量点比较。

## 417 号克劳尔楼、103 号跨文化中心和 105 号学生服务楼

[三栋楼的实景依据和同机位对照](campus-entrances.md)包括玻璃楼梯的剖面、上下两处入口的高差、两翼不同的朝向，以及测点落在挑檐外时的误差。三组模型的标高共用校园基准面。

| [417 幕墙转角](croul-lobby.jpg) | [103 入口与树影](ccc.jpg) |
| --- | --- |
| ![楼梯的折返平台和通高幕墙](croul-lobby.jpg) | ![混凝土墙上的铜字和树影](ccc.jpg) |

## 113 号学生中心、书店和 Mesa Court 步行桥

[学生中心专页](student-center.md)记录露台、西庭、Doheny Patio、Ma Garden、书店及下层车道的建模依据和同机位对照。主楼与南楼沿用原始地图中的两个编号。对同一批高处点，主楼与模型相差一米以内的比例从 5.73% 提升至 83.35%，南楼从 68.75% 提升至 95.09%。原始范围内的主楼高处覆盖率下降了 2.78 个百分点，详见[范围和样本说明](student-center.md#怎样理解误差)。

| [舞台和餐厅之间的露台](terrace-stage.jpg) | [Ma Garden 的织物帆顶](ma-garden.jpg) |
| --- | --- |
| ![露天舞台与外廊](terrace-stage.jpg) | ![下沉庭院与四片相叠的遮阳帆](ma-garden.jpg) |

## Social & Behavioral Sciences Gateway 与两栋 Social Ecology

[Gateway 的玻璃楼梯](sbsg-stairs.jpg)从室外折返到五层。向右沿着窗台走，最东面的墙逐渐转弯，树池和街角坡道贴着墙脚展开。经过[社会生态楼的西庭](se.jpg)，可以从 [Social Ecology II 楼下](se2.jpg) 看见挑出的走廊，以及跨到社科广场的[北侧连桥](se2-cross.jpg)。

| [Gateway 南侧](sbsg.jpg) | [弧形东墙和树池](sbsg-east.jpg) |
| --- | --- |
| ![南侧入口和楼梯塔](sbsg.jpg) | ![楼梯、沿弧线转弯的窗台与绿地](sbsg-east.jpg) |

### 入口、庭院和屋顶的同机位对照

左右两张图的镜头位置、视线、视场角、日期、时间和天气相同，均直接取自浏览器。更新包括建筑、地面、树木和光照，单凭图片不能分离每一项变化的作用。

| 重建前 | 重建后 |
| --- | --- |
| ![原 Gateway 南面](sb-photo-prior.jpg) | ![五层分段立面与入口](sb-photo-new.jpg) |
| ![原有转角](sb-stairs-prior.jpg) | ![错层梯段、玻璃竖框和挑檐](sb-stairs-new.jpg) |
| ![原来东侧的土坡](sb-east-prior.jpg) | ![修正后的绿地、东侧楼梯和坡道](sb-east-new.jpg) |
| ![Gateway 原屋面](sb-roof-prior.jpg) | ![分区屋面、倾斜雨篷及设备层](sb-roof-new.jpg) |
| ![一号楼西北角](se-nw-prior.jpg) | ![校正后的植栽、转角与柱下空间](se-nw-new.jpg) |
| ![原来的东侧双层玻璃窗](se-east-prior.jpg) | ![校正后的低翼和后方斜屋顶](se-east-new.jpg) |
| ![一号楼的原屋顶](se-high-prior.jpg) | ![分层屋顶、斜坡和采光顶](se-high-new.jpg) |
| ![二号楼原入口](eco-photo2-prior.jpg) | ![西面入口、栏杆和前庭高差](eco-photo2-new.jpg) |
| ![二号楼楼前的原有坡地](eco-grade-prior.jpg) | ![西侧台阶、双平台与外廊](eco-grade-new.jpg) |
| ![二号楼的原屋顶](eco-roof-prior.jpg) | ![东翼和拱形顶盖](eco-roof-new.jpg) |

### 定位与取舍

- **214** 参考[承建方的照片](https://www.hathawaydinwiddie.com/project/university-of-california-irvine-social-behavioral-science-building/)与[社会科学学院的记录](https://www.socsci.uci.edu/newsevents/news/2009/2009-08-25-social-sciences-begins-move-into-new-social-and-behavioral-.php)。两翼的进深分别从墙面回波拟合，中间留出双层入口。四处外廊板面的模型标高为 10.677、14.791、18.904、23.018 米。屋顶雨篷沿两个水平方向同时倾斜。东立面用窗带和实墙分开拟合，弧面最外侧比原来的直线向外多出约 88 厘米。
- **210** 参考[校方教室平面](https://classrooms.uci.edu/classrooms/se/)、[西侧外观](https://commons.wikimedia.org/wiki/File:UCI_Social_Ecology_Building.jpg)和[校方近照](https://news.uci.edu/2021/01/26/uci-online-criminology-masters-program-ranked-1-in-the-nation-for-second-year-in-a-row/)。分层屋面的标高约为 12.86、16.95、21.11 米。101 教室上方的采光顶采用球冠，半径约 3.59 米，底部开口半径约 2.51 米。通向自行车架的草坡、外墙底座和坡道各自使用局部标高。
- **215** 对照[教室入口及平面](https://classrooms.uci.edu/classrooms/se2/)恢复东侧低层翼楼和拱顶。在西侧，两片缓坡平台之间相差约 1.14 米，由八级台阶接通。连桥下面、楼梯平台和坡脚分层建模。踏步分布、细栏杆、门扇、树种与绿篱形状为近似还原。

### 测量结果

屋面从上方投射竖直射线，使用改动前后相同的 3DEP 高处样本。这批点也用于定位和建模。以下比例描述样本拟合程度，不能外推为整栋楼或全校的测量精度。

| 楼号及名称 | 样本数 | 高度绝对误差中位数，米 | 高度差不超过 1 米 | 模型覆盖率 |
| --- | ---: | ---: | ---: | ---: |
| 210 Social Ecology | 21,798 | 0.125 → 0.038 | 56.92% → 92.86% | 92.94% → 95.64% |
| 214 Social & Behavioral Sciences Gateway | 27,910 | 0.120 → 0.026 | 81.97% → 96.70% | 88.81% → 99.47% |
| 215 Social Ecology II | 12,908 | 0.590 → 0.024 | 51.74% → 92.85% | 93.64% → 95.95% |

三组共 62,616 个高处样本，按点数加权的 1 米内比例从 67.02% 提高到 94.57%。屋顶高度无法检验窗洞进深，因此对 214 东立面另做了水平方向的检查。

| 东墙区域 | 样本数 | 原模型偏差中位数 | 直墙试版 | 弧墙版本 | 弧墙偏差不超过 30 厘米 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 窗间实墙带 | 145 | 93.0 厘米 | 18.7 厘米 | 6.8 厘米 | 94.48% |
| 窗带 | 178 | 79.8 厘米 | 19.6 厘米 | 14.9 厘米 | 81.46% |

另从局部结构的上方投射射线，检查总表未充分覆盖的低屋面、采光顶、楼梯与地面。下面按结构逐项列出容差，部分样本彼此重叠。

| 部位 | 样本数 | 高度绝对误差中位数，米 | 容差 | 在容差内 |
| --- | ---: | ---: | ---: | ---: |
| 210 西侧平台 | 1,894 | 0.028 | 0.3 米 | 99.47% |
| 210 采光顶 | 207 | 0.059 | 0.3 米 | 97.58% |
| 210 坡道 | 486 | 0.025 | 0.3 米 | 93.83% |
| 214 三角雨篷 | 1,131 | 0.010 | 1 米 | 98.67% |
| 214 东侧步道 | 1,954 | 0.015 | 0.3 米 | 100.00% |
| 215 东翼 | 6,299 | 0.022 | 1 米 | 97.63% |
| 215 北侧连桥 | 126 | 0.010 | 0.3 米 | 100.00% |
| 215 西侧楼梯 | 292 | 0.111 | 1 米 | 74.32% |

西侧楼梯是误差较大的区域。竖向投射可能在很短的水平距离内分别碰到细栏杆、平台边和下层踏步，现有点云无法确定所有杆件的位置。表中保留了这部分偏差。

## Social Science Plaza 与社会科学讲堂

从 [广场南侧](plaza.jpg) 可以看到 A、B 两座楼被三层连桥接在一起。往下走到 [喷水池](schonfeld.jpg)，视线越过五道出水石面，可以从桥下看到远处的树。站到 [B 座的楼梯塔](bridges.jpg) 下方，能看到每层楼梯在转角处换向，外侧白色栏杆一直延伸到桥面。

| [讲堂前的坡地和阶梯](sslh.jpg) | [B 座与外楼梯](sspb.jpg) |
| --- | --- |
| ![讲堂入口](sslh.jpg) | ![广场 B 座](sspb.jpg) |

### 同机位对照

两列使用相同的位置、视线、焦距、日期、时刻和天气。建筑、庭院和反射光一同更新。图片由浏览器直接渲染，未另行修图。

| 重建前 | 重建后 |
| --- | --- |
| ![广场的原有体量](plaza-walk-prior.jpg) | ![三层连桥、分段楼梯和树池](plaza-walk-new.jpg) |
| ![原水景位置](sp-weir-prior.jpg) | ![Schonfeld 纪念喷泉、石阶和实时倒影](sp-weir-new.jpg) |
| ![讲堂的原有轮廓](lecture-bend-prior.jpg) | ![拱形端墙、门廊和随坡收短的台阶](lecture-bend-new.jpg) |
| ![原屋顶与校园道路](plaza-vault-prior.jpg) | ![四个十字形翼楼及讲堂屋盖](plaza-vault-new.jpg) |

### 定位和构造

- **211 和 213 两座广场楼**共用一组轴线。对照 [UCI 入口近照](https://classrooms.uci.edu/classrooms/sspa/)、[校园斜视图](https://socialecology.uci.edu/pages/administrative-resources)和[庭院照片](https://commons.wikimedia.org/wiki/File:UC_Irvine,_Social_Science.JPG)，把四个十字形翼楼、背后的疏散楼梯、转角玻璃、窗下金属板和三层露天连桥分开建模。6,112 个选定的墙面回波用于拟合方位与平移。A 座两个拱顶中心间距为 24.384 米，南翼比北翼低约 4.07 米。四片屋盖分别拟合曲率并沿曲面布设金属咬口。
- **212 Social Science Lecture Hall** 的轴线与广场楼相差约 44.91°。按 [UCI 讲堂照片](https://classrooms.uci.edu/classrooms/sslh/) 复原浅色砌块、深色墙裙、四处门廊、侧门拉手和入口灯具，用两个圆弧拟合前后不同曲率的屋面。门前台阶沿折线展开，在倾斜的铺地中逐级消失。
- **庭院高差**分为桥下、下广场和上平台三个标高，分别为 5.821、6.439 和 7.675 米。模型中三层桥面的标高为 16.144、20.197 和 24.192 米。桥下另有四级踏步通往下广场。南侧斜向台阶共八级，在转角处呈扇形展开，旁侧坡道的纵坡约为 5.27%。铺地板缝按[俯视影像](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer)中的方向布置。
- **Schonfeld Memorial Fountain** 的位置与形状参考 [UCI 校园建筑照片](https://www.physics.uci.edu/~silverma/build.html)和 A 座入口资料。模型将水池内壁、露骨料池沿、五级湿石、顶部出水口和每级跌水分开处理。水离开石唇后按重力下落，接触下一层石面时产生水滴。近处水面通过反射相机看到实际立面和连桥。喷口水量、石材颜色和水下形状为视觉估计。

| 楼号及名称 | 样本数 | 高度绝对误差中位数，米 | 高度差不超过 1 米 | 模型覆盖率 |
| --- | ---: | ---: | ---: | ---: |
| 211 Social Science Plaza A | 13,059 | 2.190 → 0.021 | 28.28% → 93.32% | 88.25% → 99.21% |
| 212 Social Science Lecture Hall | 10,261 | 0.840 → 0.021 | 52.49% → 94.23% | 95.28% → 96.46% |
| 213 Social Science Plaza B | 13,317 | 1.650 → 0.021 | 41.44% → 93.83% | 90.18% → 99.14% |

三组共 36,637 个高处样本，按点数加权的 1 米内比例从 39.84% 提升到 93.76%。另外从局部上方投射竖直射线，避免中庭或连桥被屋顶遮住。水池单独计入透明水面，以水线和石面的较高者为准。

| 区域 | 点数 | 高度绝对误差中位数，米 | 高度差不超过 0.3 米 |
| --- | ---: | ---: | ---: |
| 广场南侧台阶 | 987 | 0.051 | 99.7% |
| 通往 Ring Mall 的转角 | 424 | 0.081 | 99.5% |
| 坡道铺地 | 229 | 0.020 | 98.3% |
| 坡道及相邻通道 | 486 | 0.058 | 79.8% |
| 桥下 | 375 | 0.051 | 96.5% |
| 下广场 | 2,007 | 0.041 | 99.9% |
| 最高一层桥面 | 618 | 0.028 | 98.5% |
| 讲堂门廊 | 769 | 0.029 | 96.7% |
| 讲堂前坡地 | 633 | 0.051 | 98.1% |
| 喷泉、池沿及附近阶梯 | 215 | 0.065 | 89.3% |

这些结果是对建模所用 3DEP 样本的回测。水池边角、扶手与树下区域仍有较大偏差，叶片、砖缝、门扇和喷流依据照片与尺度关系推断。回测无法验证这些细部的精度，也不能用于测绘或无障碍通行判断。

## 社会科学区与 Ring Mall

从 `#view/social` 望向 Social Science Tower，可以在同一视野里看到两条不同的地面。站在阶梯上方的 `#view/tower`，视线正对五层混凝土遮阳板。下到庭院内的 `#view/ssh`，可以观察讲堂的斜檐、树冠的透光和走廊下的反射光。

| [Social Science Tower](tower.jpg) | [Social Science Hall](ssh.jpg) |
| --- | --- |
| ![西侧连桥和塔楼的深遮阳窗](tower.jpg) | ![棕榈、斜檐和庭院里的投影](ssh.jpg) |
| [Social Science Laboratory](ssl.jpg) · `#view/ssl` | [西侧庭院](canopies.jpg) · `#view/canopies` |
| ![实验楼东梯与室外走廊](ssl.jpg) | ![蓝白遮阳棚下的桌椅](canopies.jpg) |

### 同机位对照

两列使用相同的视点、视向、镜头、日期、时刻与天气。三栋楼、地面、植被与光照同时更新。

| 重建前 | 重建后 |
| --- | --- |
| ![原环道边缘](sst-outer-prior.jpg) | ![实测位置上的楼梯和塔楼](sst-outer-new.jpg) |
| ![旧楼体与庭院](sst-air-prior.jpg) | ![三栋建筑的屋面、树池和环廊](sst-air-new.jpg) |
| ![旧立面](sst-gallery-prior.jpg) | ![遮阳板和连桥栏墙](sst-gallery-new.jpg) |
| ![原实验楼](ssl-stair-prior.jpg) | ![实验楼东侧与桥下种植带](ssl-stair-new.jpg) |

### 位置与构造

- **201 Social Science Tower**。以外侧楼梯筒定位长轴，中心相对原地图标记向东移动 1.46 米、向南移动 0.96 米。南北长立面上部每排 36 个窗间，中心距 1.524 米，五道水平遮阳挑板的高度间距为 3.81 米。窗框、退进的玻璃、竖向遮阳板、水平挑板和屋顶机房分别建模。参考 [UCI 教室照片](https://classrooms.uci.edu/classrooms/sst/)及[七层办公室的位置说明](https://www.calpha.socsci.uci.edu/contact.php)。
- **200 Social Science Hall**。下层入口夹在两座桥之间，屋顶高点比上层室外走道高约 3.72 米。对照 [UCI 现场照片](https://classrooms.uci.edu/classrooms/ssh/)重建四坡屋面、削角入口、外挑的斜檐、下沉通道的黑色栏杆和四丛矮海枣。
- **202 Social Science Laboratory**。四角楼梯筒围合室外走廊，三层挑板以约 4.27 米为间距。上层环廊接向东侧楼梯和坡道，下方保留种植带。参考 [UCI 教室入口照片](https://classrooms.uci.edu/classrooms/ssl/)与[校园街景](https://www.uciunfiltered.com/home/nonstematuci)。
- **两层庭院**。用 [Irvine 市航拍](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer)、[树木数据与点云](data.md)对照桥墩、开口与踏步边缘。两侧楼梯各 13 级，踏步进深约 0.394 米。中央宽阶分两段向下，通往较低的庭院。西侧六个树池和四组遮阳棚分别落在各自的地面高度。Ring Mall 上四个方形树池里，三棵成熟的石松和一棵幼树按不同的冠幅处理。植株的枝形、灯具、桌椅和铺装细部有推定成分。

| 楼号及名称 | 样本数 | 高度绝对误差中位数，米 | 高度差不超过 1 米 | 模型覆盖率 |
| --- | ---: | ---: | ---: | ---: |
| 200 Social Science Hall | 4,555 | 0.640 → 0.035 | 70.82% → 91.22% | 79.52% → 91.26% |
| 201 Social Science Tower | 16,670 | 2.970 → 0.036 | 10.80% → 89.68% | 91.63% → 95.98% |
| 202 Social Science Laboratory | 14,131 | 1.050 → 0.057 | 49.08% → 93.38% | 84.84% → 99.24% |

三栋共 35,356 个高处回波，高度差在 1 米内的比例由 33.83% 提升到 91.36%。[计算方法与局限](#高处回波拟合)适用于本表。下表在庭院网格上另行投射射线。桥下使用较低的起射高度，避免把上层楼板当成庭院地面。两项东梯样本有重叠，靠近栏杆边缘的回波容易落到不同楼层。

| 庭院范围 | 点数 | 高度绝对误差中位数，米 | 第 90 百分位，米 | 高度差不超过 0.3 米 |
| --- | ---: | ---: | ---: | ---: |
| 东侧梯段无遮挡部分 | 615 | 0.042 | 0.079 | 99.7% |
| 东侧梯段含栏墙 | 1,048 | 0.050 | 0.921 | 86.7% |
| 中央下行梯段与平台 | 981 | 0.028 | 0.083 | 97.3% |
| 讲堂两侧下沉通道 | 709 | 0.036 | 0.170 | 92.2% |
| 西侧连桥含栏墙 | 2,256 | 0.016 | 0.064 | 93.3% |
| 张拉遮阳棚 | 1,656 | 0.058 | 0.154 | 95.6% |

## 科学图书馆与 Anteater Learning Pavilion

| Science Library | Anteater Learning Pavilion |
| --- | --- |
| [东侧双翼](science.jpg) · `#view/science` | [讲堂前庭](alp.jpg) · `#view/alp` |
| ![从林荫道看折面幕墙](science.jpg) | ![阶梯、玻璃连廊和讲堂外的桌椅](alp.jpg) |
| [圆形中庭](rotunda.jpg) · `#view/rotunda` | [西侧入口](pavilion.jpg) · `#view/pavilion` |
| ![圆形中庭内的悬挑阅览室](rotunda.jpg) | ![沿斜墙收边的楼板与露天楼梯](pavilion.jpg) |
| [阅览室](science-dusk.jpg) · `#view/science-dusk` | [讲堂背面](lecture.jpg) · `#view/lecture` |
| ![折面窗内的灯光与书架](science-dusk.jpg) | ![陶砖幕墙和遮阳格栅](lecture.jpg) |

### 同机位对照

下列各行的视点、焦距、时间和天气相同。两个版本的几何、日光计算和色调映射均有变化。

| 重建前 | 重建后 |
| --- | --- |
| ![科学图书馆旧外墙](sl-gallery-prior.jpg) | ![科学图书馆折窗和深柱廊](sl-gallery-new.jpg) |
| ![原来封闭的中庭](sl-study-prior.jpg) | ![天井、柱子与悬挑](sl-study-new.jpg) |
| ![科学图书馆旧屋顶](sl-air-prior.jpg) | ![圆形屋顶和西翼](sl-air-new.jpg) |
| ![ALP 旧楼体](alp-steps-prior.jpg) | ![ALP 连廊和椭圆讲堂](alp-steps-new.jpg) |
| ![原有体量](alp-air-prior.jpg) | ![ALP 斜屋面、楼梯和光伏板](alp-air-new.jpg) |

### 定位、平面和立面

- **520 Science Library**。用 1,174 个外墙点拟合圆心和半径，圆心在原地图多边形形心以东约 11.48 米，半径取 27.595 米。东翼的折面窗跨三层，下方为架空柱廊。中庭内三个悬挑体量由弧形玻璃相接，穿过西侧坡道可到中央平台。东西通道、广场铺砖、六棵树和树池共用同一条实测轴线。参考 [Stirling 与 Wilford 在 CCA 的项目档案](https://www.cca.qc.ca/en/archives/364164/james-stirling-michael-wilford-fonds/364165/professional-papers/367438/projects/387203/science-library-university-of-california)、[Arquitectura Viva 的平面与照片](https://arquitecturaviva.com/works/biblioteca-de-ciencias-irvine)、[UCI 立面照片](https://sites.uci.edu/architecture/files/2014/12/aya3.jpg)、[中庭照片](https://writing.uci.edu/files/2023/10/Sciencelibrary_171016_02_sz.jpg)和[图书馆资料](https://www.lib.uci.edu/mrc)。
- **605 Anteater Learning Pavilion**。用 1,048 个后墙点确定长轴。主楼沿轴线分为三层，东西两端外墙各自斜收。双层讲堂的陶砖墙、上层退台和倾斜屋盖分别建模。台阶按三组独立的方位和高程生成，共 30 级。西侧折返坡道、东侧蜿蜒坐凳、树池和庭院桌椅参照点云、[LMN 的楼层平面及建筑摄影](https://lmnarchitects.com/project/anteater-learning-pavilion-university-of-california-irvine)和 [UCI 教室资料](https://classrooms.uci.edu/classrooms/alp/)。[从讲堂前庭看连廊](alp-dusk.jpg)可检查玻璃、楼梯板与室内光源的遮挡。

| 楼号及名称 | 样本数 | 高度绝对误差中位数，米 | 高度差不超过 1 米 | 模型覆盖率 |
| --- | ---: | ---: | ---: | ---: |
| 520 Science Library | 33,952 | 1.740 → 0.050 | 37.82% → 92.93% | 93.84% → 99.30% |
| 605 Anteater Learning Pavilion | 26,642 | 0.814 → 0.061 | 51.04% → 97.40% | 95.22% → 99.13% |

两栋合计 60,594 个高处样本。高度差不超过一米的比例从 43.63% 提升到 94.90%。这是建模所用点云的拟合统计，详见[检验范围与限制](#高处回波拟合)。

## 工程与计算机科学区

| 位置 | 实时三维画面 |
| --- | --- |
| ISEB，向东看庭院，`#view/iseb` | ![ISEB 的架空层和连桥](iseb.jpg) |
| ISEB 西南角，`#view/samueli` | ![错层踏步、折墙和遮阳板](samueli.jpg) |
| Calit2，`#view/calit2` | ![Calit2 入口和拱架](calit2.jpg) |
| 工程学院，`#view/engineering-hall` | ![工程学院东侧入口](engineering-hall.jpg) |
| 工程塔，`#view/engineering` | ![工程塔的十字形悬挑与交叉支撑](engineering.jpg) |
| ICS，`#view/ics` | ![计算机科学楼入口和穿廊](ics.jpg) |
| Donald Bren Hall，`#view/bren` | ![布伦楼屋顶的遮阳结构](bren.jpg) |
| Aldrich Park，`#view/grove` | ![林下光照和树冠](grove.jpg) |

### 同机位对照

两张画面采用相同的视点、方向、日期、时间和视场角。右图的屋顶、楼梯、遮阳板和广场家具均来自场景几何。

| 工程广场重建前 | 工程广场重建后 |
| --- | --- |
| ![原来的工程塔](engineering-prior.jpg) | ![校核后的工程塔](engineering-aerial.jpg) |

### 来源与建模选择

- **302、303、305**。从高处回波拟合工程塔的十字平面、四翼和高低屋盖。把 ICS 的环形楼板与首层穿廊分开。广场南梯分为两段，北侧台阶通往低处的公园。窗台、支架和拱廊参照 [Engineering Tower 西侧](https://commons.wikimedia.org/wiki/File:Engineering_Tower_2025.jpg)、[塔楼入口](https://commons.wikimedia.org/wiki/File:UCI-Engineering_Tower_Entrance.jpg)、[ICS](https://classrooms.uci.edu/classrooms/ics/) 与 [ELH](https://classrooms.uci.edu/classrooms/elh/) 的照片。
- **308**。Engineering Hall 各段屋盖独立定高。玻璃楼梯间加入斜向梯段和中间平台，两层通高的穿廊连接弧形台阶与张拉遮阳篷。参照 [UCI 教室资料](https://classrooms.uci.edu/classrooms/eh/) 与 [Orange Coast 的楼梯间特写](https://orangecoast.com/news/in-plain-sight-the-glass-encased-stairwell-of-uc-irvines-engineering-hall)。
- **314**。Donald Bren Hall 采用 L 形平面、内收的首层和屋顶设备屏。露台、支架和玻璃楼梯参考 [UCI 的楼体照片](https://classrooms.uci.edu/classrooms/dbh/)、[正立面](https://commons.wikimedia.org/wiki/File:UCI_Donald_Bren_Hall.jpg) 与 [项目图集](https://schooldesigns.com/Projects/university-of-california-irvine-donald-bren-hall/)。
- **325**。Calit2 分别拟合实验室和转向的北翼。屋顶横截面采用二次曲线，局部坐标为 `y = 39.235 + 0.31486v − 0.019594v²`。玻璃中庭、拱架和遮阳构件参照 [Johnson Fain 项目页](https://www.johnsonfain.com/projects/architecture/education/cal-it2-university-of-california-irvine/) 与 [实景照片](https://commons.wikimedia.org/wiki/File:Calit2,_UCI.jpg)。
- **419**。ISEB 两翼之间有上下错开的连桥和露台。西立面四个单元的间距约 4.95 米，折角约 15°。室外楼梯沿玻璃栏板上升。参照 [LMN 的建筑摄影和平面](https://lmnarchitects.com/project/interdisciplinary-science-engineering-building-university-of-california-irvine) 以及 [Vertex 的项目资料](https://vertexeng.com/projects/uc-irvine-interdisciplinary-science-and-engineering-building-iseb/)。
- **树木和场地**。结合 [WCA 的树木清单](https://services2.arcgis.com/zzN1kKcv4jyJtkCg/arcgis/rest/services/WCA_UCIrvine_TreeInv_072623/FeatureServer/0)、近红外航片和点云估计树形、冠幅和位置。场地铺装、树池、檐下边界与 [Irvine 市航片](https://gis.cityofirvine.org/arcgis/rest/services/Aerial/Aerial_2026/ImageServer) 比对。高楼在斜视航片中会产生偏移，屋顶定位优先采用三维回波。

### 高处回波拟合

校核使用 [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) 的 CA_CaliforniaGaps_B23 点云。以原始平面向外扩展 6 米，选取相对楼基高度达到原始估计楼高 65% 的首回波。在水平半径 0.82 米、竖向半径 0.26 米的椭球邻域内，含自身至少有 5 个点才保留。随后从每个平面坐标向下投射一条射线，在建筑三角网格中寻找第一处交点，跳过广场网格。无交点时以楼基高度代替。

| 楼号及名称 | 样本数 | 高度绝对误差中位数，米 | 高度差不超过 1 米 | 模型覆盖率 |
| --- | ---: | ---: | ---: | ---: |
| 302 ICS | 11,787 | 0.350 → 0.051 | 87.82% → 97.17% | 96.23% → 98.92% |
| 303 Engineering Tower | 10,611 | 4.030 → 0.036 | 25.85% → 82.79% | 80.81% → 99.21% |
| 305 Engineering Lecture Hall | 5,172 | 0.120 → 0.109 | 87.92% → 92.36% | 88.17% → 92.34% |
| 308 Engineering Hall | 18,980 | 0.380 → 0.049 | 70.67% → 92.70% | 96.58% → 98.45% |
| 314 Donald Bren Hall | 22,494 | 3.660 → 0.048 | 7.63% → 90.26% | 93.26% → 95.84% |
| 325 Calit2 | 22,273 | 5.050 → 0.041 | 22.70% → 94.25% | 95.54% → 99.39% |
| 419 ISEB | 24,617 | 0.383 → 0.028 | 60.16% → 94.40% | 92.86% → 99.70% |

表中左侧为重建前模型，右侧为该组建筑第一次精细重建后的结果。七栋合计 115,934 个点，按点数加权的 1 米内比例约为 45.4% → 92.4%。覆盖率表示在这些样本的平面位置上，网格交点也达到了对应的高度门槛。

本项检验复用了建模数据，反映屋面和其他高处结构的拟合程度，无法推断整栋建筑的定位误差或校园还原百分比。邻楼、女儿墙、树冠和细窄设备会影响统计。建筑外观、材料、室内布置与花木有部分艺术推断。照片仅用于核对外形，三维场景没有把照片铺到立面上。

## 光线

当视线几乎平行于铺地，一个屏幕像素可能跨越多个阴影纹理像素。沿投影的长轴取样，并按实际接收面的坡度修正深度，可以保留细灯杆和扶手的影子。下图为同机位的局部放大，上半部分是原取样，下半部分是新取样。

![灯柱细影的连续性](plaza-shadow.png)

静态网格按面生成采样坐标。天空可见度使用 4096 × 4096 图集，间接光使用四块 2048 × 2048 图集，分别存储三个颜色通道和天空投影。射线命中近处墙面、铺装或屋顶后，估计其漫反射贡献。狭窄的三角形面使用对角线延拓，避免斜墙和吊顶接缝串色。八个太阳方向共用第一次反射的交点，每个方向独立检查到太阳之间的遮挡。按太阳方向连续插值后，受光的铺装可以把颜色反射到檐下。核心区及周边超过 8,600 棵树的冠层参与间接光估计，细碎直射阴影来自实时枝叶。显存紧张时仅保留漫射颜色和天空投影。

每个接收面额外记录可见天空的方位、高低和近地平线分量。将晴空全景在线性颜色空间中分为六组投影系数，背光的门廊会根据开口方向得到不同的天光。第二轮射线读取第一轮反射的颜色和太阳响应，让受光铺地的暖色能够经柱面和墙脚传到较深处。画面按中心加权亮度测光，在暗部保留材质差异，并限制明亮天空对曝光的影响。算法与采样参数见[光影说明](data.md#光影)。

实时日光根据遮挡距离调整半影宽度。常规地面视角使用宽约 328 米和 53 米的两级投影。细节模式还在视线前方加入宽约 11.4 米的投影，用于分辨门楣、字边和密集树叶的投影。三个尺度在交叠区过渡，随视角高度调整覆盖范围。架空层灯具按局部坐标照亮台阶与桌面，玻璃反射最多使用三组平面投影。表面高光使用 GGX 分布，并沿用直射光的遮挡系数。树冠透光和空气散射受太阳方向与遮挡控制。间接光与室内灯具均为近似计算。

靠近镜头的投影按接收面的坡度做深度比较。窄边的阴影单独滤波，避免踏步和扶手的投影呈现锯齿。屏幕空间的近距离遮挡从四个方位、每个方位两个方向估计地平角，再按深度还原到原分辨率。栏墙压顶、铝框和混凝土板的圆角高光按构件宽度计算，仅改变表面法线。棕榈近景用弯曲的小叶片投影。树根接触阴影只作用于实际种植面，上方走廊不会重复接收。

社科连桥下有一条会随太阳移动的亮边。将同一机位的阴影偏移归零后它依然存在，改用楼板和梁的两面遮光后消失。下图只改变投影面的设置，梁底的板缝和拉杆孔仍然可见。

| 原来的梁底 | 双面遮光后 |
| --- | --- |
| ![梁和板交界的漏光](beam-leak.jpg) | ![修正后的接缝阴影](beam-corrected.jpg) |

## 在本地复核

按照[数据说明](data.md)安装 Python 依赖并准备原始点云。以下操作只写入本地缓存和校核报告。

```bash
export BAKE_DIR="$(mktemp -d)"
EXPORT_SCENE=1 node scripts/skylight.mjs
python scripts/check_roofs.py "$BAKE_DIR" 157979894 157979900 200 201 202 210 211 212 213 214 215 302 303 305 308 314 325 419 520 605 --save "$BAKE_DIR/architecture.json"
python scripts/check_court.py "$BAKE_DIR"
python scripts/check_plaza.py "$BAKE_DIR"
python scripts/check_ecology.py "$BAKE_DIR"
python -m unittest discover -s tests -p '*_test.py'
node --test tests/survey.test.mjs tests/social.test.mjs tests/plaza.test.mjs tests/ecology.test.mjs tests/lighting.test.mjs
```
