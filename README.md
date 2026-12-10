# Clash of Clans Auto Script (部落冲突自动捐兵脚本)
基于 AutoJs6 的《部落冲突》(COC) 自动化捐兵脚本。通过图像识别定位求援信息，智能过滤不可捐状态，自动完成部落援兵捐赠。
运行脚本前请先下载[AutoJs6](https://img.shields.io/badge/运行环境-AutoJs6-blue.svg)](https://github.com/SuperMonster003/AutoJs6/releases)

核心特性
自动拉起游戏并导航至部落聊天界面。
基于 OpenCV 找图，精准定位兵种和法术。
多点颜色检测，自动跳过灰色/不可捐的目标。
缓存机制，点空目标前无需重复全屏扫描。

使用说明
请确保手机安装了 [AutoJs6](https://github.com/SuperMonster003/AutoJs6/releases) 及 OpenCV 插件。
下载仓库中的主程序（如 `全流程.js`），并将 `coc_picture` 图库文件夹放置在脚本同目录下。
在 AutoJs6 中授予无障碍服务、截屏和文件访问权限。
打开游戏，运行脚本，等待脚本自动执行即可。

注意事项 
   本脚本目前处于测试阶段，大部分兵种可捐赠，偶有失败。滑动参数（如 `swipe(1700, 670, 850, 670, 800)`）可能需要根据你的手机分辨率进行微调。
   找图阈值（`threshold`）默认在 `0.70` 左右，如果频繁找不到，可以适当调低。

本项目采用 [Apache-2.0](LICENSE) 协议。
