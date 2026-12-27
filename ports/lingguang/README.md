# 龙卷风追逐赛 · 灵光适配候选版

单人限时追逐，四名 AI 对手。每局 90 秒，靠近龙卷风且仍在地面的前三名车手每秒分别获得 20、10、5 分。进入半径 22 米的风圈会被卷起，落地后才能继续得分。最高分只保存在设备本地，无法访问存储时仍可游玩。

车辆自动前进。触屏支持同时按住方向和加速、漂移或刹车。键盘使用 A/D 或左右箭头转向，S 或下箭头刹车，空格漂移，Shift 加速，Esc 暂停。长按刹车可倒车。

## 构建

在本目录使用 Node.js 22.12+ 运行以下命令。

```sh
npm ci
npm test
npm run build
npm run preview
```

构建会生成可独立打开的 `dist/index.html` 和根目录只含该文件的 `dist/tornado-chase.zip`。预览地址为 http://127.0.0.1:5472/ 。这两份产物用于独立试玩。灵光部署需要官方脚手架的源码包。

## 移植范围

从同一仓库的 `too-close/src` 引用 MIT-0 授权的驾驶、车体碰撞、AI、风暴路径、地形数学及排名逻辑。使用 npm 版 Three.js 的数学工具与 Canvas 2D 自绘透视画面，构建时保留许可证。未引入 Spawnite 引擎、平台素材、联机服务或商业化组件。道路以外的景物仅作装饰。不会改动 Spawnite 发布包。

## 灵光预览

从灵光官网取得官方闪应用 Skill，按其指引在相邻的 `ports/lingguang-app` 目录初始化官方 React 脚手架。保留平台入口和锁文件。在本目录执行 `node adapt.mjs`，由源文件生成 React 组件、样式、清单及引用官方 Three.js 依赖的游戏模块。

在脚手架目录维护平台要求的开发记录与产品说明，用实际游戏截图作为 `public/cover.png`。执行 `npm ci --registry=https://registry.npmmirror.com`、`npm run format`、`npm run format:check`、`npm run check` 后，按官方预览流程提交源码。平台生成的应用身份用于更新同一应用，不能放进源码压缩包。发布凭证和预览二维码不进入仓库。
