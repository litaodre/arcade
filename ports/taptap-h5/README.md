# 龙卷风追逐赛 · TapTap H5 移植验证

本目录只验证能够独立运行的玩法逻辑。没有可上传的游戏包，也没有开通广告。

## 本地复现

在本目录执行以下命令。验证环境为 Node.js 26.5.1。

```sh
npm ci --ignore-scripts
npm test
```

脚本从仓库的 `too-close` 复制 12 个源文件和 5 组原测试到临时目录，使用本目录安装的标准 three 0.187.0 和 Vitest 5.1.2。无需安装主游戏依赖。运行结束自动清理临时副本。

首次验证通过 67 项测试，覆盖驾驶、机器人决策与避障、领先判定和双龙卷风逻辑。结果仅适用于这些测试覆盖的逻辑。手机端渲染、操作、整局性能、真人联机和广告回调仍待验证。

## 下一步

1. 使用独立的运行环境和有站外授权的资源，做一辆车追逐一个龙卷风的单人计时局。现有源码的 [MIT-0 许可](../../too-close/LICENSE) 和 [Spawnite 引擎许可](https://wiki.spawnite.com/platform/leaving/) 分开处理。保留引擎站外发布须事先取得相应书面授权。
2. 依据 [H5 适配文档](https://developer.taptap.cn/minigameapidoc/dev/engine/h5-adaptation/) 测试真机 WebGL、触控、重新开局及横屏安全区。暂不保留付费皮肤入口。
3. 通过 [小游戏资质与备案](https://developer.taptap.cn/minigameapidoc/quick-start/guide/creation-improvement/) 审核并开通广告后，按 [激励视频规则](https://developer.taptap.cn/minigameapidoc/quick-start/monetization/IAA-game/) 验证玩家主动选择、完整观看后奖励、提前关闭和加载失败。无广告时仍可继续游戏。
