# 鲸鱼娘幸存者 · WhaleSurvivor

Scripting 竞技场幸存者游戏：拖动 DeepSeek 鲸鱼娘走位，月光弹自动索敌，
捡金色星屑升级三选一构筑，扛住一波波暗影与 Boss。

- 主角：像素鲸鱼娘（蓝发、白女仆头饰、鲸鱼尾），16 方向 × 2 帧
- 敌人：6 种像素暗影双帧动态 + 霓虹闪光描边
- 背景：程序化手绘月石板纹理地面（斜面高光/裂纹/星尘）+ 极光、流星、水晶簇、月宫剪影
- 画面 v0.4.0：精灵多层明暗+描边+脚下投影、弹道光晕拖尾、徽章式 HUD（血量数值/波次徽章/高光经验条）
- 手感：速度上限 + 加速度 + 残影轨迹，跟手不瞬移
- 最高分本地存档，零网络、零权限

## 安装

下载 Release 里的 `WhaleSurvivor.scripting`，用 Scripting 打开导入即可。
直链（始终最新版）：

```
https://github.com/sngxpro3/whale-survivor/releases/latest/download/WhaleSurvivor.scripting
```

## 来源与许可证

基于开源 [Alienix](https://github.com/DanMat/Alienix) 与其引擎
[Retroix](https://github.com/DanMat/Retroix) 移植，均为 **MIT**，
许可证见 `LICENSE-Alienix.txt` / `LICENSE-Retroix.txt`。修改：
单文件内联（`build.py` 生成 `game-html.ts`）、在线排行榜改本地存档、
鲸鱼娘主题与像素素材（`sprites.js`）、中文界面、原生壳存档桥。

作者：少年歌行
