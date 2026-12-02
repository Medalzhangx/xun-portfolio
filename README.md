# 勋的作品集

网站地址：<https://zyx20050706-commits.github.io/xun-portfolio/>

这是个人作品集的 GitHub Pages 源仓库。首页、简历、作品和联系在同一个连续长页中，通过吸顶导航定位；11 个作品详情保留独立页面。保留原始手绘动画、深浅模式、PDF 和全部作品视频。旧主页面链接自动跳到相应模块。仓库采用静态网页，网站运行时无需后端或数据库。

## 目录

- `site/`：较小的网页、脚本、样式、图片、字体和加密简历文件。
- `source-chunks/`：大文件按原始字节分块保存，默认每块 2 MiB；不改变或重新编码媒体。
- `source-manifest.json`：所有最终文件及分块的路径、大小、SHA-256 和 Git blob SHA。
- `tools/build_site.py`：仅使用 Python 标准库，校验并重建完整网站。
- `.github/workflows/pages.yml`：提交到 `main` 后，自动构建并发布。

GitHub Actions 仅将构建后的 `_site` 上传为 Pages 内容，不会将源清单、分块或构建脚本公开为网站文件。构建会逐块验证、顺序拼接、核对整文件摘要，并验证原网页自带的全部 `SHA256SUMS`。任何校验失败都会终止发布。

## 本地构建

需要 Python 3.11 或以上版本，无第三方依赖。在仓库根目录运行：

```bash
python3 -B tools/build_site.py
```

默认构建目录必须不存在，脚本拒绝覆盖已有 `_site`。重新构建前，可将旧目录另存或删除。GitHub Pages 的正式项目路径为 `/xun-portfolio/`，本地预览服务器也需要提供相同的 URL 前缀。

## 更新与发布

网站更新后，从完整且经过校验的静态导出重新生成此仓库快照，并一起提交 `site/`、`source-chunks/`、源清单和构建工具。不要手动修改分块或仅替换一部分清单。分块大小由制作工具的 `--chunk-size` 参数控制，单位为原始字节，默认 `2097152`。

在 GitHub 仓库 Settings → Pages 中选择 **GitHub Actions**。推送 `main`，或在 Actions 页面手动运行部署工作流。工作流使用官方 `actions/checkout@v4`、`configure-pages@v5`、`upload-pages-artifact@v3` 和 `deploy-pages@v5`。只发布本仓库作品集，不修改现有的个人根站点。

网页的 canonical、Open Graph、站点地图及所有资源已适配项目路径。发布后需在正式地址核对手机布局、手绘动画、视频播放与拖动、作品筛选和详情返回。源提交与原始导出信息可见 `source-manifest.json` 的 `source_metadata`。


V10 refinements: vertical navigation selection, viewport-safe hero, white light theme, grid cover backgrounds, one native video player, clearer typography and updated project title.

Grid background Figma screenshot: https://www.figma.com/pt-br/ai/our-approach/ (official Figma product interface). Other grid images and software icons reuse existing portfolio assets.

V11: add a stronger home grid backdrop, increase collage visibility, and restore a horizontal spring navigation indicator.


V12: fixed detail-page navigation, a filled screenshot mosaic ending at the opening illustration, seamless works screenshot loops and fading software-icon loops. Reduced motion stops decorative loops.

Additional screenshot sources:
- Photoshop: https://adobe.design/ideas/introducing-spectrum-2
- Adobe Firefly: https://helpx.adobe.com/firefly/web/unified-generation-and-editing-experience/generate-and-edit-content.html
- ComfyDeploy / ComfyUI: https://docs.comfydeploy.com/docs/introduction
Existing portfolio images remain the user's work; software screenshots are background product references.

V13: staggered screenshot rows move continuously along a rotated plane on the home cover, with reduced opacity and top/bottom fades. Software icon loops have moved from the skills content into the resume cover, replacing its screenshot backdrop.

V14: display theme animations directly on the visible image; extend resume and works cover backdrops to the viewport edges; add the official NBT university seal before the school name; curate 24 different portfolio shots in two disjoint seamless rows.

University logo source (official): https://www.nbt.edu.cn/xqzl/xxbs.htm ; original asset: https://www.nbt.edu.cn/images/LOGO1.png . The original asset is preserved, with CSS displaying its leading circular seal.

V15: fix the narrow desktop opening mosaic by reserving a 340–440 px canvas and arranging 24 distinct screenshots in two staggered rows of 272 × 170 cards. Adjacent rows loop in opposite diagonal directions. Keep a softer fade behind the opening foreground and retain mobile sizing.

V16: add a desktop-only third home mosaic row with 12 additional distinct shots, move the canvas upward by 32 px and broaden its top fade. Preserve the V15 mobile home rows, spacing and motion. Rename the aesthetic and future films across cards, details, related links and page metadata.

V18: remove the resume contact action and directional arrow drawings; restore the centered contact shell; restore project list position and filter before revealing the returned page; stack film project descriptions vertically with software icons; size the works cover with filters so the next section does not peek into the initial viewport.

New icon sources: Adobe Podcast https://podcast.adobe.com/adobe-podcast-favicon.svg ; ChatCut https://chatcut.io/ ; 新片场 https://www.xinpianchang.com/ (their domain favicons retrieved through Google S2). The generic AI voice tool uses a custom microphone UI symbol.

V20: mount and warm both original home animation layers, recolor the running light animation immediately while the night asset loads, and use uniform rounded-square film tool containers. Replace 32 px Xinpianchang and 48 px Jianying icons with the official 512 px App Store artwork (ids 1383153382 and 1458072671). Original animation files remain unchanged.

V21: remove the static night poster from behind the transparent animation to prevent ghosted hands; let filled tool icons occupy their complete rounded-square frames without an added white surround. Only the transparent monochrome OpenAI mark retains a contrast surface.

V22: preload and decode the crayon texture with the daytime illustration before revealing it; consolidate the duplicated future-artist project section and restore its three tool icons; move each project’s return and next links into a fixed top toolbar below the primary header, removing the bottom project navigation.

V25: center the resume action beside the full advantage copy; password-gated browser decryption of the encrypted resume; move the detail fade to the toolbar and reserve initial clearance. No plaintext PDF or download password is shipped in the current source tree. Earlier public Git history is unchanged.
