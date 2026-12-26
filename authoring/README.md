# 用 Blender 编辑清华园地标

打开项目根目录的 `qinghuayuan-landmarks.blend`，在大纲视图中展开建筑集合。每栋都配有一台 `View · 建筑标识` 相机。**手工编辑前请另存为 `my-landmarks.blend`**。脚本重建会覆盖原工程，手工改动不会自动写回 Python。

| 建筑与实拍参考 | 建筑标识 | 可编辑部位 |
| --- | --- | --- |
| [二校门](https://commons.wikimedia.org/wiki/File:2019年清華二校門.jpg) | `gate` | 拱腹、侧门、石基、背面柱脚 |
| [大礼堂](https://www.tsinghua.edu.cn/en/info/1245/5464.htm) | `auditorium` | 门扇、柱头、山花、穹顶接缝 |
| [中央主楼](https://commons.wikimedia.org/wiki/File:Main_building_of_Tsinghua_University_%2820190709103617%29.jpg) | `main_hall` | 南廊、窗套、角楼和北厅弧墙 |
| [图书馆老馆](https://commons.wikimedia.org/wiki/File:Old_library_of_Tsinghua_University.JPG) | `library` | 门套、山墙、阅览室拱窗、书库檐口 |

实拍用于核对外观。照片未覆盖的背面、构件截面和五金尺寸按原模型估算。

## 手工修改与二次导出

1. 编辑自定义属性 `role=detail` 的网格。新增构件可复制同栋的细部，保留 `landmark` 标识及父级关系。保留四个带 `site` 属性的根对象及其变换。脚本用米，局部坐标 `(x, y, z)` 在 Blender 中为 `(x, -z, y)`。
2. 用点域颜色属性 `Tint` 调色，用材质属性 `campus_mask` 选材质。粉墙为 0，石材为 2，红砖为 5，玻璃为 14，木材为 16，金属为 17。不同材质交界处请拆分顶点，避免编号互相覆盖。
3. 保存副本后，在项目根目录执行以下命令。示例使用 Blender 4.5.9。导出时会调用支持 C++17 和 OpenMP 的 `g++` 编译 `bounce.cpp`，重新计算四栋建筑的间接光并覆盖 `dist/landmarks.bin`。

```sh
blender -b my-landmarks.blend --python-exit-code 1 --python authoring/export_scene.py
```

试导出可在命令末尾追加 `-- --test-bake preview.bin`，保留原数据。正式导出后，运行 `python3 export_html.py` 更新离线漫游。

## 从脚本重建

需要 Node.js 和完整的 `dist/`，包括 `materials/` 贴图。Linux 下若有 `/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc`，会为老馆的 Blender 预览生成三枚题字网格。其他系统可在 `build.py` 的 `library_title` 中调整字体路径。网页沿用自身的题字渲染。修改对应建筑的 `authoring/<建筑标识>.py` 中的 `build(b)`，再执行以下命令。去掉末尾的 `-- --export` 可只生成打包了贴图的 Blender 工程。

```sh
blender -b --factory-startup --python-exit-code 1 --python authoring/build.py -- --export
```

## 导出范围与格式

- `role=context` 的原建筑参与光照计算，网页沿用原有几何。导出器只写入 `detail` 网格求值并三角化后的几何，跳过关闭渲染的对象。材质节点、UV、相机、灯光和步行碰撞不会随模型导出。
- `landmarks.bin` 经 gzip 压缩。解压后依次为小端 uint32 头长度、补齐到 4 字节的 JSON 头、按 `entries` 顺序排列的各栋网格，最后是光照数据。每栋依次存放 float32 局部坐标、四字节 sRGB 与材质编号、uint32 三角形索引。
- 每栋使用 104 × 36 × 80 个采样点，分别记录午后、傍晚的一次漫反射及天空可见度。若扩建超出采样范围，请核对 `export_scene.py` 中的 `BOXES`。

## 独立复用四栋地标

使用 Blender 4.5.9 及其自带的 glTF 导出器，在仓库根目录执行

```sh
blender -b qinghuayuan-landmarks.blend --python-exit-code 1 --python authoring/export_glb.py -- models
```

每座建筑有独立的局部坐标系。四个 GLB 包含完整底模和细部、顶点颜色与简化材质。玻璃为有色不透明材质，以免露出墙体。网页中的实时反射、光照体和碰撞不会导出。如果只需要单栋建筑，可以直接把它放在原点。

若要还原网页中的相对布局，使用同目录的 `origin.json`。单位是米，+X 向东，+Y 向上，+Z 向南。以下示例在已有 Three.js 场景中运行，额外使用与 Three.js 版本匹配的 GLTFLoader。通过本地 HTTP 服务提供 `models/` 目录。

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const manifest = await (await fetch('./models/origin.json')).json()
const loader = new GLTFLoader()
for (const site of Object.values(manifest.models)) {
  const model = await loader.loadAsync('./models/' + site.file)
  model.scene.position.fromArray(site.position)
  model.scene.rotation.y = site.rotationY
  scene.add(model.scene)
}
```

## 重现展示图的机位

`film.py` 会在内存里加入摄影用的秋季树木、场地、日光和七段移动机位。不会改写原始 .blend 文件。以下命令渲染五张 4K 静帧，默认使用 CPU。支持 OptiX 的显卡可在命令末尾加 `--gpu`。

```sh
blender -b qinghuayuan-landmarks.blend --python-exit-code 1 --python authoring/film.py -- --preview --width 3840 --samples 36 --shots 0,2,3,6,4 --out stills
```

去掉 `--preview` 后逐帧渲染指定镜头。常规动画输出为 1920 × 1080、24 帧每秒。输出目录保留中断前的完整帧，改变参数时请使用新的输出目录。
