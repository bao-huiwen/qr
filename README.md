# 玉瑶司 · 手绘二维码

解压即用的静态网站。网页在本地读取二维码、绘图和校验，无需服务器接口、数据库或 API 密钥。内置示例是 https://example.com ，没有预设收款账户。

## 本地预览

在 index.html 所在目录打开终端，运行 `python3 -m http.server 8000 --bind 127.0.0.1`。Windows 可用 `py -m http.server 8000 --bind 127.0.0.1`。访问 http://127.0.0.1:8000/ 。

## GitHub Pages 部署

1. 解压 ZIP，打开 yuyaosi-qr 文件夹。把其中的文件和子目录上传至目标仓库的发布目录，保留 files 目录结构，确保 index.html 直接位于发布目录。请勿直接上传 ZIP。
2. 如果是新仓库，推荐将文件放在 main 分支根目录。已有项目可以放在单独的 docs 目录。不要覆盖已有首页。若对方已有运行中的 Pages 网站，可把文件放进其现有发布目录下的 qr 子目录，沿用原有发布设置，在原网址后加 /qr/ 访问。
3. 由仓库管理员或维护者在 Settings → Pages → Build and deployment 中选择 Deploy from a branch，然后选 main 和对应的 /(root) 或 /docs，点击 Save。
4. 等待发布完成，打开 Pages 显示的地址。普通项目网址一般为 https://用户名.github.io/仓库名/ 。若仓库由 Actions 构建，请按原工作流复制静态文件。

[GitHub Pages 官方设置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 修改与维护

- index.html 与 ui.css 控制文字、界面和手机布局。
- ui.js 处理输入、原码识别、选图、墨色、落款及 PNG 下载。
- engine.js 将插画映射到二维码，保持链接数据并重新计算纠错码。当前版本使用 10-L，最多 270 个 UTF-8 字节。短链接通常更接近原画。
- cloud.webp 是道童画稿，atlas.webp 包含 121 张小图，按每行 11 格、每格 256 像素排列。patterns.js 定义了名称、分组、排版和随机选图逻辑。自选底图建议用白底粗线稿。
- lib.js 是已打包的 qrcode 和 jsQR，包含绘图时调整填充字节的改动。无需安装依赖即可部署。仅需重建 lib.js 时，在 tools 目录运行 npm install 和 npm run build。不要提交 node_modules。
- 字体、插画、脚本均使用相对路径。第三方许可见 licenses.txt。部署到他人的仓库前请确认写入权限及网站可见范围。

## 使用与验证

更换输入或样式后，网页会在两种尺寸下对照原始内容解码，成功才开放下载。某些图片可能无法通过检查，可换图、换墨色或缩短内容。网页的自动验证无法保证所有相机或扫码应用都能识别。支付码请用微信实扫核对收款方，印刷前先试印。

## v3 图案库

百宝混搭从 121 款小图中选择。可以混合全部主题，也可以选瑞羊驮宝、花间福禄、醒狮牡丹、道门法器、灵兽百相、山川花木、雅趣人间或经典九图。点击「挑选小图案」可固定最多 6 款，固定图案优先于主题。开启「突出主图」后，最先选中的图案会放大显示。关闭时使用均匀分布的随机布局。点击「换一张」会重排并替换其余图案。点击回退键可以找回最近 30 次换图前的组合。切换墨色或改落款不会重新抽图。刷新后重新随机生成，请及时下载喜欢的图片。
