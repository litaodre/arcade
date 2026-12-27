# 龙卷风追逐赛 · 灵光本地联调

默认入口使用 `platform/spawnite` 已绑定游戏 80528610 的原版源码、3D 引擎、贴图、角色、车辆和开发房间。灵光官方 Preview Host 提供横屏设备框和本地运行时，游戏端继续使用原版 Vite 配置。服务仅在本机运行。灵光云端尚未部署这个版本，预览器里的提交面板不能用于发布它。

## 本机启动

1. 在单独的工作树检出 `platform/spawnite`，进入其 `too-close` 目录，使用 Node.js 26 和锁文件安装依赖，运行 `npm run models`。保留原版引擎与素材。
2. 使用灵光官方 Skill 在 `ports/lingguang-app` 初始化官方脚手架并安装其锁定依赖。无需在本地预览器中配置发布令牌。
3. 在本目录执行 `npm ci`。本地工作树位于原仓库的 `.worktrees/lingguang` 时直接执行 `npm start`。其他布局使用 `npm start -- <原版too-close目录> <灵光官方脚手架目录>`，建议传绝对路径。
4. 使用启用硬件加速的浏览器打开 http://127.0.0.1:4487/ 。首次编译和加载期间等待大厅出现。选择 Private match or solo 后可切换 Chase 和 Battle royale。在第二个窗口打开同一地址即可测试本机多人房间。结束时在启动终端按 Ctrl+C。

游戏服务使用 5487 端口，开发房间使用 8787 端口。首次启动需要联网获取官方本地预览运行时。若随后网络中断，启动器可读取本机已缓存的同版本官方脚本。启动器仅在本地组合原有两个开发服务器，读取官方桥接插件并添加安全区样式。它不改原游戏源码，也不把引擎加入 Git。

## 云端差异

在本目录运行 `node check-original.mjs <原版too-close目录> <官方脚手架目录>`。检查器复用官方图片检查模块、比对依赖声明并统计素材许可。出现超限图片或缺失依赖时退出码为 1。没有执行有损压缩。

- 模板未提供原版所需的 @spawnite/engine、@spawnite/schema、@spawnite/ui、@pixiv/three-vrm 和 three.quarks，且 React、React Three Fiber 以及 Three.js 发行版不同。
- 原图中四张地面贴图和一张车身贴图超过单图 512 KiB。未改写原文件。
- 开发房间不提供线上语音，不等同于云端匹配。公开发布原引擎、受限素材和房间服务前需取得覆盖目标平台的书面授权。详见 [Spawnite License](https://spawnite.com/license/1.0)。

此前的二维原型已停用。它和此前的预览身份不代表 3D 版的上线状态。默认的 start、dev 和 preview 都走原版入口。
