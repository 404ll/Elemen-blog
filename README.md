# Elemen

个人博客。记录开发中遇到的问题、读过的代码和做过的练习。

## 内容

- **文章**：Frontend、Backend、AI、Algorithm、Web3，以及零散笔记。
- **代码片段（snippets）**：统一收录手写练习与工作收集，保留思路和源码。
- **项目**：`/projects` 展示个人项目；在 `config/projects.ts` 的 `PROJECTS` 中添加名称、简介，以及可选的 `url`、`repo`、`article` 和 `tags`。列表为空时显示整理中的提示。
- **Mystar**：`/mystar` 用卡片收藏 GitHub 仓库；在 `config/mystar.ts` 中填写展示名称、`owner/name` 和标签。已收录 Pi、Hermes、OpenClaw 和 How-Agentic。
- **Playground**：`/playground` 收纳有趣的小玩意，第一个是可以播放音乐的像素黑胶唱机。

## 技术栈

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · MDX

文章搜索使用 Fuse.js，代码高亮使用 Shiki。

## 本地运行

```bash
git clone --recurse-submodules https://github.com/404ll/Elemen-blog.git
cd Elemen-blog
npm install
npm run dev
```

新建文章：`npm run new-post`。

Playground 唱机复用 `demos/pixel-turntable` 的像素绘制与播放动画，默认播放 Meg Myers 翻唱的《Running Up That Hill》（完整时长 4:23）。音源通过歌手的 [SoundCloud 官方发布页](https://soundcloud.com/megmyersofficial/running-up-that-hill-1) 和 [Widget API](https://developers.soundcloud.com/docs/api/html5-widget) 在线播放，不需要 API key，也不需要随部署携带歌曲文件。曲目信息和官方链接配置在 `config/turntable.ts`。页面仅显示自己的唱机，在线播放器在后台维持同一个播放实例。

线上播放要求访客网络能访问 SoundCloud。若需要使用自己的音频托管，可在构建时设置 `NEXT_PUBLIC_BACKGROUND_MUSIC_URL` 为 Meg Myers 版本的 HTTPS 音频直链（例如对象存储或 CDN），切换为原生播放器。地址应返回普通 MP3/M4A 音频文件，避免使用临时签名链接、音乐平台网页或 Apple Music 受保护的 `.m4p` 文件。跨域音源采用原生媒体播放，音量遵循浏览器支持，静音开关始终可用。

首页从首次展示起就有一个像素 Demogorgon 音乐控件，旁边显示一枚像素音符，悬停提示使用英文；点击直接播放或暂停，不跳转页面。播放时怪物原地走步、音符轻轻漂浮，暂停后静止；加载时可以再次点击取消，失败后可重试。角色复用唱机里的八帧像素绘制，见 `public/art/demogorgon-walk.svg`，无需第三方图片服务或动画库。其他公开页面同样保留控件，Playground 使用唱机本身操作，CMS 不显示音乐控件。打开首页就会提前准备播放器，聚焦、悬停或触屏按下音乐控件及 Playground 入口时也会准备，但不会自动播放。SoundCloud 脚本与播放器并行加载，读取时长不阻塞播放，暂停后续播也不重复跳转进度；脚本加载失败或超时后可以重试。使用音频直链时，同样会提前缓冲音频。

首次直接进入 Playground 时也会准备在线播放器，点击唱机后开始播放，默认循环。全站共用一个播放器，站内切页保持播放进度；音乐已在播放时进入 Playground，唱机直接呈现落针后的播放姿态，并按当前播放时间初始化唱片与怪物位置，不重复落针。播放与暂停均可在唱机或其他页面的像素音乐控件中操作。背景沿用原始示例的渐进逻辑：播放时藤蔓从角落生长、氛围逐渐变色；暂停后藤蔓回缩、彩灯和孢子退去，再恢复原来的日夜主题。音乐加载、播放和背景退场期间隐藏日夜切换，退场完成后恢复显示；太阳和月亮共用首页的手绘图标。减少动态效果偏好下使用静态背景。播放进度按歌曲存于 `sessionStorage`，同一标签页暂停、重新打开音乐或刷新后可续播；刷新后仍等待点击，不会自动播放。正常关闭标签页后新开会话从头开始。浏览器的「恢复已关闭标签页」可能一并还原会话存储。音量偏好单独存于 `localStorage`。进入 CMS 管理页时暂停音乐。

播放时，整页进入字母彩灯场景：保留电线、像素字母、彩灯、藤蔓、孢子、红色氛围光和闪电，背景不绘制墙板或木板。背景展开后，彩灯以 108 BPM 按 R → U → N 逐拍点亮，停顿一拍，再让整个 RUN 连续快速闪动六次；警示段压暗其他彩灯，之后短暂缓和并循环。节奏配置位于 `components/playground/music-scene-timing.js`。暂停后恢复所选日夜主题；后台标签页停止绘制，系统开启「减少动态效果」时显示静态场景。

组件也有 Upside Down 音乐态：首页标题和图标在原内容下方呈现单层渐淡的倒影，倒影在独立容器中裁切，不在图标内部叠加镜像，入口周围保持干净；其他页面的卡片边缘长出藤脉与暗红裂隙，技能雷达带缓慢扫光；唱机保留原来的机身配色，播放时黑胶中心渐变为猩红色，两只像素 Demogorgon 沿唱机前后边缘行走，暂停后停步并淡出。组件沿用原布局、内容和交互，通过 `data-upside` 标记以及场景的 `--music-depth` 共享蔓延进度；关闭音乐后恢复。橙色 hover 保留，减少动态效果偏好下停止扫光和呼吸动画。

全站页面之间切换时，正文以 220ms 淡入并轻微上移，覆盖首页、博客及文章、项目、收藏、练习、Playground 和管理页，浏览器前进、后退也应用同一过渡。背景、导航和音乐控件保持连续，嵌套布局的状态也会保留。开启「减少动态效果」时直接切换。音乐播放器已准备好时，播放命令在用户点击中同步发出；准备阶段的初始暂停通知不会取消已经发起的播放请求。触屏设备不启用桌面悬停效果，音乐控件保留单次点击操作。

## Mermaid 图表

MDX 文章和 CMS 导入的 Markdown 都可以直接使用 Mermaid 代码块：

````md
```mermaid
sequenceDiagram
    Browser->>Server: GET /page
    Server-->>Browser: HTML
```
````

图表在浏览器中按需渲染，默认适配正文宽度；点击 `Actual size` 可按原尺寸横向滚动查看。`Mermaid source` 保留源码，语法错误不会阻断正文。普通代码块继续使用原有语法高亮。

<details>
<summary>风格参考与致谢</summary>

- 整体视觉参考 [Abhigyan Trips 的 abhi.now](https://abhi.now/)，包括手写字体、手绘导航、留白与日夜配色，并结合本站内容与个人喜好调整。感谢作者分享这个充满个性的小站。
- 主题切换改编自 [Magic UI 的 Animated Theme Toggler](https://magicui.design/docs/components/animated-theme-toggler)，保留其 [MIT 许可](components/magicui/LICENSE.txt)。
- 音乐场景的 Upside Down、Demogorgon 与字母彩灯意象来自《Stranger Things》；具体视觉及交互参考见 [场景来源说明](components/playground/REFERENCES.md)。
- 字体与品牌素材的来源、许可分别记录于 [Sour Gummy](app/fonts/Sour_Gummy/README.md)、[霞鹜文楷](public/fonts/lxgw-wenkai/README.md) 和 [品牌素材说明](public/brand/SOURCES.md)。

</details>

## License

MIT
