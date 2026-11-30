# 校园反诈视频资源库｜莫兰迪版（更新来源链接）

## 本次数据
- 原始 CSV：61 行、9 个字段。
- 有视频名称的记录：59 条。
- 空白记录：2 条，未展示。
- 已填写且符合 HTTP/HTTPS 格式的来源链接：59 条。
- 需要核实格式的链接：0 条。
- 叙事视角：受害者, 多视角, 旁观者, 诈骗者。

注意：链接格式检查不等于逐条访问测试，也不代表平台仍可播放。请项目组抽查并核实。

## 文件结构
- `index.html`：网页入口，数据内嵌，可双击预览。
- `style.css`：莫兰迪配色和页面样式。
- `script.js`：搜索、筛选、卡片及详情弹窗逻辑。
- `data/videos.json`：结构化视频数据。
- `data/videos_cleaned.csv`：清理后的数据表，含拆分标签和链接状态。
- `data/source_links_review.csv`：单独的来源链接核对清单。
- `data/source_export_original.csv`：本次上传的原始 CSV 备份。
- `scripts/rebuild_data.py`：后续更新数据时的重建脚本。

## 本地预览
解压整个项目文件夹，双击 `index.html` 即可用浏览器打开。无需安装依赖。

## 后续更新数据
1. 用新的飞书导出 CSV 覆盖 `data/source_export_original.csv`。
2. 在安装 Python 和 pandas 的环境中运行：`python scripts/rebuild_data.py`。
3. 脚本会更新 `data/videos_cleaned.csv`、`data/videos.json` 和 `index.html` 内嵌数据。
4. 如有字段变化，再相应调整 `script.js` 和 `style.css`。

## 发布到 GitHub Pages
1. 新建 GitHub 仓库。
2. 上传 `index.html`、`style.css`、`script.js` 和 `data/` 文件夹。
3. Settings → Pages → Deploy from a branch。
4. 选择 `main` 和 `/ (root)` 后保存。
5. 使用 GitHub Pages 提供的网址访问。

## 版权与隐私
网页展示第三方视频来源链接，不会下载或重新托管视频。转载、嵌入、封面使用请遵守原平台规则及相关授权要求。公开发布前请检查素材中是否包含不适宜公开的信息。
