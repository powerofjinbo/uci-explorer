# 克劳尔楼、跨文化中心和学生服务楼

[项目说明](../README.md) · [校核记录](architecture.md) · [数据来源](data.md)

下图对比第九版和第十版。每一对使用相同的世界坐标、朝向、焦距、天气、日期与当地时间。相机高度取同一校园基准面。全部画面由浏览器渲染。模型、场地和光照一起更新，因此不能把画面差异全部归因于其中一项。

## 417 · John V. Croul Hall

[第一版到合入版的复核记录](417/READY.md)包含原机位对照、照片来源、树位、两翼墙色和光照测试。

| 第九版 | 第十版 |
| --- | --- |
| ![原有入口朝向](cr-photo6-prior.jpg) | ![圆形露台、两侧砌块塔和主要楼层](cr-photo6-new.jpg) |
| ![原来转角的近景](cr-stair-prior.jpg) | ![玻璃幕墙后方的梯段、平台和玻璃栏板](cr-stair-new.jpg) |
| ![原入口上方](cr-marquee-prior.jpg) | ![入口雨篷、门框和檐下遮挡](cr-marquee-new.jpg) |

从广场看，入口位于两座浅灰墙垛之间。幕墙在靠近入口处折转，楼梯沿着玻璃转角上升。第三层窗带相对下方的砌体退后，上面还有一道深挑檐。广场边缘的矮墙沿半径约 12.2 米的圆弧收口。下沉采光井、跨井小桥和通向 419 号楼的道路共用场地标高。

- [地球系统科学系访客页](https://www.ess.uci.edu/visit-us)和 [UCI 楼宇目录](https://uci.cloud.vicinia.io/map/building/227)用于核对名称与入口。参考 [IMA 的场地设计](https://imadesign.com/projects/uc-irvine-croul-hall/)、[Cannon 的项目资料](https://cannoncorp.us/project/john-croul-hall/)及 [SchoolDesigns 的建筑介绍](https://schooldesigns.com/Projects/university-of-california-irvine-croul-hall/)辨认窗格、挑檐、铺装和梯段。
- [建筑坐标与标高](../src/world/croulPlan.ts)由外墙点、屋面和照片中能重合的转角共同约束。[门厅](../src/world/croulLobby.ts)的楼板与梯段根据照片推定。激光点无法穿过屋面测量室内。服务面洞口、室内进深和玻璃反射强度仍有不确定性。
- [广场平面](../src/world/croulMall.ts)与[铺装](../src/world/croulWalk.ts)采用尔湾市两期正射影像里能辨认的边线、横向砖带与车架位置。车架、花坛和道路相接处也参与近景阴影和反射。

## 103 · Cross-Cultural Center

| 第九版 | 第十版 |
| --- | --- |
| ![原入口位置](qc-sign-prior.jpg) | ![入口廊架、独立铜字、树影](qc-sign-new.jpg) |
| ![原服务车道和地面](qc-curve-prior.jpg) | ![沿弯道下降的草坡与下层门廊](qc-curve-new.jpg) |

正门所在的翼楼相对主体转过 15°。上方入口与下方门廊的地面相差约 1.97 米。临车道的一面用连续的路缘和草坡连接这两处标高。入口两棵树分别根据 444 和 762 个高处回波估算树冠。枝条、草叶、花朵与叶隙由程序生成。

[跨文化中心官网](https://ccc.uci.edu/)、[校方学生活动照片](https://students.soceco.uci.edu/pages/get-involved)和 [Unfiltered Life at UCI 的入口图](https://www.uciunfiltered.com/home/2018/11/16/housing-options-at-uci)用来比对字墙、门廊、立墙和树冠的相对位置。[入口局部坐标](../src/world/culturalPlan.ts)与[草坡断面](../src/world/culturalBank.ts)分开定义。

## 105 · Student Services I & II

| 第九版 | 第十版 |
| --- | --- |
| ![原来学生服务楼的正面](ss-photo-prior.jpg) | ![红色高墙、深窗洞和斜向题名墙](ss-photo-new.jpg) |
| ![原咨询中心门前](ss-counsel-prior.jpg) | ![心理咨询中心的入口、连廊和围护](ss-counsel-new.jpg) |
| ![原职业发展中心门前](ss-career-prior.jpg) | ![职业发展中心的店面窗与门廊](ss-career-new.jpg) |

同一楼号下有两个翼部。[平面](../src/world/servicesPlan.ts)分别记录两边的入口标高，一侧办公室在院内转过 30°。从低处向上看，红色墙面的小窗、白色体块的窗套和侧面的砌块墙进深各不相同。从公园一侧看，窗前遮阳板投下连续的竖向阴影。

参考 [Student Success Initiatives 门面照片](https://ssi.uci.edu/about-us/)、[职业发展中心的路线图](https://career.uci.edu/about/directions/)与 [New University 的咨询中心照片](https://newuniversity.org/2019/10/17/new-online-program-tao-connect-promotes-self-help-resources-for-students/)辨认不同入口、窗列和题名。照片没有完整覆盖各个背面，缺少参照的开间沿用同翼的窗间距和构件比例。

## 误差怎么读

[校核程序](../scripts/check_roofs.py)在原始地图轮廓外扩 6 米的范围内，保留高度达到原楼高 65% 且周围椭球内能找到至少 5 个样本的首回波点（含自身）。随后从同一批点的上方垂直向下求交，记录最近建筑表面的高度。误差为该高度和实测高度之差的绝对值。高处覆盖指命中高度达到同一门槛的样本比例。下表每格从左至右依次是第九版和第十版。

| 楼号 | 样本数 | 中位误差（米） | 90 分位误差（米） | 相差不超过 1 米 | 高处覆盖 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 417 | 13,048 | 4.880 → 0.037 | 5.920 → 0.205 | 35.31% → 94.11% | 92.14% → 98.91% |
| 103 | 5,686 | 1.430 → 0.077 | 8.170 → 8.070 | 30.87% → 61.17% | 58.90% → 62.91% |
| 105 | 19,467 | 0.570 → 0.021 | 8.888 → 9.190 | 69.95% → 81.82% | 80.36% → 84.69% |

测点也参与建模，表中数值反映拟合程度。用这些数值无法推断窗框位置或建筑绝对定位的精度。模型保持原地图的查询范围，因此屋檐外的邻楼、树冠和未覆盖区域也影响结果。特别是 105 的 90 分位误差有所上升，103 也仍有一批高差较大的测点。门前照片和垂直测量各自保留，方便后续逐项修正。
