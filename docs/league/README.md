# 清华园精灵联盟

> “你说求真没打飞机，那它怎么还没起飞？”  
> “周老师，六教刚点了名。”

21 个院系属性，63 个精灵形态，从二校门的迎新照一路打到主楼答辩室。校园梗和战斗规则均为虚构。**本目录是独立的游戏原型和设计资料，保留了上游的 3D 漫游工程。**

![毕业答辩的周一会老师和八爪批](qinghuayuan-advisor.png)

## 换一台电脑，先玩一遍

克隆仓库后，直接打开 `docs/league/qinghuayuan-league.html`。保留同目录的 PNG 文件。无需安装依赖。点击右上角「毕业答辩」可以单独试玩终章，集齐八枚徽章和四枚印记后，从准考证进入正式答辩。两种记录分开保存在当前浏览器。

```sh
git clone https://github.com/Betelgeuse020621/tsinghua_pockemon.git
cd tsinghua_pockemon
python -m http.server 8000 --bind 127.0.0.1
```

启动服务器后可访问[联赛](http://127.0.0.1:8000/docs/league/qinghuayuan-league.html)、[直接答辩](http://127.0.0.1:8000/docs/league/qinghuayuan-league.html#defense)和[原版 3D 校园](http://127.0.0.1:8000/dist/)。上面的地址在本机启动服务器后生效。已有克隆可在工作区干净时切换到 main 并执行 `git pull --ff-only`。

## 设计总览

| 内容 | 直接阅读 | 开发数据 |
| --- | --- | --- |
| 18 系初版与 21 系校园梗版 | [克制规则](types.md) · [现行矩阵](qinghuayuan-meme-matchups.png) · [克制环](qinghuayuan-meme-cycles.png) | [现行数据](qinghuayuan-meme-types.json) · [初版存档](qinghuayuan-types.json) |
| 21 条进化线、专属技能 | [精灵设定](bestiary.md) · [总览图](qinghuayuan-roster.png) · [图鉴 PDF](qinghuayuan-bestiary.pdf) · [离线图鉴](qinghuayuan-bestiary.html) | [精灵数据](bestiary.json) |
| 八馆与期末周 | [关卡与对白](league.md) · [十二关攻略 PDF](qinghuayuan-league-guide.pdf) | [队伍与答案](levels.json) |
| 组会、论文、答辩、延毕 | [终章剧本和三种结局，含解法](defense.md) | [答辩逻辑](defense.js) · [样式](defense.css) |
| 3D 接入 | [七个候选落点、现有交互和待办事项](scene-guide.md) | [原版步行](../../dist/walk.js) · [互动路线](../../dist/trails.js) |

## 接手开发

- **改玩法**　[八馆机关](gym.js)和[四天王考试](elite.js)负责谜题。[十二关配置](league-data.cjs)负责队伍和台词。[页面模板](league-template.html)负责切关、排阵及存档。终章在 [defense.js](defense.js) 中，页面哈希为 `#defense`。
- **构建**　在本目录运行 `node league-build.cjs`，用 Node.js 内置模块重建游戏页与 levels.json。运行 `node league-build.cjs --standalone` 在 standalone/ 里生成可单独带走的内嵌图片版。请修改源文件后重建，避免手改生成物。
- **换美术**　plate-1.png 至 plate-7.png 存放精灵原画，bestiary.json 的 art 给出裁切框。cast-1.png、cast-2.png 和 qinghuayuan-advisor.png 分别放十二位对手和终章搭档。附生成提示词供[精灵](illustration-prompts.txt)、[馆主与天王](trainer-prompts.txt)和[导师](advisor-prompt.txt)继续迭代。
- **验证**　第一馆按 2、3、1 解锁，生命和土木依次出场。第八馆保留雷系对付航院。终章应能在零失误、一次返工、两次返工和主动扩题下通关。浏览器存档不会随仓库迁移。
- **实现边界**　目前是机关解谜与属性排阵，终章另有招式拆解。未实现完整血量回合制、地图遇敌和跨设备同步。下一步建议先接通二校门，验收走近、交互、暂停、退出和徽章保留，再向其他地标扩展。

自动验收可在有 Playwright 和 Chromium 的开发环境中运行 `node test-league.cjs`。可用环境变量 `CHROME_PATH` 指定 Chrome 程序路径。游戏本身不依赖测试工具。

回到[上游项目说明](../../README.md) · [第三方素材说明](../../THIRD_PARTY.md)
