# 人文区、艺术学院与商学院

## 从讲堂走到艺术学院

从 [Humanities Gateway](https://classrooms.uci.edu/classrooms/hg/) 的遮阳廊下穿过，可以看见 [Humanities Instructional Building](https://classrooms.uci.edu/classrooms/hib/) 的阶梯和讲堂入口。连接艺术学院与人文区的步行桥跨过 Mesa Road。两侧桥台相距 52 米，栏杆和桥面沿实测纵坡起拱。桥门的砖柱向内收分，格栅之间留有空隙，路面能接住细钢管投下的影子。

对岸是 [Arts Plaza](https://www.arts.uci.edu/spaces/arts-plaza)。沿广场一边可以辨认 [Claire Trevor Theatre](https://www.arts.uci.edu/spaces/claire-trevor-theatre) 的入口、[Robert Cohen Theatre](https://www.arts.uci.edu/spaces/robert-cohen-theatre) 的台阶和贯穿两段立面的艺术学院招牌。[Contemporary Arts Center](https://www.archdaily.com/259602/university-of-california-irvine-contemporary-arts-center-ehrlich-architects) 的连廊、下沉庭院和街面采用各自的高度。沿着剧场再往里走能看到 [Music and Media Building](https://www.arts.uci.edu/sites/default/files/2025-08/music-and-media-building.jpg) 和 [Winifred Smith Hall](https://www.arts.uci.edu/sites/default/files/2025-08/Winifred%20Smith.jpg) 的高窗。

地图原始数据将部分相连的教室合并为一个对象。720 号 Sculpture and Ceramic Studios 与 Nixon Theatre 对应原始编号 `171550895`，按[校园平面图](https://ce.uci.edu/uci/media/Documents/campus-map.pdf#page=2)和[艺术学院平面图](https://www.arts.uci.edu/sites/default/files/u573/Celebrate%202025.pdf)补入名称。727 号楼的室外楼梯在两侧交替上升。测试从低处逐级检查五跑楼梯，折返时再核对一次台阶的网格高度与实际行走高度。

## 商学院和工程区

[Paul Merage School of Business](https://dbia.org/project/merage-school-of-business-university-of-california-irvine/) 两座楼的平面方向不同。221 的瓦面、高侧窗和平台分开建模。222 的西翼沿两条同心弧线展开，半径分别约 55.1 米和 56.9 米。低层大厅、咖啡店和庭院采用各自的地坪标高。沿路可以看见 Engineering Gateway 的玻璃、遮阳板和外梯，再到 313 和 317 的入口连桥。建筑外墙、场地和入口的细部也参考了[学校地图](https://map.uci.edu/)的现场照片。

## 相同位置的屋面核对

左值来自第十一版，右值来自第十二版。每套轮廓在两次测量中均保持不变。程序从上往下发射射线，比较最高交点与实测回波的高差。水平覆盖率统计交点高于或等于基底加上 65% 楼高的测点比例。高度与点云使用同一套校园基准。测量使用了建模时参考的 [3DEP 数据](data.md)，因而只能检查模型与该批数据的吻合程度。窗、入口、材质及街景还需单独核对。树冠遮挡的构造和部分背立面按邻近开间推定。

### 修订轮廓内的 258,691 个测点

| 楼号与名称 | 点数 | 高差中位数（米） | 误差在 1 米内 | 水平覆盖率 |
|---|---:|---:|---:|---:|
| 221 Merage School of Business II | 13,158 | 1.760 → 0.032 | 36.21% → 97.02% | 82.07% → 100.00% |
| 222 Merage School of Business | 20,505 | 0.170 → 0.040 | 73.03% → 93.55% | 82.49% → 98.33% |
| 313 Engineering Annex | 3,868 | 0.190 → 0.014 | 97.00% → 99.38% | 97.91% → 100.00% |
| 317 Engineering and Computing Trailer | 7,666 | 0.050 → 0.015 | 94.36% → 99.91% | 94.46% → 100.00% |
| 600 Murray Krieger Hall | 11,300 | 0.020 → 0.020 | 96.26% → 96.26% | 99.76% → 99.76% |
| 601 Humanities Hall | 21,515 | 0.022 → 0.022 | 98.08% → 98.08% | 98.34% → 98.34% |
| 610 Humanities Instructional Building | 16,883 | 0.025 → 0.025 | 97.15% → 97.15% | 99.89% → 99.89% |
| 611 Humanities Gateway | 24,879 | 0.040 → 0.040 | 97.56% → 97.62% | 99.67% → 99.66% |
| 625 Intercollegiate Athletics Building | 8,548 | 0.710 → 0.037 | 69.85% → 97.29% | 86.27% → 100.00% |
| 711 Claire Trevor Theatre | 6,954 | 0.420 → 0.032 | 91.43% → 95.27% | 99.17% → 96.16% |
| 712 Beall Center for Art + Technology | 7,584 | 0.910 → 0.026 | 60.14% → 96.03% | 93.31% → 98.62% |
| 713 Robert Cohen Theatre & Dance Studios | 9,017 | 1.450 → 0.029 | 38.02% → 95.97% | 94.84% → 98.58% |
| 720 Nixon Theatre | 6,892 | 0.100 → 0.016 | 67.09% → 96.20% | 72.45% → 94.73% |
| 721 Contemporary Arts Center | 16,028 | 1.000 → 0.030 | 49.95% → 95.01% | 86.43% → 99.74% |
| 722 Art Studio | 9,169 | 0.060 → 0.023 | 69.80% → 91.37% | 88.28% → 99.49% |
| 723 Production Studio | 8,133 | 0.210 → 0.018 | 67.15% → 99.09% | 87.75% → 99.39% |
| 725 Studio Four | 7,525 | 0.970 → 0.019 | 50.75% → 99.72% | 90.18% → 99.99% |
| 726 Music and Media Building | 34,571 | 0.400 → 0.025 | 65.18% → 99.32% | 94.34% → 99.95% |
| 727 Art Culture & Technology | 10,234 | 0.150 → 0.016 | 71.63% → 97.79% | 93.39% → 99.48% |
| 728 William J. Gillespie Performance Studios | 14,262 | 0.160 → 0.016 | 69.43% → 99.92% | 94.75% → 100.00% |

600、601、610 的主要变化在广场、通路和庭院，屋面值保持不变。

### 原图扩展范围内的 290,013 个测点

这套测量向外延伸 6 米，会包含一部分相邻建筑和高出地面的植被。保留两套数字可以看到采样边界对误差的影响。

| 楼号与名称 | 点数 | 高差中位数（米） | 误差在 1 米内 | 水平覆盖率 |
|---|---:|---:|---:|---:|
| 221 Merage School of Business II | 12,614 | 1.640 → 0.031 | 37.85% → 96.99% | 85.21% → 99.64% |
| 222 Merage School of Business | 20,883 | 0.170 → 0.040 | 71.79% → 92.65% | 81.16% → 97.71% |
| 313 Engineering Annex | 4,639 | 0.200 → 0.016 | 86.40% → 91.64% | 87.17% → 92.43% |
| 317 Engineering and Computing Trailer | 9,381 | 0.060 → 0.018 | 80.61% → 86.87% | 81.01% → 87.11% |
| 600 Murray Krieger Hall | 12,078 | 0.022 → 0.022 | 90.59% → 90.59% | 94.05% → 94.05% |
| 601 Humanities Hall | 21,952 | 0.023 → 0.023 | 96.67% → 96.67% | 97.18% → 97.18% |
| 610 Humanities Instructional Building | 18,806 | 0.030 → 0.030 | 88.78% → 88.78% | 92.25% → 92.25% |
| 611 Humanities Gateway | 25,348 | 0.040 → 0.040 | 96.81% → 96.86% | 99.04% → 99.03% |
| 625 Intercollegiate Athletics Building | 10,490 | 0.740 → 0.044 | 58.16% → 84.70% | 72.01% → 87.20% |
| 711 Claire Trevor Theatre | 10,701 | 0.660 → 0.028 | 64.52% → 93.49% | 94.25% → 93.80% |
| 712 Beall Center for Art + Technology | 11,242 | 1.254 → 0.037 | 42.47% → 81.39% | 75.55% → 84.49% |
| 713 Robert Cohen Theatre & Dance Studios | 12,819 | 1.480 → 0.033 | 36.97% → 88.56% | 88.37% → 92.36% |
| 720 Nixon Theatre | 4,295 | 0.190 → 0.027 | 58.28% → 84.98% | 73.83% → 89.90% |
| 721 Contemporary Arts Center | 16,766 | 1.060 → 0.030 | 49.05% → 92.72% | 84.88% → 97.64% |
| 722 Art Studio | 17,313 | 0.100 → 0.024 | 63.03% → 83.60% | 74.19% → 88.59% |
| 723 Production Studio | 8,586 | 0.240 → 0.020 | 63.63% → 94.28% | 83.90% → 94.53% |
| 725 Studio Four | 8,840 | 1.268 → 0.023 | 43.42% → 86.00% | 78.69% → 86.24% |
| 726 Music and Media Building | 36,586 | 0.484 → 0.027 | 62.13% → 93.98% | 90.28% → 94.59% |
| 727 Art Culture & Technology | 10,591 | 0.160 → 0.016 | 69.86% → 96.54% | 91.68% → 98.49% |
| 728 William J. Gillespie Performance Studios | 16,083 | 0.190 → 0.018 | 64.22% → 90.49% | 86.88% → 90.73% |

## 复算

按[数据说明](data.md)准备点云。分别在第十一版和第十二版导出场景，将 `OLD_SCENE` 指向第十一版的导出目录，在第十二版目录中运行以下命令。

```sh
export BAKE_DIR="$(mktemp -d)"
EXPORT_SCENE=1 node scripts/skylight.mjs
node scripts/registered_roofs.mjs > "$BAKE_DIR/outlines.json"
set -- 221 222 313 317 600 601 610 611 625 711 712 713 171550895 721 722 723 725 726 727 728
for scene in "$OLD_SCENE" "$BAKE_DIR"; do
  python scripts/check_roofs.py "$scene" "$@"
  python scripts/check_roofs.py "$scene" "$@" --outlines "$BAKE_DIR/outlines.json"
done
```
