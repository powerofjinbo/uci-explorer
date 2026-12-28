# 从 Ring Mall 到工程区和人文区

这一版校准了 22 个楼号的建筑，又调整了 417 周边的道路。打开地图时，目录的楼号仍然来自原始数据。画面和可通行空间使用同一套修订后的墙线。两个例子最能说明为什么需要分开处理建筑的外轮廓和地面层。

- **304 · Information and Computer Science II** 的屋顶分成两翼，夹角为 50°。两侧约 51 米和 26 米长。走到中央能从八角钢架望见天，楼下的柱廊也留有通道。西翼南面的分格参照了实景，其他墙面的重复窗格和檐下门扇是推定。航片显示屋顶曾经翻修，点云无法给出新天窗的精确弧高。
- **611 · Humanities Gateway** 的楼上连成整体，楼下有凹廊、入口和穿楼通道。建筑外框包住两处采光井，地面的墙线绕过开放部分。连在一起的遮阳板、内退的玻璃和带立体字的讲堂入口会在不同时刻投下宽度不同的影子。

## 从三个方向看校园

**工程区**　[311 礼堂和 Rockwell 合照](https://commons.wikimedia.org/wiki/File%3AMcDonnell_Douglas_Engineering_Auditorium_%26_Rockwell_Engineering_Center.jpg)中的挑篷和后楼属于不同体量。模型分别处理了斜屋面、门楣封板、竖向透光缝和两侧塔楼。321 Engineering Gateway 的门洞、窗带和太阳能支架按屋面位置放置。323 实验楼从主入口到后场有独立铺地，木梯、井盖和卸货口跟着实测高差走。

**物理与生物科学区**　[物理系校园相册](https://www.physics.uci.edu/~silverma/build.html)用于核对外观。401 的圆厅玻璃退到柱子后，402 的折返梯和门厅按各自的轴线连接。403 从低处往上连跨数个门槛，404 把露天设备院留在高屋面之外。411 的入口和 [417 的圆形露台](417/READY.md)之间保留道路分叉。[413](https://classrooms.uci.edu/classrooms/pscb/) 和 [415](https://classrooms.uci.edu/classrooms/mstb/) 的入口、檐下通道与铺地分别衔接。404 的小门窗、灯具和墙面颜色仍有推测成分。

[501 讲堂](https://classrooms.uci.edu/classrooms/hslh/)采用四坡瓦屋面和外廊。502 随地势改变底层标高，503 将设备层和楼梯单独建模。506 和 512 之间的庭院保留低翼、折角和玻璃入口。517 的圆厅分成 24 格，几圈遮阳构件绕过玻璃幕墙。[519 实景](https://classrooms.uci.edu/classrooms/bs3/)中，讲堂门廊的三道开口前有石墩和绿色格栅。东门四级台阶、实验室短梯和花带分别接到 Ring Mall 和图书馆一侧的铺地。

**人文区**　[600、601 之间的广场](https://studentcenter.uci.edu/wp-content/uploads/2020/08/plaza-humanities-1024x670.jpg)设有连桥、回廊和多层台地。[601 的教室入口](https://classrooms.uci.edu/classrooms/hh/)与[610 的弧墙](https://classrooms.uci.edu/classrooms/hib/)按不同轴线绘制。610 弧墙在接近两翼时折转，楼梯另一边的北馆另有轮廓和标高。

## 屋面高度怎么核对

以下两组比较都把第十版（`55738f6`）和本版的网格放在相同的 [USGS 3DEP 回波](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/CA_CaliforniaGaps_B23/CA_CaliforniaGaps_2_B23/LAZ/)下。每组内部两版逐点配对。每个样本只取建筑网格从上往下的第一次命中，未命中时按该组的基底高度计算。差值取绝对值，单位为米。P90 表示九成样本的差值不超过此值。点云参与了建模，这些数字衡量拟合程度。它们无法验证玻璃进深、饰面颜色或行人视角的真实感。

**校准墙线内**　固定第十一版的平面轮廓和檐高，同时用于两版。剔除登记的采光井，只保留高于基底加楼高 65% 的首回波，并要求邻域内有足够的同高点。这个范围侧重主体屋面，会漏掉伸出轮廓的雨篷和较低的附翼。311 的两栋建筑分别按数据编号取点。另列 610 北馆，417 作为本次屋顶保持不变的对照。

|楼号|建筑|样本|中位差 旧 → 新|P90 旧 → 新|一米内占比 旧 → 新|
|---|---|---:|---:|---:|---:|
|304|Information and Computer Science 2|6,467|4.980 → 0.026|5.100 → 0.100|0.05 → 97.80%|
|311 礼堂|McDonnell-Douglas Engineering Auditorium|1,961|0.770 → 0.022|8.312 → 0.070|63.79 → 97.81%|
|311|Rockwell Engineering Center|2,328|1.515 → 0.032|1.780 → 0.163|46.01 → 95.06%|
|321|Engineering Gateway|31,309|0.970 → 0.027|4.800 → 0.182|50.92 → 96.19%|
|323|Engineering Laboratory Facility|18,128|0.320 → 0.017|7.808 → 0.055|85.49 → 99.42%|
|401|Frederick Reines Hall|17,649|0.206 → 0.054|3.693 → 0.180|76.03 → 96.10%|
|402|Natural Sciences II|21,701|0.640 → 0.060|4.590 → 0.200|55.70 → 97.39%|
|403|Parkview Classroom Building|4,639|3.530 → 0.014|6.127 → 0.046|0.13 → 98.34%|
|404|Physical Sciences High Bay|5,362|0.120 → 0.015|0.300 → 0.051|97.13 → 99.72%|
|411|Physical Sciences Lecture Hall|5,893|0.130 → 0.018|3.400 → 0.062|59.95 → 98.59%|
|413|Physical Sciences Classroom Building|3,350|1.720 → 0.026|1.880 → 0.100|26.45 → 97.91%|
|415|Multipurpose Science and Technology Building|33,656|0.790 → 0.024|1.000 → 0.166|90.41 → 97.83%|
|417|Croul Hall|11,505|0.040 → 0.040|0.186 → 0.186|94.32 → 94.32%|
|501|Howard Schneiderman Lecture Hall|7,464|0.650 → 0.015|1.530 → 0.046|73.02 → 99.13%|
|502|Steinhaus Hall|15,366|1.020 → 0.021|3.730 → 0.151|49.20 → 94.61%|
|503|McGaugh Hall|25,053|0.480 → 0.050|5.050 → 0.160|60.89 → 95.83%|
|506|Qureshey Research Laboratory|4,730|0.924 → 0.020|5.390 → 0.056|52.79 → 99.11%|
|512|Bonney Research Laboratory|12,123|1.350 → 0.043|3.649 → 0.160|13.11 → 93.62%|
|517|Natural Sciences I|20,694|3.270 → 0.030|4.155 → 0.138|35.62 → 94.64%|
|519|Biological Sciences III|25,718|0.360 → 0.033|3.325 → 0.190|72.04 → 96.20%|
|600|Murray Krieger Hall|11,300|0.660 → 0.020|9.813 → 0.083|65.58 → 96.26%|
|601|Humanities Hall|21,515|0.300 → 0.022|0.793 → 0.092|90.78 → 98.08%|
|610|Humanities Instructional Building|16,883|0.170 → 0.025|3.353 → 0.125|75.24 → 97.15%|
|610 北馆|Humanities Instructional Building 北馆|4,547|0.090 → 0.050|0.340 → 0.150|92.35 → 100.00%|
|611|Humanities Gateway|24,879|0.080 → 0.040|3.710 → 0.150|70.73 → 97.56%|

**原始地图与周边六米**　保留[原有校核方法](../scripts/check_roofs.py)。它对楼体位置的变化更敏感，也会采到相邻楼顶和树冠。304 的原始基底为 7.88 米、楼高为 12 米，因此旧的采样下限为 15.68 米，而两翼主屋面约为 14.8 米。下面这组 1,170 个点没有覆盖主屋面。403、404 和 512 周围也有部分高点在实测墙线以外。两表的样本范围不同，不能把两组百分比直接比较。

|楼号|建筑|样本|中位差 旧 → 新|P90 旧 → 新|一米内占比 旧 → 新|
|---|---|---:|---:|---:|---:|
|304|Information and Computer Science 2|1,170|8.740 → 8.630|11.921 → 12.001|0.34 → 18.03%|
|311 礼堂|McDonnell-Douglas Engineering Auditorium|3,444|1.420 → 0.026|8.610 → 5.310|38.79 → 86.73%|
|311|Rockwell Engineering Center|2,587|1.620 → 0.037|2.663 → 0.256|41.86 → 91.92%|
|321|Engineering Gateway|32,659|1.030 → 0.028|4.820 → 0.401|48.85 → 92.87%|
|323|Engineering Laboratory Facility|17,969|0.320 → 0.017|2.013 → 0.059|86.70 → 98.12%|
|401|Frederick Reines Hall|17,973|0.210 → 0.060|3.763 → 0.200|75.01 → 94.91%|
|402|Natural Sciences II|23,049|0.650 → 0.060|4.590 → 0.200|57.36 → 96.85%|
|403|Parkview Classroom Building|1,039|6.230 → 0.106|13.102 → 13.034|28.20 → 64.29%|
|404|Physical Sciences High Bay|6,268|0.160 → 0.018|8.666 → 7.683|84.40 → 87.86%|
|411|Physical Sciences Lecture Hall|6,115|0.140 → 0.019|3.460 → 0.081|58.02 → 96.11%|
|413|Physical Sciences Classroom Building|3,581|1.740 → 0.030|1.930 → 0.146|24.80 → 93.52%|
|415|Multipurpose Science and Technology Building|34,808|0.790 → 0.025|1.030 → 0.246|88.35 → 95.06%|
|417|Croul Hall|13,048|0.037 → 0.037|0.205 → 0.205|94.11 → 94.11%|
|501|Howard Schneiderman Lecture Hall|8,092|0.700 → 0.017|1.860 → 0.116|67.46 → 91.71%|
|502|Steinhaus Hall|16,358|1.080 → 0.022|3.750 → 1.110|46.27 → 89.52%|
|503|McGaugh Hall|25,515|0.480 → 0.050|5.060 → 0.166|59.93 → 95.47%|
|506|Qureshey Research Laboratory|5,124|1.040 → 0.023|9.090 → 7.437|48.73 → 89.52%|
|512|Bonney Research Laboratory|14,988|1.370 → 0.064|10.190 → 10.200|14.30 → 70.12%|
|517|Natural Sciences I|20,712|3.250 → 0.030|4.124 → 0.150|35.68 → 94.17%|
|519|Biological Sciences III|27,034|0.372 → 0.032|4.680 → 0.190|68.68 → 95.91%|
|600|Murray Krieger Hall|12,078|0.730 → 0.022|15.400 → 0.269|61.36 → 90.59%|
|601|Humanities Hall|21,952|0.310 → 0.023|1.295 → 0.108|88.97 → 96.67%|
|610|Humanities Instructional Building|18,806|0.200 → 0.030|14.490 → 2.952|68.26 → 88.78%|
|610 北馆|Humanities Instructional Building 北馆|6,024|0.130 → 0.070|8.887 → 8.850|72.28 → 79.93%|
|611|Humanities Gateway|25,348|0.080 → 0.040|3.730 → 0.170|69.77 → 96.81%|

## 复算

先按照[数据说明](data.md)准备点云并建立索引。用两版各自的代码执行场景导出。以下命令在第十一版工程根目录执行，其中 `OLD_SCENE` 指向已导出的第十版目录。固定的轮廓只导出一次。

```sh
export BAKE_DIR="$(mktemp -d)"
EXPORT_SCENE=1 node scripts/skylight.mjs
node scripts/registered_roofs.mjs > "$BAKE_DIR/outlines.json"
set -- 304 158053286 311 321 323 401 402 403 404 411 413 415 417 501 502 503 506 512 517 519 600 601 610 157979896 611
for scene in "$OLD_SCENE" "$BAKE_DIR"; do
  python scripts/check_roofs.py "$scene" "$@"
  python scripts/check_roofs.py "$scene" "$@" --outlines "$BAKE_DIR/outlines.json"
done
```
