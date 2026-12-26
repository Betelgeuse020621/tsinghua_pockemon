# 漫步清华园 · Qinghuayuan

**[在线自由漫游](https://mikutyan4.github.io/qinghuayuan/)　·　[下载离线版](https://github.com/mikutyan4/qinghuayuan/releases/latest/download/qinghuayuan-offline.html)　·　[四栋地标 GLB](https://github.com/mikutyan4/qinghuayuan/releases/latest/download/qinghuayuan-landmarks.zip)　·　[Blender 工程](qinghuayuan-landmarks.blend)**

![秋日的二校门，Blender Cycles 渲染](docs/images/gate.jpg)

想做一个和清华有关的 3D 项目？欢迎从这里出发。校园里的路网、楼群、树木、地标和漫游相机已经搭好，你可以把时间和 token 留给自己的创意。

这个开源项目有两种用法。想逛校园，直接用浏览器走进去。想做作品，可以复用整个 Three.js 场景，也可以只拿一座建筑去做游戏、动画或交互展示。

## 先走一段

从二校门出发，沿清华路看银杏，到学堂路看树下的展板，再到主楼水池前看一场日落。打开地图可以直接跳转，按 **N** 可选八条自动漫游路线。

| 操作 | 电脑 |
| --- | --- |
| 移动、奔跑、跳跃 | WASD、Shift、空格 |
| 环顾、变焦 | 鼠标移动、滚轮 |
| 地图、鸟瞰 | M、V |
| 午后与傍晚、青雾 | L、Z |
| 环境声、拍照、隐藏界面 | O、P、H |

手机用左侧摇杆和右侧滑动。帮助面板提供「流畅」和「精细」画质。独立离线版只需下载一个 HTML 文件，用支持 WebGL 2 的现代浏览器打开即可。

| 学堂路的白杨与展板 | 青雾中的老馆 |
| --- | --- |
| ![学堂路实时画面](docs/images/xuetang.jpg) | ![图书馆老馆实时画面](docs/images/mist.jpg) |

这两张来自浏览器实时漫游。页首和下方的大图为同一批建筑在 Blender 中的 4K 渲染，光照和周边布景与实时场景有差别。

## 从模型开始

**只用一栋楼**　下载 [GLB 压缩包](https://github.com/mikutyan4/qinghuayuan/releases/latest/download/qinghuayuan-landmarks.zip)，解压后将任一 GLB 导入 Blender、Three.js 或支持 glTF 2.0 的工具。每栋以自己的底部为局部原点，单位为米。包内的 `origin.json` 记录它们在校园中的位置和绕 Y 轴的转角。

**想继续精修**　打开 [Blender 工程](qinghuayuan-landmarks.blend)。二校门、大礼堂、图书馆老馆、中央主楼分别放在独立集合里。工程保留建筑底模、材质、分组构件和相机。如何编辑、导出和重新烘焙见[建模说明](authoring/README.md)。

![图书馆老馆的红砖与拱窗](docs/images/library.jpg)

## 从整个校园开始

下载或克隆仓库后，在根目录运行下面的命令。漫游使用本地资源，无需 API 密钥、在线生成服务或额外的前端构建步骤。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

打开 [本地漫游](http://127.0.0.1:8000/)。直接修改 `dist/` 下的源码，刷新浏览器即可看到变化。使用 `python3 export_html.py` 可将修改后的校园打包为单文件离线版。

| 想改什么 | 从哪里开始 |
| --- | --- |
| 走路、相机、地图落点和路线 | [walk.js](dist/walk.js) · [trails.js](dist/trails.js) |
| 建筑、地标、食堂和院系楼 | [heritage.js](dist/heritage.js) · [dining.js](dist/dining.js) · [faculty.js](dist/faculty.js) |
| 树木、林下草地和校园展板 | [trees.js](dist/trees.js) · [understory.js](dist/understory.js) · [exhibits.js](dist/exhibits.js) |
| 材质、窗面倒影、水面和光照 | [studio.js](dist/studio.js) · [reflections.js](dist/reflections.js) · [pond.js](dist/pond.js) · [optics.js](dist/optics.js) |

完整校园由浏览器数据和程序化场景共同组成。Blender 工程只包含四栋精修地标。GLB 便携版保留几何和基础材质，实时窗景、植被风动、行走碰撞和分时光照由网页运行。详见[开发手册与实景参考](docs/development.md)。

![主楼柱廊的傍晚侧光](docs/images/portico.jpg)

![中央主楼](docs/images/main.jpg)

## 复用与贡献

欢迎提 issue 或提交改进。如果是建筑外观问题，附上地点、观察方向和参考资料，会更容易核对。同一栋楼的侧面和背面也很有用。

本项目为非官方校园复原。部分建筑比例和背面细节按公开资料估算，校园布置为场景设计。请勿用于现实导航或测绘。

项目原创部分采用 [MIT](LICENSE)。地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，按 ODbL 1.0 使用。第三方素材、校名字样等范围见[署名说明](THIRD_PARTY.md)。

![大礼堂与草坪](docs/images/auditorium.jpg)
