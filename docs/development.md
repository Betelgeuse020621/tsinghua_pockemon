# 清华园开发手册

从仓库根目录运行本页的命令。代码路径相对于仓库根目录。

## Blender 地标与材质

源码包内含 `qinghuayuan-landmarks.blend` 和 [地标编辑说明](../authoring/README.md)。四处建筑分别建在独立集合中，保留校园坐标和朝向。Blender 场景用于编辑建筑，周围道路、植被、互动与漫游相机在网页中。要改建筑，可复制工程后编辑细部网格，再导出。要改周边景物，可直接编辑 `dist`。运行网页不需要安装 Blender。

- 精细步行模式在二校门、大礼堂、主楼和老馆附近叠加 Blender 导出的模型，合计 113,992 个新三角面。远处、鸟瞰及流畅模式沿用基础模型。原有步行碰撞、台阶高度和路线不变，微小装饰没有单独设置碰撞。
- `dist/landmarks.bin` 还保存四处建筑的 1,198,080 个光照采样点。离线计算两种日照下的单次漫反射和天空遮挡。网页按位置插值，保留动态树影、直射光和水面反射。烘焙限于地标局部，植被和远处街区没有加入烘焙。青雾共用这两套日照数据。
- `dist/studio.js` 在 WebGL 2 精细模式中读取高精度网格、光照和贴图。四套材质来自 [Poly Haven](https://polyhaven.com/license)，按 CC0 发布，分别为[红砖](https://polyhaven.com/a/red_brick)、[沥青](https://polyhaven.com/a/asphalt_02)、[花岗岩砖](https://polyhaven.com/a/granite_tile)与[涂料墙面](https://polyhaven.com/a/painted_plaster_wall)。每套配 1K 漫反射、OpenGL 法线和粗糙度，原图在 `dist/materials`。这些通用纹理按场景颜色和模型比例调整。
- 流畅模式初始跳过高精度层的解压、图像解码和上传。手机初次切到精细时异步载入，纹理以 512 像素上传。切回流畅会释放高精度层的光照和材质显存，保留 CPU 缓存供下次启用。离线网页内嵌所有原始资源。
- `dist/optics.js` 处理空气透视与明暗。窗灯与天气均为场景设计。

## 学堂路展板

参考[学生清华的展板区间和规格](https://student.tsinghua.edu.cn/post/sites-resources)、[校内报道中的学生节海报](https://qxcm.tsjc.tsinghua.edu.cn/pc/folder120/folder130/2024-04-01/y5qHa2kVvb7nnYfu.html)和[校园展板近景](https://english.cw.com.tw/article/article.action?id=3790)。在听涛园路口至人文社科图书馆路口之间，选择既有树列和通行空间合适的区域，分组放置 12 块 3 × 2 米的大板与 8 块 0.9 × 1.2 米的小板。数量、精确摆位、支架形式按模型估计。活动、日期、主办方与画面均为原创场景设计，无实际报名或活动安排。

## 近窗反射与林荫道

精细步行模式会为物理楼、清芬园和部分食堂入口中占画面较大的一面玻璃渲染周围校园，再结合深度估计两帧之间的视差。物理楼西侧平行折窗共用一个视点。背面、远景、其他窗户和流畅模式主要使用原环境估计。树干和树冠随距离切换细节，部分草地会在根部露出土壤与落叶。主楼水池在开启青雾时按镜面反射距离补雾。

## 画质与光影

午后和傍晚共用太阳方向、天空、云层和水面反射的计算逻辑。精细模式步行时，石材、红砖、沥青和金属采用不同的反光与表面起伏参数。主楼石阶的圆角、格栅的磨损和窗台构造是视觉估计。近处树影的软硬随投影物离地距离变化，檐底受光和建筑附近的遮阴由模型近似计算。掠射角下可能丢失细小物体的倒影。

精细模式下，远景树冠由 13 种树形、4 个投影方向生成。近中景树梢、草尖和地面叶影随微风变化。开启系统的「减少动态效果」偏好可停用风动。支持双层阴影的设备分别缓存近处和远处的日光投影。流畅模式保留较短视距和单层阴影。物理楼和三座食堂的部分封闭窗采用室内视差，桌椅、帘幕和灯光分布按场景设计。非重点玻璃上的建筑和树木倒影由简化的周边高度图估算。

## 近景观察

- **清华路**。在精细模式下沿西段弯道行走，观察银杏枝下的透光、路缘堆积的落叶和雨水口，再到开阔处看两侧林冠的变化。
- **主楼**。从镜面水池向北走，从旗台任一侧绕行，登上正门的 14 级台阶，沿柱廊看檐底和门窗。再走到东西翼的跨路连廊下，绕到楼后看半圆形接待厅。
- **清芬园和桃李园**。沿清芬园西侧看高窗、咖啡区和坡屋面。绕到桃李园弧窗侧面，看椭圆招牌的厚度和窗内桌椅。按 L 可看两处夜间照明。
- **院系楼**。绕到机械工程馆北门、物理楼转角、美院北侧、经管学院新旧楼和罗姆楼内院，观察窗洞进深、遮阳构件和侧门。自强科技楼西庭院可步行穿过，两侧门廊相向。
- **学堂路**。从人行横道沿骑行道往前走，观察 186 棵白杨不同的树冠和分枝、树影间的光斑、路面磨损和路缘落叶。精细模式下，沿街窗户的倒影会随观察角度改变，倒影中的楼体和树冠按场景轮廓估算。
- **东南门**。沿校名石侧面移动，观察墨黑色笔画的凹槽、花岗岩颗粒和边缘倒角。正面刻槽深度按照片估计，背面的校训用材质表现凹凸。按 L 可看傍晚地灯。
- **紫荆园**。走近雨棚看红字的浅色包边和斜拉杆，从侧面看双层玻璃门与门帘。右侧指引牌的楼层信息取自公开资料，牌面摆放、室内陈设和门厅进深为近似复原。

## 食堂位置

打开校园地图，选择以下地点。方位按上北下南描述，楼层数不含地下室。

| 名称 | 位置与入口 | 楼体特征 |
| --- | --- | --- |
| 桃李园 | 两座食堂中靠西南的一座，正门朝东南 | 地上三层，紫底椭圆牌、白字 |
| 紫荆园 | 从桃李园向东北约 240 米，正门朝南 | 地上四层，浅色墙面、陶红边柱，红字配浅色包边 |
| 清芬园 | 学堂路与至善路交会处东南，斜向门厅 | 暖色墙板和金色题字 |

两园的位置按[求真书院迎新资料第 3 页](https://qzc.tsinghua.edu.cn/__local/3/9D/AB/59182724835631861034FFE3594_40445C51_8A6DEA.pdf#page=3)、[桃李园地图坐标](https://mapcarta.com/zh/W79696971)与[紫荆园地图坐标](https://mapcarta.com/zh/W79696970)交叉核对，楼层取自[饮食服务中心](https://www.tsinghua.edu.cn/ysfwzx/info/1004/1007.htm)。保留了原始地块边界，楼名、楼高、门窗、地图点位和步行方向依据对应地块设置。对面绿篱的开口与短步道为方便漫游所作的近似处理。

## 推荐取景点

- 地图列表有 42 个落点。先看「东南门」的墨黑色校名，再到「西校门」看金字。傍晚可见石碑底部灯光，以及楼内零星亮起的窗户。
- 从「图书馆老馆」走上台阶看木门与门额，再到「西体育馆」看红砖拱窗和柱廊。切换到「建华楼」，左右移动可看到玻璃幕墙后方的拱门随视角变化。
- 分别前往「理科楼」和附中南侧的「物理楼」，比较老楼与新楼的门厅。新清华学堂、蒙民伟音乐厅也可以单独选中，绕到背面可看连廊、舞台塔和屋盖。
- 在地图中选择「主楼喷泉」，稍作停留就能看到九股涌泉渐停，水池显出主楼倒影。为便于漫游，喷水和静水按短周期交替，系统开启减少动态效果时保留静水。
- 在「自强科技楼」走进西侧庭院，再切换鸟瞰查看四座塔楼的布局。沿学堂路可对照路牌与行道树，清芬园、紫荆园和桃李园可直接从地图抵达。
- 在「东南门」和「西校门」回头看门外街景。校外道路、绿化和建筑只用于衔接远景，可步行范围延伸到各门前的铺装区。

## 继续编辑

1. 完整解压本包。入口是 dist/index.html，主程序和地图点位在 dist/walk.js，路线和拍照在 dist/trails.js。校门与街景、食堂、自强科技楼和主楼水池分别在 dist/gates.js、dist/dining.js、dist/landmarks.js 和 dist/plaza.js。请保留资源名称的大小写。
2. 如需边改边看，在解压目录下用 Python 3 执行下方命令。用浏览器打开 http://127.0.0.1:8000/ ，修改后刷新，按 Ctrl+C 结束服务。原始入口需要从本地服务读取校园数据，单独双击这个入口可能会被浏览器拦截。

```shell
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

3. 改完后，运行附带的导出脚本，即可在本目录生成 qinghuayuan-offline.html。脚本适用于现有目录结构，无需另装依赖。重复运行会覆盖上一次的导出结果。

```shell
python3 export_html.py
```

Windows 安装了 Python 启动器时，可把命令里的 python3 换成 py。若以后增加新的文件类型、子目录或外部链接，请同步修改导出脚本。

### 调整画面

在 `dist/finish.js` 顶部修改 `campusFinish` 后刷新页面。数值默认是 1，设为 0 可关闭对应的增量效果。改完源码后需重新导出离线文件。

| 参数 | 观察位置与效果 |
| --- | --- |
| `relief`、`highlights` | 主楼石阶、红砖灰缝和铝制窗台的细小凹凸及反光强度 |
| `shelter`、`bounce` | 建筑与树冠遮去的天光，以及檐底和墙面的暖色反光 |
| `softShadows` | 设为 `false` 可关闭近景投影的额外柔化采样 |
| `contact` | 近景转角、窗框和地面的屏幕空间接触阴影 |
| `halation`、`contrast` | 亮部辉光与中间调对比度。关闭辉光也会跳过它的额外绘制 |

通用建筑材质沿用顶点属性 `mask`。铺装使用 2，主楼平台、踏面、立面和柱脚依次使用 2.1 至 2.4，沥青使用 4，砖材使用 5 或 9，反射玻璃使用 14，部分带灯的历史建筑整窗使用 14.25，金属包边使用 17。小数编号需用浮点属性。二校门和大礼堂保留自己的材质编号。流畅模式跳过精细表面计算、双层投影和屏幕空间后处理，触屏设备默认使用该模式。

### 建筑与环境文件

| 文件 | 负责内容 |
| --- | --- |
| `dist/inscription.js`、`dist/gates.js` | 校名字形轮廓、石碑阴刻、校门建筑和街景 |
| `dist/reflections.js` | 近窗离轴反射、视差校正和缓存 |
| `dist/surfaces.js` | 沥青纹理、标线、井盖、落叶和窗玻璃的环境倒影 |
| `dist/trees.js` | 行道树种类、树皮、分枝、远景树冠、风动和叶片透光 |
| `dist/finish.js` | 画面参数、近景表面法线与粗糙度、环境遮阴和间接光近似 |
| `dist/sunlight.js` | 近远两层投影、缓存更新、叶影移动和投影边缘柔化 |
| `dist/understory.js` | 草尖、黄杨叶片、道路边缘植物和风动 |
| `dist/exhibits.js` | 学堂路展板坐标、碰撞范围、金属支架和原创海报绘制 |
| `dist/trails.js`、`dist/walks.css` | 漫游路线、转头轨迹、路线图与选择面板 |
| `dist/heritage.js` | 图书馆老馆、西体育馆、理科楼、主楼两翼与连廊、半圆形后厅、台阶和门前铺装 |
| `dist/plaza.js`、`dist/pond.js` | 主楼广场、镜面水池、喷泉和荷塘 |
| `dist/landmarks.js` | 自强科技楼的石材格构、幕墙、入口和庭院 |
| `dist/streetlife.js`、`dist/curbs.js` | 路灯、街道设施、路缘石与开口 |
| `dist/management.js`、`dist/faculty.js` | 建华楼、伟伦楼、机械工程馆、美术学院、物理楼与楼牌 |
| `dist/arts.js` | 新清华学堂、蒙民伟音乐厅、连廊、入口及台阶 |
| `dist/dining.js`、`dist/walk.js` | 食堂轮廓、门厅、题字、楼层和步道，以及地图和步行落点 |
| `dist/landscape.js`、`dist/optics.js` | 天空、窗灯、阴影边界、近景接触阴影和高光处理 |
| `dist/studentcenter.js`、`dist/teaching.js` | 紫荆 C 楼、六教及两处原建筑的局部调色 |
| `dist/rohm.js`、`dist/sports.js` | 罗姆楼和综合体育馆的外立面、门厅与标牌 |

## 实景参考与复原范围

照片用于核对外观。校名的笔画轮廓取自校方公开的标准字，依各处门额调整字距和材质。食堂字形为参照实拍绘制的近似笔形，其他楼牌混用本机字体，显示效果可能随设备变化。建华楼玻璃内的拱门采用视差模拟。建筑尺寸、背面、部分配色、树位和入口位置均有估算，不能用于实地导航。

各面照片覆盖不一。主楼接待厅沿用原有半圆轮廓，老馆和西体育馆后窗、机械馆背窗、食堂后勤门、演出场馆装卸口和屋面设备按已有开口、平面轮廓及同楼可见材质近似补齐。颜色依据不同光照下的公开照片估算。地灯与窗灯为场景效果。精细模式下，支持半浮点多重采样渲染的 WebGL 2 设备额外计算近景接触阴影和高光压缩。流畅模式和不支持的设备使用常规渲染。

- 学堂路的树种和道路空间参考[清华新闻学院的学堂路白杨记述](https://qxcm.tsjc.tsinghua.edu.cn/pc/folder120/folder650/2023-08-14/N5fUFot4aowuVBSU.html)和[学堂路组图](https://www.ee.tsinghua.edu.cn/info/1076/4185.htm)。[校内林荫道照片](https://www.tsinghua.edu.cn/__local/B/9F/7A/A466F877E8D5E94C6CD009165BD_EFD29058_73A7F.jpg)没有标明具体路段，仅用于观察树冠透光。
- 东南门字色对照[校名石近景](https://www.shiyizhang.com/shiyiwenhua/365.shtml)、[校外研学照片](https://fuxing.fudan.edu.cn/f4/f2/c47543a718066/page.htm)和[东南门新闻配图](https://k.sina.cn/article_5044281310_12ca99fde02001x9nq.html?from=edu)。石材与门区细节另参考[石碑更换记录](https://edu.sina.com.cn/gaokao/2019-04-17/doc-ihvhiqax3393136.shtml)、[斜侧照片](https://n.sinaimg.cn/sinakd20221130s/700/w960h540/20221130/4359-d25b51b523a3306e42e5d2f8f32a2594.jpg)和[清华保卫处的门区照片](https://peace.tsinghua.edu.cn/info/1003/1777.htm)。
- 主楼背面和老建筑参考[主楼建筑介绍](https://www.tsinghua.edu.cn/info/1360/1408.htm)、[西体育馆前后馆](https://www.tsinghua.edu.cn/info/1360/1404.htm)、[老馆历史照片](https://www.hpcbristol.sjtu.edu.cn/visual/JC-s304)和[清华学堂组图](https://www.tsinghua.edu.cn/en/info/1245/9353.htm)。
- 两个演出场馆参考[校方到达路线图](https://www.hall.tsinghua.edu.cn/column/gzfw_jtlx)、[新清华学堂](https://www.arts.tsinghua.edu.cn/en/info/1122/1621.htm)和[蒙民伟音乐厅](https://www.arts.tsinghua.edu.cn/en/info/1123/1622.htm)。
- 物理楼参考[清华物理系位置说明](https://www.phys.tsinghua.edu.cn/info/1063/5996.htm)和[设计方多角度实拍及平面图](https://www.gooood.cn/physics-building-tsinghua-university-by-biad-liyinong-studio.htm)。另对照美院的[侧面照片](https://www.ad.tsinghua.edu.cn/info/1063/29168.htm)和罗姆楼的[院内实景](https://www.ee.tsinghua.edu.cn/info/1076/4273.htm)。

- 标准字取自[清华大学章程修订征求意见稿第 15 页附件二](https://www.tsinghua.edu.cn/__local/C/B6/1C/5682B1124834BFE4B7BB43744CF_C7C409E3_C2FAA.pdf#page=15)，另参照[清华视觉形象识别](https://vi.tsinghua.edu.cn/gk/xxbz/bzzh1/hszywbzzsxzh.htm)和[西校门校史资料](https://xsg.tsinghua.edu.cn/info/1003/3818.htm)。
- 三座食堂对照[紫荆园改造图集](https://news.sina.com.cn/c/2021-11-21/doc-iktzqtyu8578667.shtml)、[清华食堂图集](https://xinwen.bjd.com.cn/content/s69e06299e4b0687a28941acd.html)、[紫荆园入口](https://aos-comment.amap.com/B0FFF4NS7W/comment/content_media_external_file_23739_ss__1755764776261_20265383.jpg)及[桃李园入口](https://aos-comment.amap.com/B0FFFYK9KR/comment/file_media_Photo_11513_IMG_1773463848_11264_IMG_20260314_124908_jpg_ss__1773465319134_54251403.jpg)。
- 老馆参考[清华档案馆照片](https://www.tsinghua.org.cn/info/1524/31570.htm)、[馆名题字资料](https://www.tsinghua.org.cn/info/1952/17484.htm)和[东南大学建筑学院扩建设计说明](https://arch.seu.edu.cn/2022/0513/c9122a407769/page.htm)。西体育馆参考[校史馆建筑介绍](https://xsg.tsinghua.edu.cn/info/1005/4005.htm)和[校园实景](https://www.tsinghua.edu.cn/info/1366/81489.htm)。
- 院系楼参考[经管学院地图](https://cdc.sem.tsinghua.edu.cn/gzfw/xyzn.htm)、[校报建华楼图文](https://qhbk.tsinghua.edu.cn/xqh/2024-09/06/content_99183263.html)、[机械工程馆照片](https://yz.tsinghua.edu.cn/__local/9/A2/74/28D2F809447AF1995E22ECEEC58_BE30270E_536D4B.jpg)、[美术学院](https://www.ad.tsinghua.edu.cn/info/1061/31192.htm)和[电子系场地照片](https://fi.ee.tsinghua.edu.cn/~fcg2019/venue.html)。
- 其他楼宇参考[学生社区管理服务中心](https://www.tsinghua.edu.cn/xssqglfwzx/bmjs.htm)、[第六教学楼实景](https://slide.edu.sina.com.cn/image_11_264_32.html)、[体育馆与校园景观](https://www.tsinghua.edu.cn/zjqh/xyfg/xyjg.htm)和[清华学堂照片](https://sem.tsinghua.edu.cn/__local/B/7E/68/63C2A0609CBB9A179DF18CE5179_78A35D15_AC4A4.jpg)。
- 主楼镜面池与荷塘参考[清华水系实景](https://www.tsinghua.edu.cn/info/1660/32718.htm)和[初秋校园](https://www.tsinghua.edu.cn/en/info/1245/14436.htm)。
- 清华路树冠与路缘参考[校方秋景照片](https://www.te.tsinghua.edu.cn/images/qinghualu-p.jpg)。树位、落叶分布和路面磨损按漫游道路走向生成。
- 主楼侧面参考[西翼连廊](https://commons.wikimedia.org/wiki/File:West_wing_of_main_building_of_Tsinghua_University_2.JPG)和[东翼](https://commons.wikimedia.org/wiki/File:East_wing_of_main_building_of_Tsinghua_University.JPG)。北面近照较少，按原模型的轴线延续窗格和檐线。水柱高度和启停为模拟效果。
- 清芬园西侧参考[建筑设计团队的西立面、平面与剖面](https://www.archiposition.com/items/20180525103743)和[校方教师餐厅介绍](https://www.tsinghua.edu.cn/info/1181/46196.htm)。三处食堂的窗内陈设、后勤门窗与屋顶设备位置为估算。
- 院系楼还对照了[机械工程馆外观](https://commons.wikimedia.org/wiki/File:清華大學機械工程館.jpg)、[美术图书馆](https://lib.tsinghua.edu.cn/arts/gk/gsfm.htm)、[经管学院新楼](https://www.tuef.tsinghua.edu.cn/info/1071/2713.htm)和[罗姆楼建筑报道](https://www.eepw.com.cn/zhuanlan/201105/87089.html)。
- 自强科技楼参考[清华建筑设计院项目说明](https://www.archina.com/index.php?a=show&g=works&id=157195&m=index)和[清华大学教育基金会外观照片](https://www.tuef.tsinghua.edu.cn/info/1073/2678.htm)。西庭院的铺地、室内百叶和晚间灯光按现场可见材质近似复原。
- 食堂和入口参考[饮食服务中心学生食堂介绍](https://www.tsinghua.edu.cn/ysfwzx/info/1004/1007.htm)、[清华的校门](https://www.tsinghua.edu.cn/info/1365/81268.htm)和[新东门资料](https://www.tsinghua.edu.cn/info/1708/70300.htm)。
- 道路参考[清华校园双语标识](https://www.tsinghua.edu.cn/info/1177/26158.htm)、[学堂路景观](https://www.ee.tsinghua.edu.cn/info/1076/4185.htm)和[清华路景观](https://www.tsinghua.edu.cn/info/1360/1400.htm)。

